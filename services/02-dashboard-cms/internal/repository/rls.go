package repository

import (
	"context"
	"database/sql"
	"fmt"
)

// rlsTenantSettingKey is the PostgreSQL session variable that the RLS policies
// read via current_setting('app.current_tenant_id'). Setting it inside a
// transaction scopes tenant isolation to that transaction only.
const rlsTenantSettingKey = "app.current_tenant_id"

// withTenantTx runs fn inside a database transaction that has
// app.current_tenant_id set via SET LOCAL.
//
// SET LOCAL is transaction-scoped: PostgreSQL automatically clears the setting
// on COMMIT/ROLLBACK, so tenant context never leaks to other requests that
// reuse the same pooled connection. This is the safe pattern under connection
// pooling (plain SET would persist for the connection's lifetime).
//
// All tenant-scoped queries MUST go through this helper so that the database
// itself enforces isolation, not just the application-level WHERE tenant_id.
func (r *Repository) withTenantTx(ctx context.Context, tenantID string, fn func(tx *sql.Tx) error) error {
	if r.DB == nil {
		return fmt.Errorf("database not available")
	}
	tx, err := r.DB.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.ExecContext(ctx, "SELECT set_config($1, $2, true)", rlsTenantSettingKey, tenantID); err != nil {
		return err
	}
	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}
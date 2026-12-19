-- =============================================================================
-- HEROCMS ROW-LEVEL SECURITY (RLS) ENFORCEMENT — MIGRATION 02
-- =============================================================================
-- Tujuan:
--   1. Menutup drift RLS: tabel yang seharusnya ter-RLS tapi belum (leads,
--      webhook_deliveries) di-ENABLE + policy.
--   2. Menambah RLS untuk tabel tenant-scoped yang belum pernah dibuat policy-nya
--      (pages, ticket_messages).
--   3. ticket_messages tidak punya kolom tenant_id — policy dilakukan lewat
--      subquery EXISTS ke support_tickets (induknya).
--
-- Catatan desain:
--   - Policy memakai NULLIF(current_setting('app.current_tenant_id', true), '')
--     sehingga sesi tanpa tenant context akan gagal match (fail-closed).
--   - Migration ini idempotent: boleh dijalankan berulang kali.
--   - Migration ini TIDAK mengubah role aplikasi. Untuk memaksa RLS secara
--     nyata di level koneksi, aplikasi harus connect sebagai role non-superuser
--     tanpa BYPASSRLS (lihat docs/rls-enforcement.md). Role superuser/BYPASSRLS
--     akan me-bypass semua policy di bawah.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. ENABLE ROW LEVEL SECURITY pada tabel yang tertinggal (drift fix)
-- -----------------------------------------------------------------------------
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_deliveries ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. ENABLE ROW LEVEL SECURITY pada tabel yang belum pernah di-RLS
-- -----------------------------------------------------------------------------
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_messages ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Kebijakan isolasi tenant (idempotent: DROP IF EXISTS lalu CREATE)
-- -----------------------------------------------------------------------------

-- leads (punya tenant_id langsung)
DROP POLICY IF EXISTS tenant_leads_isolation ON leads;
CREATE POLICY tenant_leads_isolation ON leads
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

-- webhook_deliveries (punya tenant_id langsung)
DROP POLICY IF EXISTS tenant_webhook_deliveries_isolation ON webhook_deliveries;
CREATE POLICY tenant_webhook_deliveries_isolation ON webhook_deliveries
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

-- pages (punya tenant_id langsung)
DROP POLICY IF EXISTS tenant_pages_isolation ON pages;
CREATE POLICY tenant_pages_isolation ON pages
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

-- ticket_messages (punya tenant_id lewat induk support_tickets)
DROP POLICY IF EXISTS tenant_ticket_messages_isolation ON ticket_messages;
CREATE POLICY tenant_ticket_messages_isolation ON ticket_messages
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM support_tickets st
        WHERE st.id = ticket_messages.ticket_id
          AND st.tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    ));

-- -----------------------------------------------------------------------------
-- 5. Verifikasi (hanya untuk log)
-- -----------------------------------------------------------------------------
DO $$
DECLARE
    r RECORD;
BEGIN
    RAISE NOTICE '=== RLS status setelah migration 02 ===';
    FOR r IN
        SELECT c.relname, c.relrowsecurity
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public' AND c.relkind = 'r'
        ORDER BY c.relname
    LOOP
        RAISE NOTICE 'table % : RLS=%', r.relname, r.relrowsecurity;
    END LOOP;
END $$;

COMMIT;
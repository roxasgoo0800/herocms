/**
 * Aether Core Stack Studio API Client
 * Berkomunikasi dengan Go Backend & BFF (:8085 / Vite Proxy /api)
 * Dilengkapi dengan PWA Cookie Support & Proteksi CSRF (Double Submit Cookie)
 */

const API_BASE = '/api';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return match ? decodeURIComponent(match[3]) : null;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  status?: number;
}

export async function apiFetch<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('cloudcms_auth_token');
  const csrfToken = getCookie('csrf_token') || localStorage.getItem('cloudcms_csrf_token');
  const method = (options.method || 'GET').toUpperCase();

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {})
  };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Sertakan Header X-CSRF-Token untuk seluruh request mutasi (POST, PUT, DELETE, PATCH)
  if (csrfToken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include', // Mengizinkan pengiriman HTTP-Only Session Cookies untuk PWA
    headers
  });

  // Perbarui token CSRF jika server menyertakan header baru
  const serverCsrf = res.headers.get('X-CSRF-Token');
  if (serverCsrf) {
    localStorage.setItem('cloudcms_csrf_token', serverCsrf);
  }

  if (!res.ok) {
    if (res.status === 401) {
      console.warn('[AUTH] Sesi tidak valid atau telah kedaluwarsa.');
    }
    const errJson = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errJson.error || errJson.message || `HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json?.csrf_token) {
    localStorage.setItem('cloudcms_csrf_token', json.csrf_token);
  }
  return json;
}

export const studioApi = {
  // Auth
  login: (email: string, password: string) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (fullName: string, email: string, password: string) =>
    apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ full_name: fullName, email, password }) }),
  getMe: () => apiFetch('/auth/me'),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  getUserState: () => apiFetch('/user/state'),
  saveUserState: (state: any) => apiFetch('/user/state', { method: 'PUT', body: JSON.stringify(state) }),

  // Templates Registry & Independent Project Application
  getTemplates: () => apiFetch('/templates'),
  getTemplate: (id: string) => apiFetch(`/templates/${encodeURIComponent(id)}`),
  applyTemplate: (
    containerId: string,
    payload: {
      templateId: string;
      siteConfig?: Record<string, any>;
      themeConfig?: Record<string, any>;
      confirmed?: boolean;
    }
  ) =>
    apiFetch(`/containers/${encodeURIComponent(containerId)}/apply-template`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  rollbackTemplate: (containerId: string) =>
    apiFetch(`/containers/${encodeURIComponent(containerId)}/rollback`, {
      method: 'POST'
    }),

  // Containers
  getContainers: () => apiFetch('/containers'),
  createContainer: (payload: {
    name: string;
    subdomain: string;
    category?: string;
    role?: string;
    templateId?: string;
    templateSlug?: string;
    templateName?: string;
    accentColor?: string;
    bioIntro?: string;
    customHTML?: string;
    pages?: Record<string, string>;
    siteConfig?: Record<string, any>;
  }) => apiFetch('/containers', { method: 'POST', body: JSON.stringify(payload) }),
  saveSiteDesign: (id: string, payload: any) =>
    apiFetch(`/containers/${id}/design`, { method: 'PUT', body: JSON.stringify(payload) }),
  getEditorDraft: (id: string) => apiFetch(`/containers/${id}/draft`),
  saveEditorDraft: (id: string, draft: any) =>
    apiFetch(`/containers/${id}/draft`, { method: 'PUT', body: JSON.stringify(draft) }),
  startContainer: (id: string) => apiFetch(`/containers/${id}/start`, { method: 'POST' }),
  stopContainer: (id: string) => apiFetch(`/containers/${id}/stop`, { method: 'POST' }),
  restartContainer: (id: string) => apiFetch(`/containers/${id}/restart`, { method: 'POST' }),
  getContainerStats: (id: string) => apiFetch(`/containers/${id}/stats`),
  getContainerLogs: (id: string, tail: number = 100) => apiFetch(`/containers/${id}/logs?tail=${tail}`),
  toggleMaintenance: (id: string, enabled: boolean, message?: string, estimatedEndTime?: string) =>
    apiFetch(`/containers/${id}/maintenance`, {
      method: 'PUT',
      body: JSON.stringify({ enabled, message, estimated_end_time: estimatedEndTime })
    }),
  deleteContainer: (id: string) => apiFetch(`/containers/${id}`, { method: 'DELETE' }),

  // Articles
  getArticles: () => apiFetch('/articles'),
  createArticle: (payload: any) =>
    apiFetch('/articles', { method: 'POST', body: JSON.stringify(payload) }),
  updateArticle: (id: string, payload: any) =>
    apiFetch(`/articles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteArticle: (id: string) =>
    apiFetch(`/articles/${id}`, { method: 'DELETE' }),

  // Pages
  getPages: () => apiFetch('/pages'),
  createPage: (payload: any) =>
    apiFetch('/pages', { method: 'POST', body: JSON.stringify(payload) }),
  updatePage: (id: string, payload: any) =>
    apiFetch(`/pages/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePage: (id: string) =>
    apiFetch(`/pages/${id}`, { method: 'DELETE' }),

  // Assets
  getAssets: () => apiFetch('/assets'),
  uploadAsset: (formData: FormData) =>
    apiFetch('/assets/upload', { method: 'POST', body: formData }),
  deleteAsset: (id: string) =>
    apiFetch(`/assets/${id}`, { method: 'DELETE' }),

  // Domains
  getDomains: () => apiFetch('/domains'),
  createDomain: (payload: { domain: string; containerId?: string }) =>
    apiFetch('/domains', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDomain: (id: string) =>
    apiFetch(`/domains/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Tickets
  getTickets: () => apiFetch('/tickets'),
  createTicket: (data: { subject: string; category: string; priority: string; message: string; authorName?: string; authorRole?: string }) =>
    apiFetch('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  getTicketMessages: (id: string) => apiFetch(`/tickets/${id}/messages`),
  sendTicketReply: (id: string, data: { message: string; authorName?: string; authorRole?: string; sender?: string }) =>
    apiFetch(`/tickets/${id}/messages`, { method: 'POST', body: JSON.stringify(data) }),
  resolveTicket: (id: string) =>
    apiFetch(`/tickets/${id}/resolve`, { method: 'PUT' }),

  // Invoices & Billing
  getInvoices: () => apiFetch('/invoices'),
  getBillingQuota: () => apiFetch('/billing/quota'),
  checkoutPlan: (
    planTier: string,
    paymentMethod: string,
    extras?: { plan_name?: string; amount?: number; container_quota?: number; period?: string }
  ) =>
    apiFetch('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan_tier: planTier, payment_method: paymentMethod, ...(extras || {}) })
    }),

  // Webhooks, Delivery Telemetry & Scoped Personal Access Tokens (PAT)
  getWebhooks: () => apiFetch('/webhooks'),
  createWebhook: (payload: { name: string; url: string; events: string[]; secretKey?: string }) =>
    apiFetch('/webhooks', { method: 'POST', body: JSON.stringify(payload) }),
  toggleWebhook: (id: string) =>
    apiFetch(`/webhooks/${encodeURIComponent(id)}`, { method: 'PATCH' }),
  deleteWebhook: (id: string) =>
    apiFetch(`/webhooks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  testWebhook: (id: string) =>
    apiFetch(`/webhooks/${encodeURIComponent(id)}/test`, { method: 'POST' }),
  getWebhookDeliveries: () => apiFetch('/webhooks/deliveries'),
  redeliverWebhook: (deliveryId: string) =>
    apiFetch(`/webhooks/deliveries/${encodeURIComponent(deliveryId)}/redeliver`, { method: 'POST' }),

  getApiKeys: () => apiFetch('/api-keys'),
  createApiKey: (payload: { name: string; scopes: string[]; expiresOption?: string }) =>
    apiFetch('/api-keys', { method: 'POST', body: JSON.stringify(payload) }),
  revokeApiKey: (id: string) =>
    apiFetch(`/api-keys/${encodeURIComponent(id)}/revoke`, { method: 'PATCH' }),
  deleteApiKey: (id: string) =>
    apiFetch(`/api-keys/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Live Headless REST API Playground Runner (/api/v1/*)
  executeHeadlessRequest: async (
    method: 'GET' | 'POST',
    endpoint: string,
    bearerPatToken: string,
    body?: any
  ): Promise<{ status: number; statusText: string; durationMs: number; data: any }> => {
    const started = performance.now();
    const res = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(bearerPatToken ? { Authorization: `Bearer ${bearerPatToken}` } : {})
      },
      ...(method === 'POST' && body ? { body: JSON.stringify(body) } : {})
    });
    const durationMs = Math.max(1, Math.round(performance.now() - started));
    const data = await res.json().catch(() => ({}));
    return {
      status: res.status,
      statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
      durationMs,
      data
    };
  },

  // Real-time Analytics (Edge Gateway + In-Memory Cache + Aether Log Engine)
  getFleetTelemetry: (scope: string = 'all', timeframe: '24h' | '7d' | '30d' = '24h') =>
    apiFetch(`/analytics/fleet?scope=${encodeURIComponent(scope)}&timeframe=${encodeURIComponent(timeframe)}`),
  getPodAnalytics: (id: string, timeframe: '24h' | '7d' | '30d' = '24h') =>
    apiFetch(`/analytics/pod/${encodeURIComponent(id)}?timeframe=${encodeURIComponent(timeframe)}`),
  getCentralizedLogs: (params: {
    source?: string;
    level?: string;
    container?: string;
    service?: string;
    search?: string;
    timeframe?: string;
    limit?: number;
  }) => {
    const q = new URLSearchParams();
    if (params.source && params.source !== 'all') q.set('source', params.source);
    if (params.level && params.level !== 'all') q.set('level', params.level);
    if (params.container && params.container !== 'all') q.set('container', params.container);
    if (params.service && params.service !== 'all') q.set('service', params.service);
    if (params.search?.trim()) q.set('search', params.search.trim());
    if (params.timeframe) q.set('timeframe', params.timeframe);
    if (params.limit) q.set('limit', String(params.limit));
    return apiFetch(`/analytics/logs?${q.toString()}`);
  },
  getCentralizedLogLabels: () => apiFetch('/analytics/logs/labels'),
  getTopViews: () => apiFetch('/analytics/top-views'),
  recordHit: (path: string) => apiFetch('/analytics/hit', { method: 'POST', body: JSON.stringify({ path }) }),

  // Server Cache Warming & Pre-fetch
  warmAllMenusCache: () => apiFetch('/cache/warm', { method: 'GET' }),

  // System Health
  getHealth: () => apiFetch('/healthz')
};

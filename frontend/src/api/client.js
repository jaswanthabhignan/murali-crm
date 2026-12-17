const API_BASE = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  getStores: () => request('/api/stores'),
  getDashboard: (storeId = 'all') =>
    request(`/api/dashboard?store_id=${encodeURIComponent(storeId)}`),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.brand && params.brand !== 'All') qs.set('brand', params.brand);
    if (params.q) qs.set('q', params.q);
    return request(`/api/products?${qs.toString()}`);
  },
  updateProduct: (id, payload) =>
    request(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getCustomers: (storeId = 'all', q = '') => {
    const qs = new URLSearchParams({ store_id: storeId });
    if (q) qs.set('q', q);
    return request(`/api/customers?${qs.toString()}`);
  },
  createCustomer: (payload) =>
    request('/api/customers', { method: 'POST', body: JSON.stringify(payload) }),
  updateCustomer: (id, payload) =>
    request(`/api/customers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getLeads: (storeId = 'all', stage = 'all', q = '') => {
    const qs = new URLSearchParams({ store_id: storeId, stage });
    if (q) qs.set('q', q);
    return request(`/api/leads?${qs.toString()}`);
  },
  createLead: (payload) =>
    request('/api/leads', { method: 'POST', body: JSON.stringify(payload) }),
  updateLead: (id, payload) =>
    request(`/api/leads/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteLead: (id) => request(`/api/leads/${id}`, { method: 'DELETE' }),
  addLeadActivity: (id, payload) =>
    request(`/api/leads/${id}/activities`, { method: 'POST', body: JSON.stringify(payload) }),
  convertLeadToOrder: (id, payload) =>
    request(`/api/leads/${id}/convert`, { method: 'POST', body: JSON.stringify(payload) }),

  getOrders: (storeId = 'all', installationStatus = 'all') => {
    const qs = new URLSearchParams({ store_id: storeId, installation_status: installationStatus });
    return request(`/api/orders?${qs.toString()}`);
  },
  createOrder: (payload) =>
    request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrder: (id, payload) =>
    request(`/api/orders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getTickets: (storeId = 'all', status = 'all') => {
    const qs = new URLSearchParams({ store_id: storeId, status });
    return request(`/api/tickets?${qs.toString()}`);
  },
  createTicket: (payload) =>
    request('/api/tickets', { method: 'POST', body: JSON.stringify(payload) }),
  updateTicket: (id, payload) =>
    request(`/api/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  resetDemo: () => request('/api/admin/reset-demo', { method: 'POST' }),
};

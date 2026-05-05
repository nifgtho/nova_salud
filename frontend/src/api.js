const headers = {
  'Content-Type': 'application/json'
};

async function request(url, options = {}) {
  const response = await fetch(url, { headers, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Ocurrió un error en la petición.');
  }
  return data;
}

export const api = {
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getSummary: () => request('/api/dashboard/summary'),

  getProducts: (search = '') => request(`/api/products?search=${encodeURIComponent(search)}`),
  createProduct: (payload) => request('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) => request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),

  getCategories: () => request('/api/categories'),
  createCategory: (payload) => request('/api/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) => request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),

  getAlerts: () => request('/api/alerts'),
  createAlert: (payload) => request('/api/alerts', { method: 'POST', body: JSON.stringify(payload) }),
  updateAlert: (id, payload) => request(`/api/alerts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAlert: (id) => request(`/api/alerts/${id}`, { method: 'DELETE' }),

  getSales: () => request('/api/sales'),
  getSaleById: (id) => request(`/api/sales/${id}`),
  createSale: (payload) => request('/api/sales', { method: 'POST', body: JSON.stringify(payload) }),
  updateSale: (id, payload) => request(`/api/sales/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSale: (id) => request(`/api/sales/${id}`, { method: 'DELETE' }),

  getTickets: () => request('/api/customer-service'),
  createTicket: (payload) => request('/api/customer-service', { method: 'POST', body: JSON.stringify(payload) }),
  updateTicket: (id, payload) => request(`/api/customer-service/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTicket: (id) => request(`/api/customer-service/${id}`, { method: 'DELETE' })
};

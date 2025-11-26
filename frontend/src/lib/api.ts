import axios from 'axios';

// Dynamic API URL - automatically uses correct IP
const getApiUrl = () => {
  const hostname = window.location.hostname;
  const apiUrl = `http://${hostname}:3000/api`;
  console.log('🌐 API URL:', apiUrl, '(from hostname:', hostname + ')');
  return apiUrl;
};

const API_URL = getApiUrl();

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { email: string; password: string; name: string; role?: string }) =>
    api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// Floor plan endpoints
export const floorPlanAPI = {
  getAll: () => api.get('/floor-plans'),
  getActive: () => api.get('/floor-plans/active'),
  getById: (id: string) => api.get(`/floor-plans/${id}`),
  create: (data: any) => api.post('/floor-plans', data),
  update: (id: string, data: any) => api.put(`/floor-plans/${id}`, data),
  delete: (id: string) => api.delete(`/floor-plans/${id}`),
  getPresets: () => api.get('/floor-plans/presets'),
  savePreset: (data: any) => api.post('/floor-plans/presets', data),
  deletePreset: (id: string) => api.delete(`/floor-plans/presets/${id}`),
};

// Table endpoints
export const tableAPI = {
  getAll: (floorPlanId?: string) =>
    api.get('/tables', { params: { floorPlanId } }),
  getById: (id: string) => api.get(`/tables/${id}`),
  create: (data: any) => api.post('/tables', data),
  update: (id: string, data: any) => api.put(`/tables/${id}`, data),
  updateBatch: (tables: any[]) => api.put('/tables/batch', { tables }),
  delete: (id: string) => api.delete(`/tables/${id}`),
};

// Booking endpoints
export const bookingAPI = {
  getAll: (params?: { date?: string; status?: string }) =>
    api.get('/bookings', { params }),
  getById: (id: string) => api.get(`/bookings/${id}`),
  create: (data: any) => api.post('/bookings', data),
  update: (id: string, data: any) => api.put(`/bookings/${id}`, data),
  assignTable: (id: string, tableId: string) =>
    api.post(`/bookings/${id}/assign-table`, { tableId }),
  delete: (id: string) => api.delete(`/bookings/${id}`),
};

// Customer endpoints
export const customerAPI = {
  getAll: () => api.get('/customers'),
  getById: (id: string) => api.get(`/customers/${id}`),
  search: (query: string) => api.get('/customers/search', { params: { query } }),
  update: (id: string, data: any) => api.put(`/customers/${id}`, data),
};

// Settings endpoints
export const settingsAPI = {
  getDefault: () => api.get('/settings/default'),
  updateDefault: (data: any) => api.put('/settings/default', data),
  getService: (date: string) => api.get('/settings/service', { params: { date } }),
  updateService: (data: any) => api.put('/settings/service', data),
  getAvailability: (date: string) =>
    api.get('/settings/availability', { params: { date } }),
};

// Menu endpoints
export const menuAPI = {
  getAll: () => api.get('/menu'),
  getByType: (type: string) => api.get(`/menu/type/${type}`),
  createCategory: (data: any) => api.post('/menu/categories', data),
  updateCategory: (id: string, data: any) => api.put(`/menu/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/menu/categories/${id}`),
  createItem: (data: any) => api.post('/menu/items', data),
  updateItem: (id: string, data: any) => api.put(`/menu/items/${id}`, data),
  deleteItem: (id: string) => api.delete(`/menu/items/${id}`),
};

// Orders endpoints
export const ordersAPI = {
  getActive: () => api.get('/orders'),
  getById: (id: string) => api.get(`/orders/${id}`),
  getByTable: (tableId: string) => api.get(`/orders/table/${tableId}`),
  create: (data: any) => api.post('/orders', data),
  addItems: (orderId: string, items: any[]) => api.post(`/orders/${orderId}/items`, { items }),
  createTicket: (orderId: string, type: string, itemIds?: string[]) =>
    api.post(`/orders/${orderId}/tickets`, { type, itemIds }),
  updateItemStatus: (itemId: string, status: string) =>
    api.put(`/orders/items/${itemId}/status`, { status }),
  complete: (orderId: string, paymentMethod: string) =>
    api.post(`/orders/${orderId}/complete`, { paymentMethod }),
};

export const shiftAPI = {
  getActive: () => api.get('/shifts/active'),
  endShift: (userId: string) => api.post('/shifts/end', { userId }),
  getHistory: () => api.get('/shifts/history'),
  getById: (id: string) => api.get(`/shifts/${id}`),
};

export default api;

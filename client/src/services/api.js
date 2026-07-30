import { io } from 'socket.io-client';

const API_BASE = 'http://localhost:5000/api/v1';
const SOCKET_URL = 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true
});

export async function fetchApi(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(errData.error || 'API Request Failed');
    }

    return await res.json();
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Auth
  login: (email, password) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (userData) => fetchApi('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),

  // Providers
  getNearbyProviders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/providers/nearby?${query}`);
  },
  getProviderDetails: (id) => fetchApi(`/providers/${id}`),
  toggleOnline: (id, is_online) => fetchApi(`/providers/${id}/online`, { method: 'PATCH', body: JSON.stringify({ is_online }) }),
  uploadDocument: (id, docData) => fetchApi(`/providers/${id}/documents`, { method: 'POST', body: JSON.stringify(docData) }),
  addSlot: (id, slotData) => fetchApi(`/providers/${id}/slots`, { method: 'POST', body: JSON.stringify(slotData) }),

  // Bookings
  createBooking: (bookingData) => fetchApi('/bookings', { method: 'POST', body: JSON.stringify(bookingData) }),
  getBooking: (id) => fetchApi(`/bookings/${id}`),
  getBookings: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchApi(`/bookings?${query}`);
  },
  acceptBooking: (id, provider_id) => fetchApi(`/bookings/${id}/accept`, { method: 'PATCH', body: JSON.stringify({ provider_id }) }),
  updateBookingStatus: (id, newStatus, changedBy) => fetchApi(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ newStatus, changedBy }) }),
  cancelBooking: (id, reason, cancelled_by) => fetchApi(`/bookings/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ reason, cancelled_by }) }),

  // Payments & Reviews
  getInvoiceUrl: (bookingId) => `${API_BASE}/payments/invoices/${bookingId}`,
  submitReview: (reviewData) => fetchApi('/payments/reviews', { method: 'POST', body: JSON.stringify(reviewData) }),
  subscribe: (subData) => fetchApi('/payments/subscriptions', { method: 'POST', body: JSON.stringify(subData) }),

  // Admin
  getAdminOverview: () => fetchApi('/admin/analytics/overview'),
  getDisputes: () => fetchApi('/admin/disputes'),
  updateProviderVerification: (id, status) => fetchApi(`/admin/providers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  createSurgeWindow: (surgeData) => fetchApi('/admin/surge', { method: 'POST', body: JSON.stringify(surgeData) }),
  getCategories: () => fetchApi('/admin/categories')
};

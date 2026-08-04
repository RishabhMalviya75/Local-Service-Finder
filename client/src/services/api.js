import { io } from 'socket.io-client';

const API_BASE = 'http://localhost:5000/api/v1';
const SOCKET_URL = 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true
});

export async function fetchApi(endpoint, options = {}) {
  try {
    const token = localStorage.getItem('auth_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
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
  getMe: () => fetchApi('/auth/me'),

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

  // AI Matchmaker, Quotes & OTP Verification
  matchWithAI: (problem_description, lat = 40.7128, lng = -74.0060, radius_km = 10) => fetchApi('/bookings/ai-match', { method: 'POST', body: JSON.stringify({ problem_description, lat, lng, radius_km }) }),
  submitQuote: (quoteData) => fetchApi('/bookings/quotes', { method: 'POST', body: JSON.stringify(quoteData) }),
  verifyOTP: (bookingId, otp_code) => fetchApi(`/bookings/${bookingId}/verify-otp`, { method: 'POST', body: JSON.stringify({ otp_code }) }),

  // Admin
  getAdminOverview: () => fetchApi('/admin/analytics/overview'),
  getDisputes: () => fetchApi('/admin/disputes'),
  updateProviderVerification: (id, status) => fetchApi(`/admin/providers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  createSurgeWindow: (surgeData) => fetchApi('/admin/surge', { method: 'POST', body: JSON.stringify(surgeData) }),
  getCategories: () => fetchApi('/admin/categories')
};

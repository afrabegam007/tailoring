const configuredApiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const API_BASE = configuredApiBase.endsWith('/api')
  ? configuredApiBase
  : `${configuredApiBase}/api`;
const REQUEST_TIMEOUT_MS = 15000;
const RETRYABLE_STATUSES = new Set([502, 503, 504]);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getAuthToken() {
  return localStorage.getItem('ninila_admin_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('ninila_admin_token', token);
  } else {
    localStorage.removeItem('ninila_admin_token');
  }
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const method = (options.method || 'GET').toUpperCase();
  const maxAttempts = method === 'GET' ? 3 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetchWithTimeout(`${API_BASE}${path}`, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        if (method === 'GET' && RETRYABLE_STATUSES.has(response.status) && attempt < maxAttempts) {
          await delay(attempt * 800);
          continue;
        }
        const message =
          (typeof data === 'object' && data?.error) ||
          (typeof data === 'object' && data?.details?.[0]?.message) ||
          `Request failed (${response.status})`;
        const error = new Error(message);
        error.status = response.status;
        error.details = data?.details || null;
        throw error;
      }

      return data;
    } catch (err) {
      const isNetworkOrAbort = err?.name === 'AbortError' || err instanceof TypeError;
      if (method === 'GET' && isNetworkOrAbort && attempt < maxAttempts) {
        await delay(attempt * 800);
        continue;
      }
      if (err?.name === 'AbortError') {
        throw new Error('The server is taking longer than expected to respond. Please try again.');
      }
      if (err instanceof TypeError) {
        throw new Error('Unable to connect to the Ninila Designs server. Please try again.');
      }
      throw err;
    }
  }
}

export const api = {
  // Public
  getServices: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/services${qs ? `?${qs}` : ''}`);
  },
  getServiceDetail: (slugOrId) => request(`/services/${encodeURIComponent(slugOrId)}`),
  getGallery: (category = '') => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return request(`/gallery${qs}`);
  },
  createBooking: (formData) =>
    request('/bookings', {
      method: 'POST',
      body: formData,
    }),
  trackBooking: (referenceNumber, phone = '') => {
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    return request(`/bookings/track/${encodeURIComponent(referenceNumber)}${qs}`);
  },
  createEnquiry: (payload) =>
    request('/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getReviews: () => request('/reviews'),
  createReview: (payload) =>
    request('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  getAdminSetupStatus: () => request('/auth/setup-status'),
  createFirstAdmin: (account) =>
    request('/auth/setup', { method: 'POST', body: JSON.stringify(account) }),
  createAdminAccount: (account) =>
    request('/auth/admin-users', { method: 'POST', body: JSON.stringify(account) }),
  getMe: () => request('/auth/me'),
  requestPasswordReset: (email) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  resetPassword: (token, password) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }),
  changeAdminPassword: (current_password, password) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password, password }),
    }),
  getSiteContent: (key) => request(`/content/${encodeURIComponent(key)}`),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  updateSiteContent: (key, content) =>
    request(`/admin/content/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  getBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/bookings${qs ? `?${qs}` : ''}`);
  },
  getBookingDetail: (id) => request(`/bookings/${id}`),
  updateBookingStatus: (id, payload) =>
    request(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updateBookingDetails: (id, payload) =>
    request(`/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getCustomers: (search = '') => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/customers${qs}`);
  },
  getCustomerDetail: (id) => request(`/customers/${id}`),
  createService: (formData) =>
    request('/services', {
      method: 'POST',
      body: formData,
    }),
  updateService: (id, formData) =>
    request(`/services/${id}`, {
      method: 'PUT',
      body: formData,
    }),
  updateServicePricing: (id, payload) =>
    request(`/services/${id}/pricing`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteService: (id) =>
    request(`/services/${id}`, {
      method: 'DELETE',
    }),
  createGalleryItem: (formData) =>
    request('/gallery', {
      method: 'POST',
      body: formData,
    }),
  updateGalleryItem: (id, formData) =>
    request(`/gallery/${id}`, {
      method: 'PUT',
      body: formData,
    }),
  deleteGalleryItem: (id) =>
    request(`/gallery/${id}`, {
      method: 'DELETE',
    }),
  getEnquiries: (status = '') => {
    const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/enquiries${qs}`);
  },
  updateEnquiry: (id, payload) =>
    request(`/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getAdminReviews: (status = '') => {
    const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/admin/reviews${qs}`);
  },
  updateReviewStatus: (id, payload) =>
    request(`/admin/reviews/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(typeof payload === 'string' ? { status: payload } : payload),
    }),
  deleteReview: (id) =>
    request(`/admin/reviews/${id}`, {
      method: 'DELETE',
    }),
  getAdminServiceDesigns: (serviceId = '') => {
    const qs = serviceId ? `?service_id=${encodeURIComponent(serviceId)}` : '';
    return request(`/admin/service-designs${qs}`);
  },
  createServiceDesign: (formData) =>
    request('/admin/service-designs', {
      method: 'POST',
      body: formData,
    }),
  updateServiceDesign: (id, formData) =>
    request(`/admin/service-designs/${id}`, {
      method: 'PUT',
      body: formData,
    }),
  deleteServiceDesign: (id) =>
    request(`/admin/service-designs/${id}`, {
      method: 'DELETE',
    }),
  getAdminDesignCategories: () => request('/admin/service-design-categories'),
  createDesignCategory: (payload) =>
    request('/admin/service-design-categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateDesignCategory: (id, payload) =>
    request(`/admin/service-design-categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDesignCategory: (id) =>
    request(`/admin/service-design-categories/${id}`, { method: 'DELETE' }),
};

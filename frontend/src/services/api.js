const configuredApiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const API_BASE = configuredApiBase.endsWith('/api') ? configuredApiBase : `${configuredApiBase}/api`;

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) {
    const message = (typeof data === 'object' && data?.error) || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  getServices: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/services${qs ? `?${qs}` : ''}`);
  },
  getServiceDetail: (slugOrId) => request(`/services/${encodeURIComponent(slugOrId)}`),
  getGallery: (category = '') => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return request(`/gallery${qs}`);
  },
  getReviews: () => request('/reviews'),
  createReview: (payload) => request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  getSiteContent: (key) => request(`/content/${encodeURIComponent(key)}`),
};

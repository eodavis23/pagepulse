const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (response.status === 401 && !endpoint.startsWith('/auth/')) {
    localStorage.removeItem('token');
    window.location.href = '/login';
    return;
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || 'Request failed');
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),

  searchBooks: (query) => request(`/books/search?q=${encodeURIComponent(query)}`),
  createBook: (data) => request('/books', { method: 'POST', body: JSON.stringify(data) }),

  getReadingLogs: (status, format) => {
    const params = new URLSearchParams();
    if (status) params.set('status_filter', status);
    if (format) params.set('format_filter', format);
    const qs = params.toString();
    return request(`/reading-logs${qs ? `?${qs}` : ''}`);
  },
  createReadingLog: (data) => request('/reading-logs', { method: 'POST', body: JSON.stringify(data) }),
  updateReadingLog: (id, data) => request(`/reading-logs/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteReadingLog: (id) => request(`/reading-logs/${id}`, { method: 'DELETE' }),
};

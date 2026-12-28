/* Small reusable frontend client for the Heal Well Express API. */
(() => {
  const hostedApi = 'https://heal-well-hospital-management-system-production.up.railway.app/api';
  const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  const configuredUrl = window.HMS_API_URL || (localPreview ? 'http://127.0.0.1:5000/api' : hostedApi);
  const offlineDemo = window.location.protocol === 'file:';
  const tokenKey = 'hmsApiToken';

  /* Make an authenticated API request and return its JSON response. */
  async function request(path, options = {}) {
    if (offlineDemo) {
      const error = new Error('The offline demo uses browser storage.');
      error.isNetworkError = true;
      throw error;
    }
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = localStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    let response;
    try { response = await fetch(`${configuredUrl}${path}`, { ...options, headers }); }
    catch (error) { error.isNetworkError = true; throw error; }
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) { const error = new Error(payload.message || 'API request failed.'); error.status = response.status; error.isBackendUnavailable = response.status >= 500; throw error; }
    return payload;
  }

  /* Store or clear the JWT returned by the backend. */
  function setToken(token) { if (token) localStorage.setItem(tokenKey, token); else localStorage.removeItem(tokenKey); }

  /* Test whether the backend can be reached without requiring a login. */
  async function isAvailable() { try { await request('/health'); return true; } catch (error) { return false; } }

  window.HMS_API = { baseUrl: configuredUrl, request, setToken, isAvailable, get: (path) => request(path), post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }), put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }), delete: (path) => request(path, { method: 'DELETE' }) };
})();

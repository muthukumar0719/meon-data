const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'odd-token';

// A production build made without VITE_API_BASE_URL is a "preview": the site and login page
// render, but there is no backend to call yet. Dev builds use the Vite proxy (/api).
export const API_CONFIGURED = import.meta.env.DEV || !!import.meta.env.VITE_API_BASE_URL;
export const BACKEND_NOT_CONNECTED = 'The backend is not connected yet. Sign-in will work once the API is deployed.';

export const tokenStore = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

/** Low-level request. Returns the raw Response for non-JSON callers (e.g. CSV). */
export async function request(path, { method = 'GET', body, query, signal, raw = false } = {}) {
  if (!API_CONFIGURED) throw new ApiError(BACKEND_NOT_CONNECTED, 0);
  const url = new URL(BASE_URL + path, window.location.origin);
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(import.meta.env.DEV
      ? 'Unable to reach the server. Make sure the backend is running on port 5000.'
      : 'Unable to reach the server. Please try again in a moment.', 0);
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try { message = (await res.json()).error?.message || message; } catch { /* non-JSON */ }
    if (res.status === 401 && path !== '/auth/login') onUnauthorized();
    throw new ApiError(message, res.status);
  }
  if (raw) return res;
  return (await res.json()).data;
}

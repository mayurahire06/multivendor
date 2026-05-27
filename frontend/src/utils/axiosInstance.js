
// Base URL for axios and axios instance with interceptors to handle token refresh and error handling.
import axios from "axios";

// ─── In-memory token store (no localStorage) ───────────────────────────────
// AuthContext calls setAuthToken() after login / refresh so the interceptor
// always has the latest access token without touching persistent storage.
let _accessToken = null;

export const setAuthToken = (token) => {
  _accessToken = token;
};

export const getAuthToken = () => _accessToken;
// ────────────────────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  withCredentials: true, // send HttpOnly refresh-token cookie automatically
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — reads token from memory, NOT localStorage
api.interceptors.request.use(
  (config) => {
    if (_accessToken) {
      config.headers["Authorization"] = `Bearer ${_accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — silent token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true; // prevent infinite retry loop
      try {
        const res = await axios.get(
          "http://localhost:8080/api/auth/refresh",
          { withCredentials: true }
        );
        setAuthToken(res.data.accessToken);
        original.headers["Authorization"] = `Bearer ${res.data.accessToken}`;
        return api.request(original); // retry original request with new token
      } catch {
        setAuthToken(null); // refresh failed — clear token
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export default api;

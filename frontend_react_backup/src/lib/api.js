import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API_BASE = `${BACKEND_URL}/api`;

// Public client — no auth header.
export const publicApi = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { "Content-Type": "application/json" }
});

// Admin client — attaches Bearer token from localStorage.
export const adminApi = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { "Content-Type": "application/json" }
});

export const ADMIN_TOKEN_KEY = "yb_admin_token";
export const ADMIN_USER_KEY = "yb_admin_user";

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
      if (!window.location.pathname.startsWith("/control-room/login")) {
        window.location.href = "/control-room/login";
      }
    }
    return Promise.reject(err);
  }
);

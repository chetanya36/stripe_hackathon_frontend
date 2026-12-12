import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = (import.meta.env as any).VITE_API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach auth token from localStorage to every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("invoiceguard_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses - clear token and redirect
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("invoiceguard_token");
      localStorage.removeItem("invoiceguard_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;

export { API_BASE_URL };
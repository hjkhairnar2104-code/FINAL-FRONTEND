import axios from "axios";

// ✅ In dev, use relative paths so Vite proxy handles all API calls.
// In production, set VITE_API_BASE_URL to your deployed backend URL.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || ""), 
  withCredentials: true,
});

if (!import.meta.env.VITE_API_BASE_URL) {
  console.error("❌ ENV NOT LOADED");
}
// 🔐 JWT interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    console.log(`[API-REQ] ${config.method?.toUpperCase()} ${config.url}`, token ? "(TOKEN PRESENT)" : "(MISSING TOKEN)");

    if (token) {
      const authValue = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      console.log(`[API-REQ] Setting Authorization: ${authValue.substring(0, 15)}...`);
      if (config.headers && config.headers.set) {
        config.headers.set('Authorization', authValue);
      } else {
        config.headers.Authorization = authValue;
        config.headers['Authorization'] = authValue;
      }
    } else {
      console.warn("[API-REQ] No token found in localStorage for this request!");
    }

    // Let Axios natively handle FormData bounds
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
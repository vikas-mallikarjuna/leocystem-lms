import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081",
});

// 🔐 Attach JWT token to protected requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // Do NOT attach token for login/signup
    if (token && !config.url?.startsWith("/api/auth")) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 🚨 Handle 401 (Unauthorized) and 403 (Forbidden) errors
api.interceptors.response.use(
  (response) => response,
  (error) => {

    if (error.response) {
      const { status, data } = error.response;

      // 401 - Token expired or invalid
      if (status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        // Only redirect if not already on login page
        if (!window.location.pathname.includes("/login")) {
          window.location.href = "/login";
        }
      }

      // 403 - Access denied (role-based)
      if (status === 403) {
        // Could redirect to unauthorized page or show message
        console.log("Access denied:", data.message);
      }
    }

    return Promise.reject(error);
  }
);

// Helper function to clear auth data
export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
};

// Helper to check if user is logged in
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

// Helper to get user role
export const getUserRole = () => {
  return localStorage.getItem("role");
};

export default api;
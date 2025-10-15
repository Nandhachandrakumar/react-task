import axios from "axios";

const api = axios.create({
  baseURL: "https://v-consult.api-fv.com/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request interceptor → adds token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor → handles errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    if (status === 401 && !originalRequest._retry) {
      console.warn("Access token expired — attempting refresh...");
      const refreshToken = localStorage.getItem("refreshToken");

      if (refreshToken) {
        try {
          originalRequest._retry = true;
          const res = await axios.post(
            "https://v-consult.api-fv.com/api/auth/refresh-token",
            { token: refreshToken }
          );

          const newAccessToken = res.data.data.accessToken;
          localStorage.setItem("accessToken", newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          alert("Session expired. Please log in again.");
          window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
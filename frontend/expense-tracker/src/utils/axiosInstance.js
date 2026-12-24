import axios from "axios";
import { BASE_URL, API_PATHS } from "./apiPaths";

let unauthorizedHandler = null;
let isRefreshing = false;
let failedQueue = [];

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
};

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (status === 401 && originalRequest) {
      const requestUrl = originalRequest.url || "";
      const isAuthEndpoint =
        requestUrl.includes(API_PATHS.AUTH.LOGIN) ||
        requestUrl.includes(API_PATHS.AUTH.REGISTER) ||
        requestUrl.includes(API_PATHS.AUTH.REFRESH);

      if (isAuthEndpoint || originalRequest._retry) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return axiosInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await axios.post(
          `${BASE_URL}${API_PATHS.AUTH.REFRESH}`,
          {},
          { withCredentials: true, timeout: 5000 },
        );
        const newToken = refreshRes.data?.token;
        if (newToken) {
          localStorage.setItem("token", newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken);
          return axiosInstance(originalRequest);
        }
        throw new Error("No token returned from refresh");
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("token");
        if (
          typeof unauthorizedHandler === "function" &&
          window.location.pathname !== "/login" &&
          window.location.pathname !== "/signup"
        ) {
          unauthorizedHandler();
        }
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    if (status === 500) {
      console.error("Server error. Please try again later.");
    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout. Please try again.");
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;

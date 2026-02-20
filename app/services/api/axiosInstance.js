import axios from 'axios';
import { tokenStorage } from '../storage/tokenStorage';
import { API_CONFIG, AUTH_ENDPOINTS } from '../../constants/apiEndpoints';

// Base API URL
const BASE_URL = __DEV__
  ? API_CONFIG.DEV_BASE_URL
  : API_CONFIG.PROD_BASE_URL;

// Helper to join URL correctly and avoid double slashes
const joinUrl = (base, path) => {
  const url = `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
  // Replace double slashes (excluding protocol ://) with a single slash
  return url.replace(/([^:]\/)\/+/g, "$1");
};

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    // We removed the default 'Content-Type': 'application/json' here.
    // Axios will automatically set it based on the request body (FormData vs Object).
  },
  withCredentials: true,
});

// Flag to prevent multiple refresh token requests
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Request Interceptor
 * Adds authorization token to requests
 */
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await tokenStorage.getToken();
    const sessionId = await tokenStorage.getSessionId();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (sessionId) {
      config.headers['X-Session-ID'] = sessionId;
    }

    // React Native specific: FormData validation
    const isFormData = config.data instanceof FormData ||
      (config.data && typeof config.data === 'object' && (config.data._parts || config.data instanceof FormData));

    if (isFormData) {
      console.log(">>> Axios Interceptor: Detected FormData/Multipart request");

      // Force remove any manually set Content-Type to let the browser/native layer handle it
      if (config.headers['Content-Type']) {
        console.log(">>> Removing existing Content-Type:", config.headers['Content-Type']);
        delete config.headers['Content-Type'];
      }
      if (config.headers['content-type']) {
        delete config.headers['content-type'];
      }
    } else if (config.data && !config.headers['Content-Type'] && !config.headers['content-type']) {
      // If it's not FormData but has data, default to application/json
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles token refresh on 401 errors
 */
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If error is not 401 or request has already been retried, reject
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // If already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        })
        .catch(err => {
          return Promise.reject(err);
        });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Attempt to refresh token
      const refreshUrl = joinUrl(BASE_URL, AUTH_ENDPOINTS.REFRESH_TOKEN);
      console.log(">>> Attempting token refresh at:", refreshUrl);

      const response = await axios.post(
        refreshUrl,
        {},
        {
          withCredentials: true, // Send refresh token cookie
        }
      );

      console.log("<<< Refresh Token Response:", response.data);

      const { accessToken, sessionId } = response.data;

      // Save new tokens
      await tokenStorage.saveToken(accessToken);
      await tokenStorage.saveSessionId(sessionId);

      // Update failed requests with new token
      processQueue(null, accessToken);

      // Retry original request with new token
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      console.error("!!! Refresh Token Error:", refreshError.response?.data || refreshError.message);
      // Refresh failed - clear tokens and redirect to login
      processQueue(refreshError, null);
      await tokenStorage.clearAll();

      // You can dispatch a logout action here if needed
      // store.dispatch(logout());

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
export { BASE_URL };

import axios from 'axios';
import { tokenStorage } from '../storage/tokenStorage';
import { API_CONFIG } from '../../constants/apiEndpoints';

// Base API URL
const BASE_URL = __DEV__ 
  ? API_CONFIG.DEV_BASE_URL
  : API_CONFIG.PROD_BASE_URL;

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important: Send cookies with requests (for refresh token)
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
      const response = await axios.post(
        `${BASE_URL}/auth/refresh-token`,
        {},
        {
          withCredentials: true, // Send refresh token cookie
        }
      );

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

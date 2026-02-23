import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'react-hot-toast';
import { API_BASE_URL as configApiUrl } from './config';

// Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  code?: string;
  errors?: Array<{
    field: string;
    message: string;
    value?: any;
  }>;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Extract orders array and pagination from API list responses.
 * Handles: { data: { orders, pagination } }, { orders, pagination }, or raw array.
 */
export function parseOrdersListResponse(response: any): { orders: any[]; pagination?: { page: number; limit: number; total: number; totalPages: number } } {
  if (!response) return { orders: [] };
  const body = response;
  const inner = body?.data ?? body;
  const orders = Array.isArray(inner?.orders)
    ? inner.orders
    : Array.isArray(inner)
      ? inner
      : Array.isArray(body?.orders)
        ? body.orders
        : [];
  const pagination = inner?.pagination ?? body?.pagination;
  return { orders, pagination };
}

// API Configuration
const API_HOST = process.env.NEXT_PUBLIC_API_HOST || 'localhost';
const API_PORT = process.env.NEXT_PUBLIC_API_PORT || '3001';
const API_PROTOCOL = process.env.NEXT_PUBLIC_API_PROTOCOL || 'http';
const API_VERSION = process.env.NEXT_PUBLIC_API_VERSION || 'v1';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || `${API_PROTOCOL}://${API_HOST}:${API_PORT}/api/${API_VERSION}`;
const API_TIMEOUT = parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '10000');

// Token management
const TOKEN_KEY = process.env.NEXT_PUBLIC_JWT_STORAGE_KEY || 'pm_access_token';
const REFRESH_TOKEN_KEY = process.env.NEXT_PUBLIC_REFRESH_TOKEN_KEY || 'pm_refresh_token';

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  // FIX-03: Store access token in memory only (not localStorage)
  private accessToken: string | null = null;
  private failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // Include cookies in requests
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

         const isDev = process.env.NODE_ENV !== 'production';
        if (true) { // Always log as per user request, or condition on isDev
          console.groupCollapsed(`🚀 Request: [${config.method?.toUpperCase()}] ${config.url}`);
          console.log('URL:', config.baseURL ? `${config.baseURL}${config.url}` : config.url);
          console.log('Headers:', config.headers);
          if (config.params) console.log('Params:', config.params);
          if (config.data) console.log('Body:', config.data);
          console.groupEnd();
        }

        // Request logging in development only (avoid leaking data in production)
        if (process.env.NODE_ENV === 'development') {
          console.groupCollapsed(`🚀 Request: [${config.method?.toUpperCase()}] ${config.url}`);
          console.log('URL:', config.baseURL ? `${config.baseURL}${config.url}` : config.url);
          if (config.params) console.log('Params:', config.params);
          if (config.data && !(config.url || '').includes('/auth/login')) console.log('Body:', config.data);
          console.groupEnd();
        }

        return config;
      },
      (error) => {
        if (process.env.NODE_ENV === 'development') {
          console.error('❌ Request Error:', error);
        }
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        if (process.env.NODE_ENV === 'development') {
          const { config } = response;
          console.groupCollapsed(`✅ Response: [${response.status}] ${config.url}`);
          console.log('Data:', response.data);
          console.groupEnd();
        }
        return response;
      },
      async (error) => {
        const originalRequest = error.config;

        // FIX-20: Retry on network errors (no response) with exponential backoff
        if (!error.response && originalRequest && !originalRequest._retryCount) {
          originalRequest._retryCount = 0;
        }
        if (!error.response && originalRequest && originalRequest._retryCount < 2) {
          originalRequest._retryCount++;
          const delay = Math.pow(2, originalRequest._retryCount) * 500; // 1s, 2s
          if (process.env.NODE_ENV === 'development') {
            console.log(`🔄 Retry ${originalRequest._retryCount}/2 after ${delay}ms: ${originalRequest.url}`);
          }
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.client(originalRequest);
        }

        if (process.env.NODE_ENV === 'development') {
          console.groupCollapsed(`🚨 API Error: ${error.message} (${originalRequest?.url})`);
          if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Data:', error.response.data);
          } else {
            console.log('Error:', error.message);
          }
          console.groupEnd();
        }

        // Handle 401 Unauthorized errors
        if (error.response?.status === 401 && !originalRequest._retry) {
          // Don't attempt to refresh token if the error came from the login endpoint itself
          if (originalRequest.url?.includes('/auth/login') ||
            originalRequest.url?.includes('/auth/refresh') ||
            originalRequest.url?.includes('/auth/logout')) {
            return Promise.reject(error);
          }

          if (originalRequest.url?.includes('/cart') && !apiClient.isAuthenticated()) {
            // For guest users trying to access cart endpoints, return empty cart instead of redirecting
            if (process.env.NODE_ENV === 'development') {
              console.log('Guest user accessing cart endpoint - returning empty response');
            }
            return Promise.resolve({
              data: {
                success: true,
                message: 'Guest cart',
                data: {
                  cart: null,
                  items: [],
                  summary: {
                    itemCount: 0,
                    subtotal: 0,
                    estimatedTax: 0,
                    estimatedShipping: 0,
                    estimatedTotal: 0
                  }
                }
              }
            });
          }

          const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
          const isOnLoginPage = currentPath === '/login' || currentPath === '/auth/login' || currentPath === '/register';

          if (isOnLoginPage) {
            return Promise.reject(error);
          }

          // Don't redirect for sell pages - let the frontend handle it
          const isOnSellPage = currentPath.includes('/sell/request');

          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.client(originalRequest);
            }).catch((err) => {
              return Promise.reject(err);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const newToken = await this.refreshToken();
            this.processQueue(null, newToken);
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError, null);
            this.clearTokens();

            // Don't automatically redirect for sell pages
            if (!isOnSellPage && typeof window !== 'undefined' && !isOnLoginPage) {
              const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
              // Show toast and redirect
              toast.error('Session expired. Please login again.');
              setTimeout(() => {
                window.location.href = `/login?returnUrl=${returnUrl}`;
              }, 1500);
            }

            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        // Handle other errors
        this.handleApiError(error);
        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any, token: string | null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });

    this.failedQueue = [];
  }

  private toastTimeout: NodeJS.Timeout | null = null;
  private lastToast: string = '';
  private handleApiError(error: any) {
    let message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    // Debounce repeated toasts
    if (this.lastToast === message && this.toastTimeout) return;
    toast.error(message);
    this.lastToast = message;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.lastToast = '';
    }, 3000);
  }

  // Token management methods
  // FIX-03: Read token from memory instead of localStorage
  getAccessToken(): string | null {
    return this.accessToken;
  }

  getRefreshToken(): string | null {
    // Refresh token is managed via httpOnly cookie, not stored client-side
    return null;
  }

  // FIX-03: Store access token in memory only
  setTokens(accessToken: string, _refreshToken: string) {
    this.accessToken = accessToken;
  }

  // FIX-03: Clear in-memory token
  clearTokens() {
    this.accessToken = null;
  }

  async refreshToken(): Promise<string> {
    try {
      // The refresh token should be in HTTP-only cookie, so we don't need to send it
      const response = await axios.post(`${API_BASE_URL}/auth/refresh`,
        {}, // Empty body since token is in cookie
        {
          withCredentials: true, // Include cookies
        }
      );

      // Backend returns: { success, message, data: { accessToken } }
      const { accessToken } = response.data.data || {};

      if (!accessToken) {
        throw new Error('Failed to refresh token');
      }

      // FIX-03: Update access token in memory only
      this.accessToken = accessToken;

      return accessToken;
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  }

  // HTTP methods
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // If data is FormData, don't set Content-Type - let axios set it with boundary
    const finalConfig = data instanceof FormData
      ? { ...config, headers: { ...config?.headers } } // Remove Content-Type if present
      : config;
    const response = await this.client.post<ApiResponse<T>>(url, data, finalConfig);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  async uploadFile(url: string, file: File, onProgress?: (progress: number) => void): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

// Export default instance
export default apiClient;
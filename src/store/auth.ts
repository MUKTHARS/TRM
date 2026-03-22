import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserRole } from '@/types';
import { apiClient } from '@/lib/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /** Persisted so we can restore apiClient token after refresh (needed for add-to-cart / API calls). */
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    addressLine1?: string;
    addressLine2?: string;
    zipCode?: string;
  }) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  resendOTP: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;

  // Utility methods
  hasRole: (role: UserRole) => boolean;
  hasAnyRole: (roles: UserRole[]) => boolean;
  isAdmin: () => boolean;
  isCustomer: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      isLoading: false,
      error: null,

      login: async (email: string, password: string, rememberMe = false) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post('/auth/login', {
            email,
            password,
            rememberMe,
          });

          const data = response?.data ?? response;
          const inner = data?.data ?? data;
          const user = inner?.user ?? data?.user;
          const accessToken = inner?.accessToken ?? data?.accessToken;

          if (!user || !accessToken) {
            throw new Error('Invalid response from server');
          }

          apiClient.setTokens(accessToken, '');
          set({
            user,
            isAuthenticated: true,
            accessToken,
            isLoading: false,
            error: null,
          });

          // Identify the logged-in user to the Saple bot
          if (typeof window !== 'undefined' && (window as any).sapleBot) {
            (window as any).sapleBot('identify', { customer_id: user.email });
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Login failed';
          set({
            isLoading: false,
            error: errorMessage,
          });
          // Throw the original error so the UI component can access response data (like codes)
          throw error;
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post('/auth/register', data);

          // apiClient.post returns the full response: { success, message, data: { user, requiresEmailVerification } }
          const responseData = response.data || {};
          const { user, requiresEmailVerification, accessToken } = responseData;

          if (!user) {
            throw new Error('Invalid response from server');
          }

          // If email verification is required, don't set tokens yet
          if (requiresEmailVerification) {
            set({
              user,
              isAuthenticated: false, // Not authenticated until email verified
              isLoading: false,
              error: null,
            });
            // Throw special error to indicate OTP verification needed
            const verificationError: any = new Error('Email verification required');
            verificationError.requiresEmailVerification = true;
            verificationError.email = user.email;
            throw verificationError;
          }

          if (accessToken) {
            apiClient.setTokens(accessToken, '');
            set({
              user,
              isAuthenticated: true,
              accessToken,
              isLoading: false,
              error: null,
            });
          }
        } catch (error: any) {
          // If it's a verification required error, re-throw it
          if (error.requiresEmailVerification) {
            set({ isLoading: false, error: null });
            throw error;
          }

          const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
          set({
            isLoading: false,
            error: errorMessage,
          });
          throw error;
        }
      },

      verifyOTP: async (email: string, otp: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post('/auth/verify-otp', { email, otp });

          const data = response?.data ?? response;
          const inner = data?.data ?? data;
          const user = inner?.user ?? data?.user;
          const accessToken = inner?.accessToken ?? data?.accessToken;

          if (!user || !accessToken) {
            throw new Error('Invalid response from server');
          }

          apiClient.setTokens(accessToken, '');
          set({
            user,
            isAuthenticated: true,
            accessToken,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'OTP verification failed';
          set({
            isLoading: false,
            error: errorMessage,
          });
          throw error;
        }
      },

      resendOTP: async (email: string) => {
        set({ isLoading: true, error: null });

        try {
          await apiClient.post('/auth/resend-otp', { email });
          set({ isLoading: false, error: null });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to resend OTP';
          set({
            isLoading: false,
            error: errorMessage,
          });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });

        try {
          await apiClient.post('/auth/logout');
        } catch (error) {
          // Continue with logout even if API call fails
          console.error('Logout API call failed:', error);
        } finally {
          apiClient.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
            accessToken: null,
            isLoading: false,
            error: null,
          });
        }
      },

      refreshUser: async () => {
        if (!apiClient.isAuthenticated()) {
          return;
        }

        set({ isLoading: true });

        try {
          const response = await apiClient.get('/auth/me');
          const user = response.data?.data?.user || response.data?.user;

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          apiClient.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
            accessToken: null,
            isLoading: false,
            error: null,
          });
        }
      },

      clearError: () => {
        set({ error: null });
      },

      updateProfile: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.put('/users/profile', data);
          const updatedUser = response.data.profile;

          set({
            user: updatedUser,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Profile update failed',
          });
          throw error;
        }
      },

      // Utility methods
      hasRole: (role: UserRole) => {
        const user = get().user;
        return !!user?.roles?.includes(role);
      },

      hasAnyRole: (roles: UserRole[]) => {
        const user = get().user;
        return !!roles.find(role => user?.roles?.includes(role));
      },

      isAdmin: () => {
        const user = get().user;
        return !!user?.roles?.some(r => r === UserRole.ADMIN || r === UserRole.MANAGER);
      },

      isCustomer: () => {
        const user = get().user;
        return !!user?.roles?.includes(UserRole.CUSTOMER);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
      }),
      skipHydration: true,
    }
  )
);
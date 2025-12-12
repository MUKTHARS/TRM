import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserRole } from '@/types';
import { apiClient } from '@/lib/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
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

          const { user, accessToken, refreshToken } = response.data;
          
          // Store tokens
          apiClient.setTokens(accessToken, refreshToken);
          
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Login failed',
          });
          throw error;
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await apiClient.post('/auth/register', data);
          
          const { user, accessToken, refreshToken } = response.data;
          
          // Store tokens
          apiClient.setTokens(accessToken, refreshToken);
          
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Registration failed',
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
          // Clear tokens and state
          apiClient.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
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
          const user = response.data.user;
          
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          // If refresh fails, logout user
          apiClient.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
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
      }),
      skipHydration: true,
    }
  )
);
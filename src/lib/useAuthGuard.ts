"use client";

import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UserRole } from '@/types';

/**
 * Auth guard hook for protecting routes
 * @param roles - Optional array of roles that are allowed to access the route
 * @returns Object with user, isAuthenticated, and isAuthorized flags
 */
export function useAuthGuard(roles?: UserRole[]) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Wait for auth state to be loaded
    if (isLoading) {
      return;
    }

    // Check if user is authenticated
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    // Check if user has required role
    if (roles && user) {
      const hasRequiredRole = roles.some(role => user.roles?.includes(role));
      if (!hasRequiredRole) {
        router.replace('/unauthorized');
        return;
      }
    }

    setIsChecking(false);
  }, [isAuthenticated, isLoading, user, roles, router]);

  return {
    user,
    isAuthenticated,
    isAuthorized: !isChecking && isAuthenticated,
    isChecking: isLoading || isChecking,
  };
}

"use client";

import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { UserRole } from '@/types';

export function useAuthGuard(roles?: UserRole[]) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    } else if (roles && user && !roles.some(role => user.roles?.includes(role as UserRole))) {
      router.replace('/'); // Redirect unauthorized users
    }
  }, [isAuthenticated, isLoading, user, roles, router]);
}

'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { useRouter, usePathname } from 'next/navigation';
import { UserRole } from '@/types';

interface AuthProviderProps {
    children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const { user, isAuthenticated, isLoading } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // If not authenticated, do nothing (let the page handle/redirect or show public content)
        if (!isAuthenticated || !user) {
            return;
        }

        // Role-based redirection logic on login/initial load
        // This logic should ideally only run when specifically needed, 
        // e.g., if user is on login page BUT is authenticated, redirect them out.
        if (pathname === '/login' || pathname === '/register') {
            if (user.roles.includes(UserRole.STAFF)) {
                router.push('/dashboard/orders');
            } else if (user.roles.some(role => [UserRole.ADMIN, UserRole.MANAGER].includes(role))) {
                router.push('/dashboard');
            } else if (user.roles.includes(UserRole.CUSTOMER)) {
                router.push('/account/dashboard');
            }
        }
    }, [isAuthenticated, user, pathname, router]);

    return <>{children}</>;
}

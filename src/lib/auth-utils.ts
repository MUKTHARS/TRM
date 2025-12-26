import { User, UserRole } from '@/types';

/**
 * Get the appropriate dashboard route based on user role
 * Priority order: ADMIN > MANAGER > STAFF > CUSTOMER
 */
export function getDashboardRoute(user: User | null): string {
    if (!user || !user.roles || user.roles.length === 0) {
        return '/account/dashboard'; // Default fallback
    }

    // Priority order: ADMIN > MANAGER > STAFF > CUSTOMER
    if (user.roles.includes(UserRole.ADMIN)) {
        return '/dashboard'; // Admin dashboard
    }

    if (user.roles.includes(UserRole.MANAGER)) {
        return '/dashboard'; // Manager uses same dashboard as admin
    }

    if (user.roles.includes(UserRole.STAFF)) {
        return '/dashboard/staff'; // Staff dashboard
    }

    if (user.roles.includes(UserRole.CUSTOMER)) {
        return '/account/dashboard'; // Customer dashboard
    }

    // Fallback for any other case
    return '/account/dashboard';
}

/**
 * Get a personalized welcome message based on user role
 */
export function getWelcomeMessage(user: User | null): string {
    if (!user) return 'Welcome back!';

    const firstName = user.firstName || 'User';

    if (user.roles?.includes(UserRole.ADMIN)) {
        return `Welcome back, Admin ${firstName}!`;
    }

    if (user.roles?.includes(UserRole.MANAGER)) {
        return `Welcome back, Manager ${firstName}!`;
    }

    if (user.roles?.includes(UserRole.STAFF)) {
        return `Welcome back, ${firstName}!`;
    }

    return `Welcome back, ${firstName}!`;
}

/**
 * Check if user has permission to access a specific route
 */
export function canAccessRoute(user: User | null, requiredRoles: UserRole[]): boolean {
    if (!user || !user.roles || user.roles.length === 0) {
        return false;
    }

    return requiredRoles.some(role => user.roles.includes(role));
}

/**
 * Get the login redirect path (used after successful login)
 * This function can also handle redirect query parameters
 */
export function getLoginRedirectPath(user: User | null, redirectParam?: string): string {
    // If there's a redirect parameter and user has access, use it
    if (redirectParam && user) {
        // Validate the redirect path (prevent open redirects)
        if (redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
            return redirectParam;
        }
    }

    // Otherwise, use role-based dashboard
    return getDashboardRoute(user);
}

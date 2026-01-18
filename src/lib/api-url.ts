/**
 * API URL Helper
 * 
 * This utility ensures all API calls use the correct backend URL from environment variables.
 * Use this helper instead of hardcoding '/api/...' paths.
 */

const API_HOST = process.env.NEXT_PUBLIC_API_HOST || 'localhost';
const API_PORT = process.env.NEXT_PUBLIC_API_PORT || '3001';
const API_PROTOCOL = process.env.NEXT_PUBLIC_API_PROTOCOL || 'http';
const API_VERSION = process.env.NEXT_PUBLIC_API_VERSION || 'v1';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || `${API_PROTOCOL}://${API_HOST}:${API_PORT}/api/${API_VERSION}`;

/**
 * Constructs a full API URL from a relative path
 * @param path - The API path (e.g., '/users', '/orders/123')
 * @returns Full API URL
 */
export function getApiUrl(path: string): string {
    // Remove leading slash if present to avoid double slashes
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;

    // If path already starts with 'api/v1', remove it since API_BASE_URL includes it
    const finalPath = cleanPath.startsWith('api/v1/')
        ? cleanPath.replace('api/v1/', '')
        : cleanPath;

    return `${API_BASE_URL}/${finalPath}`;
}

/**
 * Get the base API URL
 * @returns The configured API base URL
 */
export function getBaseApiUrl(): string {
    return API_BASE_URL;
}

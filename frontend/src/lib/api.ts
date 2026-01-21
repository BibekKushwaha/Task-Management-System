import { getAccessToken, refreshAccessToken, clearTokens } from './auth';


interface FetchOptions extends RequestInit {
    skipAuth?: boolean;
}

//API client with automatic token refresh on 401 errors
export async function apiFetch<T>(
    endpoint: string,
    options: FetchOptions = {}
): Promise<T> {
    const { skipAuth = false, ...fetchOptions } = options;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
    };

    // Add auth header if not skipped
    if (!skipAuth) {
        const token = getAccessToken();
        if (token) {
            (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}`, {
        ...fetchOptions,
        headers,
        credentials: 'include',
    });

    // Handle 401 - try to refresh token
    if (response.status === 401 && !skipAuth) {
        try {
            await refreshAccessToken();

            // Retry the request with new token
            const newToken = getAccessToken();
            if (newToken) {
                (headers as Record<string, string>)['Authorization'] = `Bearer ${newToken}`;
            }

            const retryResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}`, {
                ...fetchOptions,
                headers,
                credentials: 'include',
            });

            if (!retryResponse.ok) {
                const errorData = await retryResponse.json().catch(() => ({}));
                throw new Error(errorData.message || 'Request failed after token refresh');
            }

            return retryResponse.json();
        } catch {
            // Refresh failed - clear token and redirect to login
            clearTokens();
            if (typeof window !== 'undefined') {
                window.location.href = '/auth/login';
            }
            throw new Error('Session expired. Please log in again.');
        }
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Request failed');
    }

    // Handle empty responses (like DELETE)
    const text = await response.text();
    if (!text) {
        return {} as T;
    }

    return JSON.parse(text);
}

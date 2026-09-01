import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { clearAccessToken, setAccessToken } from './auth';

const API_URL =
    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) || 'http://127.0.0.1:8080';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true, // send the httpOnly refresh cookie
});

// Avoid a thundering herd: only refresh once per concurrent 401.
let refreshing: Promise<string | null> | null = null;

async function refreshOnce(): Promise<string | null> {
    if (refreshing) return refreshing;
    refreshing = (async () => {
        try {
            // Use a raw fetch so the axios interceptor doesn't recurse.
            const res = await fetch(`${API_URL}/api/auth/refresh`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            });
            if (!res.ok) return null;
            const data = (await res.json()) as {
                access_token: string;
                expires_in: number;
            };
            setAccessToken(data.access_token, data.expires_in);
            return data.access_token;
        } catch {
            return null;
        } finally {
            // Allow subsequent 401s to refresh again after this completes.
            setTimeout(() => {
                refreshing = null;
            }, 0);
        }
    })();
    return refreshing;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
        // We deliberately use a synchronous import here to avoid a cycle.
        // The token getter reads from an in-memory store.
        const token = (window as { __sentrixToken?: string | null }).__sentrixToken ?? null;
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        const original = error.config as InternalAxiosRequestConfig & {
            _retry?: boolean;
        };
        if (error.response?.status === 401 && original && !original._retry) {
            original._retry = true;
            const newToken = await refreshOnce();
            if (newToken && original.headers) {
                original.headers.Authorization = `Bearer ${newToken}`;
                return api.request(original);
            }
            clearAccessToken();
            if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Keep an in-memory token mirrored to `window.__sentrixToken` so the request
// interceptor can read it without an import cycle.
import { getAccessToken as _get } from './auth';
if (typeof window !== 'undefined') {
    setInterval(() => {
        (window as { __sentrixToken?: string | null }).__sentrixToken = _get();
    }, 200);
}

export default api;

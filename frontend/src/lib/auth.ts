// In-memory access token storage. Survives navigation but NOT page refreshes.
// On refresh, the app calls /api/auth/refresh (the browser auto-sends the
// httpOnly refresh cookie) to get a new access token transparently.

let accessToken: string | null = null;
let expiresAt: number | null = null;

export const setAccessToken = (token: string, expiresInSec: number) => {
    accessToken = token;
    expiresAt = Date.now() + expiresInSec * 1000;
};

export const getAccessToken = (): string | null => {
    if (!accessToken) return null;
    if (expiresAt && Date.now() > expiresAt) {
        accessToken = null;
        expiresAt = null;
        return null;
    }
    return accessToken;
};

export const clearAccessToken = () => {
    accessToken = null;
    expiresAt = null;
};

export const isAuthenticated = (): boolean => getAccessToken() !== null;

// Logout: tell the server to revoke the refresh cookie, then clear state.
export const logout = async () => {
    try {
        await fetch(
            (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ||
                'http://127.0.0.1:8080',
            {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            }
        );
    } catch {
        // network errors are fine — we still clear local state
    }
    clearAccessToken();
    if (typeof window !== 'undefined') {
        window.location.href = '/login';
    }
};

export interface AuthUser {
    id: string;
    username: string;
    email: string;
    role: string;
    email_verified: boolean;
    created_at: string;
    last_login_at: string | null;
}

export interface AuthSuccess {
    access_token: string;
    token_type: string;
    expires_in: number;
    user: AuthUser;
}

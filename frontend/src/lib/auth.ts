export const setToken = (token: string) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('sentrix_token', token);
    }
};

export const getToken = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('sentrix_token');
    }
    return null;
};

export const logout = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('sentrix_token');
        window.location.href = '/login';
    }
};

export const isAuthenticated = () => {
    return !!getToken();
};

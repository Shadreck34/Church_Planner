// Dynamic API base supports both local dev and Render
const API_BASE = (function() {
    const origin = window.location.origin;
    // If running from file:// or static hosting, default to localhost
    if (origin.startsWith('file:')) return 'http://127.0.0.1:5000';
    return origin;
})();

const AuthService = {
    getToken() { return localStorage.getItem('accessToken'); },
    async login(email, password) {
        const res = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (!res.ok) throw new Error((await res.json()).message || 'Login failed');
        const data = await res.json();
        this.setAuthData(data);
        return data;
    },
    async register(email, password, name) {
        const res = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        });
        if (!res.ok) throw new Error((await res.json()).message || 'Registration failed');
        const data = await res.json();
        this.setAuthData(data);
        return data;
    },
    setAuthData(data) { localStorage.setItem('accessToken', data.access_token); localStorage.setItem('refreshToken', data.refresh_token); localStorage.setItem('user', JSON.stringify(data.user)); },
    clearAuthData() { localStorage.removeItem('accessToken'); localStorage.removeItem('refreshToken'); localStorage.removeItem('user'); },
    getCurrentUser() { const user = localStorage.getItem('user'); return user ? JSON.parse(user) : null; },
    getAuthHeader() { const token = localStorage.getItem('accessToken'); return token ? { 'Authorization': `Bearer ${token}` } : {}; },
    isAuthenticated() { return !!localStorage.getItem('accessToken'); },
    hasRole(requiredRole) { const user = this.getCurrentUser(); if (!user) return false; const roleHierarchy = { 'superadmin': 4, 'admin': 3, 'planner': 2, 'viewer': 1 }; return roleHierarchy[user.role] >= roleHierarchy[requiredRole]; },
    getUserRole() { const user = this.getCurrentUser(); return user ? user.role : null; },
    logout() { this.clearAuthData(); window.location.href = '/login.html'; }
};

// Expose basic functions; for full behavior copy the original auth.js into this file.
window.AuthService = AuthService;
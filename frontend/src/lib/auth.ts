type LoginResponse = {
    message: string;
    accessToken: string;
    refreshToken: string;
};

type RegisterResponse = {
    message: string;
    accessToken: string;
    refreshToken: string;
};

const TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

const getStoredToken = (): string | null => {
    if (typeof window !== "undefined") {
        return localStorage.getItem(TOKEN_KEY);
    }
    return null;
};

const getStoredRefreshToken = (): string | null => {
    if (typeof window !== "undefined") {
        return localStorage.getItem(REFRESH_TOKEN_KEY);
    }
    return null;
};

let accessToken: string | null = getStoredToken();
let refreshToken: string | null = getStoredRefreshToken();

export const setAccessToken = (token: string) => {
    accessToken = token;
    if (typeof window !== "undefined") {
        localStorage.setItem(TOKEN_KEY, token);
    }
};

export const setRefreshToken = (token: string) => {
    refreshToken = token;
    if (typeof window !== "undefined") {
        localStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
};

export const getAccessToken = () => {
    if (!accessToken && typeof window !== "undefined") {
        accessToken = localStorage.getItem(TOKEN_KEY);
    }
    return accessToken;
};

export const getRefreshToken = () => {
    if (!refreshToken && typeof window !== "undefined") {
        refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    }
    return refreshToken;
};

export const clearTokens = () => {
    accessToken = null;
    refreshToken = null;
    if (typeof window !== "undefined") {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
};

export const isAuthenticated = (): boolean => {
    return !!getAccessToken();
};

export const logout = () => {
    clearTokens();
};

export async function login(email: string, password: string): Promise<void> {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
        throw new Error("Invalid credentials");
    }

    const data: LoginResponse = await res.json();
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
}

export async function register(email: string, password: string): Promise<void> {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
        throw new Error("Registration failed");
    }

    const data: RegisterResponse = await res.json();
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
}

export async function refreshAccessToken(): Promise<void> {
    const storedRefreshToken = getRefreshToken();

    if (!storedRefreshToken) {
        throw new Error("No refresh token available");
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ refreshToken: storedRefreshToken }),
    });

    if (!res.ok) {
        clearTokens();
        throw new Error("Session expired");
    }

    const data = await res.json();
    setAccessToken(data.accessToken);
}

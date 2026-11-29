export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    refreshToken: string;
    name: string;
    role: string;
}

export interface RefreshRequest {
    refreshToken: string;
}
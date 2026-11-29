import { Injectable } from '@angular/core';

const ACCESS_TOKEN_KEY = 'attendance_access_token';
const REFRESH_TOKEN_KEY = 'attendance_refresh_token';
const USER_ROLE_KEY = 'attendance_user_role';
const USER_NAME_KEY = 'attendance_user_name';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
    getAccessToken(): string | null {
        return localStorage.getItem(ACCESS_TOKEN_KEY);
    }

    getRefreshToken(): string | null {
        return localStorage.getItem(REFRESH_TOKEN_KEY);
    }

    getUserRole(): string | null {
        return localStorage.getItem(USER_ROLE_KEY);
    }

    getUserName(): string | null {
        return localStorage.getItem(USER_NAME_KEY);
    }

    setSession(accessToken: string, refreshToken: string, role: string, name: string): void {
        localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        localStorage.setItem(USER_ROLE_KEY, role);
        localStorage.setItem(USER_NAME_KEY, name);
    }

    clear(): void {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_ROLE_KEY);
        localStorage.removeItem(USER_NAME_KEY);
    }

    isLoggedIn(): boolean {
        return !!this.getAccessToken();
    }

    getEmployeeId(): string | null {
        const token = this.getAccessToken();
        if (!token) return null;
        try {
            const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return payload['nameid']
                ?? payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
                ?? null;
        } catch {
            return null;
        }
    }
}
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { LoginRequest, LoginResponse, RefreshRequest } from '../models/auth.model';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly baseUrl = `${environment.apiUrl}/Auth`;

    constructor(
        private http: HttpClient,
        private tokenStorage: TokenStorageService,
        private router: Router
    ) { }

    login(request: LoginRequest): Observable<ApiResponse<LoginResponse>> {
        return this.http.post<ApiResponse<LoginResponse>>(`${this.baseUrl}/login`, request).pipe(
            tap((response) => {
                if (response.success && response.data) {
                    this.tokenStorage.setSession(
                        response.data.token,
                        response.data.refreshToken,
                        response.data.role,
                        response.data.name
                    );
                }
            })
        );
    }

    refresh(): Observable<ApiResponse<LoginResponse>> {
        const refreshToken = this.tokenStorage.getRefreshToken() ?? '';
        const request: RefreshRequest = { refreshToken };

        return this.http.post<ApiResponse<LoginResponse>>(`${this.baseUrl}/refresh`, request).pipe(
            tap((response) => {
                if (response.success && response.data) {
                    this.tokenStorage.setSession(
                        response.data.token,
                        response.data.refreshToken,
                        response.data.role,
                        response.data.name
                    );
                }
            })
        );
    }

    logout(): void {
        const refreshToken = this.tokenStorage.getRefreshToken();

        if (refreshToken) {
            this.http.post(`${this.baseUrl}/logout`, { refreshToken }).subscribe({
                complete: () => this.completeLogout(),
                error: () => this.completeLogout()
            });
        } else {
            this.completeLogout();
        }
    }

    private completeLogout(): void {
        this.tokenStorage.clear();
        this.router.navigate(['/login']);
    }

    isLoggedIn(): boolean {
        return this.tokenStorage.isLoggedIn();
    }

    hasRole(...roles: string[]): boolean {
        const role = this.tokenStorage.getUserRole();
        return !!role && roles.includes(role);
    }
}
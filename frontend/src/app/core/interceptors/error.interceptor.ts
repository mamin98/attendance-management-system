import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { TokenStorageService } from '../services/token-storage.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const tokenStorage = inject(TokenStorageService);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            const isAuthRoute = req.url.includes('/Auth/login') || req.url.includes('/Auth/refresh');

            if (error.status === 401 && !isAuthRoute && tokenStorage.getRefreshToken()) {
                return authService.refresh().pipe(
                    switchMap(() => {
                        const retriedReq = req.clone({
                            setHeaders: { Authorization: `Bearer ${tokenStorage.getAccessToken()}` }
                        });
                        return next(retriedReq);
                    }),
                    catchError((refreshError) => {
                        tokenStorage.clear();
                        router.navigate(['/login']);
                        return throwError(() => refreshError);
                    })
                );
            }

            if (error.status === 401) {
                tokenStorage.clear();
                router.navigate(['/login']);
            }

            const body = error.error;
            const validationMessage = body?.errors && !Array.isArray(body.errors)
                ? (Object.values(body.errors) as string[][]).flat()[0]
                : null;
            const message = error.status === 0
                ? 'Cannot reach the server'
                : (body?.message ?? validationMessage ?? 'An unexpected error occurred');
            return throwError(() => new Error(message));
        })
    );
};
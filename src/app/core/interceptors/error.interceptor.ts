import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '@shared/service/notification.service';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const notificationService = inject(NotificationService);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            let errorMessage = 'Произошла ошибка';

            if (error.error instanceof ErrorEvent) {
                // Client-side error
                errorMessage = `Ошибка: ${error.error.message}`;
            } else {
                // Server-side error
                switch (error.status) {
                    case 0:
                        errorMessage = 'Нет соединения с сервером';
                        break;
                    case 400:
                        errorMessage = error.error?.message || 'Неверный запрос';
                        break;
                    case 401:
                        errorMessage = 'Необходима авторизация';
                        router.navigate(['/auth/login']);
                        break;
                    case 403:
                        errorMessage = 'Доступ запрещен';
                        break;
                    case 404:
                        errorMessage = 'Ресурс не найден';
                        break;
                    case 500:
                        errorMessage = 'Ошибка сервера';
                        break;
                    default:
                        errorMessage = error.error?.message || `Ошибка ${error.status}`;
                }
            }

            notificationService.showError(errorMessage);

            return throwError(() => error);
        })
    );
};

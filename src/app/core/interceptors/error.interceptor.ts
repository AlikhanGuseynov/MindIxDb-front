import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {inject} from '@angular/core';
import {BehaviorSubject, catchError, filter, finalize, switchMap, take, throwError} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';
import {Router} from '@angular/router';
import {AuthService} from '@api/auth/auth.service';
import {extractAuthErrorCodes, getAuthErrorMessage} from '../../features/auth/auth-error-map';

const refreshTokenSubject = new BehaviorSubject<string | null>(null);
let isRefreshing = false;

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'Произошла ошибка';
      const unauthorizedMessage = 'Сессия истекла. Войдите снова.';
      const isAuthEndpoint = req.url.includes('/api/auth/');
      const isRefreshAttempt = req.headers.has('x-refresh-attempt');
      const errorCodes = extractAuthErrorCodes(error);
      const mappedAuthMessage = getAuthErrorMessage(errorCodes);
      const shouldNotify = !isAuthEndpoint;

      if (error.error instanceof ErrorEvent) {
        errorMessage = `Error: ${error.error.message}`;
      } else {
        switch (error.status) {
          case 0:
            errorMessage = 'Нет соединения с сервером';
            break;
          case 400:
            errorMessage = mappedAuthMessage ?? error.error?.message || 'Неверный запрос';
            break;
          case 401:
            if (!isAuthEndpoint && !isRefreshAttempt) {
              const refreshToken = authService.getRefreshToken();
              if (!refreshToken) {
                authService.logout();
                errorMessage = unauthorizedMessage;
                router.navigate(['/auth/login']);
                break;
              }

              if (isRefreshing) {
                return refreshTokenSubject.pipe(
                  filter((token): token is string => token !== null),
                  take(1),
                  switchMap((token) => {
                    if (!token) {
                      authService.logout();
                      router.navigate(['/auth/login']);
                      notificationService.showError(unauthorizedMessage);
                      return throwError(() => error);
                    }
                    const retryReq = req.clone({
                      setHeaders: {
                        Authorization: `Bearer ${token}`,
                        'x-refresh-attempt': 'true'
                      }
                    });
                    return next(retryReq);
                  })
                );
              }

              isRefreshing = true;
              refreshTokenSubject.next(null);

              return authService.refreshToken({refreshToken}).pipe(
                switchMap((response) => {
                  const nextToken = response.token;
                  refreshTokenSubject.next(nextToken);
                  const retryReq = req.clone({
                    setHeaders: {
                      Authorization: `Bearer ${nextToken}`,
                      'x-refresh-attempt': 'true'
                    }
                  });
                  return next(retryReq);
                }),
                catchError((refreshError) => {
                  refreshTokenSubject.next('');
                  authService.logout();
                  router.navigate(['/auth/login']);
                  notificationService.showError(unauthorizedMessage);
                  return throwError(() => refreshError);
                }),
                finalize(() => {
                  isRefreshing = false;
                })
              );
            }
            errorMessage = unauthorizedMessage;
            router.navigate(['/auth/login']);
            break;
          case 403:
            errorMessage = 'Доступ запрещён';
            break;
          case 404:
            errorMessage = 'Страница не найдена';
            break;
          case 500:
            errorMessage = 'Внутренняя ошибка сервера';
            break;
          default:
            errorMessage = mappedAuthMessage ?? error.error?.message || `Ошибка ${error.status}`;
        }
      }

      if (shouldNotify) {
        notificationService.showError(errorMessage);
      }

      return throwError(() => error);
    })
  );
};

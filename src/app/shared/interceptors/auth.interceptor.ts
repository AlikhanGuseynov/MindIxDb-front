import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Injectable, Injector} from '@angular/core';
import {catchError, Observable} from 'rxjs';
import {AuthService} from '@api/auth/auth.service';
import {NotificationService} from '@shared/service/notification.service';
import {ErrorRes} from '@shared/models/error.res';


@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private injector: Injector
  ) {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    const headers: Record<string, string> = {
      'accept-language': document.documentElement.lang || 'en'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    req = req.clone({
      setHeaders: headers
    })

    return next.handle(req)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          const notifier = this.injector.get(NotificationService);
          if (err.status === 401) {
            throw err;
          }
          const errorMessageList: ErrorRes[] = err.error;
          errorMessageList?.map((errItem: ErrorRes) => {
            notifier.showError(errItem.message);
          })
          throw err;
        })
      );
  }

}

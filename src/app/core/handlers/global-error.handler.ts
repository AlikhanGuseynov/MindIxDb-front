import { ErrorHandler, Injectable, inject } from '@angular/core';
import { NotificationService } from '@shared/service/notification.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
    private notificationService = inject(NotificationService);

    handleError(error: Error): void {
      console.log(error)
        // console.error('Global error:', error);

        // Don't show notification for HTTP errors (handled by interceptor)
        if (error.name === 'HttpErrorResponse') {
            return;
        }

        // Show user-friendly error message
        const message = this.getErrorMessage(error);
        this.notificationService.showError(message);
    }

    private getErrorMessage(error: Error): string {
        // Check for common error patterns
        if (error.message.includes('ExpressionChangedAfterItHasBeenCheckedError')) {
            return 'Ошибка обновления данных. Попробуйте перезагрузить страницу.';
        }

        if (error.message.includes('Cannot read property')) {
            return 'Ошибка доступа к данным. Попробуйте обновить страницу.';
        }

        // Default message
        return 'Произошла непредвиденная ошибка. Попробуйте обновить страницу.';
    }
}

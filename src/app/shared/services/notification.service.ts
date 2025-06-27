import {Injectable} from '@angular/core';
import {MessageService} from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private messageService: MessageService) {
  }

  showError(detail: string, summary = 'Ошибка') {
    console.log(detail)
    this.messageService.add({severity: 'error', summary, detail});
  }

  showSuccess(detail: string, summary = 'Успешно') {
    this.messageService.add({severity: 'success', summary, detail});
  }
}

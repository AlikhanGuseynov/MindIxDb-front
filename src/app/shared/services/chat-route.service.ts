import {Injectable} from '@angular/core';
import {Router} from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ChatRouteService {
  constructor(private router: Router) {
  }

  goToChat(chatId: string): Promise<boolean> {
    return this.router.navigate(['/chat', chatId]);
  }
}

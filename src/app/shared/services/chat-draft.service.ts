import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatDraftService {
  private draft$ = new BehaviorSubject<string | null>(null);

  setDraft(text: string): void {
    this.draft$.next(text);
  }

  consumeDraft(): string | null {
    const draft = this.draft$.value;
    this.draft$.next(null);
    return draft;
  }
}

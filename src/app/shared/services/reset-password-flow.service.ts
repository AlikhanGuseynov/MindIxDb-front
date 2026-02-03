import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';

export interface ResetPasswordFlowState {
  email: string;
  code?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ResetPasswordFlowService {
  private readonly stateSubject = new BehaviorSubject<ResetPasswordFlowState | null>(null);

  setEmail(email: string): void {
    this.stateSubject.next({email});
  }

  setCode(code: string): void {
    const current = this.stateSubject.value;
    if (!current?.email) {
      return;
    }
    this.stateSubject.next({email: current.email, code});
  }

  getState(): ResetPasswordFlowState | null {
    return this.stateSubject.value;
  }

  clear(): void {
    this.stateSubject.next(null);
  }
}

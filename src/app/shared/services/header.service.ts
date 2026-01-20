import { Injectable, signal } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { HeaderConfig, HeaderAction, BreadcrumbItem } from '../models/header-config';

@Injectable({
  providedIn: 'root'
})
export class HeaderService {
  // Signals для состояния UI
  title = signal<string>('');
  subtitle = signal<string>('');
  showBreadcrumbs = signal<boolean>(false);
  breadcrumbs = signal<BreadcrumbItem[]>([]);
  actions = signal<HeaderAction[]>([]);

  // События для действий пользователя
  private actionClickSubject = new Subject<string>();
  onActionClick$: Observable<string> = this.actionClickSubject.asObservable();

  /**
   * Установить конфигурацию header
   */
  setConfig(config: HeaderConfig): void {
    if (config.title !== undefined) {
      this.title.set(config.title);
    }
    if (config.subtitle !== undefined) {
      this.subtitle.set(config.subtitle);
    }
    if (config.showBreadcrumbs !== undefined) {
      this.showBreadcrumbs.set(config.showBreadcrumbs);
    }
    if (config.breadcrumbs !== undefined) {
      this.breadcrumbs.set(config.breadcrumbs);
    }
    if (config.actions !== undefined) {
      this.actions.set(config.actions);
    }
  }

  /**
   * Обновить только actions без изменения остального состояния
   */
  setActions(actions: HeaderAction[]): void {
    this.actions.set(actions);
  }

  /**
   * Обновить только title
   */
  setTitle(title: string): void {
    this.title.set(title);
  }

  /**
   * Триггер события клика на action
   */
  triggerAction(actionId: string): void {
    this.actionClickSubject.next(actionId);
  }

  /**
   * Сбросить header в начальное состояние
   */
  reset(): void {
    this.title.set('');
    this.subtitle.set('');
    this.showBreadcrumbs.set(false);
    this.breadcrumbs.set([]);
    this.actions.set([]);
  }
}

import {ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {TableModule} from 'primeng/table';
import {TagModule} from 'primeng/tag';
import {PaginatorModule, PaginatorState} from 'primeng/paginator';
import {MessageService} from 'primeng/api';
import {catchError, finalize, map, of, switchMap, tap} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {SubscriptionsApi} from '@api/subscriptions/subscriptions.api';
import {SubscriptionRunResDto} from '@api/subscriptions/subscriptions.models';
import {
  getPrimaryErrorMessage,
  getRunStatusLabel,
  getRunStatusSeverity,
  getSentAsLabel,
  parseBackendErrors
} from '../../subscriptions.utils';

@Component({
  selector: 'app-subscription-runs-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonModule,
    TableModule,
    TagModule,
    PaginatorModule
  ],
  templateUrl: './subscription-runs-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubscriptionRunsPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private subscriptionsApi = inject(SubscriptionsApi);
  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);

  projectId = signal<string>('');
  subscriptionId = signal<string>('');

  runs = signal<SubscriptionRunResDto[]>([]);
  total = signal(0);
  page = signal(1);
  limit = signal(10);
  loading = signal(false);
  accessDenied = signal(false);

  expandedErrors = signal<Set<number>>(new Set());

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map(params => ({
          projectId: params.get('projectId') || '',
          subscriptionId: params.get('id') || ''
        })),
        tap(({projectId, subscriptionId}) => {
          this.projectId.set(projectId);
          this.subscriptionId.set(subscriptionId);
        }),
        switchMap(() => this.loadRuns()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  loadRuns() {
    const projectId = this.projectId();
    const subscriptionId = this.subscriptionId();
    if (!projectId || !subscriptionId) {
      return of(null);
    }
    this.loading.set(true);
    this.accessDenied.set(false);
    return this.subscriptionsApi
      .listRuns(projectId, subscriptionId, this.page(), this.limit())
      .pipe(
        tap(result => {
          this.runs.set(result.items);
          this.total.set(result.total);
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      );
  }

  onPageChange(event: PaginatorState): void {
    this.page.set(event.page! + 1);
    this.limit.set(event.rows!);
    this.loadRuns().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  back(): void {
    this.router.navigate(['/projects', this.projectId(), 'subscriptions']);
  }

  runNow(): void {
    const projectId = this.projectId();
    const subscriptionId = this.subscriptionId();
    this.subscriptionsApi
      .runNow(projectId, subscriptionId)
      .pipe(
        tap(result => {
          this.messageService.add({
            severity: result.status === 1 ? 'success' : 'warn',
            summary: 'Run triggered',
            detail: `Run completed with status: ${getRunStatusLabel(result.status)}.`
          });
          this.loadRuns().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  test(): void {
    const projectId = this.projectId();
    const subscriptionId = this.subscriptionId();
    this.subscriptionsApi
      .test(projectId, subscriptionId)
      .pipe(
        tap(result => {
          this.messageService.add({
            severity: result.status === 1 ? 'success' : 'warn',
            summary: 'Test completed',
            detail: `Test finished with status: ${getRunStatusLabel(result.status)}.`
          });
          this.loadRuns().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  toggleError(runId: number): void {
    this.expandedErrors.update(current => {
      const next = new Set(current);
      if (next.has(runId)) {
        next.delete(runId);
      } else {
        next.add(runId);
      }
      return next;
    });
  }

  isErrorExpanded(runId: number): boolean {
    return this.expandedErrors().has(runId);
  }

  getStatusLabel(status: number): string {
    return getRunStatusLabel(status);
  }

  getStatusSeverity(status: number): 'success' | 'danger' | 'warning' | 'info' {
    return getRunStatusSeverity(status);
  }

  getSentAsLabel(sentAs: number | null): string {
    return getSentAsLabel(sentAs);
  }

  private handleError(error: unknown): void {
    const parsed = parseBackendErrors(error);
    if (parsed.some(item => item.errorCode === 107)) {
      this.accessDenied.set(true);
    }
    const message = getPrimaryErrorMessage(parsed) || 'Something went wrong. Please try again.';
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message
    });
  }
}

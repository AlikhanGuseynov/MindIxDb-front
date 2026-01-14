import {Injectable} from '@angular/core';
import {BehaviorSubject, catchError, combineLatest, finalize, Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import {SavedScriptsService} from '@api/saved-scripts/saved-scripts.service';
import {GetScriptsOverviewRes} from '@api/saved-scripts/models/get-scripts-overview.res';
import {CreateSavedScriptReq} from '@api/saved-scripts/models/create-saved-script.req';
import {CreateSavedScriptRes} from '@api/saved-scripts/models/create-saved-script.res';
import {UpdateSavedScriptReq} from '@api/saved-scripts/models/update-saved-script.req';
import {UpdateSavedScriptRes} from '@api/saved-scripts/models/update-saved-script.res';
import {RunSavedScriptReq} from '@api/saved-scripts/models/run-saved-script.req';
import {RunSavedScriptRes} from '@api/saved-scripts/models/run-saved-script.res';
import {ShareSavedScriptReq} from '@api/saved-scripts/models/share-saved-script.req';
import {ShareSavedScriptRes} from '@api/saved-scripts/models/share-saved-script.res';
import {SearchSavedScriptsRes} from '@api/saved-scripts/models/search-saved-scripts.res';
import {MessageService} from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class ScriptsFacade {
  private query$ = new BehaviorSubject<string>('');
  private limit$ = new BehaviorSubject<number>(25);
  private projectId$ = new BehaviorSubject<string | null>(null);
  private refreshTick$ = new BehaviorSubject<number>(0);

  readonly overviewLoading$ = new BehaviorSubject<boolean>(false);
  readonly overviewError$ = new BehaviorSubject<string | null>(null);

  readonly detailsLoading$ = new BehaviorSubject<boolean>(false);
  readonly selectedScript$ = new BehaviorSubject<CreateSavedScriptRes | null>(null);

  readonly runLoading$ = new BehaviorSubject<boolean>(false);
  readonly runResult$ = new BehaviorSubject<RunSavedScriptRes | null>(null);

  readonly shareResult$ = new BehaviorSubject<ShareSavedScriptRes | null>(null);

  readonly overview$: Observable<GetScriptsOverviewRes>;

  constructor(
    private api: SavedScriptsService,
    private messageService: MessageService
  ) {
    this.overview$ = combineLatest([
      this.query$,
      this.limit$,
      this.projectId$,
      this.refreshTick$
    ]).pipe(
      tap(() => {
        this.overviewLoading$.next(true);
        this.overviewError$.next(null);
      }),
      switchMap(([query, limit, projectId]) =>
        this.api.getOverview(query || undefined, projectId || undefined, limit).pipe(
          catchError((error) => {
            const message = this.getErrorMessage(error, 'Unable to load scripts overview.');
            this.overviewError$.next(message);
            this.messageService.add({severity: 'error', summary: 'Error', detail: message});
            return of({
              projects: [],
              totalCounts: {projects: 0, scripts: 0}
            } as GetScriptsOverviewRes);
          }),
          finalize(() => this.overviewLoading$.next(false))
        )
      ),
      shareReplay(1)
    );
  }

  setQuery(query: string): void {
    this.query$.next(query);
  }

  setLimit(limit: number): void {
    this.limit$.next(limit);
  }

  setProjectId(projectId: string | null): void {
    this.projectId$.next(projectId);
  }

  refreshOverview(): void {
    this.refreshTick$.next(this.refreshTick$.value + 1);
  }

  clearDetails(): void {
    this.selectedScript$.next(null);
  }

  clearRunResult(): void {
    this.runResult$.next(null);
  }

  loadScriptDetails(projectId: string, scriptId: string): Observable<CreateSavedScriptRes> {
    this.detailsLoading$.next(true);
    return this.api.getById(projectId, scriptId).pipe(
      tap((res) => this.selectedScript$.next(res)),
      finalize(() => this.detailsLoading$.next(false))
    );
  }

  createScript(projectId: string, body: CreateSavedScriptReq): Observable<CreateSavedScriptRes> {
    return this.api.create(projectId, body).pipe(
      tap(() => this.refreshOverview())
    );
  }

  updateScript(projectId: string, scriptId: string, body: UpdateSavedScriptReq): Observable<UpdateSavedScriptRes> {
    return this.api.update(projectId, scriptId, body).pipe(
      tap((res) => {
        const current = this.selectedScript$.value;
        if (current && current.id === res.id) {
          this.selectedScript$.next({...current, ...res});
        }
        this.refreshOverview();
      })
    );
  }

  runScript(projectId: string, scriptId: string, body: RunSavedScriptReq = {}): Observable<RunSavedScriptRes> {
    this.runLoading$.next(true);
    return this.api.run(projectId, scriptId, body).pipe(
      tap((res) => this.runResult$.next(res)),
      finalize(() => this.runLoading$.next(false))
    );
  }

  shareScript(projectId: string, scriptId: string, body: ShareSavedScriptReq): Observable<ShareSavedScriptRes> {
    return this.api.share(projectId, scriptId, body).pipe(
      tap((res) => {
        this.shareResult$.next(res);
        this.refreshOverview();
      })
    );
  }

  searchScripts(projectId: string, query?: string, limit?: number): Observable<SearchSavedScriptsRes> {
    return this.api.search(projectId, query, limit);
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (!error || typeof error !== 'object') {
      return fallback;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err = error as any;
    return err?.error?.message || err?.message || fallback;
  }
}

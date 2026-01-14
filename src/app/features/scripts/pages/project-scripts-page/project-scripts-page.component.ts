import {ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {debounceTime, distinctUntilChanged, Observable, Subject, take, takeUntil} from 'rxjs';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ButtonModule} from 'primeng/button';
import {AutoCompleteModule} from 'primeng/autocomplete';
import {SkeletonModule} from 'primeng/skeleton';
import {MessageService} from 'primeng/api';

import {ScriptsFacade} from '../../store/scripts.facade';
import {ScriptsProjectGroupComponent, ScriptActionEvent} from '../../components/scripts-project-group/scripts-project-group.component';
import {ScriptDetailsDrawerComponent} from '../../components/script-details-drawer/script-details-drawer.component';
import {ScriptCreateModalComponent} from '../../components/script-create-modal/script-create-modal.component';
import {ScriptEditModalComponent} from '../../components/script-edit-modal/script-edit-modal.component';
import {ScriptShareModalComponent, ShareModalSubmit} from '../../components/script-share-modal/script-share-modal.component';
import {ScriptRunResultComponent} from '../../components/script-run-result/script-run-result.component';
import {CreateSavedScriptReq} from '@api/saved-scripts/models/create-saved-script.req';
import {UpdateSavedScriptReq} from '@api/saved-scripts/models/update-saved-script.req';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';
import {ShareSavedScriptReq} from '@api/saved-scripts/models/share-saved-script.req';
import {SavedScriptSearchItemRes} from '@api/saved-scripts/models/saved-script-search-item.res';
import {ScriptSummaryRes} from '@api/saved-scripts/models/script-summary.res';
import {GetScriptsOverviewRes} from '@api/saved-scripts/models/get-scripts-overview.res';
import {CreateSavedScriptRes} from '@api/saved-scripts/models/create-saved-script.res';
import {RunSavedScriptRes} from '@api/saved-scripts/models/run-saved-script.res';
import {ShareSavedScriptRes} from '@api/saved-scripts/models/share-saved-script.res';

@Component({
  selector: 'app-project-scripts-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    AutoCompleteModule,
    SkeletonModule,
    ScriptsProjectGroupComponent,
    ScriptDetailsDrawerComponent,
    ScriptCreateModalComponent,
    ScriptEditModalComponent,
    ScriptShareModalComponent,
    ScriptRunResultComponent
  ],
  templateUrl: './project-scripts-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjectScriptsPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  projectId = signal<string>('');

  searchControl = new FormControl('', {nonNullable: true});
  limitControl = new FormControl(25, {nonNullable: true});

  quickSearchControl = new FormControl('', {nonNullable: true});
  quickSearchResults = signal<SavedScriptSearchItemRes[]>([]);
  quickSearchLoading = signal(false);

  overview$!: Observable<GetScriptsOverviewRes>;
  loading$!: Observable<boolean>;
  details$!: Observable<CreateSavedScriptRes | null>;
  detailsLoading$!: Observable<boolean>;
  runResult$!: Observable<RunSavedScriptRes | null>;
  runLoading$!: Observable<boolean>;
  shareResult$!: Observable<ShareSavedScriptRes | null>;

  createVisible = signal(false);
  editVisible = signal(false);
  detailsVisible = signal(false);
  shareVisible = signal(false);
  runResultVisible = signal(false);
  createLoading = signal(false);
  editLoading = signal(false);
  shareLoading = signal(false);
  actionLoading = signal(false);

  activeProjectId = signal<string | null>(null);
  activeScriptId = signal<string | null>(null);
  activeVisibility = signal<SavedScriptVisibilityEnum>(SavedScriptVisibilityEnum.Private);

  limitOptions = [
    {label: '10', value: 10},
    {label: '25', value: 25},
    {label: '50', value: 50},
    {label: '100', value: 100}
  ];

  constructor(
    private facade: ScriptsFacade,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {
    this.overview$ = this.facade.overview$;
    this.loading$ = this.facade.overviewLoading$;
    this.details$ = this.facade.selectedScript$;
    this.detailsLoading$ = this.facade.detailsLoading$;
    this.runResult$ = this.facade.runResult$;
    this.runLoading$ = this.facade.runLoading$;
    this.shareResult$ = this.facade.shareResult$;
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const id = params.get('projectId') || '';
        this.projectId.set(id);
        this.activeProjectId.set(id);
        this.facade.setProjectId(id || null);
        this.facade.refreshOverview();
      });

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => this.facade.setQuery(value));

    this.limitControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => this.facade.setLimit(value));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  handleView(event: ScriptActionEvent): void {
    if (!event.script.id) {
      return;
    }
    this.activeScriptId.set(event.script.id);
    this.detailsVisible.set(true);
    this.facade.loadScriptDetails(event.projectId, event.script.id)
      .pipe(take(1))
      .subscribe({
        error: (error) => this.showError(error, 'Unable to load script details.')
      });
  }

  handleEdit(event: ScriptActionEvent): void {
    if (!event.script.id) {
      return;
    }
    this.activeScriptId.set(event.script.id);
    this.facade.loadScriptDetails(event.projectId, event.script.id)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.activeVisibility.set(res.visibility || SavedScriptVisibilityEnum.Private);
          this.editVisible.set(true);
        },
        error: (error) => this.showError(error, 'Unable to load script for editing.')
      });
  }

  handleShare(event: ScriptActionEvent): void {
    if (!event.script.id) {
      return;
    }
    this.activeScriptId.set(event.script.id);
    this.facade.loadScriptDetails(event.projectId, event.script.id)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.activeVisibility.set(res.visibility || SavedScriptVisibilityEnum.Private);
          this.shareVisible.set(true);
        },
        error: (error) => this.showError(error, 'Unable to load script for sharing.')
      });
  }

  handleRun(event: ScriptActionEvent): void {
    if (!event.script.id) {
      return;
    }
    this.actionLoading.set(true);
    this.facade.runScript(event.projectId, event.script.id)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.actionLoading.set(false);
          this.runResultVisible.set(true);
        },
        error: (error) => {
          this.actionLoading.set(false);
          this.showError(error, 'Unable to run script.');
        }
      });
  }

  handleCopy(event: ScriptActionEvent): void {
    if (!event.script.id) {
      return;
    }
    const current = this.facade.selectedScript$.value;
    if (current && current.id === event.script.id && current.sqlText) {
      this.copyToClipboard(current.sqlText);
      return;
    }
    this.facade.loadScriptDetails(event.projectId, event.script.id)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (res.sqlText) {
            this.copyToClipboard(res.sqlText);
          } else {
            this.showError(null, 'No SQL text available to copy.');
          }
        },
        error: (error) => this.showError(error, 'Unable to load SQL text.')
      });
  }

  openCreate(): void {
    this.createVisible.set(true);
  }

  createScript(payload: CreateSavedScriptReq & {projectId: string}): void {
    const {projectId, ...body} = payload;
    this.createLoading.set(true);
    this.facade.createScript(projectId, body)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.createVisible.set(false);
          this.createLoading.set(false);
          this.messageService.add({severity: 'success', summary: 'Success', detail: 'Script created.'});
        },
        error: (error) => {
          this.createLoading.set(false);
          this.showError(error, 'Unable to create script.');
        }
      });
  }

  updateScript(payload: UpdateSavedScriptReq): void {
    const projectId = this.activeProjectId();
    const scriptId = this.activeScriptId();
    if (!projectId || !scriptId) {
      return;
    }
    this.editLoading.set(true);
    this.facade.updateScript(projectId, scriptId, payload)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.editVisible.set(false);
          this.editLoading.set(false);
          this.messageService.add({severity: 'success', summary: 'Success', detail: 'Script updated.'});
        },
        error: (error) => {
          this.editLoading.set(false);
          this.handleForbidden(error, 'You do not have permission to edit this script.');
        }
      });
  }

  submitShare(payload: ShareModalSubmit): void {
    const projectId = this.activeProjectId();
    const scriptId = this.activeScriptId();
    if (!projectId || !scriptId) {
      return;
    }

    const updatePayload: UpdateSavedScriptReq = {
      name: null,
      description: null,
      visibility: payload.visibility,
      tags: null
    };
    this.shareLoading.set(true);
    this.facade.updateScript(projectId, scriptId, updatePayload)
      .pipe(take(1))
      .subscribe({
        next: () => {
          const sharePayload: ShareSavedScriptReq = {
            addUsers: payload.addUsers,
            removeUsers: payload.removeUsers
          };
          this.facade.shareScript(projectId, scriptId, sharePayload)
            .pipe(take(1))
            .subscribe({
              next: () => {
                this.shareVisible.set(false);
                this.shareLoading.set(false);
                this.messageService.add({severity: 'success', summary: 'Success', detail: 'Sharing updated.'});
              },
              error: (error) => {
                this.shareLoading.set(false);
                this.handleForbidden(error, 'You do not have permission to share this script.');
              }
            });
        },
        error: (error) => {
          this.shareLoading.set(false);
          this.handleForbidden(error, 'You do not have permission to update visibility.');
        }
      });
  }

  closeDetails(): void {
    this.detailsVisible.set(false);
    this.facade.clearDetails();
  }

  closeRunResult(): void {
    this.runResultVisible.set(false);
    this.facade.clearRunResult();
  }

  openShareFromDetails(): void {
    const script = this.facade.selectedScript$.value;
    this.activeVisibility.set(script?.visibility || SavedScriptVisibilityEnum.Private);
    this.shareVisible.set(true);
  }

  copyFromDetails(): void {
    const script = this.facade.selectedScript$.value;
    if (script?.sqlText) {
      this.copyToClipboard(script.sqlText);
    } else {
      this.showError(null, 'No SQL text available to copy.');
    }
  }

  runFromDetails(): void {
    const projectId = this.activeProjectId();
    const scriptId = this.activeScriptId();
    if (!projectId || !scriptId) {
      return;
    }
    this.actionLoading.set(true);
    this.facade.runScript(projectId, scriptId)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.actionLoading.set(false);
          this.runResultVisible.set(true);
        },
        error: (error) => {
          this.actionLoading.set(false);
          this.showError(error, 'Unable to run script.');
        }
      });
  }

  searchScripts(event: {query: string}): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    if (!event.query) {
      this.quickSearchResults.set([]);
      return;
    }
    this.quickSearchLoading.set(true);
    this.facade.searchScripts(projectId, event.query, 10)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.quickSearchResults.set(res.items || []);
          this.quickSearchLoading.set(false);
        },
        error: (error) => {
          this.quickSearchLoading.set(false);
          this.showError(error, 'Unable to search scripts.');
        }
      });
  }

  selectQuickResult(event: {value: SavedScriptSearchItemRes}): void {
    const projectId = this.projectId();
    if (!projectId || !event?.value?.id) {
      return;
    }
    this.handleView({projectId, script: event.value as ScriptSummaryRes});
  }

  private copyToClipboard(text: string): void {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => this.messageService.add({severity: 'success', summary: 'Copied', detail: 'SQL copied to clipboard.'}))
        .catch(() => this.showError(null, 'Unable to copy SQL.'));
    } else {
      this.showError(null, 'Clipboard API not available.');
    }
  }

  private showError(error: unknown, fallback: string): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err = error as any;
    const detail = err?.error?.message || err?.message || fallback;
    this.messageService.add({severity: 'error', summary: 'Error', detail});
  }

  private handleForbidden(error: unknown, message: string): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const err = error as any;
    if (err?.status === 403) {
      this.messageService.add({severity: 'warn', summary: 'Access denied', detail: message});
      return;
    }
    this.showError(error, message);
  }
}

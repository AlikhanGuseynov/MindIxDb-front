import {ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {debounceTime, distinctUntilChanged, Observable, Subject, take, takeUntil} from 'rxjs';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ButtonModule} from 'primeng/button';
import {AccordionModule} from 'primeng/accordion';
import {SkeletonModule} from 'primeng/skeleton';
import {MessageService} from 'primeng/api';

import {ScriptsFacade} from '../../store/scripts.facade';
import {ScriptsProjectGroupComponent, ScriptActionEvent} from '../../components/scripts-project-group/scripts-project-group.component';
import {ScriptDetailsDrawerComponent} from '../../components/script-details-drawer/script-details-drawer.component';
import {ScriptCreateModalComponent} from '../../components/script-create-modal/script-create-modal.component';
import {ScriptEditModalComponent} from '../../components/script-edit-modal/script-edit-modal.component';
import {ScriptShareModalComponent, ShareModalSubmit} from '../../components/script-share-modal/script-share-modal.component';
import {ScriptRunResultComponent} from '../../components/script-run-result/script-run-result.component';
import {ProjectScriptsGroupRes} from '@api/saved-scripts/models/project-scripts-group.res';
import {CreateSavedScriptReq} from '@api/saved-scripts/models/create-saved-script.req';
import {UpdateSavedScriptReq} from '@api/saved-scripts/models/update-saved-script.req';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';
import {ShareSavedScriptReq} from '@api/saved-scripts/models/share-saved-script.req';
import {GetScriptsOverviewRes} from '@api/saved-scripts/models/get-scripts-overview.res';
import {CreateSavedScriptRes} from '@api/saved-scripts/models/create-saved-script.res';
import {RunSavedScriptRes} from '@api/saved-scripts/models/run-saved-script.res';
import {ShareSavedScriptRes} from '@api/saved-scripts/models/share-saved-script.res';

@Component({
  selector: 'app-scripts-overview-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    AccordionModule,
    SkeletonModule,
    ScriptsProjectGroupComponent,
    ScriptDetailsDrawerComponent,
    ScriptCreateModalComponent,
    ScriptEditModalComponent,
    ScriptShareModalComponent,
    ScriptRunResultComponent
  ],
  templateUrl: './scripts-overview-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptsOverviewPageComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  searchControl = new FormControl('', {nonNullable: true});
  limitControl = new FormControl(25, {nonNullable: true});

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
    this.facade.setProjectId(null);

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

  projectOptions(groups: ProjectScriptsGroupRes[] | null): {label: string; value: string}[] {
    return (groups || [])
      .map((group) => ({
        label: group.project?.name || 'Project',
        value: group.project?.id || ''
      }))
      .filter((option) => option.value);
  }

  handleView(event: ScriptActionEvent): void {
    if (!event.script.id) {
      return;
    }
    this.activeProjectId.set(event.projectId);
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
    this.activeProjectId.set(event.projectId);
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
    this.activeProjectId.set(event.projectId);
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
          this.messageService.add({severity: 'success', summary: 'Success', detail: 'Script created.'});
          this.createLoading.set(false);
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
          this.messageService.add({severity: 'success', summary: 'Success', detail: 'Script updated.'});
          this.editLoading.set(false);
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
                this.messageService.add({severity: 'success', summary: 'Success', detail: 'Sharing updated.'});
                this.shareLoading.set(false);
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

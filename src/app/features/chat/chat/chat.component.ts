import {
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
  WritableSignal
} from '@angular/core';
import {distinctUntilChanged, map, Subscription, take, tap} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {SignalrService} from '@shared/service/signalr.service';
import {DatePipe, NgIf} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {ChatService} from '@api/chat/chat.service';
import {PaginationParams} from '@shared/models/pagination.params';
import {PaginationRes} from '@shared/models/pagination.res';
import {MessageRes} from '@api/chat/models/message.res';
import {MessageStatusEnum} from '@shared/enums/message-status.enum';
import {NotificationService} from '@shared/service/notification.service';
import {ChatTableComponent} from '@shared/components/shared/chat-table/chat-table.component';
import {
  AnalyticalMessagePartMetadata,
  MessagePartPresentation,
  MessagePartRes
} from '@api/chat/models/message-part.res';
import {MessagePartType} from '@api/chat/models/message-part.type';
import {ChatChartComponent} from '@shared/components/shared/chat-chart/chat-chart.component';
import {
  CreateSubscriptionDialogComponent
} from '@shared/components/shared/create-subscription-dialog/create-subscription-dialog.component';
import {ChatDraftService} from '@shared/service/chat-draft.service';
import {CurrentContextService} from '@shared/service/current-context.service';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {ProjectRes} from '@api/project/models/project.res';
import {WidgetActionParams} from '@shared/models/widget-action.params';
import {WidgetActionRes} from '@shared/models/widget-action.res';
import {SendToBoardDialogComponent} from '../../boards/components/send-to-board-dialog/send-to-board-dialog.component';
import {MessageStepCompletedEvent, MessageStepUpdatedEvent} from '@shared/service/signalr.service';
import {MarkdownPipe} from '../../../shared/pipes/markdown.pipe';
import {buildPendingChatTitle, RecentChatsService} from '@shared/service/recent-chats.service';
import {ChatRes} from '@api/chat/models/chat.res';

type ExecutionStepVisualStatus = 'pending' | 'running' | 'success' | 'failed';

interface ExecutionStepView {
  stepId: string;
  order: number;
  type: string;
  label: string;
  status: ExecutionStepVisualStatus;
  description?: string;
  completedAt?: string;
  synthetic?: boolean;
}

interface ExecutionStateView {
  hasActivity: boolean;
  title: string;
  detail: string;
  progress: number;
  completedCount: number;
  totalCount: number;
  steps: ExecutionStepView[];
}

interface AiObservation {
  Version?: string;
  Summary?: string;
  Metadata?: Record<string, unknown>;
  LastObservationId?: string | null;
  Type?: string;
}

type PresentationRenderItem =
  | { kind: 'part'; key: string; part: MessagePartRes }
  | { kind: 'group'; key: string; parts: MessagePartRes[] };

@Component({
  selector: 'app-chat',
  imports: [
    FormsModule,
    ChatTableComponent,
    ChatChartComponent,
    CreateSubscriptionDialogComponent,
    SendToBoardDialogComponent,
    MarkdownPipe,
    DatePipe,
    NgIf,
  ],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatComponent implements OnDestroy, AfterViewChecked, AfterViewInit, OnInit {
  @ViewChild('messagesList') messagesList!: ElementRef;
  @ViewChild('messageInput') messageInput?: ElementRef<HTMLTextAreaElement>;

  /** Максимальное количество строк поля ввода, дальше включается скролл */
  private readonly maxInputRows = 3;

  newMessage = '';
  chatId: string = '';
  projectId: string = '';
  orgId: string = '';
  pagination = new PaginationParams();
  messages: WritableSignal<PaginationRes<MessageRes>> = signal(new PaginationRes<MessageRes>)
  messageStatusEnum = MessageStatusEnum;
  messagePartType = MessagePartType;
  widgetActions: WidgetActionParams[] = [
    {
      icon: 'pi-th-large',
      action: 'board'
    },
    {
      icon: 'pi-sitemap',
      action: 'schedule'
    }
  ];
  showSubscriptionDialog = signal(false);
  selectedMessageId = signal('');
  selectedMessageName = signal('');
  showBoardDialog = signal(false);
  boardMessageId = signal('');
  boardResultKind = signal<'table' | 'chart'>('table');
  private executionStepsByMessage = signal<Record<string, ExecutionStepView[]>>({});
  private completedStepIdsByMessage = signal<Record<string, string[]>>({});
  private bufferedPartsByMessage = signal<Record<string, MessagePartRes[]>>({});
  expandedStepGroups = signal<Record<string, boolean>>({});
  private subscription = new Subscription();
  private shouldScrollToBottom = false;
  private realtimeSubscriptionsBound = false;
  private chatMeta: ChatRes | null = null;

  constructor(
    private chatService: ChatService,
    private signalrService: SignalrService,
    private _router: ActivatedRoute,
    private notificationService: NotificationService,
    private chatDraftService: ChatDraftService,
    private contextService: CurrentContextService,
    private recentChatsService: RecentChatsService,
  ) {
    this.checkConnection();
  }

  ngOnInit(): void {
    const draft = this.chatDraftService.consumeDraft();
    if (draft) {
      this.newMessage = draft;
    }

    this.subscription.add(
      this._router.paramMap
        .pipe(
          map(params => params.get('chatId')),
          distinctUntilChanged(),
          tap(chatId => {
            if (!chatId) {
              return;
            }

            this.loadChat(chatId);
          })
        )
        .subscribe()
    );
  }


  checkConnection() {
    this.subscription.add(
      this.signalrService.isConnected$()
        .pipe(
          tap((isConnected: boolean) => {
            if (isConnected && !this.realtimeSubscriptionsBound) {
              this.realtimeSubscriptionsBound = true;
              this.subOnNewMessage();
              this.subOnUpdateMessage();
              this.subOnPartAdded();
              this.subOnPartUpdated();
              this.subOnStepUpdated();
              this.subOnStepCompleted();
            }
          })
        )
        .subscribe()
    );
  }

  subOnNewMessage(): void {
    this.subscription.add(
      this.signalrService.onNewMessage$()
        .pipe(
          tap((res: MessageRes) => {
            console.log('onNewMessage$ => ', res);
            this.ensureExecutionState(res.id);
            this.messages.update((prev: PaginationRes<MessageRes>) => {
              const data = JSON.parse(JSON.stringify(prev));
              data.items.push(res);
              data.total++;
              return data;
            });
            setTimeout(() => {
              this.scrollToBottom();
            }, 10);
          })
        )
        .subscribe()
    );
  }

  subOnUpdateMessage() {
    this.subscription.add(
      this.signalrService.onUpdateMessage$()
        .pipe(
          tap((res: MessageRes) => {
            console.log('onUpdateMessage$ => ', res);
            this.ensureExecutionState(res.id);
            if (res.errorMessage) {
              this.notificationService.showError(res.errorMessage);
            }
            this.messages.update(prev => ({
              ...prev,
              items: prev.items.map(ms => ms.id === res.id ? res : ms)
            }));
            setTimeout(() => {
              this.scrollToBottom();
            }, 10);
          })
        )
        .subscribe()
    );
  }

  subOnPartAdded() {
    this.subscription.add(
      this.signalrService.onPartAdded$()
        .pipe(
          tap((res: MessagePartRes) => {
            console.log('onPartAdded$ => ', res);
            this.normalizePartPayload(res);

            if (res.type === MessagePartType.Error) {
              this.notificationService.showError(this.getErrorText(res));
            }

            if (this.shouldRenderPartImmediately(res) || this.isStepCompleted(res.messageId, this.getPartStepId(res))) {
              this.appendMessagePart(res.messageId, res);
            } else {
              this.bufferMessagePart(res);
            }

            setTimeout(() => {
              this.scrollToBottom();
            }, 10);
          })
        )
        .subscribe()
    );
  }

  subOnPartUpdated() {
    this.subscription.add(
      this.signalrService.onPartUpdated$()
        .pipe(
          tap((res: MessagePartRes) => {
            console.log('onPartUpdated$ => ', res);
            this.normalizePartPayload(res);
            this.replaceMessagePart(res);
            setTimeout(() => {
              this.scrollToBottom();
            }, 10);
          })
        )
        .subscribe()
    );
  }

  subOnStepUpdated() {
    this.subscription.add(
      this.signalrService.onStepUpdated$()
        .pipe(
          tap((res: MessageStepUpdatedEvent) => {
            this.upsertExecutionStep(res);
            setTimeout(() => {
              this.scrollToBottom();
            }, 10);
          })
        )
        .subscribe()
    );
  }

  subOnStepCompleted() {
    this.subscription.add(
      this.signalrService.onStepCompleted$()
        .pipe(
          tap((res: MessageStepCompletedEvent) => {
            this.upsertExecutionStep(res);
            const completedStepId = res.step?.id ?? res.stepId;
            this.markStepCompleted(res.messageId, completedStepId);
            this.flushBufferedPartsForStep(res.messageId, completedStepId);
            setTimeout(() => {
              this.scrollToBottom();
            }, 10);
          })
        )
        .subscribe()
    );
  }

  getMessages() {
    this.chatService.getMessages(this.chatId, this.pagination)
      .pipe(
        take(1),
        tap((res: PaginationRes<MessageRes>) => {
          res.items = res.items.reverse();
          // res.items.forEach((msg: MessageRes) => {
          // });
          if (this.pagination.page === 1) {
            this.messages.set(res)
            setTimeout(() => {
              this.scrollToBottom(false);
            }, 10)
          } else {
            this.messages.update((prev: PaginationRes<MessageRes>) => {
              const data = prev;
              data.page = res.page;
              data.limit = res.limit;
              data.total = res.total;
              data.items.push(...res.items);
              return data;
            })
          }
        })
      )
      .subscribe()
  }

  initConnection() {
    this.signalrService.startConnection(this.chatId)
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom(false);
      this.shouldScrollToBottom = false;
    }
  }

  ngAfterViewInit(): void {
    // подстраиваем высоту под восстановленный черновик
    this.autoResizeInput();
  }

  /** Растягивает поле ввода по содержимому: от одной до maxInputRows строк, дальше скролл */
  autoResizeInput(): void {
    const element = this.messageInput?.nativeElement;
    if (!element) {
      return;
    }

    const styles = getComputedStyle(element);
    const lineHeight = parseFloat(styles.lineHeight) || 20;
    const verticalPadding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    const maxHeight = lineHeight * this.maxInputRows + verticalPadding;

    element.style.height = 'auto';
    const contentHeight = element.scrollHeight;
    element.style.height = `${Math.min(contentHeight, maxHeight)}px`;
    element.style.overflowY = contentHeight > maxHeight ? 'auto' : 'hidden';
  }

  /** Enter отправляет сообщение, Shift+Enter переносит строку */
  onEnterKey(event: Event): void {
    event.preventDefault();
    this.sendMessage();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  sendMessage(): void {
    const question = this.newMessage;
    this.signalrService.sendMessage(this.chatId, question);
    this.publishToRecentChats(question);
  }

  /**
   * Сайдбар загрузил список чатов до того, как этот чат появился, поэтому о нём
   * ему нужно сказать отдельно. Имя на первом вопросе — сам вопрос: настоящее
   * придёт событием chatRenamed через пару секунд, когда его сгенерирует модель.
   */
  private publishToRecentChats(question: string): void {
    if (!this.chatMeta) {
      return;
    }

    const isFirstMessage = this.messages().items.length === 0;

    this.recentChatsService.upsert({
      id: this.chatId,
      name: isFirstMessage ? buildPendingChatTitle(question) : this.chatMeta.name,
      accessType: this.chatMeta.accessType,
      createdAt: this.chatMeta.createdAt,
      databaseId: this.chatMeta.databaseId,
      organizationId: this.chatMeta.organizationId,
      projectId: this.chatMeta.projectId,
      // Названия проекта и организации в ответе чата не приходят: они нужны только
      // для подсказки на строке списка и подтянутся при следующей загрузке.
      organizationName: '',
      projectName: ''
    });
  }

  copy(text: string) {
    navigator.clipboard.writeText(text)
    this.notificationService.showSuccess('');
  }

  getAiAnswer(aiAnswer: string) {
    return JSON.parse(aiAnswer ? aiAnswer : '{}');
  }

  hasVisibleBody(message: MessageRes): boolean {
    return !!(
      message.question ||
      message.answer ||
      message.query ||
      message.explanation ||
      this.getPresentationItems(message).length
    );
  }

  getPresentationItems(message: MessageRes): PresentationRenderItem[] {
    const parts = [...(message.parts ?? [])].sort((a, b) => a.order - b.order);
    const items: PresentationRenderItem[] = [];
    let collapsedGroup: MessagePartRes[] = [];

    const flushCollapsedGroup = () => {
      if (!collapsedGroup.length) {
        return;
      }

      items.push({
        kind: 'group',
        key: this.getStepGroupKey(message.id, collapsedGroup),
        parts: collapsedGroup,
      });
      collapsedGroup = [];
    };

    for (const part of parts) {
      if (this.isCollapsedPart(part)) {
        collapsedGroup.push(part);
        continue;
      }

      flushCollapsedGroup();
      items.push({
        kind: 'part',
        key: part.id,
        part,
      });
    }

    flushCollapsedGroup();
    return items;
  }

  getPartPresentation(part: MessagePartRes): MessagePartPresentation | null {
    return part.payloadJson.presentation ?? part.metadataJson?.presentation ?? null;
  }

  isCollapsedPart(part: MessagePartRes): boolean {
    return this.getPartPresentation(part)?.visibility === 'collapsed';
  }

  isVisiblePart(part: MessagePartRes): boolean {
    return !this.isCollapsedPart(part);
  }

  shouldRenderPartImmediately(part: MessagePartRes): boolean {
    return this.getPartPresentation(part)?.role === 'final';
  }

  isStepGroupExpanded(groupKey: string): boolean {
    return !!this.expandedStepGroups()[groupKey];
  }

  toggleStepGroup(groupKey: string): void {
    this.expandedStepGroups.update(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  }

  getPartStepId(part: MessagePartRes): string | null {
    return part.stepId
      ?? part.payloadJson.stepId
      ?? part.metadataJson?.stepId
      ?? this.getPartPresentation(part)?.stepId
      ?? null;
  }

  getPartTitle(part: MessagePartRes): string {
    const payloadTitle = 'title' in part.payloadJson ? part.payloadJson.title : null;
    return part.metadataJson?.title
      ?? payloadTitle
      ?? this.getPartStepId(part)
      ?? 'Step';
  }

  getPartReason(part: MessagePartRes): string {
    return this.getPartPresentation(part)?.reason
      ?? this.getPartTitle(part);
  }

  getAnalyticalMetadata(part: MessagePartRes): AnalyticalMessagePartMetadata | null {
    return part.payloadJson.analyticalMetadata
      ?? part.metadataJson?.analytical
      ?? null;
  }

  shouldShowAnalyticalSummary(part: MessagePartRes): boolean {
    if (this.isCollapsedPart(part)) {
      return false;
    }

    const metadata = this.getAnalyticalMetadata(part);
    if (!metadata) {
      return false;
    }

    return !!(
      metadata.confidenceLevel ||
      metadata.confidenceScore != null ||
      metadata.evidence?.length ||
      metadata.caveats?.length ||
      metadata.contradictions?.length ||
      metadata.remainingUnknowns?.length
    );
  }

  getEvidenceItems(part: MessagePartRes): string[] {
    return this.normalizeAnalyticalItems(this.getAnalyticalMetadata(part)?.evidence);
  }

  getCaveatItems(part: MessagePartRes): string[] {
    const metadata = this.getAnalyticalMetadata(part);
    return this.normalizeAnalyticalItems([
      ...(metadata?.caveats ?? []),
      ...(metadata?.contradictions ?? []),
      ...(metadata?.remainingUnknowns ?? []),
    ]);
  }

  getConfidenceLabel(part: MessagePartRes): string {
    const metadata = this.getAnalyticalMetadata(part);
    const level = metadata?.confidenceLevel ?? 'Low';
    const score = metadata?.confidenceScore;

    if (score == null) {
      return level;
    }

    return `${level} ${(score * 100).toFixed(0)}%`;
  }

  getConfidenceClass(part: MessagePartRes): string {
    const level = (this.getAnalyticalMetadata(part)?.confidenceLevel ?? 'Low').toLowerCase();
    if (level === 'high') {
      return 'is-high';
    }
    if (level === 'medium') {
      return 'is-medium';
    }
    return 'is-low';
  }

  getStepGroupLabel(parts: MessagePartRes[]): string {
    const hasTable = parts.some(part => part.type === MessagePartType.Table);
    const hasChart = parts.some(part => part.type === MessagePartType.Chart);
    const suffix = hasTable
      ? ' · есть таблицы'
      : hasChart
        ? ' · есть графики'
        : '';

    return `Шаги анализа · ${parts.length}${suffix}`;
  }

  getErrorText(part: MessagePartRes): string {
    if (part.type !== MessagePartType.Error) {
      return '';
    }

    return part.payloadJson.message
      ?? part.payloadJson.text
      ?? 'Error';
  }

  getCurrentExecutionLabel(message: MessageRes): string {
    const actualSteps = [...(this.executionStepsByMessage()[message.id] ?? [])].sort((a, b) => a.order - b.order);
    const actualRunningStep = actualSteps.find(step => step.status === 'running');
    if (actualRunningStep?.label) {
      return actualRunningStep.label;
    }

    const latestCompletedStep = [...actualSteps]
      .reverse()
      .find(step => step.status === 'success');

    if (!latestCompletedStep) {
      return this.getStepLabel('AnalyzeQuestion');
    }

    const nextStepLabel = this.getNextSequentialStepLabel(latestCompletedStep.type);
    if (nextStepLabel) {
      return nextStepLabel;
    }

    return latestCompletedStep.label || 'Обработка запроса';
  }

  getExecutionState(message: MessageRes): ExecutionStateView {
    const steps = [...(this.executionStepsByMessage()[message.id] ?? [])].sort((a, b) => a.order - b.order);
    const planBlueprint = this.getPlannedSteps(message, steps);
    const normalizedSteps = steps.map(step => {
      const blueprintStep = planBlueprint.find(item => item.order === step.order)
        ?? planBlueprint.find(item => item.type === step.type);

      if (!blueprintStep) {
        return step;
      }

      return {
        ...step,
        label: step.label || blueprintStep.label,
      };
    });
    const isRunning = message.status === MessageStatusEnum.Answering;
    const isFailed = message.status === MessageStatusEnum.Failed;
    const completedCount = normalizedSteps.filter(step => step.status === 'success').length;
    const pendingSteps = planBlueprint
      .filter(planStep => !normalizedSteps.some(existingStep => existingStep.order === planStep.order))
      .map((planStep, index) => ({
        stepId: `__pending__${planStep.type}__${index}`,
        order: planStep.order,
        type: planStep.type,
        label: planStep.label,
        status: 'pending' as const,
        synthetic: true,
      }));
    const baseTotal = Math.max(normalizedSteps.length + pendingSteps.length, normalizedSteps.length);
    const totalCount = isRunning ? Math.max(baseTotal + 1, 1) : Math.max(baseTotal, completedCount);
    const detail = isRunning
      ? `${completedCount} из ${totalCount} шагов завершено`
      : isFailed
        ? `Завершено ${completedCount} из ${Math.max(totalCount, 1)} шагов`
        : baseTotal
          ? `${completedCount} шаг${this.getStepPluralSuffix(completedCount)} выполнено`
          : '';

    const progress = totalCount > 0
      ? Math.max((completedCount / totalCount) * 100, isRunning ? 14 : 0)
      : 0;

    const hasActualRunningStep = normalizedSteps.some(step => step.status === 'running');
    const pendingStepsWithRunningState = pendingSteps.map((step, index) => ({
      ...step,
      status: isRunning && !hasActualRunningStep && index === 0 ? 'running' as const : step.status,
    }));

    const shouldShowSyntheticRunningStep = isRunning && !hasActualRunningStep && pendingStepsWithRunningState.length === 0;

    const visibleSteps = [
      ...normalizedSteps,
      ...(shouldShowSyntheticRunningStep
        ? [{
          stepId: '__running__',
          order: this.getCurrentRunningOrder(normalizedSteps, pendingStepsWithRunningState),
          type: 'Running',
          label: this.getCurrentRunningLabel(normalizedSteps, pendingStepsWithRunningState),
          status: 'running' as const,
          synthetic: true,
        }]
        : []),
      ...pendingStepsWithRunningState,
    ].sort((a, b) => a.order - b.order);

    const hasActivity = isRunning || normalizedSteps.length > 0;

    return {
      hasActivity,
      title: isRunning ? 'План выполнения' : isFailed ? 'Выполнение остановлено' : 'План выполнен',
      detail,
      progress: Math.min(progress, 100),
      completedCount,
      totalCount,
      steps: visibleSteps,
    };
  }

  scheduleToTelegram(message: MessageRes): void {
    if (!this.projectId) {
      return;
    }

    const defaultName = `Scheduled from chat – ${new Date(message.createdAt).toLocaleString()}`;

    this.selectedMessageId.set(message.id);
    this.selectedMessageName.set(defaultName);
    this.showSubscriptionDialog.set(true);
  }

  onSubscriptionCreated(): void {
    this.notificationService.showSuccess('Subscription created successfully');
    this.showSubscriptionDialog.set(false);
  }

  protected onActionClick($event: WidgetActionRes, message: MessageRes) {
    switch ($event.action) {
      case 'board':
        this.sendToBoard($event);
        break;
      case 'schedule':
        this.scheduleToTelegram(message);
        break;
    }
  }

  sendToBoard($event: WidgetActionRes): void {
    if (!$event.messageId || !this.orgId) {
      return;
    }
    const resultKind: 'table' | 'chart' = 'spec' in $event.data ? 'chart' : 'table';
    this.boardMessageId.set($event.messageId);
    this.boardResultKind.set(resultKind);
    this.showBoardDialog.set(true);
  }

  onBoardSuccess(event: {boardId: string; boardName: string}): void {
    this.showBoardDialog.set(false);
  }

  private scrollToBottom(smooth: boolean = true): void {
    try {
      const container = this.messagesList.nativeElement;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    } catch (err) {
      // console.error('Error scrolling to bottom:', err);
    }
  }

  private ensureExecutionState(messageId: string): void {
    this.executionStepsByMessage.update(prev => {
      if (prev[messageId]) {
        return prev;
      }
      return {
        ...prev,
        [messageId]: [],
      };
    });
  }

  private isStepCompleted(messageId: string, stepId?: string | null): boolean {
    if (!stepId) {
      return true;
    }

    return (this.completedStepIdsByMessage()[messageId] ?? []).includes(stepId);
  }

  private markStepCompleted(messageId: string, stepId?: string | null): void {
    if (!stepId) {
      return;
    }

    this.completedStepIdsByMessage.update(prev => {
      const currentStepIds = prev[messageId] ?? [];
      if (currentStepIds.includes(stepId)) {
        return prev;
      }

      return {
        ...prev,
        [messageId]: [...currentStepIds, stepId],
      };
    });
  }

  private bufferMessagePart(part: MessagePartRes): void {
    this.bufferedPartsByMessage.update(prev => ({
      ...prev,
      [part.messageId]: [...(prev[part.messageId] ?? []), part],
    }));
  }

  private normalizePartPayload(part: MessagePartRes): void {
    if (typeof part.payloadJson === 'string') {
      part.payloadJson = JSON.parse(part.payloadJson as unknown as string);
    }
  }

  private flushBufferedPartsForStep(messageId: string, stepId?: string | null): void {
    if (!stepId) {
      return;
    }

    const bufferedParts = this.bufferedPartsByMessage()[messageId] ?? [];
    const partsToShow = bufferedParts.filter(part => this.getPartStepId(part) === stepId);
    if (!partsToShow.length) {
      return;
    }

    this.bufferedPartsByMessage.update(prev => ({
      ...prev,
      [messageId]: (prev[messageId] ?? []).filter(part => this.getPartStepId(part) !== stepId),
    }));

    partsToShow
      .sort((a, b) => a.order - b.order)
      .forEach(part => this.appendMessagePart(messageId, part));
  }

  private appendMessagePart(messageId: string, part: MessagePartRes): void {
    this.messages.update(prev => ({
      ...prev,
      items: prev.items.map(ms => {
        if (ms.id !== messageId) {
          return ms;
        }

        const currentParts = ms.parts ?? [];
        if (currentParts.some(existingPart => existingPart.id === part.id)) {
          return ms;
        }

        return {
          ...ms,
          parts: [...currentParts, part].sort((a, b) => a.order - b.order),
        };
      })
    }));
  }

  private replaceMessagePart(part: MessagePartRes): void {
    const bufferedParts = this.bufferedPartsByMessage()[part.messageId] ?? [];
    const isBuffered = bufferedParts.some(bufferedPart => bufferedPart.id === part.id);
    const message = this.messages().items.find(ms => ms.id === part.messageId);
    const isRendered = !!message?.parts?.some(existingPart => existingPart.id === part.id);

    this.bufferedPartsByMessage.update(prev => ({
      ...prev,
      [part.messageId]: (prev[part.messageId] ?? []).map(bufferedPart =>
        bufferedPart.id === part.id ? part : bufferedPart
      ),
    }));

    this.messages.update(prev => ({
      ...prev,
      items: prev.items.map(ms => {
        if (ms.id !== part.messageId) {
          return ms;
        }

        const currentParts = ms.parts ?? [];
        const partIndex = currentParts.findIndex(existingPart => existingPart.id === part.id);
        if (partIndex < 0) {
          return ms;
        }

        return {
          ...ms,
          parts: currentParts
            .map(existingPart => existingPart.id === part.id ? part : existingPart)
            .sort((a, b) => a.order - b.order),
        };
      }),
    }));

    if (!isBuffered && !isRendered && this.isStepCompleted(part.messageId, this.getPartStepId(part))) {
      this.appendMessagePart(part.messageId, part);
    }
  }

  private getStepGroupKey(messageId: string, parts: MessagePartRes[]): string {
    return `${messageId}:${parts[0]?.order ?? 'steps'}`;
  }

  private normalizeAnalyticalItems(items?: string[] | null): string[] {
    return [...new Set((items ?? [])
      .map(item => item?.trim())
      .filter((item): item is string => !!item))]
      .slice(0, 3);
  }

  private upsertExecutionStep(event: MessageStepCompletedEvent | MessageStepUpdatedEvent): void {
    const normalizedStep = this.normalizeStepEvent(event);
    if (!normalizedStep) {
      return;
    }

    this.executionStepsByMessage.update(prev => {
      const currentSteps = [...(prev[event.messageId] ?? [])];
      const stepIndex = currentSteps.findIndex(step => step.stepId === normalizedStep.stepId);
      const nextStep: ExecutionStepView = {
        stepId: normalizedStep.stepId,
        order: normalizedStep.order,
        type: normalizedStep.type,
        label: normalizedStep.title || this.getStepLabel(normalizedStep.type),
        description: normalizedStep.description,
        status: normalizedStep.status === 'Success' ? 'success' : normalizedStep.status === 'Running' ? 'running' : normalizedStep.status === 'Pending' ? 'pending' : 'failed',
        completedAt: normalizedStep.completedAt ?? (normalizedStep.status === 'Success' ? new Date().toISOString() : undefined),
      };

      if (stepIndex >= 0) {
        currentSteps[stepIndex] = {
          ...currentSteps[stepIndex],
          ...nextStep,
        };
      } else {
        currentSteps.push(nextStep);
      }

      return {
        ...prev,
        [event.messageId]: currentSteps.sort((a, b) => a.order - b.order),
      };
    });
  }

  private getStepOrder(stepId: string | undefined, fallbackOrder: number): number {
    if (!stepId) {
      return fallbackOrder + 1;
    }

    const match = stepId.match(/\d+/);
    return match ? Number(match[0]) : fallbackOrder + 1;
  }

  private normalizeStepEvent(event: MessageStepCompletedEvent | MessageStepUpdatedEvent): {
    stepId: string;
    order: number;
    type: string;
    title?: string;
    description?: string;
    status: string;
    completedAt?: string | null;
  } | null {
    const payload = 'step' in event ? event.step : undefined;
    const stepId = payload?.id ?? ('stepId' in event ? event.stepId : undefined);
    const type = payload?.type ?? ('type' in event ? event.type : undefined) ?? 'UnknownStep';
    const status = payload?.status ?? ('status' in event ? event.status : undefined) ?? 'Success';

    if (!stepId && payload?.order == null && !type) {
      return null;
    }

    return {
      stepId: stepId ?? `${event.messageId}-${payload?.order ?? 'step'}`,
      order: payload?.order ?? ('order' in event ? event.order : undefined) ?? this.getStepOrder(stepId, 0),
      type,
      title: payload?.title ?? ('title' in event ? event.title : undefined),
      description: payload?.description ?? ('description' in event ? event.description : undefined),
      status,
      completedAt: payload?.completedAt ?? ('completedAt' in event ? event.completedAt : undefined) ?? null,
    };
  }

  private getStepLabel(type: string): string {
    const typeMap: Record<string, string> = {
      ExecuteSql: 'SQL-запрос',
      Answer: 'Формирование ответа',
      AnalyzeQuestion: 'Анализ запроса',
      ClarifyOrAssume: 'Формирование допущений',
      DefineMetric: 'Определение метрики',
      ProfileData: 'Профилирование данных',
      GenerateHypotheses: 'Формирование гипотез',
      TestHypothesis: 'Проверка гипотезы',
      CompareSegments: 'Сравнение сегментов',
      InvestigateAnomaly: 'Исследование аномалии',
      RootCauseAnalysis: 'Поиск причин',
      ValidateFinding: 'Проверка вывода',
      SynthesizeFindings: 'Синтез выводов',
      GenerateSql: 'Подготовка SQL',
      ValidateSql: 'Проверка запроса',
      BuildChart: 'Построение графика',
      BuildTable: 'Подготовка таблицы',
    };

    if (typeMap[type]) {
      return typeMap[type];
    }

    return type
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/_/g, ' ')
      .trim();
  }

  private getCurrentRunningLabel(steps: ExecutionStepView[], pendingSteps: ExecutionStepView[]): string {
    if (!steps.length && pendingSteps.length) {
      return pendingSteps[0].label;
    }

    if (!steps.length) {
      return 'Анализ запроса';
    }

    const nextPending = pendingSteps[0];
    if (nextPending) {
      return nextPending.label;
    }

    const lastStep = steps[steps.length - 1];
    if (lastStep.type === 'ExecuteSql') {
      return 'Формирование ответа';
    }

    return 'Следующий шаг';
  }

  private getCurrentRunningOrder(steps: ExecutionStepView[], pendingSteps: ExecutionStepView[]): number {
    const nextPending = pendingSteps[0];
    if (nextPending) {
      return nextPending.order - 0.5;
    }

    if (steps.length) {
      return steps[steps.length - 1].order + 1;
    }

    return 1;
  }

  private getPlannedSteps(message: MessageRes, steps: ExecutionStepView[]): Array<{order: number; type: string; label: string}> {
    const observations = this.getAiObservations(message.aiAnswer);
    if (observations.length) {
      return observations.map((observation, index) => ({
        order: index + 1,
        type: this.getObservationType(observation, index),
        label: this.getObservationLabel(observation, index),
      }));
    }

    const hasSqlStep = steps.some(step => step.type === 'ExecuteSql');
    const hasAnswerStep = steps.some(step => step.type === 'Answer');
    const hasChartStep = steps.some(step => step.type === 'BuildChart');
    const hasTableStep = steps.some(step => step.type === 'BuildTable');

    if (hasSqlStep || hasAnswerStep) {
      return [
        {order: 1, type: 'ExecuteSql', label: this.getStepLabel('ExecuteSql')},
        {order: 2, type: 'BuildTable', label: this.getStepLabel(hasChartStep ? 'BuildChart' : hasTableStep ? 'BuildTable' : 'BuildTable')},
        {order: 3, type: 'Answer', label: this.getStepLabel('Answer')},
      ];
    }

    return [
      {order: 1, type: 'AnalyzeQuestion', label: this.getStepLabel('AnalyzeQuestion')},
      {order: 2, type: 'GenerateSql', label: this.getStepLabel('GenerateSql')},
      {order: 3, type: 'ExecuteSql', label: this.getStepLabel('ExecuteSql')},
      {order: 4, type: 'Answer', label: this.getStepLabel('Answer')},
    ];
  }

  private getAiObservations(aiAnswer?: string | null): AiObservation[] {
    if (!aiAnswer) {
      return [];
    }

    try {
      const parsed = JSON.parse(aiAnswer);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter((item): item is AiObservation => !!item && typeof item === 'object');
    } catch {
      return [];
    }
  }

  private getObservationType(observation: AiObservation, index: number): string {
    const metadataType = observation.Metadata?.['type'];
    if (typeof metadataType === 'string' && metadataType.trim()) {
      return metadataType.trim();
    }

    if (typeof observation.Type === 'string' && observation.Type.trim()) {
      return observation.Type.trim();
    }

    return `Observation${index + 1}`;
  }

  private getObservationLabel(observation: AiObservation, index: number): string {
    const metadataTitle = observation.Metadata?.['title'];
    if (typeof metadataTitle === 'string' && metadataTitle.trim()) {
      return metadataTitle.trim();
    }

    if (typeof observation.Summary === 'string' && observation.Summary.trim()) {
      return this.truncateStepLabel(observation.Summary.trim());
    }

    return `Шаг ${index + 1}`;
  }

  private truncateStepLabel(label: string, maxLength: number = 72): string {
    if (label.length <= maxLength) {
      return label;
    }

    return `${label.slice(0, maxLength).trimEnd()}…`;
  }

  private getStepPluralSuffix(value: number): string {
    const mod10 = value % 10;
    const mod100 = value % 100;

    if (mod10 === 1 && mod100 !== 11) {
      return '';
    }

    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return 'а';
    }

    return 'ов';
  }

  private getNextSequentialStepLabel(stepType: string): string | null {
    const sequence = ['AnalyzeQuestion', 'GenerateSql', 'ExecuteSql', 'BuildTable', 'Answer'];
    const currentIndex = sequence.indexOf(stepType);
    if (currentIndex === -1) {
      return null;
    }

    const nextType = sequence[currentIndex + 1];
    return nextType ? this.getStepLabel(nextType) : null;
  }

  private loadChat(chatId: string): void {
    this.chatId = chatId;
    this.resetChatState();
    this.initConnection();
    this.loadChatMeta();
    this.getMessages();
  }

  private resetChatState(): void {
    this.chatMeta = null;
    this.projectId = '';
    this.orgId = '';
    this.pagination = new PaginationParams();
    this.messages.set(new PaginationRes<MessageRes>());
    this.executionStepsByMessage.set({});
    this.completedStepIdsByMessage.set({});
    this.bufferedPartsByMessage.set({});
    this.selectedMessageId.set('');
    this.selectedMessageName.set('');
    this.boardMessageId.set('');
    this.shouldScrollToBottom = false;
  }

  private loadChatMeta(): void {
    this.chatService.getChatById(this.chatId)
      .pipe(
        take(1),
        tap((chatInfo) => {
          this.chatMeta = chatInfo;
          this.projectId = chatInfo.projectId;
          this.orgId = chatInfo.organizationId;
          const orgContext = new OrganizationRes();
          orgContext.id = chatInfo.organizationId;
          const projectContext = new ProjectRes();
          projectContext.id = chatInfo.projectId;
          this.contextService.setOrganization(orgContext);
          this.contextService.setProject(projectContext);
        })
      )
      .subscribe();
  }
}

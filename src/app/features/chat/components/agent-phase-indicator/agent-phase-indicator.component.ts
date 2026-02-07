import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {AgentPhase} from '@shared/enums/agent-phase.enum';

const PHASE_CONFIG: Record<AgentPhase, { label: string; icon: string } | null> = {
  [AgentPhase.Idle]: null,
  [AgentPhase.Completed]: null,
  [AgentPhase.Analyzing]: {label: 'Анализирую вопрос...', icon: '&#129300;'},
  [AgentPhase.Preflight]: {label: 'Проверяю доступность данных...', icon: '&#128269;'},
  [AgentPhase.Planning]: {label: 'Планирую выполнение...', icon: '&#128203;'},
  [AgentPhase.Executing]: {label: 'Выполняю...', icon: '&#9881;'},
  [AgentPhase.Validating]: {label: 'Проверяю результаты...', icon: '&#9989;'},
};

@Component({
  selector: 'app-agent-phase-indicator',
  standalone: true,
  templateUrl: './agent-phase-indicator.component.html',
  styleUrl: './agent-phase-indicator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgentPhaseIndicatorComponent {
  @Input() phase: AgentPhase = AgentPhase.Idle;

  get config(): { label: string; icon: string } | null {
    return PHASE_CONFIG[this.phase] ?? null;
  }
}

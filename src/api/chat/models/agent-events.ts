export interface IntentAnalyzedEvent {
  type: string;
  needsClarification: boolean;
  ambiguities: string[];
}

export interface ClarificationNeededEvent {
  messageId: string;
  questions: string[];
}

export interface PreflightWarningEvent {
  messageId: string;
  warnings: string[];
  suggestions: string[];
}

export interface PreflightBlockedEvent {
  messageId: string;
  blockers: string[];
  reason: string;
}

export interface EdgeCaseDetectedEvent {
  messageId: string;
  stepId: string;
  caseType: string;
  description: string;
  note: string;
}

export interface UpdateStatusEvent {
  status: string;
  phase: 'intent' | 'preflight' | 'execution' | 'formation';
  step: string;
}

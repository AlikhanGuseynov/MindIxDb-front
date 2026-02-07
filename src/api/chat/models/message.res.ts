import {MessageStatusEnum} from '@shared/enums/message-status.enum';
import {MessagePartRes} from '@api/chat/models/message-part.res';
import {AgentPhase} from '@shared/enums/agent-phase.enum';

export interface MessageRes {
  id: string;
  senderId: string;
  question: string;
  answer?: string | null;
  aiAnswer?: string | null;
  query?: string | null;
  explanation?: string | null;
  createdAt: string;
  errorMessage: string;
  status: MessageStatusEnum;
  chatId: number;
  parts?: MessagePartRes[];
  suggestions?: string[];
  warnings?: string[];
  edgeCaseNotes?: string[];
  needsClarification?: boolean;
  clarificationQuestions?: string[];
  agentPhase?: AgentPhase;
}

import { IntegrationProvider } from './integration-provider.enum';
import { IntegrationConnectionStatus } from './integration-connection-status.enum';

export class UserIntegrationResDto {
  id = '';
  provider: IntegrationProvider = IntegrationProvider.Telegram;
  displayName = '';
  status: IntegrationConnectionStatus = IntegrationConnectionStatus.WaitingForUser;
  isEnabled = true;
  lastTestedAt: string | null = null;
  lastError: string | null = null;
  createdAt = '';
  projectId = '';
  projectName = '';
  organizationId = '';
  organizationName = '';
}

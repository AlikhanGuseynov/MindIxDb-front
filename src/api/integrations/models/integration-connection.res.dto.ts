import { IntegrationProvider } from './integration-provider.enum';
import { IntegrationConnectionStatus } from './integration-connection-status.enum';

export interface IntegrationConnectionResDto {
  id: string;
  provider: IntegrationProvider;
  displayName: string;
  status: IntegrationConnectionStatus;
  lastTestedAt: string | null;
  lastError: string | null;
}

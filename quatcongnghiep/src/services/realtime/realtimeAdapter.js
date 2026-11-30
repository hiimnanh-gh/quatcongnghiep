import { envConfig } from '@/config/envConfig';
import { createMockRealtimeClient } from '@/services/realtime/mockRealtimeClient';
import { createWebsocketClient } from '@/services/realtime/websocketClient';

/**
 * Select the appropriate realtime transport adapter based on explicit environment configuration.
 * Never silently falls back to mock simulation when VITE_USE_MOCK_DATA is false.
 */
export function createRealtimeAdapter(options = {}) {
  if (envConfig.VITE_USE_MOCK_DATA) {
    return createMockRealtimeClient(options);
  }
  return createWebsocketClient(options);
}

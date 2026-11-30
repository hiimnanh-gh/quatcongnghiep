import { telemetryMockService } from '@/mocks/services/telemetryMockService';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { selectService } from '@/services/serviceFactory';

const realTelemetryService = {
  async getFarmTelemetrySnapshot(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FANS, { signal: options.signal });
    return res.data;
  },
};

export const telemetryService = selectService(telemetryMockService, realTelemetryService);

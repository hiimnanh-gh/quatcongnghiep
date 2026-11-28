import { automationMockService } from '@/mocks/services/automationMockService';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { selectService } from '@/services/serviceFactory';

const realAutomationService = {
  async getAutomationConfig(barnId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.AUTOMATION, {
      params: { barnId },
      signal: options.signal,
    });
    return res.data;
  },
  async saveAutomationConfig(payload, options = {}) {
    const res = await httpClient.put(API_ENDPOINTS.AUTOMATION, payload, { signal: options.signal });
    return res.data;
  },
};

export const automationService = selectService(automationMockService, realAutomationService);

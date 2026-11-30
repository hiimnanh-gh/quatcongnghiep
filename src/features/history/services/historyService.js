import { historyMockService } from '@/mocks/services/historyMockService';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { selectService } from '@/services/serviceFactory';

const realHistoryService = {
  async getAuditLogs(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.AUDIT_LOGS, {
      params: filters,
      signal: options.signal,
    });
    return res.data;
  },
  async getCommandHistory(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.COMMAND_HISTORY, {
      params: filters,
      signal: options.signal,
    });
    return res.data;
  },
};

export const historyService = selectService(historyMockService, realHistoryService);

import { fanMockService } from '@/mocks/services/fanMockService';
import { fanSchema } from '@/schemas/fan.schema';
import { fanTelemetrySchema } from '@/schemas/fanTelemetry.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realFanService = {
  async getControlPolicy(options = {}) {
    try {
      const res = await httpClient.get(`${API_ENDPOINTS.FANS}/control-policy`, {
        signal: options.signal,
      });
      return res.data;
    } catch {
      // Fail safely in real API mode when policy endpoint is unavailable; never use simulated policy
      return {
        minVentilationByBarn: null,
        freshness: null,
        source: 'unavailable',
      };
    }
  },
  async getFans(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FANS, {
      params: filters,
      signal: options.signal,
    });
    return validateListResponse(fanSchema, res.data, 'fanService.getFans');
  },
  async getFanById(fanId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FAN_DETAIL(fanId), { signal: options.signal });
    return validateResponse(fanSchema, res.data, 'fanService.getFanById');
  },
  async getFanTelemetry(filters = {}, options = {}) {
    const url = filters.fanId ? API_ENDPOINTS.FAN_TELEMETRY(filters.fanId) : API_ENDPOINTS.FANS;
    const res = await httpClient.get(url, { params: filters, signal: options.signal });
    return validateListResponse(fanTelemetrySchema, res.data, 'fanService.getFanTelemetry');
  },
  async getFanHistory(fanId, range = '24h', options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FAN_HISTORY(fanId), {
      params: { range },
      signal: options.signal,
    });
    return res.data;
  },
  async getFanCommands(fanId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FAN_COMMANDS(fanId), {
      signal: options.signal,
    });
    return res.data;
  },
  async getCommandStatus(commandId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.COMMAND_STATUS(commandId), {
      signal: options.signal,
    });
    return res.data;
  },
  async sendFanCommand(payload, options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.FAN_COMMANDS(payload.fanId), payload, {
      signal: options.signal,
    });
    return res.data;
  },
  async sendGroupFanCommand(payload, options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.FAN_GROUP_COMMANDS, payload, {
      signal: options.signal,
    });
    return res.data;
  },
  async updateFanMetadata(fanId, updates, options = {}) {
    const res = await httpClient.patch(API_ENDPOINTS.FAN_DETAIL(fanId), updates, {
      signal: options.signal,
    });
    return validateResponse(fanSchema, res.data, 'fanService.updateFanMetadata');
  },
};

export const fanService = selectService(fanMockService, realFanService);

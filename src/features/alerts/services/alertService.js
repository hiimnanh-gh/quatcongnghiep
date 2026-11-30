import { alertMockService } from '@/mocks/services/alertMockService';
import { alertSchema } from '@/schemas/alert.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realAlertService = {
  async getAlerts(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.ALERTS, {
      params: filters,
      signal: options.signal,
    });
    return validateListResponse(alertSchema, res.data, 'alertService.getAlerts');
  },
  async getAlertById(alertId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.ALERT_DETAIL(alertId), {
      signal: options.signal,
    });
    return validateResponse(alertSchema, res.data, 'alertService.getAlertById');
  },
  async acknowledgeAlert(alertId, payload = {}, options = {}) {
    const res = await httpClient.post(
      API_ENDPOINTS.ALERT_ACKNOWLEDGE(alertId),
      payload,
      { signal: options.signal }
    );
    return validateResponse(alertSchema, res.data, 'alertService.acknowledgeAlert');
  },
  async acknowledgeAlertsBulk(alertIds = [], payload = {}, options = {}) {
    const res = await httpClient.post(
      `${API_ENDPOINTS.ALERTS}/acknowledge-bulk`,
      { alertIds, ...payload },
      { signal: options.signal }
    );
    return res.data;
  },
};

export const alertService = selectService(alertMockService, realAlertService);

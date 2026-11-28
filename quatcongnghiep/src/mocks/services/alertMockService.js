import { ALERT_STATUS } from '@/constants/alertStatus';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { alertSchema } from '@/schemas/alert.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

export const alertMockService = {
  getAlerts(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const filtered = repo.alerts.filter((alert) => {
        if (filters.barnId && alert.barnId !== filters.barnId) return false;
        if (filters.severity && alert.severity !== filters.severity) return false;
        if (filters.status && alert.status !== filters.status) return false;
        return true;
      });
      return validateListResponse(alertSchema, filtered, 'alertMockService.getAlerts');
    }, options);
  },

  getAlertById(alertId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.alerts.find((item) => item.id === alertId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy cảnh báo ${alertId}.`,
          status: 404,
        });
      }
      return validateResponse(alertSchema, found, 'alertMockService.getAlertById');
    }, options);
  },

  acknowledgeAlert(alertId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const index = repo.alerts.findIndex((item) => item.id === alertId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy cảnh báo ${alertId}.`,
          status: 404,
        });
      }
      const updated = validateResponse(
        alertSchema,
        {
          ...repo.alerts[index],
          status: ALERT_STATUS.ACKNOWLEDGED,
          acknowledgedAt: repo.alerts[index].acknowledgedAt || new Date().toISOString(),
        },
        'alertMockService.acknowledgeAlert'
      );
      repo.alerts[index] = updated;
      return updated;
    }, options);
  },
};

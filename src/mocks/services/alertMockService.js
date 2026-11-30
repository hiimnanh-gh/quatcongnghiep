import { ALERT_STATUS } from '@/constants/alertStatus';
import { PERMISSIONS } from '@/constants/permissions';
import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { alertSchema } from '@/schemas/alert.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { useAuthStore } from '@/stores/authStore';

function assertAcknowledgePermission(options = {}) {
  const permissions = options.permissions ?? useAuthStore.getState().permissions ?? [];
  if (!hasPermission(permissions, PERMISSIONS.ACKNOWLEDGE_ALERTS)) {
    throw new AppApiError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Tài khoản không có quyền xác nhận cảnh báo.',
    });
  }
}

export const alertMockService = {
  getAlerts(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const filtered = repo.alerts.filter((alert) => {
        if (filters.barnId && alert.barnId !== filters.barnId) return false;
        if (filters.severity && alert.severity !== filters.severity) return false;
        if (filters.status && alert.status !== filters.status) return false;
        if (filters.category && alert.category !== filters.category) return false;
        if (filters.deviceId && alert.deviceId !== filters.deviceId) return false;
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

  acknowledgeAlert(alertId, payload = {}, options = {}) {
    return simulateMockRequest(() => {
      assertAcknowledgePermission(options);
      const repo = getMockRepository();
      const index = repo.alerts.findIndex((item) => item.id === alertId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy cảnh báo ${alertId}.`,
          status: 404,
        });
      }

      const existing = repo.alerts[index];
      if (existing.status === ALERT_STATUS.ACKNOWLEDGED) {
        throw new AppApiError({
          code: 'CONFLICT',
          status: 409,
          message: `Cảnh báo ${alertId} đã được xác nhận trước đó.`,
        });
      }
      if (existing.status === ALERT_STATUS.RESOLVED) {
        throw new AppApiError({
          code: 'CONFLICT',
          status: 409,
          message: `Cảnh báo ${alertId} đã được xử lý xong.`,
        });
      }

      const now = new Date().toISOString();
      const authUser = useAuthStore.getState().user;
      const actorName = payload?.actorName || authUser?.fullName || 'Người vận hành';
      const note = (payload?.note || '').trim() || null;

      const updated = validateResponse(
        alertSchema,
        {
          ...existing,
          status: ALERT_STATUS.ACKNOWLEDGED,
          acknowledgedAt: now,
          acknowledgedBy: actorName,
          acknowledgementNote: note,
          updatedAt: now,
          timeline: [
            ...(existing.timeline || []),
            {
              id: `EVT-${alertId}-${(existing.timeline?.length || 0) + 1}`,
              type: 'acknowledged',
              title: 'Đã xác nhận tiếp nhận cảnh báo',
              actor: actorName,
              note,
              timestamp: now,
            },
          ],
        },
        'alertMockService.acknowledgeAlert'
      );
      repo.alerts[index] = updated;

      // Record audit log for alert acknowledgement
      repo.auditLogs = [
        {
          id: `LOG-${String(repo.auditLogs.length + 1).padStart(3, '0')}`,
          actorId: authUser?.id || 'USR-002',
          actorName,
          action: 'ACKNOWLEDGE_ALERT',
          targetType: 'alert',
          targetId: alertId,
          barnId: existing.barnId,
          summary: `Xác nhận cảnh báo ${alertId}: ${existing.title}${note ? ` (${note})` : ''}`,
          result: 'success',
          beforeValue: existing.status,
          afterValue: ALERT_STATUS.ACKNOWLEDGED,
          relatedCommandId: null,
          relatedAlertId: alertId,
          isSimulatedRecord: true,
          timestamp: now,
        },
        ...repo.auditLogs,
      ];

      return updated;
    }, options);
  },

  acknowledgeAlertsBulk(alertIds = [], payload = {}, options = {}) {
    return simulateMockRequest(() => {
      assertAcknowledgePermission(options);
      const repo = getMockRepository();
      const succeeded = [];
      const failed = [];
      const now = new Date().toISOString();
      const authUser = useAuthStore.getState().user;
      const actorName = payload?.actorName || authUser?.fullName || 'Người vận hành';
      const note = (payload?.note || '').trim() || null;

      for (const alertId of alertIds) {
        const idx = repo.alerts.findIndex((a) => a.id === alertId);
        if (idx === -1) {
          failed.push({ alertId, reason: 'Không tìm thấy cảnh báo.' });
          continue;
        }
        const existing = repo.alerts[idx];
        if (existing.status !== ALERT_STATUS.ACTIVE) {
          failed.push({
            alertId,
            reason:
              existing.status === ALERT_STATUS.ACKNOWLEDGED
                ? 'Đã được xác nhận trước đó.'
                : 'Đã ở trạng thái đã xử lý.',
          });
          continue;
        }
        const updated = validateResponse(
          alertSchema,
          {
            ...existing,
            status: ALERT_STATUS.ACKNOWLEDGED,
            acknowledgedAt: now,
            acknowledgedBy: actorName,
            acknowledgementNote: note,
            updatedAt: now,
            timeline: [
              ...(existing.timeline || []),
              {
                id: `EVT-${alertId}-${(existing.timeline?.length || 0) + 1}`,
                type: 'acknowledged',
                title: 'Xác nhận hàng loạt cảnh báo',
                actor: actorName,
                note,
                timestamp: now,
              },
            ],
          },
          'alertMockService.acknowledgeAlertsBulk'
        );
        repo.alerts[idx] = updated;
        succeeded.push(updated);
      }

      return { succeeded, failed };
    }, options);
  },
};

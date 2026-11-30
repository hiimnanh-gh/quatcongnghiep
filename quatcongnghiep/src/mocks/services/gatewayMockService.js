import { PERMISSIONS } from '@/constants/permissions';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { appendMockAuditLog, requireMockPermission } from '@/mocks/utils/mockAccessControl';
import { gatewaySchema } from '@/schemas/gateway.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

export const gatewayMockService = {
  getGateways(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return validateListResponse(gatewaySchema, repo.gateways, 'gatewayMockService.getGateways');
    }, options);
  },

  getGatewayById(gatewayId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.gateways.find((gw) => gw.id === gatewayId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy gateway ${gatewayId}.`,
          status: 404,
        });
      }
      return validateResponse(gatewaySchema, found, 'gatewayMockService.getGatewayById');
    }, options);
  },

  updateGateway(gatewayId, updates, options = {}) {
    return simulateMockRequest(() => {
      requireMockPermission(PERMISSIONS.MANAGE_DEVICES, options);
      const repo = getMockRepository();
      const index = repo.gateways.findIndex((gw) => gw.id === gatewayId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy gateway ${gatewayId}.`,
          status: 404,
        });
      }

      const current = repo.gateways[index];
      const updated = validateResponse(
        gatewaySchema,
        {
          ...current,
          name: updates.name !== undefined ? String(updates.name).trim() : current.name,
          barnId: updates.barnId !== undefined ? updates.barnId || null : current.barnId,
          description:
            updates.description !== undefined
              ? String(updates.description).trim()
              : current.description,
        },
        'gatewayMockService.updateGateway'
      );

      repo.gateways[index] = updated;

      appendMockAuditLog(
        repo,
        {
          action: 'UPDATE_GATEWAY_METADATA',
          targetType: 'gateway',
          targetId: updated.id,
          barnId: updated.barnId || null,
          summary: `Cập nhật thông tin hiển thị gateway ${updated.name}.`,
          beforeValue: current.name,
          afterValue: updated.name,
        },
        options
      );

      return updated;
    }, options);
  },
};

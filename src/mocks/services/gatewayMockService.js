import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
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
};

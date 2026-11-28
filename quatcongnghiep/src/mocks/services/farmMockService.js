import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { farmSchema } from '@/schemas/farm.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

export const farmMockService = {
  getFarms(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return validateListResponse(farmSchema, repo.farms, 'farmMockService.getFarms');
    }, options);
  },

  getFarmById(farmId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.farms.find((item) => item.id === farmId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy trang trại ${farmId}.`,
          status: 404,
        });
      }
      return validateResponse(farmSchema, found, 'farmMockService.getFarmById');
    }, options);
  },
};

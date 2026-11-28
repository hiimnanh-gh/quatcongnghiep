import { generateFanHistory } from '@/mocks/generators/generateFanHistory';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { fanSchema } from '@/schemas/fan.schema';
import { fanTelemetrySchema } from '@/schemas/fanTelemetry.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

export const fanMockService = {
  getFans(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const search = (filters.search || '').trim().toLowerCase();
      const filtered = repo.fans.filter((fan) => {
        if (filters.barnId && fan.barnId !== filters.barnId) return false;
        if (
          search &&
          !fan.name.toLowerCase().includes(search) &&
          !fan.code.toLowerCase().includes(search)
        ) {
          return false;
        }
        return true;
      });
      return validateListResponse(fanSchema, filtered, 'fanMockService.getFans');
    }, options);
  },

  getFanById(fanId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.fans.find((item) => item.id === fanId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy quạt ${fanId}.`,
          status: 404,
        });
      }
      return validateResponse(fanSchema, found, 'fanMockService.getFanById');
    }, options);
  },

  getFanTelemetry(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      let list = repo.fanTelemetry;
      if (filters.fanId) {
        list = list.filter((item) => item.fanId === filters.fanId);
      }
      if (filters.barnId) {
        const barnFanIds = new Set(
          repo.fans.filter((f) => f.barnId === filters.barnId).map((f) => f.id)
        );
        list = list.filter((item) => barnFanIds.has(item.fanId));
      }
      return validateListResponse(fanTelemetrySchema, list, 'fanMockService.getFanTelemetry');
    }, options);
  },

  getFanHistory(fanId, range = '24h', options = {}) {
    return simulateMockRequest(() => generateFanHistory({ fanId, range }), options);
  },
};

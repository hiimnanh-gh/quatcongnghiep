import { OPERATION_MODE } from '@/constants/operationMode';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { barnSchema } from '@/schemas/barn.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

export const barnMockService = {
  getBarns(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const search = (filters.search || '').trim().toLowerCase();
      const filtered = repo.barns.filter((barn) => {
        if (filters.farmId && barn.farmId !== filters.farmId) return false;
        if (filters.operationMode && barn.operationMode !== filters.operationMode) return false;
        if (
          search &&
          !barn.name.toLowerCase().includes(search) &&
          !barn.code.toLowerCase().includes(search)
        ) {
          return false;
        }
        return true;
      });
      return validateListResponse(barnSchema, filtered, 'barnMockService.getBarns');
    }, options);
  },

  getBarnById(barnId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const found = repo.barns.find((item) => item.id === barnId);
      if (!found) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy chuồng nuôi ${barnId}.`,
          status: 404,
        });
      }
      return validateResponse(barnSchema, found, 'barnMockService.getBarnById');
    }, options);
  },

  createBarn(payload, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const normalizedCode = (payload.code || '').trim().toLowerCase();
      if (repo.barns.some((item) => item.code.trim().toLowerCase() === normalizedCode)) {
        throw new AppApiError({
          code: 'CONFLICT',
          message: `Mã chuồng "${payload.code}" đã tồn tại trong hệ thống.`,
          status: 409,
        });
      }
      const now = new Date().toISOString();
      const created = validateResponse(
        barnSchema,
        {
          ...payload,
          id: payload.id || `BARN-${repo.barns.length + 1}`,
          operationMode: payload.operationMode || OPERATION_MODE.AUTO,
          createdAt: now,
          updatedAt: now,
        },
        'barnMockService.createBarn'
      );
      repo.barns.push(created);
      return created;
    }, options);
  },

  updateBarn(barnId, updates, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const index = repo.barns.findIndex((item) => item.id === barnId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy chuồng nuôi ${barnId}.`,
          status: 404,
        });
      }
      if (updates.code) {
        const normalizedCode = updates.code.trim().toLowerCase();
        if (
          repo.barns.some(
            (item) => item.id !== barnId && item.code.trim().toLowerCase() === normalizedCode
          )
        ) {
          throw new AppApiError({
            code: 'CONFLICT',
            message: `Mã chuồng "${updates.code}" đã được sử dụng bởi chuồng khác.`,
            status: 409,
          });
        }
      }
      const updated = validateResponse(
        barnSchema,
        {
          ...repo.barns[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        },
        'barnMockService.updateBarn'
      );
      repo.barns[index] = updated;
      return updated;
    }, options);
  },

  getBarnLayout(barnId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const layout = repo.barnLayouts[barnId];
      if (!layout) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Chưa có sơ đồ cho chuồng ${barnId}.`,
          status: 404,
        });
      }
      return layout;
    }, options);
  },
};

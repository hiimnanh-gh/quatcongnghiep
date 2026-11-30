import { PERMISSIONS } from '@/constants/permissions';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { appendMockAuditLog, requireMockPermission } from '@/mocks/utils/mockAccessControl';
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

  updateFarm(farmId, updates, options = {}) {
    return simulateMockRequest(() => {
      requireMockPermission(PERMISSIONS.MANAGE_DEVICES, options);
      const repo = getMockRepository();
      const index = repo.farms.findIndex((item) => item.id === farmId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy trang trại ${farmId}.`,
          status: 404,
        });
      }

      const current = repo.farms[index];
      const updated = validateResponse(
        farmSchema,
        {
          ...current,
          name: updates.name !== undefined ? String(updates.name).trim() : current.name,
          address: updates.address !== undefined ? String(updates.address).trim() : current.address,
          timezone: updates.timezone !== undefined ? String(updates.timezone).trim() : current.timezone,
          description:
            updates.description !== undefined
              ? String(updates.description).trim()
              : current.description,
        },
        'farmMockService.updateFarm'
      );

      repo.farms[index] = updated;
      if (index === 0) {
        repo.settings.farmName = updated.name;
        repo.settings.timezone = updated.timezone;
      }

      appendMockAuditLog(
        repo,
        {
          action: 'UPDATE_FARM_SETTINGS',
          targetType: 'farm',
          targetId: updated.id,
          summary: `Cập nhật thông tin trang trại ${updated.name}.`,
          beforeValue: current.name,
          afterValue: updated.name,
        },
        options
      );

      return updated;
    }, options);
  },
};

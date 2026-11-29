import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { auditLogSchema } from '@/schemas/auditLog.schema';
import { commandSchema } from '@/schemas/command.schema';
import { validateListResponse } from '@/services/api/responseValidator';

function paginateList(items, { page = 1, pageSize = 50 } = {}) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    pagination: { page: safePage, pageSize, totalItems, totalPages },
  };
}

export const historyMockService = {
  getAuditLogs(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const search = (filters.search || '').trim().toLowerCase();
      const filtered = repo.auditLogs.filter((entry) => {
        if (filters.targetType && entry.targetType !== filters.targetType) return false;
        if (filters.barnId && entry.barnId !== filters.barnId) return false;
        if (filters.actorId && entry.actorId !== filters.actorId) return false;
        if (filters.action && entry.action !== filters.action) return false;
        if (
          search &&
          !entry.summary.toLowerCase().includes(search) &&
          !entry.actorName.toLowerCase().includes(search) &&
          !entry.targetId.toLowerCase().includes(search)
        ) {
          return false;
        }
        return true;
      });
      const validated = validateListResponse(
        auditLogSchema,
        filtered,
        'historyMockService.getAuditLogs'
      );
      return paginateList(validated, filters);
    }, options);
  },

  getCommandHistory(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const filtered = repo.commands.filter((cmd) => {
        if (filters.deviceId && cmd.deviceId !== filters.deviceId) return false;
        if (filters.status && cmd.status !== filters.status) return false;
        return true;
      });
      const validated = validateListResponse(
        commandSchema,
        filtered,
        'historyMockService.getCommandHistory'
      );
      return paginateList(validated, filters);
    }, options);
  },
};

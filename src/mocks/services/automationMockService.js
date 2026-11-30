import { PERMISSIONS } from '@/constants/permissions';
import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { automationExecutionSchema } from '@/schemas/automationExecution.schema';
import { automationRuleSchema } from '@/schemas/automationRule.schema';
import { scheduleSchema } from '@/schemas/schedule.schema';
import { ventilationStageSchema } from '@/schemas/ventilationStage.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { useAuthStore } from '@/stores/authStore';

function assertManageAutomationPermission(options = {}) {
  const permissions = options.permissions ?? useAuthStore.getState().permissions ?? [];
  if (!hasPermission(permissions, PERMISSIONS.MANAGE_AUTOMATION)) {
    throw new AppApiError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Tài khoản không có quyền chỉnh sửa cấu hình tự động hóa.',
    });
  }
}

function nextEntityId(prefix, items = []) {
  let maxNum = 0;
  for (const item of items) {
    const match = String(item.id || '').match(/(\d+)$/);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
}

export const automationMockService = {
  getAutomationConfig(barnId, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const filterByBarn = (items) =>
        barnId ? items.filter((item) => item.barnId === barnId) : items;

      return {
        stages: validateListResponse(
          ventilationStageSchema,
          filterByBarn(repo.ventilationStages),
          'automationMockService.stages'
        ),
        rules: validateListResponse(
          automationRuleSchema,
          filterByBarn(repo.automationRules),
          'automationMockService.rules'
        ),
        schedules: validateListResponse(
          scheduleSchema,
          filterByBarn(repo.schedules),
          'automationMockService.schedules'
        ),
      };
    }, options);
  },

  saveAutomationConfig(payload, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      if (Array.isArray(payload.rules)) {
        repo.automationRules = validateListResponse(
          automationRuleSchema,
          payload.rules,
          'automationMockService.saveRules'
        );
      }
      if (Array.isArray(payload.schedules)) {
        repo.schedules = validateListResponse(
          scheduleSchema,
          payload.schedules,
          'automationMockService.saveSchedules'
        );
      }
      if (Array.isArray(payload.stages)) {
        repo.ventilationStages = validateListResponse(
          ventilationStageSchema,
          payload.stages,
          'automationMockService.saveStages'
        );
      }
      return {
        stages: repo.ventilationStages,
        rules: repo.automationRules,
        schedules: repo.schedules,
      };
    }, options);
  },

  createRule(ruleInput, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      const candidate = {
        ...ruleInput,
        id: ruleInput.id || nextEntityId('RULE', repo.automationRules),
        isSimulatedConfig: true,
        updatedAt: new Date().toISOString(),
      };
      const validated = validateResponse(
        automationRuleSchema,
        candidate,
        'automationMockService.createRule'
      );
      repo.automationRules = [validated, ...repo.automationRules];
      return validated;
    }, options);
  },

  updateRule(ruleId, patch, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      const idx = repo.automationRules.findIndex((r) => r.id === ruleId);
      if (idx === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          status: 404,
          message: `Không tìm thấy quy tắc "${ruleId}".`,
        });
      }
      const updated = validateResponse(
        automationRuleSchema,
        {
          ...repo.automationRules[idx],
          ...patch,
          id: ruleId,
          isSimulatedConfig: true,
          updatedAt: new Date().toISOString(),
        },
        'automationMockService.updateRule'
      );
      repo.automationRules[idx] = updated;
      return updated;
    }, options);
  },

  deleteRule(ruleId, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      const exists = repo.automationRules.some((r) => r.id === ruleId);
      if (!exists) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          status: 404,
          message: `Không tìm thấy quy tắc "${ruleId}".`,
        });
      }
      repo.automationRules = repo.automationRules.filter((r) => r.id !== ruleId);
      return { id: ruleId, deleted: true };
    }, options);
  },

  saveVentilationStage(stageInput, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      const existingIdx = stageInput.id
        ? repo.ventilationStages.findIndex((s) => s.id === stageInput.id)
        : -1;
      const candidate = {
        ...stageInput,
        id: stageInput.id || nextEntityId('STAGE', repo.ventilationStages),
        isSimulatedConfig: true,
      };
      const validated = validateResponse(
        ventilationStageSchema,
        candidate,
        'automationMockService.saveVentilationStage'
      );
      if (existingIdx >= 0) {
        repo.ventilationStages[existingIdx] = validated;
      } else {
        repo.ventilationStages = [...repo.ventilationStages, validated];
      }
      return validated;
    }, options);
  },

  saveSchedule(scheduleInput, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      const existingIdx = scheduleInput.id
        ? repo.schedules.findIndex((s) => s.id === scheduleInput.id)
        : -1;
      const candidate = {
        ...scheduleInput,
        id: scheduleInput.id || nextEntityId('SCH', repo.schedules),
        isSimulatedConfig: true,
        updatedAt: new Date().toISOString(),
      };
      const validated = validateResponse(
        scheduleSchema,
        candidate,
        'automationMockService.saveSchedule'
      );
      if (existingIdx >= 0) {
        repo.schedules[existingIdx] = validated;
      } else {
        repo.schedules = [...repo.schedules, validated];
      }
      return validated;
    }, options);
  },

  deleteSchedule(scheduleId, options = {}) {
    return simulateMockRequest(() => {
      assertManageAutomationPermission(options);
      const repo = getMockRepository();
      repo.schedules = repo.schedules.filter((s) => s.id !== scheduleId);
      return { id: scheduleId, deleted: true };
    }, options);
  },

  getExecutionHistory(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const list = (repo.automationExecutions || []).filter((entry) => {
        if (filters.barnId && entry.barnId !== filters.barnId) return false;
        if (filters.status && entry.status !== filters.status) return false;
        if (filters.ruleId && entry.ruleId !== filters.ruleId) return false;
        return true;
      });
      return validateListResponse(
        automationExecutionSchema,
        list,
        'automationMockService.getExecutionHistory'
      );
    }, options);
  },
};

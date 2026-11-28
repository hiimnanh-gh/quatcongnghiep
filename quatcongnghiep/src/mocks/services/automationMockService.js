import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { automationRuleSchema } from '@/schemas/automationRule.schema';
import { scheduleSchema } from '@/schemas/schedule.schema';
import { ventilationStageSchema } from '@/schemas/ventilationStage.schema';
import { validateListResponse } from '@/services/api/responseValidator';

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
      return {
        stages: repo.ventilationStages,
        rules: repo.automationRules,
        schedules: repo.schedules,
      };
    }, options);
  },
};

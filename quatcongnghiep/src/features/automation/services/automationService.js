import { automationMockService } from '@/mocks/services/automationMockService';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { selectService } from '@/services/serviceFactory';

const realAutomationService = {
  async getAutomationConfig(barnId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.AUTOMATION, {
      params: { barnId },
      signal: options.signal,
    });
    return res.data;
  },
  async saveAutomationConfig(payload, options = {}) {
    const res = await httpClient.put(API_ENDPOINTS.AUTOMATION, payload, { signal: options.signal });
    return res.data;
  },
  async createRule(ruleInput, options = {}) {
    const res = await httpClient.post(`${API_ENDPOINTS.AUTOMATION}/rules`, ruleInput, {
      signal: options.signal,
    });
    return res.data;
  },
  async updateRule(ruleId, patch, options = {}) {
    const res = await httpClient.patch(`${API_ENDPOINTS.AUTOMATION}/rules/${ruleId}`, patch, {
      signal: options.signal,
    });
    return res.data;
  },
  async deleteRule(ruleId, options = {}) {
    const res = await httpClient.delete(`${API_ENDPOINTS.AUTOMATION}/rules/${ruleId}`, {
      signal: options.signal,
    });
    return res.data;
  },
  async saveVentilationStage(stageInput, options = {}) {
    const res = await httpClient.put(`${API_ENDPOINTS.AUTOMATION}/stages`, stageInput, {
      signal: options.signal,
    });
    return res.data;
  },
  async saveSchedule(scheduleInput, options = {}) {
    const res = await httpClient.put(`${API_ENDPOINTS.AUTOMATION}/schedules`, scheduleInput, {
      signal: options.signal,
    });
    return res.data;
  },
  async deleteSchedule(scheduleId, options = {}) {
    const res = await httpClient.delete(`${API_ENDPOINTS.AUTOMATION}/schedules/${scheduleId}`, {
      signal: options.signal,
    });
    return res.data;
  },
  async getExecutionHistory(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.AUTOMATION_EXECUTIONS, {
      params: filters,
      signal: options.signal,
    });
    return res.data;
  },
};

export const automationService = selectService(automationMockService, realAutomationService);

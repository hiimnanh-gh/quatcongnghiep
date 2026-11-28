import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';

export const settingsMockService = {
  getSystemSettings(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return { ...repo.settings };
    }, options);
  },

  saveSystemSettings(updates, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      repo.settings = { ...repo.settings, ...updates };
      return { ...repo.settings };
    }, options);
  },
};

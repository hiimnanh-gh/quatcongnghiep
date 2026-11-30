import { settingsMockService } from '@/mocks/services/settingsMockService';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { selectService } from '@/services/serviceFactory';

const realSettingsService = {
  async getSystemSettings(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.SETTINGS, { signal: options.signal });
    return res.data;
  },

  async saveSystemSettings(updates, options = {}) {
    const res = await httpClient.put(API_ENDPOINTS.SETTINGS, updates, { signal: options.signal });
    return res.data;
  },

  async getMockRepositoryStats() {
    return null;
  },

  async resetDemoData() {
    throw new Error('Khôi phục dữ liệu mẫu chỉ khả dụng ở chế độ mô phỏng.');
  },
};

export const settingsService = selectService(settingsMockService, realSettingsService);

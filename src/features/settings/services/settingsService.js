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
    const res = await httpClient.patch(API_ENDPOINTS.SETTINGS, updates, {
      signal: options.signal,
    });
    return res.data;
  },
};

export const settingsService = selectService(settingsMockService, realSettingsService);

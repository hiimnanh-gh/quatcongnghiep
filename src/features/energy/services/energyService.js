import { energyMockService } from '@/mocks/services/energyMockService';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { selectService } from '@/services/serviceFactory';

const realEnergyService = {
  async getEnergySummary(barnId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.ENERGY_SUMMARY, {
      params: { barnId },
      signal: options.signal,
    });
    return res.data;
  },
  async getEnergyHistory(barnId, range = '24h', options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.ENERGY_HISTORY, {
      params: { barnId, range, from: options.from, to: options.to },
      signal: options.signal,
    });
    return res.data;
  },
};

export const energyService = selectService(energyMockService, realEnergyService);

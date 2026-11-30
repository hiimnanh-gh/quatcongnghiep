import { farmMockService } from '@/mocks/services/farmMockService';
import { farmSchema } from '@/schemas/farm.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realFarmService = {
  async getFarms(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FARMS, { signal: options.signal });
    return validateListResponse(farmSchema, res.data, 'farmService.getFarms');
  },
  async getFarmById(farmId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.FARM_DETAIL(farmId), { signal: options.signal });
    return validateResponse(farmSchema, res.data, 'farmService.getFarmById');
  },
  async updateFarm(farmId, updates, options = {}) {
    const res = await httpClient.patch(API_ENDPOINTS.FARM_DETAIL(farmId), updates, {
      signal: options.signal,
    });
    return validateResponse(farmSchema, res.data, 'farmService.updateFarm');
  },
};

export const farmService = selectService(farmMockService, realFarmService);

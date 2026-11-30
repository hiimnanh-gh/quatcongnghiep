import { barnMockService } from '@/mocks/services/barnMockService';
import { barnSchema } from '@/schemas/barn.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realBarnService = {
  async getBarns(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.BARNS, {
      params: filters,
      signal: options.signal,
    });
    return validateListResponse(barnSchema, res.data, 'barnService.getBarns');
  },
  async getBarnById(barnId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.BARN_DETAIL(barnId), { signal: options.signal });
    return validateResponse(barnSchema, res.data, 'barnService.getBarnById');
  },
  async createBarn(payload, options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.BARNS, payload, { signal: options.signal });
    return validateResponse(barnSchema, res.data, 'barnService.createBarn');
  },
  async updateBarn(barnId, updates, options = {}) {
    const res = await httpClient.patch(API_ENDPOINTS.BARN_DETAIL(barnId), updates, {
      signal: options.signal,
    });
    return validateResponse(barnSchema, res.data, 'barnService.updateBarn');
  },
  async getBarnLayout(barnId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.BARN_LAYOUT(barnId), { signal: options.signal });
    return res.data;
  },
};

export const barnService = selectService(barnMockService, realBarnService);

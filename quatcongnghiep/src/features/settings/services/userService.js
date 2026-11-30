import { userMockService } from '@/mocks/services/userMockService';
import { userSchema } from '@/schemas/user.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realUserService = {
  async getUsers(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.USERS, { signal: options.signal });
    return validateListResponse(userSchema, res.data, 'userService.getUsers');
  },

  async createUser(payload, options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.USERS, payload, { signal: options.signal });
    return validateResponse(userSchema, res.data, 'userService.createUser');
  },

  async updateUser(userId, updates, options = {}) {
    const res = await httpClient.patch(`${API_ENDPOINTS.USERS}/${userId}`, updates, {
      signal: options.signal,
    });
    return validateResponse(userSchema, res.data, 'userService.updateUser');
  },

  async toggleUserStatus(userId, isActive, options = {}) {
    const res = await httpClient.patch(
      `${API_ENDPOINTS.USERS}/${userId}/status`,
      { isActive: Boolean(isActive) },
      { signal: options.signal }
    );
    return validateResponse(userSchema, res.data, 'userService.toggleUserStatus');
  },
};

export const userService = selectService(userMockService, realUserService);

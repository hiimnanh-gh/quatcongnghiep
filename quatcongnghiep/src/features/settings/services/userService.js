import { userMockService } from '@/mocks/services/userMockService';
import { userSchema } from '@/schemas/user.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realUserService = {
  async getUsers(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.USERS, { signal: options.signal });
    return validateListResponse(userSchema, res.data, 'userService.getUsers');
  },
};

export const userService = selectService(userMockService, realUserService);

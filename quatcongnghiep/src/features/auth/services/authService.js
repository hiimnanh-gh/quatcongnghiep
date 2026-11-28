import { authMockService } from '@/mocks/services/authMockService';
import { userSchema } from '@/schemas/user.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realAuthService = {
  async getCurrentProfile(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.AUTH_PROFILE, { signal: options.signal });
    return validateResponse(userSchema, res.data, 'authService.getCurrentProfile');
  },
};

export const authService = selectService(authMockService, realAuthService);

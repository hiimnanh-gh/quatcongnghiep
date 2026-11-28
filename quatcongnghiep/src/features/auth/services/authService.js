import { authMockService } from '@/mocks/services/authMockService';
import { userSchema } from '@/schemas/user.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realAuthService = {
  async login(credentials, options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.AUTH_LOGIN, credentials, {
      signal: options.signal,
    });
    return validateResponse(userSchema, res.data, 'authService.login');
  },

  async logout(options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.AUTH_LOGOUT, {}, { signal: options.signal });
    return res.data;
  },

  async getCurrentProfile(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.AUTH_PROFILE, { signal: options.signal });
    return validateResponse(userSchema, res.data, 'authService.getCurrentProfile');
  },

  async requestPasswordRecovery(payload, options = {}) {
    const res = await httpClient.post(API_ENDPOINTS.AUTH_FORGOT_PASSWORD, payload, {
      signal: options.signal,
    });
    return res.data;
  },
};

export const authService = selectService(authMockService, realAuthService);

import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { userSchema } from '@/schemas/user.schema';
import { validateResponse } from '@/services/api/responseValidator';

export const authMockService = {
  getCurrentProfile(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return validateResponse(userSchema, repo.users[0], 'authMockService.getCurrentProfile');
    }, options);
  },
};

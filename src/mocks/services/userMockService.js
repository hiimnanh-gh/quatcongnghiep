import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { userSchema } from '@/schemas/user.schema';
import { validateListResponse } from '@/services/api/responseValidator';

export const userMockService = {
  getUsers(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return validateListResponse(userSchema, repo.users, 'userMockService.getUsers');
    }, options);
  },
};

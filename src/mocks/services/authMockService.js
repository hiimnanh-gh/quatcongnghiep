import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { userSchema } from '@/schemas/user.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateResponse } from '@/services/api/responseValidator';

const MOCK_SESSION_STORAGE_KEY = 'agrivent-demo-user-id';
export const DEMO_DEFAULT_PASSWORD = 'AgriVent@2026';

const DEMO_ALIASES = {
  admin: 'admin.demo@agrivent.local',
  operator: 'operator.demo@agrivent.local',
  viewer: 'viewer.demo@agrivent.local',
};

function readMockUserId() {
  try {
    return typeof window !== 'undefined' && window.sessionStorage
      ? window.sessionStorage.getItem(MOCK_SESSION_STORAGE_KEY)
      : null;
  } catch {
    return null;
  }
}

function writeMockUserId(userId) {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (userId) {
        window.sessionStorage.setItem(MOCK_SESSION_STORAGE_KEY, userId);
      } else {
        window.sessionStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage errors.
  }
}

export const authMockService = {
  login({ identifier, password }, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const normalized = (identifier || '').trim().toLowerCase();
      const targetEmail = DEMO_ALIASES[normalized] || normalized;

      const user = repo.users.find((u) => u.email.toLowerCase() === targetEmail);
      if (!user || password !== DEMO_DEFAULT_PASSWORD) {
        throw new AppApiError({
          code: 'INVALID_CREDENTIALS',
          message: 'Tên đăng nhập hoặc mật khẩu không chính xác.',
          status: 401,
        });
      }

      if (!user.isActive) {
        throw new AppApiError({
          code: 'ACCOUNT_DISABLED',
          message: 'Tài khoản này đã bị tạm khóa. Vui lòng liên hệ quản trị viên.',
          status: 403,
        });
      }

      writeMockUserId(user.id);
      return validateResponse(userSchema, user, 'authMockService.login');
    }, options);
  },

  logout(options = {}) {
    return simulateMockRequest(() => {
      writeMockUserId(null);
      return { success: true };
    }, options);
  },

  getCurrentProfile(options = {}) {
    return simulateMockRequest(() => {
      const userId = readMockUserId();
      if (!userId) {
        return null;
      }
      const repo = getMockRepository();
      const user = repo.users.find((u) => u.id === userId && u.isActive);
      if (!user) {
        writeMockUserId(null);
        return null;
      }
      return validateResponse(userSchema, user, 'authMockService.getCurrentProfile');
    }, options);
  },

  requestPasswordRecovery({ email }, options = {}) {
    return simulateMockRequest(
      () => ({
        simulated: true,
        message: `Yêu cầu mô phỏng cho ${email} đã được ghi nhận (chưa gửi email thực tế).`,
      }),
      options
    );
  },
};

import { PERMISSIONS, ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import {
  appendMockAuditLog,
  requireMockPermission,
  resolveMockActor,
} from '@/mocks/utils/mockAccessControl';
import { userSchema } from '@/schemas/user.schema';
import { AppApiError } from '@/services/api/apiError';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';

const ROLE_PRIORITY = Object.freeze({
  [USER_ROLE.VIEWER]: 1,
  [USER_ROLE.OPERATOR]: 2,
  [USER_ROLE.ADMIN]: 3,
});

function buildNextUserId(users) {
  const maxNum = users.reduce((max, item) => {
    const match = /^USR-(\d+)$/.exec(item.id || '');
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `USR-${String(maxNum + 1).padStart(3, '0')}`;
}

function assertRoleAssignAllowed(targetRole, actor) {
  if (!actor) return;
  const actorRank = ROLE_PRIORITY[actor.role] || 0;
  const targetRank = ROLE_PRIORITY[targetRole] || 0;
  if (targetRank > actorRank) {
    throw new AppApiError({
      code: 'PRIVILEGE_ESCALATION_BLOCKED',
      message: 'Không thể gán vai trò cao hơn quyền hạn hiện tại của bạn.',
      status: 403,
    });
  }
}

function assertSafeAdminMutation(repo, targetUser, nextRole, nextIsActive, actor) {
  if (actor && actor.id === targetUser.id && nextIsActive === false) {
    throw new AppApiError({
      code: 'SELF_DEACTIVATION_BLOCKED',
      message: 'Không thể tự vô hiệu hóa tài khoản đang đăng nhập.',
      status: 400,
    });
  }

  const wasActiveAdmin = targetUser.role === USER_ROLE.ADMIN && targetUser.isActive;
  const staysActiveAdmin = nextRole === USER_ROLE.ADMIN && nextIsActive === true;

  if (wasActiveAdmin && !staysActiveAdmin) {
    const otherActiveAdmins = repo.users.filter(
      (item) => item.id !== targetUser.id && item.role === USER_ROLE.ADMIN && item.isActive
    );
    if (otherActiveAdmins.length === 0) {
      throw new AppApiError({
        code: 'LAST_ADMIN_PROTECTED',
        message: 'Hệ thống phải có ít nhất một Quản trị viên đang hoạt động.',
        status: 400,
      });
    }
  }
}

export const userMockService = {
  getUsers(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return validateListResponse(userSchema, repo.users, 'userMockService.getUsers');
    }, options);
  },

  createUser(payload, options = {}) {
    return simulateMockRequest(() => {
      const actor = requireMockPermission(PERMISSIONS.MANAGE_USERS, options) || resolveMockActor(options);
      const repo = getMockRepository();
      const role = payload.role || USER_ROLE.VIEWER;
      assertRoleAssignAllowed(role, actor);

      const normalizedEmail = String(payload.email || '').trim().toLowerCase();
      if (repo.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        throw new AppApiError({
          code: 'DUPLICATE_EMAIL',
          message: 'Email này đã tồn tại trong danh sách tài khoản.',
          status: 409,
        });
      }

      const normalizedUsername =
        String(payload.username || '').trim() || normalizedEmail.split('@')[0];

      const created = validateResponse(
        userSchema,
        {
          id: buildNextUserId(repo.users),
          username: normalizedUsername,
          fullName: String(payload.fullName || '').trim(),
          email: normalizedEmail,
          role,
          permissions: [...(ROLE_PERMISSIONS[role] || [])],
          farmIds:
            Array.isArray(payload.farmIds) && payload.farmIds.length > 0
              ? payload.farmIds
              : ['FARM-001'],
          isActive: payload.isActive ?? true,
          createdAt: new Date().toISOString(),
          lastLoginAt: null,
        },
        'userMockService.createUser'
      );

      repo.users.push(created);

      appendMockAuditLog(
        repo,
        {
          action: 'CREATE_USER',
          targetType: 'user',
          targetId: created.id,
          summary: `Tạo tài khoản demo ${created.fullName} (${created.role}).`,
          afterValue: `${created.email} | ${created.role}`,
        },
        options
      );

      return created;
    }, options);
  },

  updateUser(userId, updates, options = {}) {
    return simulateMockRequest(() => {
      const actor = requireMockPermission(PERMISSIONS.MANAGE_USERS, options) || resolveMockActor(options);
      const repo = getMockRepository();
      const index = repo.users.findIndex((item) => item.id === userId);
      if (index === -1) {
        throw new AppApiError({
          code: 'NOT_FOUND',
          message: `Không tìm thấy người dùng ${userId}.`,
          status: 404,
        });
      }

      const current = repo.users[index];
      const nextRole = updates.role ?? current.role;
      const nextIsActive = updates.isActive ?? current.isActive;

      assertRoleAssignAllowed(nextRole, actor);
      assertSafeAdminMutation(repo, current, nextRole, nextIsActive, actor);

      const normalizedEmail = updates.email
        ? String(updates.email).trim().toLowerCase()
        : current.email;

      if (
        repo.users.some(
          (item) => item.id !== userId && item.email.toLowerCase() === normalizedEmail
        )
      ) {
        throw new AppApiError({
          code: 'DUPLICATE_EMAIL',
          message: 'Email này đã được sử dụng bởi tài khoản khác.',
          status: 409,
        });
      }

      const updated = validateResponse(
        userSchema,
        {
          ...current,
          username:
            updates.username !== undefined
              ? String(updates.username).trim()
              : current.username,
          fullName:
            updates.fullName !== undefined
              ? String(updates.fullName).trim()
              : current.fullName,
          email: normalizedEmail,
          role: nextRole,
          permissions: [...(ROLE_PERMISSIONS[nextRole] || current.permissions)],
          farmIds: Array.isArray(updates.farmIds) ? updates.farmIds : current.farmIds,
          isActive: nextIsActive,
        },
        'userMockService.updateUser'
      );

      repo.users[index] = updated;

      appendMockAuditLog(
        repo,
        {
          action: 'UPDATE_USER',
          targetType: 'user',
          targetId: updated.id,
          summary: `Cập nhật thông tin tài khoản ${updated.fullName}.`,
          beforeValue: `${current.role} | ${current.isActive ? 'active' : 'inactive'}`,
          afterValue: `${updated.role} | ${updated.isActive ? 'active' : 'inactive'}`,
        },
        options
      );

      return updated;
    }, options);
  },

  toggleUserStatus(userId, isActive, options = {}) {
    return this.updateUser(userId, { isActive: Boolean(isActive) }, options);
  },
};

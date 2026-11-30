import { PERMISSIONS } from '@/constants/permissions';
import { getMockRepository, resetMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { appendMockAuditLog, requireMockPermission } from '@/mocks/utils/mockAccessControl';

function buildRepoStats(repo) {
  return {
    farms: repo.farms.length,
    barns: repo.barns.length,
    fans: repo.fans.length,
    sensors: repo.sensors.length,
    gateways: repo.gateways.length,
    alerts: repo.alerts.length,
    users: repo.users.length,
    auditLogs: repo.auditLogs.length,
    commands: repo.commands.length,
  };
}

export const settingsMockService = {
  getSystemSettings(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return {
        ...repo.settings,
        notifications: { ...repo.settings.notifications },
      };
    }, options);
  },

  saveSystemSettings(updates, options = {}) {
    return simulateMockRequest(() => {
      const isNotificationOnly =
        updates &&
        typeof updates === 'object' &&
        Object.keys(updates).every((key) => key === 'notifications');

      if (!isNotificationOnly) {
        requireMockPermission(PERMISSIONS.MANAGE_DEVICES, options);
      }

      const repo = getMockRepository();
      const previous = { ...repo.settings };

      const nextNotifications = updates?.notifications
        ? {
            ...repo.settings.notifications,
            ...updates.notifications,
            criticalAlertsLocked: true,
          }
        : repo.settings.notifications;

      const sanitizedUpdates = {
        ...updates,
        language: 'vi',
        notifications: nextNotifications,
      };

      repo.settings = {
        ...repo.settings,
        ...sanitizedUpdates,
      };

      if (repo.farms[0]) {
        if (typeof updates?.farmName === 'string' && updates.farmName.trim()) {
          repo.farms[0].name = updates.farmName.trim();
        }
        if (typeof updates?.timezone === 'string' && updates.timezone.trim()) {
          repo.farms[0].timezone = updates.timezone.trim();
        }
      }

      appendMockAuditLog(
        repo,
        {
          action: 'UPDATE_SYSTEM_SETTINGS',
          targetType: 'settings',
          targetId: 'SYSTEM',
          summary: 'Cập nhật cấu hình hệ thống mô phỏng.',
          beforeValue: JSON.stringify({
            farmName: previous.farmName,
            timezone: previous.timezone,
            telemetryRefreshSeconds: previous.telemetryRefreshSeconds,
            staleThresholdSeconds: previous.staleThresholdSeconds,
          }),
          afterValue: JSON.stringify({
            farmName: repo.settings.farmName,
            timezone: repo.settings.timezone,
            telemetryRefreshSeconds: repo.settings.telemetryRefreshSeconds,
            staleThresholdSeconds: repo.settings.staleThresholdSeconds,
          }),
        },
        options
      );

      return {
        ...repo.settings,
        notifications: { ...repo.settings.notifications },
      };
    }, options);
  },

  getMockRepositoryStats(options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      return buildRepoStats(repo);
    }, options);
  },

  resetDemoData(options = {}) {
    return simulateMockRequest(() => {
      requireMockPermission(PERMISSIONS.MANAGE_DEVICES, options);
      const repo = resetMockRepository();

      appendMockAuditLog(
        repo,
        {
          action: 'RESET_DEMO_DATA',
          targetType: 'settings',
          targetId: 'MOCK_REPOSITORY',
          summary: 'Khôi phục toàn bộ dữ liệu mô phỏng về trạng thái mặc định.',
        },
        options
      );

      return {
        resetAt: new Date().toISOString(),
        counts: buildRepoStats(repo),
      };
    }, options);
  },
};

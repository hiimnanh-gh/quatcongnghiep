import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { PERMISSIONS, ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { fanMockService } from '@/mocks/services/fanMockService';
import { gatewayMockService } from '@/mocks/services/gatewayMockService';
import { settingsMockService } from '@/mocks/services/settingsMockService';
import { userMockService } from '@/mocks/services/userMockService';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';

function renderSettingsPage(initialEntry = '/settings?section=general') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe('TASK 21 — Settings, User Administration & Device Configuration', () => {
  beforeEach(() => {
    resetMockRepository();
    useAuthStore.getState().setSession({
      id: 'USR-001',
      fullName: 'Nguyễn Quản Trị',
      email: 'admin.demo@agrivent.local',
      role: USER_ROLE.ADMIN,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.ADMIN]],
      farmIds: ['FARM-001'],
      isActive: true,
    });
    useUiStore.setState({
      sidebarCollapsed: false,
      defaultViewMode: 'grid',
      density: 'comfortable',
    });
  });

  it('renders URL-synced settings sections and switches between sections', async () => {
    renderSettingsPage('/settings?section=permissions');

    expect(await screen.findByText('Vai trò & Ma trận phân quyền')).toBeInTheDocument();
    expect(screen.getByText('Quản trị người dùng')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Giao diện' }));
    expect(await screen.findByText('Chủ đề giao diện')).toBeInTheDocument();
  });

  it('denies access to user management when actor lacks MANAGE_USERS permission', async () => {
    useAuthStore.getState().setSession({
      id: 'USR-002',
      fullName: 'Trần Minh Vận Hành',
      email: 'operator.demo@agrivent.local',
      role: USER_ROLE.OPERATOR,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.OPERATOR], PERMISSIONS.MANAGE_DEVICES],
      farmIds: ['FARM-001'],
      isActive: true,
    });

    renderSettingsPage('/settings?section=users');

    expect(
      await screen.findByText('Không có quyền truy cập mục cấu hình này')
    ).toBeInTheDocument();
  });

  it('validates and saves general settings and records an audit log', async () => {
    renderSettingsPage('/settings?section=general');

    const farmInput = await screen.findByLabelText('Tên trang trại hiển thị');
    fireEvent.change(farmInput, { target: { value: 'Trang trại AgriVent Miền Nam' } });

    const saveBtn = screen.getByRole('button', { name: /Lưu cài đặt chung/i });
    fireEvent.click(saveBtn);

    await waitFor(async () => {
      const saved = await settingsMockService.getSystemSettings({ delayMs: 0 });
      expect(saved.farmName).toBe('Trang trại AgriVent Miền Nam');
    });

    const repo = getMockRepository();
    expect(repo.auditLogs[0].action).toBe('UPDATE_SYSTEM_SETTINGS');
  });

  it('enforces self-deactivation, last-admin protection, and privilege escalation rules in userMockService', async () => {
    await expect(
      userMockService.toggleUserStatus('USR-001', false, { delayMs: 0 })
    ).rejects.toMatchObject({ code: 'SELF_DEACTIVATION_BLOCKED' });

    await expect(
      userMockService.updateUser(
        'USR-001',
        { role: USER_ROLE.OPERATOR },
        {
          delayMs: 0,
          actor: {
            id: 'USR-999',
            role: USER_ROLE.ADMIN,
            permissions: [...ROLE_PERMISSIONS[USER_ROLE.ADMIN]],
          },
        }
      )
    ).rejects.toMatchObject({ code: 'LAST_ADMIN_PROTECTED' });

    await expect(
      userMockService.createUser(
        {
          fullName: 'Người dùng leo quyền',
          email: 'escalate@agrivent.local',
          role: USER_ROLE.ADMIN,
        },
        {
          delayMs: 0,
          actor: {
            id: 'USR-002',
            role: USER_ROLE.OPERATOR,
            permissions: [PERMISSIONS.MANAGE_USERS],
          },
        }
      )
    ).rejects.toMatchObject({ code: 'PRIVILEGE_ESCALATION_BLOCKED' });

    const created = await userMockService.createUser(
      {
        fullName: 'Phạm Kỹ Thuật',
        username: 'tech.demo',
        email: 'tech.demo@agrivent.local',
        role: USER_ROLE.OPERATOR,
      },
      { delayMs: 0 }
    );

    expect(created.id).toBe('USR-004');
    expect(created).not.toHaveProperty('password');
    expect(getMockRepository().auditLogs[0].action).toBe('CREATE_USER');
  });

  it('updates authorized fan and gateway metadata while preserving safety capabilities', async () => {
    const updatedFan = await fanMockService.updateFanMetadata(
      'FAN-A01',
      { name: 'Quạt hút đầu hồi A1', location: 'Vách Bắc - Ô 1' },
      { delayMs: 0 }
    );
    expect(updatedFan.name).toBe('Quạt hút đầu hồi A1');
    expect(updatedFan.capabilities).toBeDefined();
    expect(updatedFan.capabilities.maximumAllowedSpeed).toBe(100);

    const updatedGw = await gatewayMockService.updateGateway(
      'GW-01',
      { name: 'Gateway Chuồng A (Chính)', description: 'Cập nhật mô tả hiển thị' },
      { delayMs: 0 }
    );
    expect(updatedGw.name).toBe('Gateway Chuồng A (Chính)');
    expect(updatedGw.firmwareVersion).toBe('v2.4.1');
  });

  it('keeps critical alerts locked on and persists UI appearance preferences', async () => {
    const saved = await settingsMockService.saveSystemSettings(
      {
        notifications: {
          criticalAlertsLocked: false,
          equipmentNonCritical: false,
        },
      },
      { delayMs: 0 }
    );
    expect(saved.notifications.criticalAlertsLocked).toBe(true);
    expect(saved.notifications.equipmentNonCritical).toBe(false);

    useUiStore.getState().setDefaultViewMode('table');
    useUiStore.getState().setDensity('compact');
    expect(useUiStore.getState().defaultViewMode).toBe('table');
    expect(useUiStore.getState().density).toBe('compact');
  });

  it('resets mock repository data and restores default counts', async () => {
    await userMockService.createUser(
      {
        fullName: 'Tài khoản tạm',
        email: 'temp@agrivent.local',
        role: USER_ROLE.VIEWER,
      },
      { delayMs: 0 }
    );
    expect(getMockRepository().users.length).toBe(4);

    const result = await settingsMockService.resetDemoData({ delayMs: 0 });
    expect(result.counts.users).toBe(3);
    expect(getMockRepository().users.length).toBe(3);
    expect(getMockRepository().auditLogs[0].action).toBe('RESET_DEMO_DATA');
  });
});

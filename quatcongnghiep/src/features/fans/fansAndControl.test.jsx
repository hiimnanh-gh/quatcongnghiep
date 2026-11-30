import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { COMMAND_TYPE } from '@/constants/commandType';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { FanDetailPage } from '@/features/fans/pages/FanDetailPage';
import { FansPage } from '@/features/fans/pages/FansPage';
import {
  evaluateFanControlEligibility,
  evaluateGroupFanEligibility,
  resolveDefaultStartSpeed,
} from '@/features/fans/utils/fanControlPolicy';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { fanMockService } from '@/mocks/services/fanMockService';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderFansApp(initialEntries = ['/fans']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <ThemeProvider>
      <ToastProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/fans" element={<FansPage />} />
              <Route path="/fans/:fanId" element={<FanDetailPage />} />
              <Route path="/barns/:barnId" element={<div>Chi tiết chuồng</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Fan Management, Detail & Simulated IoT Control', () => {
  beforeEach(() => {
    window.localStorage.removeItem('agrivent-fans-view-mode');
    resetMockRepository();
    useFarmStore.setState({ selectedFarmId: 'FARM-001' });
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.OPERATOR,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.OPERATOR]],
      user: { id: 'USR-002', fullName: 'Trần Minh Vận Hành', role: USER_ROLE.OPERATOR },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('enforces control eligibility for Viewer, LOCAL, AUTO, FAULT, OFFLINE, pending commands, and min ventilation', () => {
    const repo = getMockRepository();
    const controlPolicy = {
      minVentilationByBarn: {
        'BARN-A': { minRunningFans: 1 },
        'BARN-B': { minRunningFans: 1 },
        'BARN-C': { minRunningFans: 1 },
      },
      freshness: { staleThresholdSeconds: 120 },
    };
    const fanB01 = repo.fans.find((f) => f.id === 'FAN-B01');
    const telB01 = repo.fanTelemetry.find((t) => t.fanId === 'FAN-B01');

    // Viewer lacks CONTROL_FANS
    const viewerCheck = evaluateFanControlEligibility({
      fan: fanB01,
      telemetry: telB01,
      commands: repo.commands,
      permissions: ROLE_PERMISSIONS[USER_ROLE.VIEWER],
      barnRunningCount: 2,
      controlPolicy,
    });
    expect(viewerCheck.canStart).toBe(false);
    expect(viewerCheck.canStop).toBe(false);
    expect(viewerCheck.canSetSpeed).toBe(false);

    // FAN-B01 is last running fan in BARN-B (min=1) -> STOP must be blocked
    const minVentCheck = evaluateFanControlEligibility({
      fan: fanB01,
      telemetry: telB01,
      commands: repo.commands,
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR],
      barnRunningCount: 1,
      controlPolicy,
    });
    expect(minVentCheck.canStop).toBe(false);
    expect(minVentCheck.reasons.stop).toMatch(/tối thiểu/);

    // FAN-C03 is LOCAL -> cannot control or change mode
    const fanC03 = repo.fans.find((f) => f.id === 'FAN-C03');
    const telC03 = repo.fanTelemetry.find((t) => t.fanId === 'FAN-C03');
    const localCheck = evaluateFanControlEligibility({
      fan: fanC03,
      telemetry: telC03,
      commands: repo.commands,
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR],
      barnRunningCount: 0,
      controlPolicy,
    });
    expect(localCheck.canStart).toBe(false);
    expect(localCheck.canSetMode).toBe(false);

    // FAN-A04 has active pending CMD-001 -> duplicate command blocked
    const fanA04 = repo.fans.find((f) => f.id === 'FAN-A04');
    const telA04 = repo.fanTelemetry.find((t) => t.fanId === 'FAN-A04');
    const pendingCheck = evaluateFanControlEligibility({
      fan: fanA04,
      telemetry: telA04,
      commands: repo.commands,
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR],
      barnRunningCount: 3,
      controlPolicy,
    });
    expect(pendingCheck.hasPendingCommand).toBe(true);
    expect(pendingCheck.canSetSpeed).toBe(false);

    // Stale telemetry blocks control even when connectionStatus is ONLINE
    const staleCheck = evaluateFanControlEligibility({
      fan: fanB01,
      telemetry: { ...telB01, timestamp: '2020-01-01T00:00:00Z' },
      commands: [],
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR],
      barnRunningCount: 2,
      controlPolicy,
    });
    expect(staleCheck.isFresh).toBe(false);
    expect(staleCheck.canSetSpeed).toBe(false);
    expect(staleCheck.reasons.general).toMatch(/stale|cũ/i);

    // Missing freshness policy fails safely
    const missingPolicyCheck = evaluateFanControlEligibility({
      fan: fanB01,
      telemetry: telB01,
      commands: [],
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR],
      barnRunningCount: 2,
      controlPolicy: null,
    });
    expect(missingPolicyCheck.canStart).toBe(false);
    expect(missingPolicyCheck.canStop).toBe(false);

    // Device-specific default start speed (never arbitrary 70%)
    expect(resolveDefaultStartSpeed(fanB01)).toBe(20);
    expect(
      resolveDefaultStartSpeed({
        ...fanB01,
        capabilities: { supportsSpeedControl: true, minimumAllowedSpeed: null, maximumAllowedSpeed: 100 },
      })
    ).toBeNull();
  });

  it('evaluates group stop against minimum ventilation policy and handles partial eligibility', () => {
    const repo = getMockRepository();
    const controlPolicy = {
      minVentilationByBarn: {
        'BARN-A': { minRunningFans: 1 },
        'BARN-B': { minRunningFans: 1 },
        'BARN-C': { minRunningFans: 1 },
      },
      freshness: { staleThresholdSeconds: 120 },
    };
    const fanA01 = repo.fans.find((f) => f.id === 'FAN-A01'); // AUTO
    const fanB01 = repo.fans.find((f) => f.id === 'FAN-B01'); // REMOTE, running, only 1 running in BARN-B
    const fanB04 = repo.fans.find((f) => f.id === 'FAN-B04'); // REMOTE, stopped

    const items = [fanA01, fanB01, fanB04].map((fan) => ({
      fan,
      telemetry: repo.fanTelemetry.find((t) => t.fanId === fan.id),
    }));

    const barnRunningCountMap = new Map([
      ['BARN-A', 3],
      ['BARN-B', 1],
    ]);

    const groupStop = evaluateGroupFanEligibility({
      selectedItems: items,
      commandType: COMMAND_TYPE.GROUP_STOP,
      commands: repo.commands,
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR],
      barnRunningCountMap,
      controlPolicy,
    });

    expect(groupStop.eligible).toHaveLength(0);
    expect(groupStop.ineligible).toHaveLength(3);
  });

  it('supports search, filtering, and grid/table switching on FansPage', async () => {
    const user = userEvent.setup();
    renderFansApp(['/fans']);

    expect(
      await screen.findByRole('heading', { name: 'Quản lý quạt thông gió' })
    ).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Quạt hút A01' })).toBeInTheDocument();

    // Switch to table view
    await user.click(screen.getByRole('button', { name: 'Hiển thị dạng bảng' }));
    expect(await screen.findByRole('table')).toBeInTheDocument();

    // Search FAN-B01
    await user.type(screen.getByRole('searchbox', { name: 'Tìm kiếm quạt' }), 'FAN-B01');
    await waitFor(() => {
      expect(screen.queryByText('FAN-A01')).not.toBeInTheDocument();
    });
    expect(screen.getByText('FAN-B01')).toBeInTheDocument();
  }, 10000);

  it('disables speed controls on ON/OFF-only FAN-A03 and validates/applies speed on variable-speed FAN-B01', async () => {
    const user = userEvent.setup();
    const { unmount } = renderFansApp(['/fans/FAN-A03']);

    expect(await screen.findByRole('heading', { name: 'Quạt hút A03' })).toBeInTheDocument();
    expect(await screen.findByText(/Quạt này chỉ hỗ trợ Bật\/Tắt \(ON\/OFF\)/)).toBeInTheDocument();
    unmount();

    // Now test variable-speed FAN-B01 (REMOTE, ONLINE, RUNNING at 90%)
    renderFansApp(['/fans/FAN-B01']);
    expect(await screen.findByRole('heading', { name: 'Quạt hút B01' })).toBeInTheDocument();

    const speedInput = await screen.findByLabelText('Nhập tốc độ phần trăm');
    await waitFor(() => {
      expect(speedInput).not.toBeDisabled();
    });
    await user.clear(speedInput);
    await user.type(speedInput, '10');
    await user.click(screen.getByRole('button', { name: 'Áp dụng' }));
    expect(await screen.findByText('Tốc độ tối thiểu cho quạt này là 20%.')).toBeInTheDocument();

    await user.clear(speedInput);
    await user.type(speedInput, '75');
    await user.click(screen.getByRole('button', { name: 'Áp dụng' }));

    const dialog = await screen.findByRole('alertdialog');
    await user.click(dialog.querySelector('button:last-child'));

    await waitFor(
      () => {
        const tel = getMockRepository().fanTelemetry.find((t) => t.fanId === 'FAN-B01');
        expect(tel.actualSpeed).toBe(75);
      },
      { timeout: 3000 }
    );
  }, 15000);

  it('transitions offline command to TIMEOUT without mutating actual operating state and prevents duplicate submissions', async () => {
    const timeoutCmd = await fanMockService.sendFanCommand(
      { fanId: 'FAN-C01', commandType: COMMAND_TYPE.START, requestedValue: 70 },
      { delayMs: 0, stepDelayMs: 0 }
    );
    expect(timeoutCmd).toBeDefined();

    const resolved = await fanMockService.getCommandStatus(timeoutCmd.id, { delayMs: 0 });
    expect(resolved.status).toBe(COMMAND_STATUS.TIMEOUT);

    const telC01 = getMockRepository().fanTelemetry.find((t) => t.fanId === 'FAN-C01');
    expect(telC01.actualOperatingState).toBe('unknown');

    // Duplicate active command on FAN-A04 (CMD-001 is PENDING) throws 409 CONFLICT
    await expect(
      fanMockService.sendFanCommand(
        { fanId: 'FAN-A04', commandType: COMMAND_TYPE.SET_SPEED, requestedValue: 60 },
        { delayMs: 0 }
      )
    ).rejects.toThrow(/đang có lệnh chờ phản hồi/);
  });

  it('renders error state for invalid fanId', async () => {
    renderFansApp(['/fans/FAN-UNKNOWN']);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy thông tin quạt' })
    ).toBeInTheDocument();
  });
});

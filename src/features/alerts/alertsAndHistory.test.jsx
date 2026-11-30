import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { HeaderNotifications } from '@/components/layout/header/HeaderNotifications';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { AlertDetailPage } from '@/features/alerts/pages/AlertDetailPage';
import { AlertsPage } from '@/features/alerts/pages/AlertsPage';
import { buildAlertsCsvContent } from '@/features/alerts/utils/alertFormatters';
import { HistoryPage } from '@/features/history/pages/HistoryPage';
import { buildHistoryCsvContent } from '@/features/history/utils/historyFormatters';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { alertMockService } from '@/mocks/services/alertMockService';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderAlertsAndHistoryApp(initialEntries = ['/alerts']) {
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
            <div data-testid="header-notif">
              <HeaderNotifications />
            </div>
            <Routes>
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/alerts/:alertId" element={<AlertDetailPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/barns/:barnId" element={<div>Chi tiết chuồng</div>} />
              <Route path="/fans/:fanId" element={<div>Chi tiết quạt</div>} />
              <Route path="/environment" element={<div>Giám sát môi trường</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Alerts, Incident Management, Header Notifications & Operation History', () => {
  beforeEach(() => {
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

  it('acknowledges an alert without resolving it or mutating fan telemetry, and prevents duplicate ack', async () => {
    const user = userEvent.setup();
    const beforeTelemetry = JSON.stringify(getMockRepository().fanTelemetry);

    renderAlertsAndHistoryApp(['/alerts']);

    expect(
      await screen.findByRole('heading', { name: 'Cảnh báo và sự cố' }, { timeout: 8000 })
    ).toBeInTheDocument();

    // HeaderNotifications shows unacknowledged badge count (ALT-001, ALT-003 -> 2)
    const headerNotif = screen.getByTestId('header-notif');
    await waitFor(() => {
      expect(within(headerNotif).getByText('2')).toBeInTheDocument();
    });

    // Click Acknowledge on ALT-001
    const titleLink = await screen.findByRole('link', {
      name: 'Quạt hút B02 báo lỗi quá dòng (E-OVERCURRENT)',
    });
    const card = titleLink.closest('[data-slot="card"]');
    await user.click(within(card).getByRole('button', { name: 'Xác nhận' }));

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Ghi chú tiếp nhận (tùy chọn)'), 'Đang kiểm tra');
    await user.click(within(dialog).getByRole('button', { name: 'Xác nhận tiếp nhận' }));

    // Status becomes ACKNOWLEDGED (NOT RESOLVED), telemetry untouched, header count drops to 1
    await waitFor(() => {
      const alt001 = getMockRepository().alerts.find((a) => a.id === 'ALT-001');
      expect(alt001.status).toBe(ALERT_STATUS.ACKNOWLEDGED);
      expect(alt001.resolvedAt).toBeNull();
      expect(within(headerNotif).getByText('1')).toBeInTheDocument();
    });

    expect(JSON.stringify(getMockRepository().fanTelemetry)).toBe(beforeTelemetry);

    // Duplicate acknowledgement throws 409 CONFLICT
    await expect(
      alertMockService.acknowledgeAlert('ALT-001', { note: 'Again' }, { delayMs: 0 })
    ).rejects.toThrow(/đã được xác nhận trước đó/);
  }, 15000);

  it('enforces ACKNOWLEDGE_ALERTS permission in UI and mock service', async () => {
    useAuthStore.setState({
      role: USER_ROLE.VIEWER,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.VIEWER]],
      user: { id: 'USR-003', fullName: 'Lê Thị Giám Sát', role: USER_ROLE.VIEWER },
    });

    await expect(
      alertMockService.acknowledgeAlert('ALT-001', {}, { delayMs: 0 })
    ).rejects.toThrow(/không có quyền/);

    renderAlertsAndHistoryApp(['/alerts']);
    expect(
      await screen.findByRole('heading', { name: 'Cảnh báo và sự cố' }, { timeout: 8000 })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Xác nhận' })).not.toBeInTheDocument();
  }, 10000);

  it('renders AlertDetailPage with metadata, timeline, and device/barn links', async () => {
    renderAlertsAndHistoryApp(['/alerts/ALT-001']);

    expect(
      await screen.findByRole('heading', { name: 'Quạt hút B02 báo lỗi quá dòng (E-OVERCURRENT)' })
    ).toBeInTheDocument();
    expect(screen.getByText('Dòng thời gian vòng đời cảnh báo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FAN-B02' })).toHaveAttribute('href', '/fans/FAN-B02');
    expect(await screen.findByRole('link', { name: /Chuồng B/ })).toHaveAttribute(
      'href',
      '/barns/BARN-B'
    );
  }, 10000);

  it('renders HistoryPage with command lifecycle (including TIMEOUT), automation history, and audit logs', async () => {
    const user = userEvent.setup();
    renderAlertsAndHistoryApp(['/history']);

    expect(
      await screen.findByRole('heading', { name: 'Lịch sử vận hành' }, { timeout: 8000 })
    ).toBeInTheDocument();

    // Switch to Command History tab
    await user.click(screen.getByRole('tab', { name: 'Lệnh điều khiển' }));
    const table = await screen.findByRole('table');
    expect(within(table).getByText('CMD-004')).toBeInTheDocument();
    expect(within(table).getByText('Quá hạn (kết quả không chắc chắn)')).toBeInTheDocument();

    // Switch to Audit Logs tab
    await user.click(screen.getByRole('tab', { name: 'Nhật ký hệ thống' }));
    const auditTable = await screen.findByRole('table');
    expect(within(auditTable).getByText('LOG-001')).toBeInTheDocument();
  }, 15000);

  it('builds safe UTF-8 CSV exports for alerts and history preventing formula injection', () => {
    const alertsCsv = buildAlertsCsvContent({
      alerts: [
        {
          id: 'ALT-999',
          barnId: 'BARN-A',
          deviceId: 'FAN-A01',
          severity: 'warning',
          category: 'environment',
          title: '=HYPERLINK("http://evil")',
          description: '+1+1',
          occurredAt: '2026-11-29T05:00:00+07:00',
          status: 'active',
        },
      ],
      barns: [{ id: 'BARN-A', name: 'Chuồng A' }],
    });
    expect(alertsCsv.startsWith('\uFEFF')).toBe(true);
    expect(alertsCsv).toContain("'=HYPERLINK");
    expect(alertsCsv).toContain("'+1+1");

    const historyCsv = buildHistoryCsvContent({
      events: [
        {
          id: 'LOG-999',
          eventTypeLabel: 'Nhật ký',
          summary: '@SUM(1,2)',
          statusLabel: 'Thành công',
          timestamp: '2026-11-29T05:00:00+07:00',
        },
      ],
    });
    expect(historyCsv.startsWith('\uFEFF')).toBe(true);
    expect(historyCsv).toContain("'@SUM(1,2)");
  });
});

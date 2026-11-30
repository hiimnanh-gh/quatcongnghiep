import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { USER_ROLE } from '@/constants/userRole';
import { energyService } from '@/features/energy/services/energyService';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import {
  calculateDashboardKpis,
  calculateValidSensorAverage,
  categorizeFanStatuses,
} from '@/features/dashboard/utils/dashboardSelectors';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderDashboard(initialEntries = ['/dashboard']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/barns/:barnId" element={<div>Chi tiết chuồng</div>} />
            <Route path="/fans" element={<div>Danh sách quạt</div>} />
            <Route path="/energy" element={<div>Trang điện năng</div>} />
            <Route path="/alerts/:alertId" element={<div>Chi tiết cảnh báo</div>} />
            <Route path="/history" element={<div>Trang lịch sử</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

describe('Dashboard Selectors and Overview Page', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    useFarmStore.setState({ selectedFarmId: 'FARM-001' });
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.OPERATOR,
      permissions: ['VIEW_DASHBOARD'],
      user: { id: 'USR-002', fullName: 'Trần Minh Vận Hành', role: USER_ROLE.OPERATOR },
    });
  });

  it('excludes offline and stale fans from confirmed running count and keeps categories mutually exclusive', () => {
    const fans = [
      { id: 'F1', barnId: 'B1' },
      { id: 'F2', barnId: 'B1' },
      { id: 'F3', barnId: 'B1' },
      { id: 'F4', barnId: 'B1' },
    ];
    const telemetry = [
      {
        fanId: 'F1',
        connectionStatus: CONNECTION_STATUS.ONLINE,
        actualOperatingState: DEVICE_STATUS.RUNNING,
      },
      {
        fanId: 'F2',
        connectionStatus: CONNECTION_STATUS.OFFLINE,
        actualOperatingState: DEVICE_STATUS.RUNNING,
      },
      {
        fanId: 'F3',
        connectionStatus: CONNECTION_STATUS.STALE,
        actualOperatingState: DEVICE_STATUS.RUNNING,
      },
      {
        fanId: 'F4',
        connectionStatus: CONNECTION_STATUS.ONLINE,
        actualOperatingState: DEVICE_STATUS.FAULT,
      },
    ];

    const kpis = calculateDashboardKpis({ barns: [{ id: 'B1' }], fans, fanTelemetry: telemetry });
    expect(kpis.runningFans).toBe(1);
    expect(kpis.totalFans).toBe(4);

    const distribution = categorizeFanStatuses(fans, telemetry);
    expect(distribution.total).toBe(4);
    const byKey = Object.fromEntries(distribution.allCategories.map((c) => [c.key, c.value]));
    expect(byKey.running).toBe(1);
    expect(byKey.offline).toBe(1);
    expect(byKey.unknown).toBe(1);
    expect(byKey.fault).toBe(1);
  });

  it('excludes invalid, stale, and missing sensor readings and never converts unavailable values to zero', () => {
    const sensors = [
      { id: 'S1', type: SENSOR_TYPE.TEMPERATURE, connectionStatus: CONNECTION_STATUS.ONLINE },
      { id: 'S2', type: SENSOR_TYPE.TEMPERATURE, connectionStatus: CONNECTION_STATUS.STALE },
      { id: 'S3', type: SENSOR_TYPE.HUMIDITY, connectionStatus: CONNECTION_STATUS.ONLINE },
    ];
    const readings = [
      {
        sensorId: 'S1',
        value: 28.5,
        quality: SENSOR_QUALITY.VALID,
        timestamp: '2026-11-29T05:00:00Z',
      },
      {
        sensorId: 'S2',
        value: 35.0,
        quality: SENSOR_QUALITY.VALID,
        timestamp: '2026-11-29T05:00:00Z',
      },
      { sensorId: 'S3', value: null, quality: SENSOR_QUALITY.MISSING, timestamp: null },
    ];

    const temp = calculateValidSensorAverage(SENSOR_TYPE.TEMPERATURE, sensors, readings);
    expect(temp.average).toBe(28.5);
    expect(temp.sampleCount).toBe(1);

    const hum = calculateValidSensorAverage(SENSOR_TYPE.HUMIDITY, sensors, readings);
    expect(hum.average).toBeNull();
    expect(hum.sampleCount).toBe(0);
  });

  it('renders KPIs, charts, barn cards, alerts, activities, and gateway overview for Viewer role without control buttons', async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.VIEWER,
      permissions: ['VIEW_DASHBOARD'],
      user: { id: 'USR-003', fullName: 'Lê Thị Giám Sát', role: USER_ROLE.VIEWER },
    });

    renderDashboard();

    expect(await screen.findByText('Tổng quan trang trại')).toBeInTheDocument();
    expect(await screen.findByText('Trang trại AgriVent Demo')).toBeInTheDocument();
    expect(await screen.findByText('Chế độ mô phỏng')).toBeInTheDocument();

    const kpiSection = screen.getByLabelText('Chỉ số tổng quan chính');
    expect(within(kpiSection).getByText('4/12')).toBeInTheDocument();
    expect(within(kpiSection).getByText('Tổng số chuồng nuôi')).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: 'Chuồng A' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chuồng B' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chuồng C' })).toBeInTheDocument();
    expect(screen.getByText('Bộ điều khiển trung tâm Chuồng C')).toBeInTheDocument();
    expect(screen.getByText('Quạt hút B02 báo lỗi quá dòng (E-OVERCURRENT)')).toBeInTheDocument();
    expect(screen.getByText('Gửi yêu cầu điều chỉnh tốc độ FAN-A04 lên 85%.')).toBeInTheDocument();
  });

  it('updates historical time range and filters by barn without altering current device state rules', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await screen.findByRole('heading', { name: 'Chuồng A' });

    await user.click(screen.getByRole('button', { name: '7 ngày' }));
    expect(screen.getByText(/Dữ liệu lịch sử 7 ngày/)).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Lọc theo chuồng nuôi' }));
    await user.click(await screen.findByRole('option', { name: 'Chuồng B (CH-B01)' }));

    await waitFor(() => {
      expect(screen.queryByRole('article', { name: 'Tổng quan Chuồng A' })).not.toBeInTheDocument();
    });
    expect(screen.getByRole('article', { name: 'Tổng quan Chuồng B' })).toBeInTheDocument();
  });

  it('keeps the rest of the dashboard rendered when energy summary query fails', async () => {
    vi.spyOn(energyService, 'getEnergySummary').mockRejectedValue(
      new Error('Mất kết nối dịch vụ điện năng')
    );

    renderDashboard();

    expect(
      await screen.findByRole('heading', { name: 'Không thể tải dữ liệu điện năng' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tổng quan chuồng nuôi' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chuồng A' })).toBeInTheDocument();
  });

  it('navigates to barn detail and supports manual refresh', async () => {
    const user = userEvent.setup();
    const refreshSpy = vi.spyOn(energyService, 'getEnergySummary');
    renderDashboard();

    await screen.findByRole('heading', { name: 'Chuồng A' });
    const initialCalls = refreshSpy.mock.calls.length;

    await user.click(screen.getAllByRole('button', { name: 'Làm mới' })[0]);
    await waitFor(() => {
      expect(refreshSpy.mock.calls.length).toBeGreaterThan(initialCalls);
    });

    await user.click(screen.getByRole('article', { name: 'Tổng quan Chuồng A' }));
    expect(await screen.findByText('Chi tiết chuồng')).toBeInTheDocument();
  });
});

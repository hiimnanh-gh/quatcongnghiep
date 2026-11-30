import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { USER_ROLE } from '@/constants/userRole';
import { EnvironmentPage } from '@/features/environment/pages/EnvironmentPage';
import {
  calculateEnvironmentKpis,
  computeHistoryStats,
} from '@/features/environment/utils/environmentSelectors';
import { evaluateMeasurementStatus } from '@/features/environment/utils/measurementQuality';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderEnvironmentApp(initialEntries = ['/environment']) {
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
              <Route path="/environment" element={<EnvironmentPage />} />
              <Route path="/barns/:barnId" element={<div>Chi tiết chuồng</div>} />
              <Route path="/alerts/:alertId" element={<div>Chi tiết cảnh báo</div>} />
              <Route path="/alerts" element={<div>Danh sách cảnh báo</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Environmental Monitoring and Sensor Management', () => {
  beforeEach(() => {
    window.localStorage.removeItem('agrivent-environment-view-mode');
    resetMockRepository();
    useFarmStore.setState({ selectedFarmId: 'FARM-001' });
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.VIEWER,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.VIEWER]],
      user: { id: 'USR-003', fullName: 'Lê Thị Giám Sát', role: USER_ROLE.VIEWER },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('excludes stale, invalid (-999), missing, and offline readings from current KPI calculations', () => {
    const repo = getMockRepository();

    // Online sensor with invalid reading (-999) must not be treated as valid
    const presSensor = repo.sensors.find((s) => s.id === 'SEN-C-PRES-01');
    const presReading = repo.sensorReadings.find((r) => r.sensorId === 'SEN-C-PRES-01');
    const presEval = evaluateMeasurementStatus(presSensor, presReading);
    expect(presEval.isCurrentValid).toBe(false);
    expect(presEval.currentValue).toBeNull();
    expect(presEval.isInvalid).toBe(true);

    // Stale sensor keeps lastKnownValue for reference only, never substitutes currentValue
    const airSensor = repo.sensors.find((s) => s.id === 'SEN-B-AIR-01');
    const airReading = repo.sensorReadings.find((r) => r.sensorId === 'SEN-B-AIR-01');
    const airEval = evaluateMeasurementStatus(airSensor, airReading);
    expect(airEval.isCurrentValid).toBe(false);
    expect(airEval.currentValue).toBeNull();
    expect(airEval.isStale).toBe(true);
    expect(airEval.lastKnownValue).toBe(1.9);

    const kpis = calculateEnvironmentKpis({
      sensors: repo.sensors,
      readings: repo.sensorReadings,
      thresholds: repo.environmentThresholds,
      selectedBarnId: '',
    });

    const tempKpi = kpis.find((k) => k.sensorType === SENSOR_TYPE.TEMPERATURE);
    // (28.4 + 30.8 + 29.1) / 3 = 29.4
    expect(tempKpi.value).toBe(29.4);
    expect(tempKpi.validCount).toBe(3);

    const airKpi = kpis.find((k) => k.sensorType === SENSOR_TYPE.AIR_VELOCITY);
    expect(airKpi.unavailable).toBe(true);
    expect(airKpi.value).toBeNull();

    const presKpi = kpis.find((k) => k.sensorType === SENSOR_TYPE.DIFFERENTIAL_PRESSURE);
    expect(presKpi.unavailable).toBe(true);
    expect(presKpi.value).toBeNull();
  });

  it('computes min/max/avg history stats from valid points only', () => {
    const stats = computeHistoryStats([
      { value: 26.0, quality: SENSOR_QUALITY.VALID },
      { value: null, quality: SENSOR_QUALITY.MISSING },
      { value: -999, quality: SENSOR_QUALITY.INVALID },
      { value: 30.0, quality: SENSOR_QUALITY.VALID },
    ]);
    expect(stats.min).toBe(26);
    expect(stats.max).toBe(30);
    expect(stats.avg).toBe(28);
    expect(stats.validPointCount).toBe(2);
  });

  it('renders KPIs, charts, alerts, and handles barn filtering and unconfigured thresholds', async () => {
    const user = userEvent.setup();
    renderEnvironmentApp(['/environment']);

    expect(
      await screen.findByRole('heading', { name: 'Giám sát môi trường' }, { timeout: 8000 })
    ).toBeInTheDocument();

    // Temperature & Humidity KPIs render
    expect((await screen.findAllByText('Nhiệt độ')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Độ ẩm tương đối').length).toBeGreaterThan(0);

    // Environmental alert ALT-003 renders
    expect(
      await screen.findByText('Nhiệt độ Chuồng B vượt ngưỡng cấu hình mô phỏng')
    ).toBeInTheDocument();

    // Filter to BARN-C (has unconfigured threshold for differential pressure)
    const barnSelect = screen.getByRole('combobox', { name: 'Chọn chuồng nuôi' });
    await user.click(barnSelect);
    await user.click(await screen.findByRole('option', { name: 'Chuồng C (CH-C01)' }));

    await waitFor(() => {
      expect(screen.getAllByText('Chưa cấu hình ngưỡng').length).toBeGreaterThan(0);
    });
  }, 15000);

  it('supports sensor search, grid/table switching, and opening SensorDetailPanel with barn link', async () => {
    const user = userEvent.setup();
    renderEnvironmentApp(['/environment']);

    expect(
      await screen.findByRole('heading', { name: 'Giám sát môi trường' }, { timeout: 8000 })
    ).toBeInTheDocument();
    expect(await screen.findByText('Cảm biến nhiệt độ A1')).toBeInTheDocument();

    // Switch to table view and verify required columns
    await user.click(screen.getByRole('button', { name: 'Hiển thị dạng bảng' }));
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Mã cảm biến')).toBeInTheDocument();
    expect(within(table).getByText('Chất lượng dữ liệu')).toBeInTheDocument();

    // Search SEN-A-NH3-01
    await user.type(screen.getByRole('searchbox', { name: 'Tìm kiếm cảm biến' }), 'SEN-A-NH3-01');
    await waitFor(() => {
      expect(within(table).queryByText('SEN-A-TEMP-01')).not.toBeInTheDocument();
    });
    expect(within(table).getByText('SEN-A-NH3-01')).toBeInTheDocument();

    // Open SensorDetailPanel
    await user.click(within(table).getByRole('button', { name: 'Chi tiết' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getAllByText('Sắp đến hạn hiệu chuẩn').length).toBeGreaterThan(0);
    expect(within(dialog).getByRole('link', { name: /Đi tới chi tiết Chuồng A/ })).toHaveAttribute(
      'href',
      '/barns/BARN-A'
    );
  }, 15000);

  it('supports switching historical chart time ranges including custom date range', async () => {
    const user = userEvent.setup();
    renderEnvironmentApp(['/environment']);

    expect(
      await screen.findByRole('heading', { name: 'Giám sát môi trường' }, { timeout: 8000 })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '7 ngày' }));
    await user.click(screen.getByRole('button', { name: 'Tùy chọn' }));

    expect(await screen.findByLabelText('Từ ngày')).toBeInTheDocument();
    expect(screen.getByLabelText('Đến ngày')).toBeInTheDocument();
  }, 15000);
});

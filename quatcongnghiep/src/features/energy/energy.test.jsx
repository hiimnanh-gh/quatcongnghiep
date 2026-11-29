import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { EnergyPage } from '@/features/energy/pages/EnergyPage';
import {
  calculateElectricityCost,
  tariffFormSchema,
} from '@/features/energy/utils/electricityCost';
import { buildEnergyDeviceItems } from '@/features/energy/utils/energyAggregations';
import {
  calculateMeteredEnergyWithResets,
  convertEnergy,
  convertPower,
  integratePowerToEnergyKwh,
} from '@/features/energy/utils/energyCalculations';
import {
  buildEnergyCsvContent,
  sanitizeCsvCell,
} from '@/features/energy/utils/energyExport';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderEnergyApp(initialEntries = ['/energy']) {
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
              <Route path="/energy" element={<EnergyPage />} />
              <Route path="/barns/:barnId" element={<div>Chi tiết chuồng</div>} />
              <Route path="/fans/:fanId" element={<div>Chi tiết quạt</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Energy Monitoring, Electricity Consumption & Cost Analytics', () => {
  beforeEach(() => {
    window.localStorage.removeItem('agrivent-demo-tariff');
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

  it('converts power/energy units, handles meter resets, and performs gap-aware trapezoidal integration', () => {
    expect(convertPower(1500, 'W', 'kW')).toBe(1.5);
    expect(convertPower(1.5, 'kW', 'W')).toBe(1500);
    expect(convertEnergy(2500, 'Wh', 'kWh')).toBe(2.5);

    // Meter reset: 10 -> 15 (+5), reset to 2 (+2) => 7 kWh
    const metered = calculateMeteredEnergyWithResets([
      { timestamp: '2026-11-29T01:00:00+07:00', energyKwh: 10 },
      { timestamp: '2026-11-29T02:00:00+07:00', energyKwh: 15 },
      { timestamp: '2026-11-29T03:00:00+07:00', energyKwh: 2 },
    ]);
    expect(metered.energyKwh).toBe(7);
    expect(metered.resetCount).toBe(1);

    // Trapezoidal integration skips gap > 2h instead of fabricating energy
    const integrated = integratePowerToEnergyKwh(
      [
        { timestamp: '2026-11-29T00:00:00+07:00', powerKw: 2.0 },
        { timestamp: '2026-11-29T01:00:00+07:00', powerKw: 2.0 }, // 2.0 kWh
        { timestamp: '2026-11-29T06:00:00+07:00', powerKw: 4.0 }, // 5h gap -> skipped!
        { timestamp: '2026-11-29T07:00:00+07:00', powerKw: 4.0 }, // 4.0 kWh
      ],
      { maxGapHours: 2 }
    );
    expect(integrated.energyKwh).toBe(6);
    expect(integrated.skippedGapsCount).toBe(1);
    expect(integrated.classification).toBe('estimated');
  });

  it('prevents double-counting gateway meters, handles unsupported devices, and validates tariff inputs', () => {
    const repo = getMockRepository();
    const items = buildEnergyDeviceItems({
      fans: repo.fans,
      fanTelemetry: repo.fanTelemetry,
      energyReadings: [
        ...repo.energyReadings,
        // Gateway-level record (fanId: null) must not be double-counted on fan items
        {
          id: 'ENG-GW-01',
          barnId: 'BARN-A',
          fanId: null,
          powerKw: 99,
          energyKwh: 999,
          powerUnit: 'kW',
          energyUnit: 'kWh',
          timestamp: '2026-11-29T05:14:20+07:00',
        },
      ],
      barns: repo.barns,
      tariff: { mode: 'flat', flatRateVnd: 2000 },
    });

    const fanA01 = items.find((i) => i.fan.id === 'FAN-A01');
    const fanA02 = items.find((i) => i.fan.id === 'FAN-A02'); // unsupported power measurement
    expect(fanA01.currentPowerKw).toBe(1.18);
    expect(fanA01.estimatedCostVnd).toBe(24.6 * 2000);
    expect(fanA02.supportsPower).toBe(false);
    expect(fanA02.currentPowerKw).toBeNull();
    expect(fanA02.estimatedCostVnd).toBeNull();

    // Invalid tariff rejected
    const badTariff = tariffFormSchema.safeParse({ mode: 'flat', flatRateVnd: -100 });
    expect(badTariff.success).toBe(false);
    expect(calculateElectricityCost(null).costVnd).toBeNull();
  });

  it('sanitizes CSV formula injection and exports N/A for unavailable values with UTF-8 BOM', () => {
    expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(sanitizeCsvCell('+cmd')).toBe("'+cmd");

    const csv = buildEnergyCsvContent({
      deviceItems: [
        {
          fan: { id: 'FAN-A02', code: 'FAN-A02', name: '=TestFan', barnId: 'BARN-A' },
          barn: { code: 'CH-A01' },
          currentPowerKw: null,
          energyKwh: null,
          estimatedCostVnd: null,
          quality: 'unsupported',
          classification: 'unavailable',
        },
      ],
      tariff: { flatRateVnd: 2200 },
      timeRange: '24h',
    });

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain("'=TestFan");
    expect(csv).toContain('N/A');
  });

  it('renders EnergyPage with KPIs, filters, tariff editor, device table, and CSV export dialog', async () => {
    const user = userEvent.setup();
    renderEnergyApp(['/energy']);

    expect(
      await screen.findByRole('heading', { name: 'Giám sát điện năng' }, { timeout: 8000 })
    ).toBeInTheDocument();

    expect(await screen.findByText('Tổng công suất hiện tại')).toBeInTheDocument();
    expect(screen.getByText('Chi phí ước tính, không phải hóa đơn điện thực tế.')).toBeInTheDocument();

    // Table renders FAN-A01 with link to /fans/FAN-A01
    const table = await screen.findByRole('table');
    expect(within(table).getByRole('link', { name: 'FAN-A01' })).toHaveAttribute(
      'href',
      '/fans/FAN-A01'
    );

    // Update tariff
    const rateInput = screen.getByLabelText('Đơn giá điện minh họa (VND/kWh)');
    await user.clear(rateInput);
    await user.type(rateInput, '2500');
    await user.click(screen.getByRole('button', { name: 'Áp dụng đơn giá' }));
    expect(await screen.findByText('Đã cập nhật đơn giá điện minh họa.')).toBeInTheDocument();

    // Open export dialog
    await user.click(screen.getByRole('button', { name: 'Xuất báo cáo CSV' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  }, 15000);

  it('hides tariff edit actions for Viewer role without MANAGE_DEVICES/MANAGE_AUTOMATION', async () => {
    useAuthStore.setState({
      role: USER_ROLE.VIEWER,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.VIEWER]],
    });

    renderEnergyApp(['/energy']);
    expect(
      await screen.findByRole('heading', { name: 'Giám sát điện năng' }, { timeout: 8000 })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Áp dụng đơn giá' })).not.toBeInTheDocument();
    });
  }, 10000);
});

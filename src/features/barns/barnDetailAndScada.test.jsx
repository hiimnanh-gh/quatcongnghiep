import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { BarnDetailPage } from '@/features/barns/pages/BarnDetailPage';
import { resetMockRepository } from '@/mocks/mockRepository';
import { useAuthStore } from '@/stores/authStore';

function renderBarnDetail(barnId = 'BARN-A') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <ThemeProvider>
      <ToastProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[`/barns/${barnId}`]}>
            <Routes>
              <Route path="/barns/:barnId" element={<BarnDetailPage />} />
              <Route path="/barns" element={<div>Danh sách chuồng</div>} />
              <Route path="/fans/:fanId" element={<div>Chi tiết quạt</div>} />
              <Route path="/alerts/:alertId" element={<div>Chi tiết cảnh báo</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('BarnDetailPage and 2D SCADA Visualization', () => {
  beforeEach(() => {
    resetMockRepository();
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

  it('loads BARN-A with KPIs, 2D SCADA schematic, and read-only fan/sensor selection', async () => {
    const user = userEvent.setup();
    renderBarnDetail('BARN-A');

    expect(await screen.findByRole('heading', { name: 'Chuồng A' })).toBeInTheDocument();
    expect(
      await screen.findByRole('img', { name: 'Sơ đồ SCADA 2D chuồng nuôi' })
    ).toBeInTheDocument();

    // Confirmed running fan spins; stopped fan does not
    const fanA01 = await screen.findByRole('button', { name: /Quạt hút A01 — Đang hoạt động/ });
    const fanA03 = screen.getByRole('button', { name: /Quạt hút A03 — Đã dừng/ });
    expect(fanA01.querySelector('.scada-fan-spin')).not.toBeNull();
    expect(fanA03.querySelector('.scada-fan-spin')).toBeNull();

    // Select fan -> opens read-only panel (Sheet on jsdom mobile width) with link to /fans/FAN-A01
    await user.click(fanA01);
    expect(await screen.findByRole('link', { name: 'Xem chi tiết quạt' })).toHaveAttribute(
      'href',
      '/fans/FAN-A01'
    );
    await user.click(screen.getByRole('button', { name: 'Đóng ngăn kéo' }));

    // Select sensor -> displays sensor details inside Sheet
    const tempSensor = await screen.findByRole('button', { name: /Cảm biến nhiệt độ A1/ });
    await user.click(tempSensor);
    const sensorSheet = await screen.findByRole('dialog');
    expect(within(sensorSheet).getByText('SEN-A-TEMP-01')).toBeInTheDocument();
  }, 10000);

  it('supports zoom, reset, airflow toggle, sensor label toggle, and device ID toggle', async () => {
    const user = userEvent.setup();
    renderBarnDetail('BARN-A');

    await screen.findByRole('img', { name: 'Sơ đồ SCADA 2D chuồng nuôi' });

    expect(screen.getByText('100%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Phóng to sơ đồ' }));
    expect(screen.getByText('120%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Đặt lại' }));
    expect(screen.getByText('100%')).toBeInTheDocument();

    expect(screen.getByText('Luồng gió minh họa theo sơ đồ (mô phỏng)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Luồng gió' }));
    expect(screen.queryByText('Luồng gió minh họa theo sơ đồ (mô phỏng)')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Nhãn cảm biến' }));
    await user.click(screen.getByRole('button', { name: 'Mã thiết bị' }));
    expect(screen.queryByText('Cửa gió vào')).not.toBeInTheDocument();
  });

  it('handles offline/stale telemetry and unsupported power in BARN-C without spinning offline fans', async () => {
    const user = userEvent.setup();
    renderBarnDetail('BARN-C');

    expect(await screen.findByRole('heading', { name: 'Chuồng C' })).toBeInTheDocument();

    // Offline fan C01 and stale fan C02 must NOT spin
    const fanC01 = await screen.findByRole('button', { name: /Quạt hút C01 — Ngoại tuyến/ });
    const fanC02 = screen.getByRole('button', { name: /Quạt hút C02 — Dữ liệu cũ/ });
    expect(fanC01.querySelector('.scada-fan-spin')).toBeNull();
    expect(fanC02.querySelector('.scada-fan-spin')).toBeNull();

    // Energy tab shows unsupported message for BARN-C
    await user.click(screen.getByRole('tab', { name: 'Điện năng' }));
    expect(await screen.findByText('Chưa hỗ trợ đo điện năng')).toBeInTheDocument();
  });

  it('navigates across detail tabs cleanly', async () => {
    const user = userEvent.setup();
    renderBarnDetail('BARN-B');

    await screen.findByRole('heading', { name: 'Chuồng B' });

    await user.click(screen.getByRole('tab', { name: 'Thiết bị' }));
    expect(await screen.findByText('FAN-B01')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Cảnh báo' }));
    expect(
      await screen.findByText('Quạt hút B02 báo lỗi quá dòng (E-OVERCURRENT)')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Thông tin chuồng' }));
    expect(await screen.findByText('Hồ sơ chuồng nuôi')).toBeInTheDocument();
    expect(screen.getByText('GW-02')).toBeInTheDocument();
  });

  it('renders error state with back link for invalid barnId', async () => {
    renderBarnDetail('BARN-NOT-FOUND');

    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy thông tin chuồng nuôi' })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Quay lại danh sách chuồng' })).toHaveAttribute(
        'href',
        '/barns'
      );
    });
  });
});

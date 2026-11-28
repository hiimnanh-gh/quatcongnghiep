import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { PERMISSIONS, ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE } from '@/constants/userRole';
import { BarnsPage } from '@/features/barns/pages/BarnsPage';
import { barnService } from '@/features/barns/services/barnService';
import {
  buildBarnManagementItems,
  calculateBarnSummaryMetrics,
  filterAndSortBarnItems,
} from '@/features/barns/utils/barnSelectors';
import { resetMockRepository } from '@/mocks/mockRepository';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderBarnsPage(initialEntries = ['/barns']) {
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
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/barns" element={<BarnsPage />} />
              <Route path="/barns/:barnId" element={<div>Trang chi tiết chuồng</div>} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Barn Management Page & Selectors', () => {
  beforeEach(() => {
    window.localStorage.removeItem('agrivent-barns-view-mode');
    resetMockRepository();
    useFarmStore.setState({ selectedFarmId: 'FARM-001' });
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.ADMIN,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.ADMIN]],
      user: { id: 'USR-001', fullName: 'Nguyễn Quản Trị', role: USER_ROLE.ADMIN },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('computes summary metrics accurately and filters/sorts barn items', () => {
    const items = buildBarnManagementItems({
      barns: [
        {
          id: 'B1',
          name: 'Chuồng 1',
          code: 'C1',
          livestockType: 'swine',
          operationMode: 'AUTO',
          gatewayId: 'G1',
        },
        {
          id: 'B2',
          name: 'Chuồng 2',
          code: 'C2',
          livestockType: 'poultry',
          operationMode: 'LOCAL',
          gatewayId: 'G2',
        },
      ],
      gateways: [
        { id: 'G1', connectionStatus: 'online', lastHeartbeat: '2026-11-29T05:00:00Z' },
        { id: 'G2', connectionStatus: 'offline', lastHeartbeat: '2026-11-29T04:00:00Z' },
      ],
      fans: [
        { id: 'F1', barnId: 'B1' },
        { id: 'F2', barnId: 'B2' },
      ],
      fanTelemetry: [
        { fanId: 'F1', connectionStatus: 'online', actualOperatingState: 'running' },
        { fanId: 'F2', connectionStatus: 'offline', actualOperatingState: 'running' },
      ],
      sensors: [{ id: 'S1', barnId: 'B1', type: 'temperature', connectionStatus: 'online' }],
      sensorReadings: [
        { sensorId: 'S1', value: 28.2, quality: 'valid', timestamp: '2026-11-29T05:00:00Z' },
      ],
      alerts: [],
    });

    const summary = calculateBarnSummaryMetrics(items);
    expect(summary.totalBarns).toBe(2);
    expect(summary.normalBarns).toBe(1);
    expect(summary.attentionBarns).toBe(1);
    expect(summary.runningFans).toBe(1);
    expect(summary.totalFans).toBe(2);

    const filtered = filterAndSortBarnItems(items, { search: 'C2' });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].barn.id).toBe('B2');
  });

  it('supports grid/table switching, search filtering, and navigating to barn detail', async () => {
    const user = userEvent.setup();
    renderBarnsPage();

    expect(await screen.findByRole('heading', { name: 'Quản lý chuồng nuôi' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Chuồng A' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chuồng C' })).toBeInTheDocument();

    // Switch to table view
    await user.click(screen.getByRole('button', { name: 'Hiển thị dạng bảng' }));
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByText('CH-A01')).toBeInTheDocument();

    // Search filter
    await user.type(screen.getByRole('searchbox', { name: 'Tìm kiếm chuồng nuôi' }), 'CH-B01');
    await waitFor(() => {
      expect(screen.queryByText('CH-A01')).not.toBeInTheDocument();
    });
    expect(screen.getByText('CH-B01')).toBeInTheDocument();

    // Clear filters
    await user.click(screen.getByRole('button', { name: /Xóa bộ lọc/ }));
    expect(await screen.findByText('CH-A01')).toBeInTheDocument();

    // Navigate to detail
    await user.click(screen.getByRole('link', { name: 'Chuồng A' }));
    expect(await screen.findByText('Trang chi tiết chuồng')).toBeInTheDocument();
  }, 10000);

  it('validates and creates a new barn in mock repository for Admin and supports editing', async () => {
    const user = userEvent.setup();
    renderBarnsPage();

    await screen.findByRole('heading', { name: 'Chuồng A' });

    await user.click(screen.getByRole('button', { name: 'Thêm chuồng nuôi' }));
    const dialog = await screen.findByRole('dialog');

    // Submit empty name/code to verify Vietnamese validation
    await user.click(within(dialog).getByRole('button', { name: 'Tạo chuồng nuôi' }));
    expect(
      await within(dialog).findByText('Tên chuồng nuôi phải có ít nhất 2 ký tự.')
    ).toBeInTheDocument();

    // Fill duplicate code CH-A01
    await user.type(within(dialog).getByLabelText('Tên chuồng nuôi'), 'Chuồng D');
    await user.type(within(dialog).getByLabelText('Mã chuồng'), 'CH-A01');
    await user.click(within(dialog).getByRole('button', { name: 'Tạo chuồng nuôi' }));
    expect(
      await within(dialog).findByText('Mã chuồng đã tồn tại, vui lòng nhập mã khác.')
    ).toBeInTheDocument();

    // Fix code to CH-D01 and submit
    const codeInput = within(dialog).getByLabelText('Mã chuồng');
    await user.clear(codeInput);
    await user.type(codeInput, 'CH-D01');
    await user.clear(within(dialog).getByLabelText('Số lượng vật nuôi (con)'));
    await user.type(within(dialog).getByLabelText('Số lượng vật nuôi (con)'), '300');
    await user.click(within(dialog).getByRole('button', { name: 'Tạo chuồng nuôi' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByRole('heading', { name: 'Chuồng D' })).toBeInTheDocument();

    // Edit Chuồng D
    await user.click(screen.getByRole('button', { name: 'Thao tác cho Chuồng D' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Chỉnh sửa thông tin' }));

    const editDialog = await screen.findByRole('dialog');
    const editNameInput = within(editDialog).getByLabelText('Tên chuồng nuôi');
    await user.clear(editNameInput);
    await user.type(editNameInput, 'Chuồng D Mới');
    await user.click(within(editDialog).getByRole('button', { name: 'Lưu thay đổi' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByRole('heading', { name: 'Chuồng D Mới' })).toBeInTheDocument();
  }, 10000);

  it('hides create and edit actions for Operator/Viewer roles without MANAGE_DEVICES', async () => {
    const user = userEvent.setup();
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.OPERATOR,
      permissions: ROLE_PERMISSIONS[USER_ROLE.OPERATOR].filter(
        (p) => p !== PERMISSIONS.MANAGE_DEVICES
      ),
      user: { id: 'USR-002', fullName: 'Trần Minh Vận Hành', role: USER_ROLE.OPERATOR },
    });

    renderBarnsPage();
    await screen.findByRole('heading', { name: 'Chuồng A' });

    expect(screen.queryByRole('button', { name: 'Thêm chuồng nuôi' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Thao tác cho Chuồng A' }));
    expect(screen.getByRole('menuitem', { name: 'Xem chi tiết' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Chỉnh sửa thông tin' })).not.toBeInTheDocument();
  });

  it('renders error state when barnService.getBarns fails', async () => {
    vi.spyOn(barnService, 'getBarns').mockRejectedValue(new Error('Lỗi kết nối'));
    renderBarnsPage();

    expect(
      await screen.findByRole('heading', { name: 'Không thể tải danh sách chuồng nuôi' })
    ).toBeInTheDocument();
  });
});

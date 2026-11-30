import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { MainLayout } from '@/layouts/MainLayout';
import { MOCK_USERS } from '@/mocks/data/users.mock';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';

function renderShell() {
  return render(
    <ThemeProvider>
      <QueryProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/dashboard']}>
            <Routes>
              <Route element={<MainLayout notifications={[]} />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/barns" element={<div>Barns Route</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

describe('Application Shell & Layouts', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useUiStore.setState({ sidebarCollapsed: false, mobileMenuOpen: false });
    useAuthStore.getState().setSession(MOCK_USERS[0]);
  });

  it('renders AgriVent branding, navigation groups, and Dashboard PageHeader', () => {
    renderShell();

    expect(screen.getByText('AgriVent')).toBeInTheDocument();
    expect(screen.getAllByText('VẬN HÀNH').length).toBeGreaterThan(0);
    expect(screen.getByText('GIÁM SÁT')).toBeInTheDocument();
    expect(screen.getByText('QUẢN TRỊ')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tổng quan trang trại' })).toBeInTheDocument();
    expect(screen.getByText('Chưa có trang trại')).toBeInTheDocument();
  });

  it('toggles and persists desktop sidebar collapse preference', async () => {
    const user = userEvent.setup();
    renderShell();

    const collapseButtons = screen.getAllByRole('button', { name: /Thu gọn thanh điều hướng/i });
    await user.click(collapseButtons[0]);

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    const stored = JSON.parse(window.localStorage.getItem('agrivent-ui'));
    expect(stored.state.sidebarCollapsed).toBe(true);
    expect(stored.state.mobileMenuOpen).toBeUndefined();
  });

  it('opens mobile navigation drawer and closes when clicking a nav link', async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole('button', { name: 'Mở menu điều hướng' }));
    expect(useUiStore.getState().mobileMenuOpen).toBe(true);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: /Chuồng nuôi/i })[0]);
    expect(useUiStore.getState().mobileMenuOpen).toBe(false);
  });

  it('opens notification and user dropdown menus in Header', async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole('button', { name: 'Thông báo hệ thống' }));
    expect(screen.getByText('Chưa có thông báo mới.')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Menu tài khoản' }));
    expect(screen.getByText('Thông tin tài khoản')).toBeInTheDocument();
    expect(screen.getByText('Cài đặt')).toBeInTheDocument();
    expect(screen.getByText('Đăng xuất')).toBeInTheDocument();
  });
});

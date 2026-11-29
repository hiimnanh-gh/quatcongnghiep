import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { AppRouter } from '@/app/router/AppRouter';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { PERMISSIONS } from '@/constants/permissions';
import { DemoAccountSelector } from '@/features/auth/components/DemoAccountSelector';
import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { MOCK_USERS } from '@/mocks/data/users.mock';
import { resetMockRepository } from '@/mocks/mockRepository';
import { authMockService } from '@/mocks/services/authMockService';
import { selectService } from '@/services/serviceFactory';
import { useAuthStore } from '@/stores/authStore';

function renderApp(initialEntries = ['/']) {
  return render(
    <ThemeProvider>
      <QueryProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <AppRouter />
          </MemoryRouter>
        </ToastProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

describe('Authentication, Session & RBAC', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.scrollTo = vi.fn();
    resetMockRepository();
    useAuthStore.getState().clearSession();
  });

  it('redirects unauthenticated users to /login and returns to intended route after mock login', async () => {
    const user = userEvent.setup();
    renderApp(['/fans']);

    expect(await screen.findByText('Chào mừng trở lại!')).toBeInTheDocument();

    // Validation error on empty submit
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByText('Vui lòng nhập tên đăng nhập hoặc email.')).toBeInTheDocument();

    // Quick select demo admin and submit
    await user.click(screen.getByRole('button', { name: 'Quản trị viên' }));
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    // After login redirect to /fans, FansPage renders its own page heading
    expect(
      await screen.findByRole('heading', { name: 'Quản lý quạt thông gió' }, { timeout: 8000 })
    ).toBeInTheDocument();
  }, 15000);

  it('shows invalid credentials error when password is wrong', async () => {
    const user = userEvent.setup();
    renderApp(['/login']);

    await user.type(await screen.findByLabelText(/Tên đăng nhập hoặc email/i), 'admin');
    await user.type(screen.getByLabelText(/^Mật khẩu/i), 'WrongPass123');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(
      await screen.findByText('Tên đăng nhập hoặc mật khẩu không chính xác.')
    ).toBeInTheDocument();
  });

  it('restores mock session from sessionStorage and logs out cleanly', async () => {
    const user = userEvent.setup();
    await authMockService.login(
      { identifier: 'operator', password: 'AgriVent@2026' },
      { delayMs: 0 }
    );

    useAuthStore.setState({ isInitialized: false, isAuthenticated: false, user: null });
    renderApp(['/profile']);

    expect(await screen.findByRole('heading', { name: 'Trần Minh Vận Hành' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Menu tài khoản' }));
    await user.click(screen.getByText('Đăng xuất'));

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });

  it('enforces RBAC route permissions and filters Sidebar navigation for Viewer role', async () => {
    const viewer = MOCK_USERS.find((u) => u.role === 'viewer');
    useAuthStore.getState().setSession(viewer);

    const { unmount } = renderApp(['/settings']);
    expect(
      await screen.findByRole('heading', { name: 'Không có quyền truy cập' })
    ).toBeInTheDocument();
    unmount();

    renderApp(['/dashboard']);
    expect(
      await screen.findByRole('heading', { name: 'Tổng quan trang trại' }, { timeout: 15000 })
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cài đặt hệ thống' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Tự động hóa' })).not.toBeInTheDocument();

    expect(hasPermission(viewer.permissions, PERMISSIONS.VIEW_TELEMETRY)).toBe(true);
    expect(hasPermission(viewer.permissions, PERMISSIONS.CONTROL_FANS)).toBe(false);
  }, 20000);

  it('redirects authenticated users away from /login to /dashboard', async () => {
    useAuthStore.getState().setSession(MOCK_USERS[0]);
    renderApp(['/login']);

    expect(
      await screen.findByRole('heading', { name: 'Tổng quan trang trại' }, { timeout: 8000 })
    ).toBeInTheDocument();
  });

  it('does not use mock auth service when real API mode is selected', () => {
    const mockAuth = { kind: 'mock' };
    const realAuth = { kind: 'real' };
    expect(selectService(mockAuth, realAuth, false)).toBe(realAuth);
    expect(DemoAccountSelector).toBeDefined();
  });
});

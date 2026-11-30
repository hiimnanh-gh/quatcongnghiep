import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { AppRouter } from '@/app/router/AppRouter';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { MOCK_USERS } from '@/mocks/data/users.mock';
import { useAuthStore } from '@/stores/authStore';

function renderAtRoute(initialEntry) {
  return render(
    <ThemeProvider>
      <QueryProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <AppRouter />
          </MemoryRouter>
        </ToastProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

describe('AppRouter and Navigation', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    useAuthStore.getState().setSession(MOCK_USERS[0]);
  });

  it('redirects "/" to "/dashboard" and updates document title', async () => {
    renderAtRoute('/');

    expect(
      await screen.findByRole('heading', { name: 'Tổng quan trang trại' }, { timeout: 8000 })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.title).toBe('Tổng quan | AgriVent IoT');
    });
  }, 10000);

  it('renders dynamic detail route /fans/FAN-A01 while keeping parent nav active and updating breadcrumbs', async () => {
    renderAtRoute('/fans/FAN-A01');

    // FanDetailPage renders fan.name as the PageHeader title
    expect(
      await screen.findByRole('heading', { name: 'Quạt hút A01' }, { timeout: 8000 })
    ).toBeInTheDocument();
    // Fan code appears in the description subtitle
    expect(await screen.findByText(/FAN-A01/)).toBeInTheDocument();

    const [fanNavLink] = screen.getAllByRole('link', { name: 'Điều khiển quạt' });
    expect(fanNavLink).toHaveAttribute('aria-current', 'page');

    const breadcrumbNav = screen.getByRole('navigation', { name: 'Đường dẫn hiện tại' });
    expect(breadcrumbNav).toHaveTextContent('Điều khiển quạt');
    expect(breadcrumbNav).toHaveTextContent('Chi tiết thiết bị');
  }, 10000);

  it('renders /login inside AuthLayout without Sidebar when unauthenticated', async () => {
    useAuthStore.getState().clearSession();
    renderAtRoute('/login');

    expect(await screen.findByText('Chào mừng trở lại!')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Điều hướng chính' })).not.toBeInTheDocument();
  });

  it('renders 403 and 404 error pages cleanly', async () => {
    const { unmount } = renderAtRoute('/403');
    expect(
      await screen.findByRole('heading', { name: 'Không có quyền truy cập' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về trang tổng quan' })).toHaveAttribute(
      'href',
      '/dashboard'
    );
    unmount();

    renderAtRoute('/duong-dan-khong-ton-tai');
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy trang' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Về trang tổng quan' })).toHaveAttribute(
      'href',
      '/dashboard'
    );
  });
});

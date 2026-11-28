import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StartupPage } from '@/pages/StartupPage';
import { useUiStore } from '@/stores/uiStore';

describe('StartupPage', () => {
  beforeEach(() => {
    useUiStore.setState({ theme: 'light' });
  });

  it('renders AgriVent IoT title and Vietnamese description', () => {
    render(<StartupPage />);

    expect(screen.getByRole('heading', { name: /AgriVent IoT/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Nền tảng giám sát và điều khiển hệ thống thông gió chuồng trại/i)
    ).toBeInTheDocument();
  });

  it('toggles theme mode when clicking theme button', async () => {
    const user = userEvent.setup();
    render(<StartupPage />);

    const toggleButton = screen.getByRole('button', { name: /Chuyển sang giao diện tối/i });
    await user.click(toggleButton);

    expect(useUiStore.getState().theme).toBe('dark');
    expect(screen.getByRole('button', { name: /Chuyển sang giao diện sáng/i })).toBeInTheDocument();
  });
});

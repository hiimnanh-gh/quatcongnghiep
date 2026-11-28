import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { StartupPage } from '@/pages/StartupPage';

describe('StartupPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('renders AgriVent IoT title and Vietnamese description', () => {
    render(
      <ThemeProvider>
        <StartupPage />
      </ThemeProvider>
    );

    expect(screen.getByRole('heading', { name: /AgriVent IoT/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Nền tảng giám sát và điều khiển hệ thống thông gió chuồng trại/i)
    ).toBeInTheDocument();
  });

  it('toggles theme mode when clicking ThemeToggle button', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <StartupPage />
      </ThemeProvider>
    );

    const toggleButton = screen.getByRole('button', { name: /Chuyển sang giao diện tối/i });
    await user.click(toggleButton);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(screen.getByRole('button', { name: /Chuyển sang giao diện sáng/i })).toBeInTheDocument();
  });
});

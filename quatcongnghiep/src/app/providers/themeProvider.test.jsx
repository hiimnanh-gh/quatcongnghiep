import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ThemeSelector } from '@/components/common/theme/ThemeSelector';
import { ThemeToggle } from '@/components/common/theme/ThemeToggle';
import { THEME_STORAGE_KEY } from '@/config/themeConfig';
import { useTheme } from '@/hooks/useTheme';

function createMatchMediaMock(initialMatches = false) {
  let matches = initialMatches;
  const listeners = new Set();

  const mediaQuery = {
    get matches() {
      return matches;
    },
    media: '(prefers-color-scheme: dark)',
    addEventListener: vi.fn((event, cb) => {
      if (event === 'change') listeners.add(cb);
    }),
    removeEventListener: vi.fn((event, cb) => {
      if (event === 'change') listeners.delete(cb);
    }),
    dispatchChange(nextMatches) {
      matches = nextMatches;
      listeners.forEach((cb) => cb({ matches: nextMatches }));
    },
  };

  window.matchMedia = vi.fn(() => mediaQuery);
  return mediaQuery;
}

function ThemeDebugConsumer() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="pref">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <button type="button" onClick={() => setTheme('dark')}>
        set-dark
      </button>
      <button type="button" onClick={() => setTheme('light')}>
        set-light
      </button>
      <button type="button" onClick={() => setTheme('system')}>
        set-system
      </button>
    </div>
  );
}

describe('ThemeProvider and theme controls', () => {
  let mediaQueryMock;

  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
    mediaQueryMock = createMatchMediaMock(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses light as the default theme', () => {
    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('pref')).toHaveTextContent('light');
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('updates document root and persists when selecting dark and restoring light', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    await user.click(screen.getByText('set-dark'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByText('set-light'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('restores persisted theme on reload/remount', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('pref')).toHaveTextContent('dark');
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('follows OS preference in system mode and reacts to OS changes', async () => {
    const user = userEvent.setup();
    mediaQueryMock = createMatchMediaMock(true);

    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    await user.click(screen.getByText('set-system'));
    expect(screen.getByTestId('pref')).toHaveTextContent('system');
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    act(() => {
      mediaQueryMock.dispatchChange(false);
    });
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('ignores OS changes when explicit light or dark mode is selected', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    await user.click(screen.getByText('set-light'));
    act(() => {
      mediaQueryMock.dispatchChange(true);
    });
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('falls back safely when localStorage contains an invalid value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'invalid-mode');

    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('pref')).toHaveTextContent('light');
    expect(screen.getByTestId('resolved')).toHaveTextContent('light');
  });

  it('does not crash when localStorage throws errors', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });

    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('pref')).toHaveTextContent('light');
    await user.click(screen.getByText('set-dark'));
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
  });

  it('toggles between light and dark with ThemeToggle', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    await user.click(screen.getByRole('button', { name: /Chuyển sang giao diện tối/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByRole('button', { name: /Chuyển sang giao diện sáng/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('displays selected preference and resolved system theme in ThemeSelector', async () => {
    const user = userEvent.setup();
    mediaQueryMock = createMatchMediaMock(true);

    render(
      <ThemeProvider>
        <ThemeSelector />
      </ThemeProvider>
    );

    const lightRadio = screen.getByRole('radio', { name: /Sáng/i });
    const systemRadio = screen.getByRole('radio', { name: /Theo hệ thống/i });

    expect(lightRadio).toHaveAttribute('aria-checked', 'true');
    await user.click(systemRadio);
    expect(systemRadio).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/Chế độ hệ thống đang áp dụng:/i)).toBeInTheDocument();
  });

  it('cleans up mediaQuery and storage event listeners on unmount', () => {
    const removeWindowListenerSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    unmount();

    expect(mediaQueryMock.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    expect(removeWindowListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('synchronizes theme changes across browser tabs via storage event', () => {
    render(
      <ThemeProvider>
        <ThemeDebugConsumer />
      </ThemeProvider>
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: THEME_STORAGE_KEY,
          newValue: 'dark',
        })
      );
    });

    expect(screen.getByTestId('pref')).toHaveTextContent('dark');
    expect(screen.getByTestId('resolved')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('throws a clear error when useTheme is used outside ThemeProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeDebugConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider'
    );
    consoleErrorSpy.mockRestore();
  });
});

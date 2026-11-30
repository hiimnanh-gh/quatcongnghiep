import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from '@/app/providers/themeContext';
import {
  DEFAULT_THEME,
  RESOLVED_THEMES,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
} from '@/config/themeConfig';
import {
  applyThemeToDocument,
  getStoredTheme,
  getSystemTheme,
  isValidThemePreference,
  resolveTheme,
  saveStoredTheme,
} from '@/utils/themeUtils';

/**
 * Global theme provider managing user preference, system sync, persistence, and tab sync.
 * @param {{ children: import('react').ReactNode }} props
 */
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => getStoredTheme());
  const [systemTheme, setSystemTheme] = useState(() => getSystemTheme());

  const resolvedTheme = useMemo(() => resolveTheme(theme, systemTheme), [theme, systemTheme]);

  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (event) => {
      setSystemTheme(event.matches ? RESOLVED_THEMES.DARK : RESOLVED_THEMES.LIGHT);
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleStorageChange = (event) => {
      if (event.key !== THEME_STORAGE_KEY) {
        return;
      }
      const nextTheme = isValidThemePreference(event.newValue) ? event.newValue : DEFAULT_THEME;
      setThemeState(nextTheme);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const setTheme = useCallback((nextTheme) => {
    const validatedTheme = isValidThemePreference(nextTheme) ? nextTheme : DEFAULT_THEME;
    setThemeState(validatedTheme);
    saveStoredTheme(validatedTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentResolved = resolveTheme(theme, systemTheme);
    const nextTheme =
      currentResolved === RESOLVED_THEMES.DARK ? THEME_PREFERENCES.LIGHT : THEME_PREFERENCES.DARK;
    setThemeState(nextTheme);
    saveStoredTheme(nextTheme);
  }, [theme, systemTheme]);

  const contextValue = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

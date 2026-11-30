import { useContext } from 'react';
import { ThemeContext } from '@/app/providers/themeContext';

/**
 * Access global theme preference, resolved theme, and update actions.
 * @returns {{
 *   theme: 'light'|'dark'|'system',
 *   resolvedTheme: 'light'|'dark',
 *   setTheme: (theme: 'light'|'dark'|'system') => void,
 *   toggleTheme: () => void
 * }}
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

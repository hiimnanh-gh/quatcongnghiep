import {
  DEFAULT_THEME,
  RESOLVED_THEMES,
  SUPPORTED_THEMES,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
} from '@/config/themeConfig';

/**
 * Check whether a value is a supported theme preference.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidThemePreference(value) {
  return typeof value === 'string' && SUPPORTED_THEMES.includes(value);
}

/**
 * Read and validate the persisted theme preference from localStorage.
 * @returns {'light'|'dark'|'system'}
 */
export function getStoredTheme() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_THEME;
    }
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemePreference(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/**
 * Persist the selected theme preference to localStorage gracefully.
 * @param {'light'|'dark'|'system'} theme
 */
export function saveStoredTheme(theme) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    if (isValidThemePreference(theme)) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // Ignore storage quota or restricted environment errors.
  }
}

/**
 * Detect the operating system preferred color scheme.
 * @returns {'light'|'dark'}
 */
export function getSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return RESOLVED_THEMES.LIGHT;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? RESOLVED_THEMES.DARK
    : RESOLVED_THEMES.LIGHT;
}

/**
 * Resolve a user theme preference into an active light/dark theme.
 * @param {'light'|'dark'|'system'} themePreference
 * @param {'light'|'dark'} [systemTheme]
 * @returns {'light'|'dark'}
 */
export function resolveTheme(themePreference, systemTheme = getSystemTheme()) {
  if (themePreference === THEME_PREFERENCES.SYSTEM) {
    return systemTheme === RESOLVED_THEMES.DARK ? RESOLVED_THEMES.DARK : RESOLVED_THEMES.LIGHT;
  }
  return themePreference === RESOLVED_THEMES.DARK ? RESOLVED_THEMES.DARK : RESOLVED_THEMES.LIGHT;
}

/**
 * Apply the resolved theme selector and color-scheme to the document root.
 * @param {'light'|'dark'} resolvedTheme
 */
export function applyThemeToDocument(resolvedTheme) {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  const isDark = resolvedTheme === RESOLVED_THEMES.DARK;
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? RESOLVED_THEMES.DARK : RESOLVED_THEMES.LIGHT;
}

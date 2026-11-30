/**
 * Supported user theme preferences.
 */
export const THEME_PREFERENCES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
});

/**
 * Resolved themes actually applied to the document root.
 */
export const RESOLVED_THEMES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
});

export const SUPPORTED_THEMES = Object.freeze([
  THEME_PREFERENCES.LIGHT,
  THEME_PREFERENCES.DARK,
  THEME_PREFERENCES.SYSTEM,
]);

export const DEFAULT_THEME = THEME_PREFERENCES.LIGHT;

export const THEME_STORAGE_KEY = 'agrivent-theme';

export const THEME_LABELS = Object.freeze({
  [THEME_PREFERENCES.LIGHT]: 'Sáng',
  [THEME_PREFERENCES.DARK]: 'Tối',
  [THEME_PREFERENCES.SYSTEM]: 'Theo hệ thống',
});

export const THEME_DESCRIPTIONS = Object.freeze({
  [THEME_PREFERENCES.LIGHT]: 'Giao diện sáng tiêu chuẩn cho môi trường ban ngày',
  [THEME_PREFERENCES.DARK]: 'Giao diện tối giảm chói cho vận hành ban đêm',
  [THEME_PREFERENCES.SYSTEM]: 'Tự động đồng bộ theo cài đặt hệ điều hành',
});

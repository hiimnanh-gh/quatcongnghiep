import { Monitor, Moon, Sun } from 'lucide-react';
import {
  RESOLVED_THEMES,
  THEME_DESCRIPTIONS,
  THEME_LABELS,
  THEME_PREFERENCES,
} from '@/config/themeConfig';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cnUtility';

const THEME_ITEMS = [
  { value: THEME_PREFERENCES.LIGHT, Icon: Sun },
  { value: THEME_PREFERENCES.DARK, Icon: Moon },
  { value: THEME_PREFERENCES.SYSTEM, Icon: Monitor },
];

/**
 * Accessible radio-group selector for light, dark, and system theme preferences.
 * @param {{ className?: string }} props
 */
export function ThemeSelector({ className }) {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const handleKeyDown = (event, currentIndex) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % THEME_ITEMS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + THEME_ITEMS.length) % THEME_ITEMS.length;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setTheme(THEME_ITEMS[nextIndex].value);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="radiogroup"
        aria-label="Tùy chọn giao diện hiển thị"
        className="grid gap-3 sm:grid-cols-3"
      >
        {THEME_ITEMS.map(({ value, Icon }, index) => {
          const isSelected = theme === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setTheme(value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'transition-interactive flex min-h-[44px] flex-col items-start gap-1.5 rounded-lg border p-3.5 text-left',
                isSelected
                  ? 'border-brand-primary bg-brand-primary-subtle text-text-primary'
                  : 'border-border-default bg-bg-surface text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <Icon
                    className={cn('h-4 w-4', isSelected ? 'text-brand-primary' : 'text-text-muted')}
                    aria-hidden="true"
                  />
                  <span>{THEME_LABELS[value]}</span>
                </span>
                {isSelected && (
                  <span className="bg-brand-primary h-2 w-2 rounded-full" aria-hidden="true" />
                )}
              </div>
              <span className="text-text-muted text-xs leading-relaxed">
                {THEME_DESCRIPTIONS[value]}
              </span>
            </button>
          );
        })}
      </div>

      {theme === THEME_PREFERENCES.SYSTEM && (
        <p className="text-text-secondary text-xs">
          Chế độ hệ thống đang áp dụng:{' '}
          <span className="text-text-primary font-semibold">
            {resolvedTheme === RESOLVED_THEMES.DARK ? 'Tối' : 'Sáng'}
          </span>
        </p>
      )}
    </div>
  );
}

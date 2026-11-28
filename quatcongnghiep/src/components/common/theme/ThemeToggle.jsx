import { Moon, Sun } from 'lucide-react';
import { RESOLVED_THEMES } from '@/config/themeConfig';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cnUtility';

/**
 * Compact header button for toggling between light and dark themes.
 * @param {{ className?: string }} props
 */
export function ThemeToggle({ className }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === RESOLVED_THEMES.DARK;
  const label = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'transition-interactive border-border-default bg-bg-surface text-text-primary hover:bg-bg-hover inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border sm:h-9 sm:min-h-0 sm:w-9 sm:min-w-0',
        className
      )}
    >
      {isDark ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

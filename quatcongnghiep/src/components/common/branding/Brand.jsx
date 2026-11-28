import { Logo } from '@/components/common/branding/Logo';
import { cn } from '@/utils/cnUtility';

/**
 * AgriVent brand lockup supporting full text or compact icon-only mode.
 * @param {object} props
 * @param {boolean} [props.compact]
 * @param {'sm'|'default'|'lg'} [props.size]
 * @param {boolean} [props.showTagline]
 * @param {string} [props.className]
 */
export function Brand({ compact = false, size = 'default', showTagline = true, className }) {
  return (
    <div className={cn('inline-flex min-w-0 items-center gap-2.5 select-none', className)}>
      <Logo size={size} />
      {!compact && (
        <div className="min-w-0 leading-tight">
          <span className="text-text-primary block truncate text-sm font-bold tracking-tight">
            AgriVent
          </span>
          {showTagline && (
            <span className="text-text-muted block truncate text-[11px] font-medium">
              Smart Livestock Ventilation
            </span>
          )}
        </div>
      )}
    </div>
  );
}

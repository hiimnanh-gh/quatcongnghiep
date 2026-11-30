import { cn } from '@/utils/cnUtility';

/**
 * Standard single-line text/number/search input primitive.
 * @param {object} props
 * @param {string} [props.className]
 * @param {string} [props.type]
 */
export function Input({ className, type = 'text', ...props }) {
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(
        'transition-interactive border-border-strong bg-bg-surface text-text-primary placeholder:text-text-muted flex h-10 w-full rounded-[var(--radius-md)] border px-3 py-2 text-sm shadow-[var(--shadow-sm)] file:border-0 file:bg-transparent file:text-sm file:font-medium read-only:bg-bg-muted disabled:cursor-not-allowed disabled:bg-bg-muted disabled:text-text-disabled disabled:opacity-70 aria-[invalid=true]:border-status-fault',
        className
      )}
      {...props}
    />
  );
}

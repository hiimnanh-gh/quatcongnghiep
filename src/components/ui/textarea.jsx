import { cn } from '@/utils/cnUtility';

/**
 * Multi-line textarea primitive with vertical resizing and validation states.
 * @param {object} props
 * @param {string} [props.className]
 * @param {number} [props.rows]
 */
export function Textarea({ className, rows = 3, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(
        'transition-interactive border-border-strong bg-bg-surface text-text-primary placeholder:text-text-muted flex min-h-[84px] w-full resize-y rounded-[var(--radius-md)] border px-3 py-2 text-sm shadow-[var(--shadow-sm)] read-only:bg-bg-muted disabled:cursor-not-allowed disabled:bg-bg-muted disabled:text-text-disabled disabled:opacity-70 aria-[invalid=true]:border-status-fault',
        className
      )}
      {...props}
    />
  );
}

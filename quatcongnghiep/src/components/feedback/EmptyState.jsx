import { Inbox } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

/**
 * Standardized empty state presentation.
 * @param {object} props
 * @param {import('react').ReactNode} [props.icon]
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {import('react').ReactNode} [props.action]
 * @param {string} [props.className]
 */
export function EmptyState({
  icon,
  title = 'Không có dữ liệu',
  description = 'Chưa có dữ liệu phù hợp để hiển thị.',
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'border-border-default bg-bg-surface flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed px-6 py-10 text-center',
        className
      )}
    >
      <div className="bg-bg-muted text-text-muted mb-3 flex h-12 w-12 items-center justify-center rounded-full">
        {icon || <Inbox className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="text-card-title text-text-primary">{title}</h3>
      {description && (
        <p className="text-text-secondary mt-1.5 max-w-md text-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

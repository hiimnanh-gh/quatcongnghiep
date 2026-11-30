import { ShieldAlert } from 'lucide-react';
import { cn } from '@/utils/cnUtility';

/**
 * Unauthorized access presentation.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {import('react').ReactNode} [props.action]
 * @param {string} [props.className]
 */
export function PermissionDenied({
  title = 'Không có quyền truy cập',
  description = 'Tài khoản của bạn chưa được cấp quyền thực hiện thao tác hoặc xem nội dung này.',
  action,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'border-border-default bg-bg-surface flex flex-col items-center justify-center rounded-[var(--radius-lg)] border px-6 py-10 text-center',
        className
      )}
    >
      <div className="bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] mb-3 flex h-12 w-12 items-center justify-center rounded-full">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-card-title text-text-primary">{title}</h3>
      <p className="text-text-secondary mt-1.5 max-w-md text-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

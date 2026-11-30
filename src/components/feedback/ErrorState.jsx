import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cnUtility';

/**
 * Standardized error presentation with optional retry action and technical details.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.message]
 * @param {string} [props.details]
 * @param {() => void} [props.onRetry]
 * @param {string} [props.retryLabel]
 * @param {string} [props.className]
 */
export function ErrorState({
  title = 'Đã xảy ra lỗi',
  message = 'Không thể tải dữ liệu. Vui lòng thử lại.',
  details,
  onRetry,
  retryLabel = 'Thử lại',
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] flex flex-col items-center justify-center rounded-[var(--radius-lg)] border px-6 py-8 text-center',
        className
      )}
    >
      <div className="text-[var(--status-fault-fg)] mb-3 flex h-11 w-11 items-center justify-center rounded-full">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-card-title text-text-primary">{title}</h3>
      <p className="text-text-secondary mt-1.5 max-w-md text-sm">{message}</p>
      {details && (
        <p className="font-technical text-text-muted mt-2 max-w-lg text-xs break-words">
          {details}
        </p>
      )}
      {onRetry && (
        <Button
          variant="outline"
          onClick={onRetry}
          leadingIcon={<RefreshCw className="h-4 w-4" />}
          className="mt-4"
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

import { RefreshCw, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cnUtility';

/**
 * Offline connectivity state presentation.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {() => void} [props.onRetry]
 * @param {string} [props.className]
 */
export function OfflineState({
  title = 'Mất kết nối',
  description = 'Không thể kết nối tới máy chủ hoặc bộ điều khiển. Vui lòng kiểm tra đường truyền.',
  onRetry,
  className,
}) {
  return (
    <div
      role="status"
      className={cn(
        'border-border-default bg-bg-surface flex flex-col items-center justify-center rounded-[var(--radius-lg)] border px-6 py-8 text-center',
        className
      )}
    >
      <div className="bg-bg-muted text-text-muted mb-3 flex h-11 w-11 items-center justify-center rounded-full">
        <WifiOff className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-card-title text-text-primary">{title}</h3>
      <p className="text-text-secondary mt-1.5 max-w-md text-sm">{description}</p>
      {onRetry && (
        <Button
          variant="outline"
          onClick={onRetry}
          leadingIcon={<RefreshCw className="h-4 w-4" />}
          className="mt-4"
        >
          Kiểm tra lại
        </Button>
      )}
    </div>
  );
}

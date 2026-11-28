import { AlertTriangle, RefreshCw } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cnUtility';

/**
 * Banner communicating stale data and the last valid update timestamp.
 * @param {object} props
 * @param {Date|string|number|null} [props.lastValidAt]
 * @param {string} [props.message]
 * @param {() => void} [props.onRefresh]
 * @param {string} [props.className]
 */
export function StaleDataBanner({
  lastValidAt,
  message = 'Dữ liệu hiển thị có thể đã cũ do chưa nhận được cập nhật mới.',
  onRefresh,
  className,
}) {
  return (
    <div
      role="status"
      className={cn(
        'border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] flex flex-col gap-3 rounded-[var(--radius-md)] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-0.5 text-sm">
          <p className="font-medium">{message}</p>
          {lastValidAt && <LastUpdated timestamp={lastValidAt} format="datetime" />}
        </div>
      </div>

      {onRefresh && (
        <Button
          size="sm"
          variant="outline"
          onClick={onRefresh}
          leadingIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="shrink-0"
        >
          Làm mới
        </Button>
      )}
    </div>
  );
}

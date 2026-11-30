import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { Badge } from '@/components/ui/badge';
import { envConfig } from '@/config/envConfig';
import { cn } from '@/utils/cnUtility';

/**
 * Header connection & data-mode indicator.
 */
export function HeaderConnectionStatus({ status = 'disconnected', lastSeen, className }) {
  return (
    <div className={cn('hidden items-center gap-2 md:inline-flex', className)}>
      {envConfig.VITE_USE_MOCK_DATA && (
        <Badge variant="warning" className="text-[11px]">
          Dữ liệu mô phỏng
        </Badge>
      )}
      <div
        className="border-border-default bg-bg-surface inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border px-2.5"
        title="Trạng thái kết nối dữ liệu thời gian thực (Realtime)"
      >
        <span className="text-text-muted text-[11px] font-medium">Realtime:</span>
        <ConnectionIndicator status={status} lastSeen={lastSeen} size="sm" />
      </div>
    </div>
  );
}

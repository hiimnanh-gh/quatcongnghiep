import { Badge } from '@/components/ui/badge';
import { COMMAND_STATUS } from '@/constants/commandStatus';

const COMMAND_STATUS_CONFIG = Object.freeze({
  [COMMAND_STATUS.CREATED]: { label: 'Đã tạo', variant: 'neutral' },
  [COMMAND_STATUS.SUBMITTED]: { label: 'Đã gửi', variant: 'info' },
  [COMMAND_STATUS.PENDING]: { label: 'Đang chờ phản hồi', variant: 'info' },
  [COMMAND_STATUS.ACCEPTED]: { label: 'Đã tiếp nhận', variant: 'info' },
  [COMMAND_STATUS.CONFIRMED]: { label: 'Đã xác nhận', variant: 'success' },
  [COMMAND_STATUS.REJECTED]: { label: 'Bị từ chối', variant: 'destructive' },
  [COMMAND_STATUS.TIMEOUT]: { label: 'Quá thời gian (chưa chắc chắn)', variant: 'warning' },
  [COMMAND_STATUS.FAILED]: { label: 'Thất bại', variant: 'destructive' },
});

/**
 * Semantic badge for asynchronous command lifecycle status.
 */
export function CommandStatusIndicator({ status }) {
  const cfg = COMMAND_STATUS_CONFIG[status] || { label: status || 'Chưa rõ', variant: 'neutral' };
  return (
    <Badge variant={cfg.variant} className="px-2 py-0.5 text-[11px]">
      {cfg.label}
    </Badge>
  );
}

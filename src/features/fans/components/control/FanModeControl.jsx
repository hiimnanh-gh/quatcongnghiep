import { ModeBadge } from '@/components/common/ModeBadge';
import { Button } from '@/components/ui/button';
import { OPERATION_MODE } from '@/constants/operationMode';

/**
 * Mode selector separating confirmed actual mode from requested mode (AUTO <-> REMOTE only).
 */
export function FanModeControl({
  actualMode = OPERATION_MODE.UNKNOWN,
  requestedMode = OPERATION_MODE.UNKNOWN,
  canSetMode = false,
  disabledReason = '',
  isSubmitting = false,
  onSelectMode,
}) {
  const isLocal = actualMode === OPERATION_MODE.LOCAL;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-text-secondary font-medium">Chế độ vận hành</span>
        <div className="flex items-center gap-1.5">
          <span className="text-text-muted">Thực tế:</span>
          <ModeBadge mode={actualMode} size="sm" />
        </div>
      </div>

      {requestedMode && requestedMode !== actualMode && (
        <p className="text-text-muted text-xs">
          Chế độ đang yêu cầu: <strong className="text-text-primary">{requestedMode}</strong>
        </p>
      )}

      {isLocal ? (
        <p className="text-text-muted text-xs">
          Tủ điện đang giữ quyền điều khiển tại chỗ (LOCAL). Giao diện từ xa không thể chuyển chế
          độ.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="sm"
            variant={actualMode === OPERATION_MODE.AUTO ? 'secondary' : 'outline'}
            disabled={!canSetMode || isSubmitting || actualMode === OPERATION_MODE.AUTO}
            title={disabledReason || 'Chuyển sang Tự động (AUTO)'}
            onClick={() => onSelectMode?.(OPERATION_MODE.AUTO)}
          >
            Tự động (AUTO)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={actualMode === OPERATION_MODE.REMOTE ? 'secondary' : 'outline'}
            disabled={!canSetMode || isSubmitting || actualMode === OPERATION_MODE.REMOTE}
            title={disabledReason || 'Chuyển sang Điều khiển từ xa (REMOTE)'}
            onClick={() => onSelectMode?.(OPERATION_MODE.REMOTE)}
          >
            Từ xa (REMOTE)
          </Button>
        </div>
      )}
    </div>
  );
}

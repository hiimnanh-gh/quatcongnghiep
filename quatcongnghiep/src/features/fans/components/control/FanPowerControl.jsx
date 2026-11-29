import { Power, PowerOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Individual fan START / STOP control buttons with policy-driven disabled explanations.
 */
export function FanPowerControl({
  canStart = false,
  canStop = false,
  startReason = '',
  stopReason = '',
  isSubmitting = false,
  onStartClick,
  onStopClick,
}) {
  return (
    <div className="space-y-2">
      <p className="text-text-secondary text-xs font-medium">Điều khiển nguồn quạt</p>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="default"
          size="sm"
          disabled={!canStart || isSubmitting}
          onClick={onStartClick}
          title={startReason || 'Khởi động quạt'}
          leadingIcon={<Power className="h-4 w-4" />}
        >
          Khởi động
        </Button>

        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={!canStop || isSubmitting}
          onClick={onStopClick}
          title={stopReason || 'Dừng quạt'}
          leadingIcon={<PowerOff className="h-4 w-4" />}
        >
          Dừng quạt
        </Button>
      </div>
    </div>
  );
}

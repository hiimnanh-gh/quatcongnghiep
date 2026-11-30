import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ACTION_TYPE_LABELS } from '@/features/automation/utils/ruleValidator';

/**
 * Capability-aware THEN action builder.
 * Prevents selecting unsupported speed controls for ON/OFF-only fans.
 */
export function RuleActionBuilder({
  actionType,
  onActionTypeChange,
  targetStageId,
  onTargetStageChange,
  targetFanIds = [],
  onTargetFansChange,
  targetSpeed,
  onTargetSpeedChange,
  targetFanOperation,
  onTargetFanOperationChange,
  notificationMessage,
  onNotificationMessageChange,
  barnFans = [],
  barnStages = [],
}) {
  const toggleFan = (fanId, checked) => {
    if (checked) {
      onTargetFansChange([...targetFanIds, fanId]);
    } else {
      onTargetFansChange(targetFanIds.filter((id) => id !== fanId));
    }
  };

  return (
    <div className="border-border-default bg-bg-muted/20 space-y-3 rounded-[var(--radius-md)] border p-3">
      <span className="text-[var(--status-running-fg)] text-xs font-semibold uppercase tracking-wide">
        Khối hành động THÌ (THEN)
      </span>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="rule-action-type" className="text-xs">
            Loại hành động đề xuất
          </Label>
          <Select value={actionType} onValueChange={onActionTypeChange}>
            <SelectTrigger id="rule-action-type" className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ACTION_TYPE_LABELS).map(([val, lbl]) => (
                <SelectItem key={val} value={val}>
                  {lbl}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {actionType === 'request_stage' && (
          <div className="space-y-1">
            <Label htmlFor="rule-target-stage" className="text-xs">
              Cấp độ thông gió
            </Label>
            <Select value={targetStageId || ''} onValueChange={onTargetStageChange}>
              <SelectTrigger id="rule-target-stage" className="h-9 text-xs">
                <SelectValue placeholder="Chọn cấp độ thông gió" />
              </SelectTrigger>
              <SelectContent>
                {barnStages.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {actionType === 'request_speed' && (
          <div className="space-y-1">
            <Label htmlFor="rule-target-speed" className="text-xs">
              Tốc độ yêu cầu (%)
            </Label>
            <Input
              id="rule-target-speed"
              type="number"
              min={0}
              max={100}
              value={targetSpeed}
              onChange={(e) => onTargetSpeedChange(Number(e.target.value))}
              className="font-mono-tech h-9 text-xs"
            />
          </div>
        )}

        {actionType === 'request_fan_op' && (
          <div className="space-y-1">
            <Label htmlFor="rule-target-op" className="text-xs">
              Thao tác Bật / Tắt
            </Label>
            <Select
              value={targetFanOperation || 'start'}
              onValueChange={onTargetFanOperationChange}
            >
              <SelectTrigger id="rule-target-op" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="start">Yêu cầu khởi động quạt</SelectItem>
                <SelectItem value="stop">Yêu cầu dừng quạt</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {actionType === 'notify' && (
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="rule-notify-msg" className="text-xs">
              Nội dung thông báo mô phỏng
            </Label>
            <Input
              id="rule-notify-msg"
              value={notificationMessage || ''}
              onChange={(e) => onNotificationMessageChange(e.target.value)}
              placeholder="Ví dụ: Cảnh báo nhiệt độ vượt ngưỡng mô phỏng..."
              className="h-9 text-xs"
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-text-secondary text-xs font-medium">Quạt mục tiêu trong chuồng</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {barnFans.map((fan) => {
            const supportsSpeed = Boolean(fan.capabilities?.supportsSpeedControl);
            const speedBlocked = actionType === 'request_speed' && !supportsSpeed;
            const checked = targetFanIds.includes(fan.id);

            return (
              <label
                key={fan.id}
                className="border-border-default bg-bg-surface flex items-center gap-2 rounded-[var(--radius-md)] border px-2.5 py-2 text-xs"
              >
                <Checkbox
                  checked={checked}
                  disabled={speedBlocked}
                  onCheckedChange={(val) => toggleFan(fan.id, Boolean(val))}
                />
                <span className="min-w-0 flex-1 truncate font-medium">
                  {fan.name} ({fan.code})
                </span>
                <span className="text-text-muted text-[10px]">
                  {supportsSpeed ? 'Biến tần' : 'ON/OFF'}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

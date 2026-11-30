import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RulePriorityField } from '@/features/automation/components/rules/RulePriorityField';

/**
 * Stability & safety parameters preventing oscillation and rapid equipment cycling.
 */
export function RuleSafetySettings({
  hysteresis,
  onHysteresisChange,
  priority,
  onPriorityChange,
  activationDelaySeconds,
  onActivationDelayChange,
  deactivationDelaySeconds,
  onDeactivationDelayChange,
  minRunningSeconds,
  onMinRunningChange,
  minStoppedSeconds,
  onMinStoppedChange,
  cooldownSeconds,
  onCooldownChange,
  unit = '',
}) {
  return (
    <div className="border-border-default bg-bg-muted/20 space-y-3 rounded-[var(--radius-md)] border p-3">
      <p className="text-text-secondary text-xs font-semibold uppercase tracking-wide">
        Độ ổn định & An toàn vận hành
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="rule-hysteresis" className="text-xs">
            Hysteresis ({unit})
          </Label>
          <Input
            id="rule-hysteresis"
            type="number"
            step="0.1"
            min={0}
            value={hysteresis}
            onChange={(e) => onHysteresisChange(Number(e.target.value))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <RulePriorityField value={priority} onChange={onPriorityChange} />

        <div className="space-y-1">
          <Label htmlFor="rule-act-delay" className="text-xs">
            Trễ kích hoạt (giây)
          </Label>
          <Input
            id="rule-act-delay"
            type="number"
            min={0}
            value={activationDelaySeconds}
            onChange={(e) => onActivationDelayChange(Number(e.target.value))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="rule-deact-delay" className="text-xs">
            Trễ tắt (giây)
          </Label>
          <Input
            id="rule-deact-delay"
            type="number"
            min={0}
            value={deactivationDelaySeconds}
            onChange={(e) => onDeactivationDelayChange(Number(e.target.value))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="rule-min-run" className="text-xs">
            Chạy tối thiểu (giây)
          </Label>
          <Input
            id="rule-min-run"
            type="number"
            min={0}
            value={minRunningSeconds}
            onChange={(e) => onMinRunningChange(Number(e.target.value))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="rule-min-stop" className="text-xs">
            Dừng tối thiểu (giây)
          </Label>
          <Input
            id="rule-min-stop"
            type="number"
            min={0}
            value={minStoppedSeconds}
            onChange={(e) => onMinStoppedChange(Number(e.target.value))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="rule-cooldown" className="text-xs">
            Thời gian hồi Cooldown (giây)
          </Label>
          <Input
            id="rule-cooldown"
            type="number"
            min={0}
            value={cooldownSeconds}
            onChange={(e) => onCooldownChange(Number(e.target.value))}
            className="font-mono-tech h-9 text-xs"
          />
        </div>
      </div>
    </div>
  );
}

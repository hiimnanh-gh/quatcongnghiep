import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * Priority input (1–100) with higher-wins explanation.
 */
export function RulePriorityField({ value, onChange }) {
  return (
    <div className="space-y-1">
      <Label htmlFor="rule-priority" className="text-xs">
        Độ ưu tiên (1–100, cao hơn được ưu tiên)
      </Label>
      <Input
        id="rule-priority"
        type="number"
        min={1}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="font-mono-tech h-9 text-xs"
      />
    </div>
  );
}

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  getCompatibleUnitForSensorType,
  OPERATOR_LABELS,
} from '@/features/automation/utils/ruleValidator';
import {
  getSensorTypeLabel,
  ORDERED_SENSOR_TYPES,
} from '@/features/environment/utils/sensorFormatters';

/**
 * Visual IF condition group builder supporting AND/OR, multiple sensor/time conditions,
 * and capability-aware sensor selection.
 */
export function RuleConditionBuilder({
  logicOperator,
  onLogicOperatorChange,
  conditions = [],
  onConditionsChange,
  barnSensors = [],
}) {
  const availableTypes = Array.from(
    new Set(barnSensors.map((s) => s.type))
  );
  const sensorOptions = (availableTypes.length > 0 ? availableTypes : ORDERED_SENSOR_TYPES).map(
    (t) => ({ value: t, label: getSensorTypeLabel(t) })
  );

  const updateItem = (idx, patch) => {
    const next = conditions.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onConditionsChange(next);
  };

  const addCondition = (sourceType = 'sensor') => {
    const defaultType = sensorOptions[0]?.value || 'temperature';
    const nextId = `COND-${conditions.length + 1}-${sourceType}`;
    onConditionsChange([
      ...conditions,
      sourceType === 'time'
        ? {
            id: nextId,
            sourceType: 'time',
            operator: 'between',
            startTime: '06:00',
            endTime: '18:00',
          }
        : {
            id: nextId,
            sourceType: 'sensor',
            sensorType: defaultType,
            operator: 'gte',
            value: 28,
            valueMax: null,
            unit: getCompatibleUnitForSensorType(defaultType),
          },
    ]);
  };

  const removeCondition = (idx) => {
    if (conditions.length <= 1) return;
    onConditionsChange(conditions.filter((_, i) => i !== idx));
  };

  return (
    <div className="border-border-default bg-bg-muted/20 space-y-3 rounded-[var(--radius-md)] border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-brand-primary text-xs font-semibold uppercase tracking-wide">
          Khối điều kiện NẾU (IF)
        </span>
        <div className="flex items-center gap-2">
          <Label htmlFor="rule-logic-op" className="text-xs">
            Kết hợp:
          </Label>
          <Select value={logicOperator} onValueChange={onLogicOperatorChange}>
            <SelectTrigger id="rule-logic-op" className="h-8 w-28 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AND">VÀ (AND)</SelectItem>
              <SelectItem value="OR">HOẶC (OR)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2.5">
        {conditions.map((cond, idx) => (
          <div
            key={cond.id}
            className="border-border-default bg-bg-surface flex flex-col gap-2 rounded-[var(--radius-md)] border p-2.5 sm:flex-row sm:items-center"
          >
            {cond.sourceType === 'time' ? (
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <span className="text-text-secondary text-xs font-medium">Khung giờ:</span>
                <Input
                  type="time"
                  aria-label="Giờ bắt đầu điều kiện"
                  value={cond.startTime || '06:00'}
                  onChange={(e) => updateItem(idx, { startTime: e.target.value })}
                  className="h-8 w-28 text-xs"
                />
                <span className="text-text-muted text-xs">đến</span>
                <Input
                  type="time"
                  aria-label="Giờ kết thúc điều kiện"
                  value={cond.endTime || '18:00'}
                  onChange={(e) => updateItem(idx, { endTime: e.target.value })}
                  className="h-8 w-28 text-xs"
                />
              </div>
            ) : (
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <Select
                  value={cond.sensorType}
                  onValueChange={(nextType) =>
                    updateItem(idx, {
                      sensorType: nextType,
                      unit: getCompatibleUnitForSensorType(nextType),
                    })
                  }
                >
                  <SelectTrigger aria-label="Loại cảm biến điều kiện" className="h-8 w-40 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sensorOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={cond.operator}
                  onValueChange={(op) => updateItem(idx, { operator: op })}
                >
                  <SelectTrigger aria-label="Toán tử so sánh" className="h-8 w-44 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(OPERATOR_LABELS).map(([k, lbl]) => (
                      <SelectItem key={k} value={k}>
                        {lbl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  type="number"
                  step="0.1"
                  aria-label="Giá trị ngưỡng"
                  value={cond.value ?? ''}
                  onChange={(e) => updateItem(idx, { value: Number(e.target.value) })}
                  className="font-mono-tech h-8 w-24 text-xs"
                />

                {cond.operator === 'between' && (
                  <Input
                    type="number"
                    step="0.1"
                    aria-label="Giá trị ngưỡng trên"
                    value={cond.valueMax ?? ''}
                    onChange={(e) => updateItem(idx, { valueMax: Number(e.target.value) })}
                    className="font-mono-tech h-8 w-24 text-xs"
                  />
                )}

                <span className="font-mono-tech text-text-muted text-xs">{cond.unit}</span>
              </div>
            )}

            {conditions.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeCondition(idx)}
                aria-label="Xóa điều kiện"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => addCondition('sensor')}
          leadingIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Thêm điều kiện cảm biến
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => addCondition('time')}
          leadingIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Thêm điều kiện giờ
        </Button>
      </div>
    </div>
  );
}

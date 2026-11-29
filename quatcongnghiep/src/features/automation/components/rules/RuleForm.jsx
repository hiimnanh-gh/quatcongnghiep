import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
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
import { SENSOR_TYPE } from '@/constants/sensorType';
import { RuleBuilder } from '@/features/automation/components/rules/RuleBuilder';
import { RuleConflictNotice } from '@/features/automation/components/rules/RuleConflictNotice';
import { detectAutomationConflicts } from '@/features/automation/utils/conflictDetector';
import {
  getCompatibleUnitForSensorType,
  ruleFormSchema,
} from '@/features/automation/utils/ruleValidator';

function buildInitialDraft(initialRule, barns = [], fans = []) {
  if (initialRule) {
    return {
      ...initialRule,
      conditions:
        initialRule.conditions && initialRule.conditions.length > 0
          ? initialRule.conditions
          : [
              {
                id: `COND-${Date.now()}`,
                sourceType: 'sensor',
                sensorType: initialRule.sensorType,
                operator: initialRule.condition,
                value: initialRule.threshold,
                valueMax: initialRule.thresholdMax ?? null,
                unit: initialRule.unit,
              },
            ],
    };
  }

  const defaultBarnId = barns[0]?.id || 'BARN-A';
  const defaultFan = fans.find(
    (f) => f.barnId === defaultBarnId && f.capabilities?.supportsSpeedControl
  );
  const defaultUnit = getCompatibleUnitForSensorType(SENSOR_TYPE.TEMPERATURE);

  return {
    name: '',
    barnId: defaultBarnId,
    sensorType: SENSOR_TYPE.TEMPERATURE,
    condition: 'gte',
    threshold: 28,
    thresholdMax: null,
    hysteresis: 0.5,
    unit: defaultUnit,
    logicOperator: 'AND',
    conditions: [
      {
        id: `COND-${Date.now()}`,
        sourceType: 'sensor',
        sensorType: SENSOR_TYPE.TEMPERATURE,
        operator: 'gte',
        value: 28,
        valueMax: null,
        unit: defaultUnit,
      },
    ],
    actionType: 'request_speed',
    targetStageId: null,
    targetFanIds: defaultFan ? [defaultFan.id] : [],
    targetSpeed: 80,
    targetFanOperation: 'start',
    notificationMessage: '',
    priority: 60,
    activationDelaySeconds: 30,
    deactivationDelaySeconds: 60,
    minRunningSeconds: 120,
    minStoppedSeconds: 60,
    cooldownSeconds: 180,
    isDraft: true,
    enabled: false,
  };
}

/**
 * Validated rule creation/editing form with live conflict detection.
 */
export function RuleForm({
  initialRule = null,
  barns = [],
  fans = [],
  sensors = [],
  stages = [],
  existingRules = [],
  isSubmitting = false,
  onSubmit,
  onCancel,
}) {
  const [draft, setDraft] = useState(() => buildInitialDraft(initialRule, barns, fans));
  const [formError, setFormError] = useState('');

  const updateDraft = (patch) => {
    setFormError('');
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const barnFans = useMemo(
    () => fans.filter((f) => f.barnId === draft.barnId),
    [fans, draft.barnId]
  );
  const barnSensors = useMemo(
    () => sensors.filter((s) => s.barnId === draft.barnId),
    [sensors, draft.barnId]
  );
  const barnStages = useMemo(
    () => stages.filter((s) => s.barnId === draft.barnId),
    [stages, draft.barnId]
  );

  const candidateId = initialRule?.id || 'RULE-DRAFT-PREVIEW';
  const liveConflicts = useMemo(() => {
    const others = existingRules.filter((r) => r.id !== candidateId);
    const report = detectAutomationConflicts({
      rules: [{ ...draft, id: candidateId }, ...others],
      stages,
      fans,
      sensors,
    });
    return report.getConflictsFor(candidateId);
  }, [draft, candidateId, existingRules, stages, fans, sensors]);

  const hasBlocking = liveConflicts.some((c) => c.severity === 'blocking');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = ruleFormSchema.safeParse(draft);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Dữ liệu quy tắc không hợp lệ.');
      return;
    }
    if (draft.enabled && hasBlocking) {
      setFormError('Không thể bật quy tắc khi vẫn còn xung đột chặn kích hoạt.');
      return;
    }
    await onSubmit?.({
      ...draft,
      ...parsed.data,
      isDraft: !draft.enabled,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="rule-name" className="text-xs">
            Tên quy tắc tự động
          </Label>
          <Input
            id="rule-name"
            value={draft.name}
            onChange={(e) => updateDraft({ name: e.target.value })}
            placeholder="Ví dụ: Tăng tốc quạt Chuồng A khi nóng"
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="rule-barn" className="text-xs">
            Chuồng nuôi áp dụng
          </Label>
          <Select
            value={draft.barnId}
            onValueChange={(nextBarnId) => {
              const firstFan = fans.find(
                (f) => f.barnId === nextBarnId && f.capabilities?.supportsSpeedControl
              );
              updateDraft({
                barnId: nextBarnId,
                targetFanIds: firstFan ? [firstFan.id] : [],
                targetStageId: null,
              });
            }}
          >
            <SelectTrigger id="rule-barn" className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {barns.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <RuleBuilder
        draft={draft}
        onChange={updateDraft}
        barnSensors={barnSensors}
        barnFans={barnFans}
        barnStages={barnStages}
      />

      <RuleConflictNotice conflicts={liveConflicts} title="Kiểm tra xung đột cấu hình" />

      <label className="flex items-center gap-2 text-xs">
        <Checkbox
          checked={Boolean(draft.enabled)}
          disabled={hasBlocking}
          onCheckedChange={(val) => updateDraft({ enabled: Boolean(val) })}
        />
        <span>Kích hoạt quy tắc ngay sau khi lưu (nếu bỏ chọn sẽ lưu ở trạng thái bản nháp)</span>
      </label>

      {formError && (
        <p role="alert" className="text-[var(--status-fault-fg)] text-xs font-medium">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" size="sm" isLoading={isSubmitting}>
          {initialRule ? 'Lưu thay đổi' : 'Tạo quy tắc'}
        </Button>
      </div>
    </form>
  );
}

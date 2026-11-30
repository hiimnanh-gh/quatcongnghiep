import { doSchedulesOverlap } from '@/features/automation/utils/scheduleEvaluator';
import { validateVentilationStage } from '@/features/automation/utils/ventilationStageSelector';
import { getCompatibleUnitForSensorType } from '@/features/automation/utils/ruleValidator';
import { SIMULATED_MIN_VENTILATION_POLICY } from '@/mocks/services/fanMockService';

function sharesTargetFan(fanIdsA = [], fanIdsB = []) {
  const setA = new Set(fanIdsA);
  return fanIdsB.some((id) => setA.has(id));
}

function isContradictoryAction(ruleA, ruleB) {
  if (ruleA.actionType === 'notify' || ruleB.actionType === 'notify') return false;
  if (ruleA.actionType === 'request_fan_op' && ruleB.actionType === 'request_fan_op') {
    return ruleA.targetFanOperation !== ruleB.targetFanOperation;
  }
  if (
    (ruleA.actionType === 'request_fan_op' && ruleA.targetFanOperation === 'stop' && ruleB.targetSpeed > 0) ||
    (ruleB.actionType === 'request_fan_op' && ruleB.targetFanOperation === 'stop' && ruleA.targetSpeed > 0)
  ) {
    return true;
  }
  if (
    ruleA.actionType === 'request_speed' &&
    ruleB.actionType === 'request_speed' &&
    ruleA.targetSpeed !== ruleB.targetSpeed
  ) {
    return true;
  }
  return false;
}

/**
 * Pure conflict detector for automation rules, ventilation stages, and schedules.
 * Distinguishes blocking errors (prevent activation) from informational warnings.
 */
export function detectAutomationConflicts({
  rules = [],
  stages = [],
  schedules = [],
  fans = [],
  sensors = [],
}) {
  const conflicts = [];
  const fanMap = new Map(fans.map((f) => [f.id, f]));

  // 1. Validate individual rules (dependencies, units, thresholds, capabilities, min ventilation)
  for (const rule of rules) {
    const expectedUnit = getCompatibleUnitForSensorType(rule.sensorType);
    if (rule.unit !== expectedUnit) {
      conflicts.push({
        id: `CONF-UNIT-${rule.id}`,
        severity: 'blocking',
        category: 'invalid_threshold',
        entityType: 'rule',
        entityId: rule.id,
        barnId: rule.barnId,
        message: `Quy tắc "${rule.name}" dùng đơn vị "${rule.unit}" không khớp với cảm biến (yêu cầu ${expectedUnit}).`,
      });
    }

    if (
      rule.condition === 'between' &&
      (typeof rule.thresholdMax !== 'number' || rule.threshold >= rule.thresholdMax)
    ) {
      conflicts.push({
        id: `CONF-THRESH-${rule.id}`,
        severity: 'blocking',
        category: 'invalid_threshold',
        entityType: 'rule',
        entityId: rule.id,
        barnId: rule.barnId,
        message: `Quy tắc "${rule.name}" có khoảng ngưỡng không hợp lệ (ngưỡng dưới ≥ ngưỡng trên).`,
      });
    }

    const barnSensors = sensors.filter((s) => s.barnId === rule.barnId);
    const hasPrimarySensor = barnSensors.some((s) => s.type === rule.sensorType);
    if (!hasPrimarySensor) {
      conflicts.push({
        id: `CONF-SENSOR-${rule.id}`,
        severity: 'blocking',
        category: 'missing_sensor',
        entityType: 'rule',
        entityId: rule.id,
        barnId: rule.barnId,
        message: `Chuồng ${rule.barnId} không có cảm biến "${rule.sensorType}" cho quy tắc "${rule.name}".`,
      });
    }

    const barnFans = fans.filter((f) => f.barnId === rule.barnId);
    const policy = SIMULATED_MIN_VENTILATION_POLICY[rule.barnId];

    for (const fanId of rule.targetFanIds || []) {
      const fan = fanMap.get(fanId);
      if (!fan) {
        conflicts.push({
          id: `CONF-FAN-${rule.id}-${fanId}`,
          severity: 'blocking',
          category: 'missing_device',
          entityType: 'rule',
          entityId: rule.id,
          barnId: rule.barnId,
          message: `Quạt "${fanId}" trong quy tắc "${rule.name}" không tồn tại.`,
        });
        continue;
      }

      if (rule.actionType === 'request_speed') {
        if (!fan.capabilities?.supportsSpeedControl) {
          conflicts.push({
            id: `CONF-SPEED-UNSUP-${rule.id}-${fanId}`,
            severity: 'blocking',
            category: 'unsupported_speed',
            entityType: 'rule',
            entityId: rule.id,
            barnId: rule.barnId,
            message: `Quạt ${fan.code} chỉ hỗ trợ Bật/Tắt (ON/OFF), không hỗ trợ đặt tốc độ ${rule.targetSpeed}%.`,
          });
        } else {
          const min = fan.capabilities.minimumAllowedSpeed ?? 0;
          const max = fan.capabilities.maximumAllowedSpeed ?? 100;
          if (rule.targetSpeed < min || rule.targetSpeed > max) {
            conflicts.push({
              id: `CONF-SPEED-RANGE-${rule.id}-${fanId}`,
              severity: 'blocking',
              category: 'unsupported_speed',
              entityType: 'rule',
              entityId: rule.id,
              barnId: rule.barnId,
              message: `Tốc độ ${rule.targetSpeed}% vượt ngoài dải cho phép (${min}%–${max}%) của quạt ${fan.code}.`,
            });
          }
        }
      }
    }

    if (
      rule.actionType === 'request_fan_op' &&
      rule.targetFanOperation === 'stop'
    ) {
      if (!policy) {
        conflicts.push({
          id: `CONF-NOPOLICY-${rule.id}`,
          severity: 'blocking',
          category: 'min_ventilation',
          entityType: 'rule',
          entityId: rule.id,
          barnId: rule.barnId,
          message: `Chuồng ${rule.barnId} chưa có chính sách thông gió tối thiểu; tạm khóa lệnh dừng tự động.`,
        });
      } else {
        const remainingFans = barnFans.length - (rule.targetFanIds || []).length;
        if (remainingFans < policy.minRunningFans) {
          conflicts.push({
            id: `CONF-MINVENT-${rule.id}`,
            severity: 'blocking',
            category: 'min_ventilation',
            entityType: 'rule',
            entityId: rule.id,
            barnId: rule.barnId,
            message: `Quy tắc "${rule.name}" có thể dừng quá nhiều quạt, vi phạm mức tối thiểu ${policy.minRunningFans} quạt cho ${rule.barnId}.`,
          });
        }
      }
    }
  }

  // 2. Pairwise rule conflicts (overlapping targets, contradictory actions, ambiguous priorities)
  for (let i = 0; i < rules.length; i += 1) {
    for (let j = i + 1; j < rules.length; j += 1) {
      const a = rules[i];
      const b = rules[j];
      if (a.barnId !== b.barnId) continue;
      if (!sharesTargetFan(a.targetFanIds, b.targetFanIds)) continue;

      if (isContradictoryAction(a, b)) {
        const samePriority = (a.priority ?? 50) === (b.priority ?? 50);
        conflicts.push({
          id: `CONF-PAIR-${a.id}-${b.id}`,
          severity: samePriority ? 'blocking' : 'warning',
          category: samePriority ? 'ambiguous_priority' : 'contradictory_action',
          entityType: 'rule',
          entityId: a.id,
          relatedEntityId: b.id,
          barnId: a.barnId,
          message: samePriority
            ? `Xung đột độ ưu tiên mơ hồ (cùng mức ${a.priority ?? 50}) giữa "${a.name}" và "${b.name}" trên cùng quạt mục tiêu.`
            : `Hai quy tắc "${a.name}" (ưu tiên ${a.priority ?? 50}) và "${b.name}" (ưu tiên ${b.priority ?? 50}) có hành động khác nhau trên cùng quạt.`,
        });
      }
    }
  }

  // 3. Ventilation stage policy & capability validation
  for (const stage of stages) {
    const validation = validateVentilationStage(stage, fans);
    validation.errors.forEach((msg, idx) => {
      conflicts.push({
        id: `CONF-STAGE-${stage.id}-${idx}`,
        severity: 'blocking',
        category: 'stage_policy',
        entityType: 'stage',
        entityId: stage.id,
        barnId: stage.barnId,
        message: `${stage.name}: ${msg}`,
      });
    });
    validation.warnings.forEach((msg, idx) => {
      conflicts.push({
        id: `WARN-STAGE-${stage.id}-${idx}`,
        severity: 'warning',
        category: 'stage_capability',
        entityType: 'stage',
        entityId: stage.id,
        barnId: stage.barnId,
        message: `${stage.name}: ${msg}`,
      });
    });
  }

  // 4. Pairwise schedule overlap detection (including midnight crossing)
  for (let i = 0; i < schedules.length; i += 1) {
    for (let j = i + 1; j < schedules.length; j += 1) {
      const a = schedules[i];
      const b = schedules[j];
      if (!a.enabled || !b.enabled) continue;
      if (a.barnId !== b.barnId) continue;
      if (!sharesTargetFan(a.targetFanIds, b.targetFanIds)) continue;
      if (doSchedulesOverlap(a, b)) {
        const sameAction = a.targetSpeed === b.targetSpeed && a.targetStageId === b.targetStageId;
        conflicts.push({
          id: `CONF-SCH-${a.id}-${b.id}`,
          severity: sameAction ? 'warning' : 'blocking',
          category: 'schedule_overlap',
          entityType: 'schedule',
          entityId: a.id,
          relatedEntityId: b.id,
          barnId: a.barnId,
          message: sameAction
            ? `Lịch "${a.name}" và "${b.name}" trùng khung giờ trên cùng nhóm quạt.`
            : `Lịch "${a.name}" và "${b.name}" trùng khung giờ nhưng yêu cầu tốc độ/cấp độ khác nhau.`,
        });
      }
    }
  }

  const blockingCount = conflicts.filter((c) => c.severity === 'blocking').length;
  const warningCount = conflicts.filter((c) => c.severity === 'warning').length;

  return {
    conflicts,
    blockingCount,
    warningCount,
    hasBlockingConflictsFor: (entityId) =>
      conflicts.some(
        (c) =>
          c.severity === 'blocking' &&
          (c.entityId === entityId || c.relatedEntityId === entityId)
      ),
    getConflictsFor: (entityId) =>
      conflicts.filter((c) => c.entityId === entityId || c.relatedEntityId === entityId),
  };
}

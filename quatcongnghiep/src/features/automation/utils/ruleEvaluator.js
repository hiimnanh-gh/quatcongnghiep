import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { SENSOR_QUALITY } from '@/constants/sensorType';
import { isTimeInScheduleWindow } from '@/features/automation/utils/scheduleEvaluator';
import { formatRuleActionSummary } from '@/features/automation/utils/ruleValidator';
import { SIMULATED_MIN_VENTILATION_POLICY } from '@/mocks/services/fanMockService';

/**
 * Compare a numeric sensor value against an operator + threshold + hysteresis release band.
 * Supports upper-threshold release (value <= threshold - hysteresis) and lower-threshold release (value >= threshold + hysteresis).
 */
function compareWithHysteresis({
  value,
  operator,
  threshold,
  thresholdMax,
  hysteresis = 0,
  wasActive = false,
}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { matched: false, unknown: true, reason: 'Giá trị cảm biến không hợp lệ.' };
  }

  if (operator === 'gt') {
    const matched = wasActive ? value > threshold - hysteresis : value > threshold;
    return { matched, unknown: false };
  }
  if (operator === 'gte') {
    const matched = wasActive ? value >= threshold - hysteresis : value >= threshold;
    return { matched, unknown: false };
  }
  if (operator === 'lt') {
    const matched = wasActive ? value < threshold + hysteresis : value < threshold;
    return { matched, unknown: false };
  }
  if (operator === 'lte') {
    const matched = wasActive ? value <= threshold + hysteresis : value <= threshold;
    return { matched, unknown: false };
  }
  if (operator === 'eq') {
    const matched = Math.abs(value - threshold) <= (wasActive ? hysteresis : 0.0001);
    return { matched, unknown: false };
  }
  if (operator === 'between') {
    if (typeof thresholdMax !== 'number') {
      return { matched: false, unknown: true, reason: 'Thiếu ngưỡng trên cho toán tử trong khoảng.' };
    }
    const low = wasActive ? threshold - hysteresis : threshold;
    const high = wasActive ? thresholdMax + hysteresis : thresholdMax;
    return { matched: value >= low && value <= high, unknown: false };
  }

  return { matched: false, unknown: true, reason: `Toán tử "${operator}" không được hỗ trợ.` };
}

/**
 * Evaluate a single condition item against sensor readings and simulated time.
 * Never treats stale/invalid/missing/offline readings as false; marks them unknown.
 */
function evaluateConditionItem(conditionItem, { sensorReadingsMap, wasActive, timeStr, dayOfWeek }) {
  if (conditionItem.sourceType === 'time') {
    const inWindow = isTimeInScheduleWindow(
      {
        enabled: true,
        startTime: conditionItem.startTime || '00:00',
        endTime: conditionItem.endTime || '23:59',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      },
      timeStr,
      dayOfWeek
    );
    return {
      conditionId: conditionItem.id,
      status: inWindow ? 'matched' : 'unmatched',
      reason: inWindow ? 'Trong khung giờ cấu hình.' : 'Ngoài khung giờ cấu hình.',
    };
  }

  const sensorType = conditionItem.sensorType;
  const reading = sensorReadingsMap?.[sensorType];
  if (!reading) {
    return {
      conditionId: conditionItem.id,
      status: 'unknown',
      reason: `Thiếu dữ liệu cảm biến ${sensorType}.`,
    };
  }

  if (
    reading.connectionStatus === CONNECTION_STATUS.OFFLINE ||
    reading.connectionStatus === CONNECTION_STATUS.STALE ||
    reading.quality !== SENSOR_QUALITY.VALID
  ) {
    return {
      conditionId: conditionItem.id,
      status: 'unknown',
      reason: `Dữ liệu cảm biến ${sensorType} ở trạng thái "${reading.quality || reading.connectionStatus}", không thể đánh giá an toàn.`,
    };
  }

  const comparison = compareWithHysteresis({
    value: reading.value,
    operator: conditionItem.operator,
    threshold: conditionItem.value,
    thresholdMax: conditionItem.valueMax,
    hysteresis: conditionItem.hysteresis ?? 0,
    wasActive,
  });

  if (comparison.unknown) {
    return {
      conditionId: conditionItem.id,
      status: 'unknown',
      reason: comparison.reason,
    };
  }

  return {
    conditionId: conditionItem.id,
    status: comparison.matched ? 'matched' : 'unmatched',
    reason: comparison.matched ? 'Thỏa mãn ngưỡng.' : 'Chưa đạt ngưỡng.',
  };
}

/**
 * Pure, deterministic single-rule evaluator.
 * Independent from React rendering; never uses eval() or timers.
 */
export function evaluateRule({
  rule,
  sensorReadingsMap = {},
  previousState = {},
  timestampMs = Date.now(),
  timeStr = '12:00',
  dayOfWeek = 1,
  fans = [],
  stages = [],
  operationMode = OPERATION_MODE.AUTO,
  safetyPolicy = null,
}) {
  const conditions =
    Array.isArray(rule.conditions) && rule.conditions.length > 0
      ? rule.conditions.map((c) => ({ ...c, hysteresis: c.hysteresis ?? rule.hysteresis ?? 0 }))
      : [
          {
            id: `${rule.id}-primary`,
            sourceType: 'sensor',
            sensorType: rule.sensorType,
            operator: rule.condition,
            value: rule.threshold,
            valueMax: rule.thresholdMax,
            hysteresis: rule.hysteresis ?? 0,
          },
        ];

  const wasActive = Boolean(previousState.isActive);
  const conditionResults = conditions.map((item) =>
    evaluateConditionItem(item, { sensorReadingsMap, wasActive, timeStr, dayOfWeek })
  );

  const hasUnknown = conditionResults.some((r) => r.status === 'unknown');
  const allMatched = conditionResults.every((r) => r.status === 'matched');
  const anyMatched = conditionResults.some((r) => r.status === 'matched');
  const logic = rule.logicOperator || 'AND';

  let conditionState = 'unmatched';
  if (logic === 'AND') {
    if (hasUnknown) conditionState = 'unknown';
    else if (allMatched) conditionState = 'matched';
  } else {
    if (anyMatched) conditionState = 'matched';
    else if (hasUnknown) conditionState = 'unknown';
  }

  const blockReasons = [];
  const validationMessages = [];

  if (!rule.enabled) {
    blockReasons.push('Quy tắc đang ở trạng thái tắt (chỉ mô phỏng kiểm thử).');
  }

  if (operationMode === OPERATION_MODE.LOCAL) {
    blockReasons.push(
      'Chuồng đang ở chế độ Tại chỗ (LOCAL); bộ điều khiển tại chỗ nắm quyền, không cho phép tự động hóa ghi đè.'
    );
  }

  if (conditionState === 'unknown') {
    const unknownReason = conditionResults.find((r) => r.status === 'unknown')?.reason;
    blockReasons.push(
      unknownReason ||
        'Dữ liệu cảm biến cũ/lỗi/thiếu — giữ nguyên trạng thái hiện tại, không tự động dừng thông gió.'
    );
  }

  // Check device capabilities & minimum ventilation policy
  const resolvedPolicy = safetyPolicy || SIMULATED_MIN_VENTILATION_POLICY[rule.barnId] || null;
  const fanMap = new Map(fans.map((f) => [f.id, f]));
  const barnFans = fans.filter((f) => f.barnId === rule.barnId);

  if (rule.actionType === 'request_speed') {
    for (const fanId of rule.targetFanIds || []) {
      const fan = fanMap.get(fanId);
      if (!fan) {
        blockReasons.push(`Không tìm thấy quạt ${fanId}.`);
      } else if (!fan.capabilities?.supportsSpeedControl) {
        blockReasons.push(`Quạt ${fan.code} không hỗ trợ điều chỉnh tốc độ biến tần.`);
      } else {
        const min = fan.capabilities.minimumAllowedSpeed ?? 0;
        const max = fan.capabilities.maximumAllowedSpeed ?? 100;
        if (rule.targetSpeed < min || rule.targetSpeed > max) {
          blockReasons.push(`Tốc độ ${rule.targetSpeed}% ngoài giới hạn (${min}%–${max}%) của ${fan.code}.`);
        }
      }
    }
  }

  if (rule.actionType === 'request_fan_op' && rule.targetFanOperation === 'stop') {
    if (!resolvedPolicy) {
      blockReasons.push('Chưa có chính sách thông gió tối thiểu cho chuồng này.');
    } else if (barnFans.length - (rule.targetFanIds || []).length < resolvedPolicy.minRunningFans) {
      blockReasons.push(
        `Bị chặn bởi chính sách thông gió tối thiểu (cần giữ ≥ ${resolvedPolicy.minRunningFans} quạt chạy).`
      );
    }
  }

  // Timing & stability guards (activation delay, deactivation delay, min running, cooldown)
  const conditionSinceMs = previousState.conditionSinceMs ?? timestampMs;
  const lastActivatedMs = previousState.lastActivatedMs ?? null;
  const lastDeactivatedMs = previousState.lastDeactivatedMs ?? null;

  let nextActive;
  let timingNote = '';

  if (conditionState === 'unknown') {
    // Hold previous state safely when sensor is unavailable
    nextActive = wasActive;
    timingNote = 'Giữ nguyên trạng thái do cảm biến không hợp lệ/thiếu dữ liệu.';
  } else if (conditionState === 'matched') {
    const inCooldown =
      !wasActive &&
      lastDeactivatedMs !== null &&
      timestampMs - lastDeactivatedMs < (rule.cooldownSeconds || 0) * 1000;

    if (inCooldown) {
      blockReasons.push(`Đang trong thời gian hồi (cooldown ${rule.cooldownSeconds}s).`);
      nextActive = false;
    } else if (!wasActive) {
      const elapsedSec = (timestampMs - conditionSinceMs) / 1000;
      if (elapsedSec < (rule.activationDelaySeconds || 0)) {
        timingNote = `Đang chờ trễ kích hoạt (${Math.round(elapsedSec)}/${rule.activationDelaySeconds}s).`;
        nextActive = false;
      } else {
        nextActive = true;
      }
    } else {
      nextActive = true;
    }
  } else {
    // Unmatched
    if (wasActive) {
      const ranSec = lastActivatedMs !== null ? (timestampMs - lastActivatedMs) / 1000 : Infinity;
      const unmatchedSinceMs = previousState.unmatchedSinceMs ?? timestampMs;
      const unmatchedElapsedSec = (timestampMs - unmatchedSinceMs) / 1000;

      if (ranSec < (rule.minRunningSeconds || 0)) {
        timingNote = `Giữ chạy tối thiểu (${Math.round(ranSec)}/${rule.minRunningSeconds}s).`;
        nextActive = true;
      } else if (unmatchedElapsedSec < (rule.deactivationDelaySeconds || 0)) {
        timingNote = `Đang chờ trễ tắt (${Math.round(unmatchedElapsedSec)}/${rule.deactivationDelaySeconds}s).`;
        nextActive = true;
      } else {
        nextActive = false;
      }
    } else {
      nextActive = false;
    }
  }

  if (timingNote) validationMessages.push(timingNote);

  const isTriggered = nextActive && blockReasons.length === 0;
  const actionSummary = formatRuleActionSummary(rule, stages);

  return {
    ruleId: rule.id,
    ruleName: rule.name,
    priority: rule.priority ?? 50,
    conditionState,
    conditionResults,
    isTriggered,
    isBlocked: blockReasons.length > 0 && (conditionState === 'matched' || conditionState === 'unknown'),
    proposedAction: isTriggered ? actionSummary : null,
    blockedAction: blockReasons.length > 0 ? actionSummary : null,
    blockReasons,
    validationMessages,
    nextState: {
      isActive: conditionState === 'unknown' ? wasActive : isTriggered,
      conditionSinceMs: conditionState === 'matched' ? conditionSinceMs : null,
      unmatchedSinceMs: conditionState === 'unmatched' ? (previousState.unmatchedSinceMs ?? timestampMs) : null,
      lastActivatedMs: isTriggered && !wasActive ? timestampMs : lastActivatedMs,
      lastDeactivatedMs:
        conditionState === 'unmatched' && !isTriggered && wasActive
          ? timestampMs
          : lastDeactivatedMs,
    },
  };
}

/**
 * Evaluate a set of rules and resolve priority conflicts deterministically.
 */
export function evaluateRuleSet({
  rules = [],
  sensorReadingsMap = {},
  previousStates = {},
  timestampMs = Date.now(),
  timeStr = '12:00',
  dayOfWeek = 1,
  fans = [],
  stages = [],
  operationMode = OPERATION_MODE.AUTO,
}) {
  const sortedRules = [...rules].sort((a, b) => (b.priority ?? 50) - (a.priority ?? 50));
  const evaluations = sortedRules.map((rule) =>
    evaluateRule({
      rule,
      sensorReadingsMap,
      previousState: previousStates[rule.id] || {},
      timestampMs,
      timeStr,
      dayOfWeek,
      fans,
      stages,
      operationMode,
    })
  );

  // Detect priority conflicts among triggered rules targeting the same fan
  const claimedFans = new Map();
  const finalEvaluations = evaluations.map((ev) => {
    if (!ev.isTriggered) return ev;
    const rule = sortedRules.find((r) => r.id === ev.ruleId);
    const conflict = (rule?.targetFanIds || []).find((fid) => claimedFans.has(fid));
    if (conflict) {
      const winner = claimedFans.get(conflict);
      return {
        ...ev,
        isTriggered: false,
        isBlocked: true,
        blockedAction: ev.proposedAction,
        proposedAction: null,
        blockReasons: [
          ...ev.blockReasons,
          `Nhường quyền cho quy tắc ưu tiên cao hơn "${winner.ruleName}" (ưu tiên ${winner.priority}) trên quạt ${conflict}.`,
        ],
      };
    }
    for (const fid of rule?.targetFanIds || []) {
      claimedFans.set(fid, ev);
    }
    return ev;
  });

  return {
    evaluations: finalEvaluations,
    matchedRules: finalEvaluations.filter((e) => e.conditionState === 'matched'),
    triggeredRules: finalEvaluations.filter((e) => e.isTriggered),
    proposedActions: finalEvaluations.filter((e) => e.proposedAction).map((e) => e.proposedAction),
    blockedActions: finalEvaluations.filter((e) => e.isBlocked),
  };
}

/**
 * Run a deterministic multi-step timeline simulation to demonstrate activation delay,
 * hysteresis, release delay, cooldown, and missing/stale sensor handling.
 */
export function runDeterministicTimelineSimulation({
  rule,
  steps = [],
  fans = [],
  stages = [],
  operationMode = OPERATION_MODE.AUTO,
}) {
  let prevState = {};
  const baseMs = Date.parse('2026-11-29T08:00:00+07:00');

  return steps.map((step, idx) => {
    const timestampMs = baseMs + (step.offsetSeconds ?? idx * 30) * 1000;
    const result = evaluateRule({
      rule,
      sensorReadingsMap: step.sensorReadingsMap || {},
      previousState: prevState,
      timestampMs,
      timeStr: step.timeStr || '08:00',
      dayOfWeek: step.dayOfWeek ?? 1,
      fans,
      stages,
      operationMode,
    });
    prevState = result.nextState;
    return {
      stepIndex: idx + 1,
      label: step.label || `+${step.offsetSeconds ?? idx * 30}s`,
      offsetSeconds: step.offsetSeconds ?? idx * 30,
      ...result,
    };
  });
}

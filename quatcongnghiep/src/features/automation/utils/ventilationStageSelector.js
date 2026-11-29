import { SIMULATED_MIN_VENTILATION_POLICY } from '@/mocks/services/fanMockService';

/**
 * Validate a ventilation stage against barn minimum ventilation policy and fan capabilities.
 */
export function validateVentilationStage(stage, fans = []) {
  const errors = [];
  const warnings = [];
  const barnFans = fans.filter((f) => f.barnId === stage?.barnId);
  const fanMap = new Map(barnFans.map((f) => [f.id, f]));
  const policy = stage?.barnId ? SIMULATED_MIN_VENTILATION_POLICY[stage.barnId] : null;

  if (!policy) {
    errors.push(
      `Chưa có chính sách thông gió tối thiểu cho chuồng ${stage?.barnId || ''}; không thể kích hoạt cấp độ này.`
    );
  }

  if (
    typeof stage?.minTemperature === 'number' &&
    typeof stage?.maxTemperature === 'number' &&
    stage.minTemperature >= stage.maxTemperature
  ) {
    errors.push('Nhiệt độ kích hoạt tối thiểu phải nhỏ hơn nhiệt độ tối đa.');
  }

  const activeFanIds = stage?.activeFanIds || [];
  if (policy && activeFanIds.length < policy.minRunningFans) {
    errors.push(
      `Cấp thông gió phải duy trì ít nhất ${policy.minRunningFans} quạt hoạt động theo chính sách thông gió tối thiểu.`
    );
  }

  for (const fanId of activeFanIds) {
    const fan = fanMap.get(fanId);
    if (!fan) {
      errors.push(`Quạt "${fanId}" không thuộc chuồng ${stage?.barnId || ''}.`);
      continue;
    }
    if (!fan.capabilities?.supportsSpeedControl && stage.targetSpeed > 0 && stage.targetSpeed < 100) {
      warnings.push(
        `Quạt ${fan.code} chỉ hỗ trợ Bật/Tắt (ON/OFF), sẽ chạy ở mức 100% thay vì ${stage.targetSpeed}%.`
      );
    } else if (fan.capabilities?.supportsSpeedControl) {
      const min = fan.capabilities.minimumAllowedSpeed ?? 0;
      const max = fan.capabilities.maximumAllowedSpeed ?? 100;
      if (stage.targetSpeed < min || stage.targetSpeed > max) {
        errors.push(
          `Tốc độ ${stage.targetSpeed}% vượt ngoài giới hạn (${min}%–${max}%) của quạt ${fan.code}.`
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    policy,
  };
}

/**
 * Sort ventilation stages by stageNumber ascending.
 */
export function sortVentilationStages(stages = []) {
  return [...stages].sort((a, b) => (a.stageNumber || 0) - (b.stageNumber || 0));
}

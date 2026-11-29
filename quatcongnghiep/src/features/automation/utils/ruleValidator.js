import { z } from 'zod';
import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { getSensorTypeLabel } from '@/features/environment/utils/sensorFormatters';
import { formatNumber } from '@/utils/formatNumber';

export const OPERATOR_LABELS = Object.freeze({
  gt: 'Lớn hơn (>)',
  gte: 'Lớn hơn hoặc bằng (≥)',
  lt: 'Nhỏ hơn (<)',
  lte: 'Nhỏ hơn hoặc bằng (≤)',
  eq: 'Bằng (=)',
  between: 'Trong khoảng',
});

export const OPERATOR_SYMBOLS = Object.freeze({
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  eq: '=',
  between: 'trong khoảng',
});

export const ACTION_TYPE_LABELS = Object.freeze({
  request_speed: 'Yêu cầu tốc độ quạt (%)',
  request_stage: 'Yêu cầu cấp độ thông gió',
  request_fan_op: 'Yêu cầu Bật/Tắt quạt',
  notify: 'Tạo thông báo mô phỏng',
});

const COMPATIBLE_UNIT_BY_SENSOR = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: MEASUREMENT_UNITS.CELSIUS,
  [SENSOR_TYPE.HUMIDITY]: MEASUREMENT_UNITS.PERCENT,
  [SENSOR_TYPE.AMMONIA]: MEASUREMENT_UNITS.PPM,
  [SENSOR_TYPE.CO2]: MEASUREMENT_UNITS.PPM,
  [SENSOR_TYPE.AIR_VELOCITY]: MEASUREMENT_UNITS.METERS_PER_SECOND,
  [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: MEASUREMENT_UNITS.PASCAL,
});

export function getCompatibleUnitForSensorType(sensorType) {
  return COMPATIBLE_UNIT_BY_SENSOR[sensorType] || MEASUREMENT_UNITS.CELSIUS;
}

export const ruleFormSchema = z
  .object({
    name: z.string().trim().min(3, 'Tên quy tắc phải có ít nhất 3 ký tự.'),
    barnId: z.string().trim().min(1, 'Vui lòng chọn chuồng nuôi.'),
    sensorType: z.string().trim().min(1, 'Vui lòng chọn loại cảm biến chính.'),
    condition: z.enum(['gt', 'gte', 'lt', 'lte', 'eq', 'between']),
    threshold: z.coerce.number({ invalid_type_error: 'Ngưỡng phải là số hợp lệ.' }),
    thresholdMax: z.coerce.number().nullable().optional(),
    hysteresis: z.coerce.number().min(0, 'Độ trễ ngưỡng (hysteresis) không được âm.'),
    unit: z.string().trim().min(1),
    logicOperator: z.enum(['AND', 'OR']).default('AND'),
    actionType: z.enum(['request_stage', 'request_speed', 'request_fan_op', 'notify']),
    targetStageId: z.string().nullable().optional(),
    targetFanIds: z.array(z.string()).min(1, 'Vui lòng chọn ít nhất 1 quạt mục tiêu.'),
    targetSpeed: z.coerce.number().min(0).max(100),
    targetFanOperation: z.enum(['start', 'stop']).optional(),
    notificationMessage: z.string().optional(),
    priority: z.coerce.number().int().min(1).max(100),
    activationDelaySeconds: z.coerce.number().int().min(0),
    deactivationDelaySeconds: z.coerce.number().int().min(0),
    minRunningSeconds: z.coerce.number().int().min(0),
    minStoppedSeconds: z.coerce.number().int().min(0),
    cooldownSeconds: z.coerce.number().int().min(0),
    isDraft: z.boolean().default(false),
    enabled: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    const expectedUnit = getCompatibleUnitForSensorType(data.sensorType);
    if (data.unit !== expectedUnit) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['unit'],
        message: `Đơn vị không khớp với loại cảm biến (yêu cầu ${expectedUnit}).`,
      });
    }
    if (data.condition === 'between') {
      if (typeof data.thresholdMax !== 'number' || Number.isNaN(data.thresholdMax)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['thresholdMax'],
          message: 'Vui lòng nhập giá trị ngưỡng trên cho toán tử "Trong khoảng".',
        });
      } else if (data.threshold >= data.thresholdMax) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['thresholdMax'],
          message: 'Ngưỡng dưới phải nhỏ hơn ngưỡng trên.',
        });
      }
    }
    if (data.actionType === 'request_stage' && !data.targetStageId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['targetStageId'],
        message: 'Vui lòng chọn cấp độ thông gió mục tiêu.',
      });
    }
  });

/**
 * Format a concise Vietnamese IF condition summary for a rule.
 */
export function formatRuleConditionSummary(rule) {
  if (!rule) return '—';
  const list = Array.isArray(rule.conditions) && rule.conditions.length > 0 ? rule.conditions : null;
  if (!list) {
    const label = getSensorTypeLabel(rule.sensorType);
    const op = OPERATOR_SYMBOLS[rule.condition] || rule.condition;
    if (rule.condition === 'between' && typeof rule.thresholdMax === 'number') {
      return `${label} ${op} ${formatNumber(rule.threshold)}–${formatNumber(rule.thresholdMax)} ${rule.unit}`;
    }
    return `${label} ${op} ${formatNumber(rule.threshold)} ${rule.unit}`;
  }

  const joiner = rule.logicOperator === 'OR' ? ' HOẶC ' : ' VÀ ';
  return list
    .map((c) => {
      if (c.sourceType === 'time') {
        return `Khung giờ ${c.startTime || '00:00'}–${c.endTime || '23:59'}`;
      }
      const label = getSensorTypeLabel(c.sensorType || rule.sensorType);
      const op = OPERATOR_SYMBOLS[c.operator] || c.operator;
      const unit = c.unit || rule.unit;
      if (c.operator === 'between' && typeof c.valueMax === 'number') {
        return `${label} ${op} ${formatNumber(c.value)}–${formatNumber(c.valueMax)} ${unit}`;
      }
      return `${label} ${op} ${formatNumber(c.value)} ${unit}`;
    })
    .join(joiner);
}

/**
 * Format a concise Vietnamese THEN action summary for a rule.
 */
export function formatRuleActionSummary(rule, stages = []) {
  if (!rule) return '—';
  const fanList = (rule.targetFanIds || []).join(', ');
  if (rule.actionType === 'request_stage' && rule.targetStageId) {
    const stage = stages.find((s) => s.id === rule.targetStageId);
    return `Yêu cầu cấp ${stage ? stage.name : rule.targetStageId}`;
  }
  if (rule.actionType === 'request_fan_op') {
    const opLabel = rule.targetFanOperation === 'stop' ? 'Dừng' : 'Khởi động';
    return `${opLabel} quạt ${fanList}`;
  }
  if (rule.actionType === 'notify') {
    return `Thông báo: ${rule.notificationMessage || 'Cảnh báo tự động hóa mô phỏng'}`;
  }
  return `Yêu cầu tốc độ ${rule.targetSpeed}% cho ${fanList}`;
}

import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_CALIBRATION_STATUS, SENSOR_QUALITY } from '@/constants/sensorType';
import { toValidNumber } from '@/utils/formatNumber';

export const QUALITY_META = Object.freeze({
  [SENSOR_QUALITY.VALID]: {
    key: SENSOR_QUALITY.VALID,
    label: 'Hợp lệ',
    variant: 'success',
    description: 'Giá trị đo hợp lệ và đang được cập nhật bình thường.',
  },
  [SENSOR_QUALITY.STALE]: {
    key: SENSOR_QUALITY.STALE,
    label: 'Dữ liệu cũ',
    variant: 'warning',
    description: 'Dữ liệu đã quá hạn làm mới, không dùng cho giá trị hiện tại.',
  },
  [SENSOR_QUALITY.INVALID]: {
    key: SENSOR_QUALITY.INVALID,
    label: 'Không hợp lệ',
    variant: 'destructive',
    description: 'Giá trị cảm biến nằm ngoài dải đo hoặc lỗi phần cứng.',
  },
  [SENSOR_QUALITY.MISSING]: {
    key: SENSOR_QUALITY.MISSING,
    label: 'Thiếu dữ liệu',
    variant: 'neutral',
    description: 'Chưa nhận được mẫu đo từ cảm biến.',
  },
});

export const CALIBRATION_META = Object.freeze({
  [SENSOR_CALIBRATION_STATUS.VALID]: {
    key: SENSOR_CALIBRATION_STATUS.VALID,
    label: 'Đạt chuẩn',
    variant: 'success',
    requiresAttention: false,
  },
  [SENSOR_CALIBRATION_STATUS.DUE]: {
    key: SENSOR_CALIBRATION_STATUS.DUE,
    label: 'Sắp đến hạn hiệu chuẩn',
    variant: 'warning',
    requiresAttention: true,
  },
  [SENSOR_CALIBRATION_STATUS.OVERDUE]: {
    key: SENSOR_CALIBRATION_STATUS.OVERDUE,
    label: 'Quá hạn hiệu chuẩn',
    variant: 'destructive',
    requiresAttention: true,
  },
  [SENSOR_CALIBRATION_STATUS.UNKNOWN]: {
    key: SENSOR_CALIBRATION_STATUS.UNKNOWN,
    label: 'Chưa rõ hiệu chuẩn',
    variant: 'neutral',
    requiresAttention: false,
  },
});

/**
 * Determine whether a sensor reading is strictly valid and fresh for current KPI/aggregate calculations.
 * Connectivity alone is never treated as proof of a valid measurement.
 */
export function isReadingValidForCurrent(sensor, reading) {
  if (!sensor || !reading) return false;
  if (sensor.connectionStatus !== CONNECTION_STATUS.ONLINE) return false;
  if (reading.quality !== SENSOR_QUALITY.VALID) return false;
  return toValidNumber(reading.value) !== null;
}

/**
 * Evaluate the effective measurement state of a sensor + its latest reading.
 * Never silently substitutes stale/invalid readings for current readings.
 */
export function evaluateMeasurementStatus(sensor, reading) {
  const connectionStatus = sensor?.connectionStatus || CONNECTION_STATUS.UNKNOWN;
  const rawQuality = reading?.quality || SENSOR_QUALITY.MISSING;
  const numericValue = toValidNumber(reading?.value);

  if (connectionStatus === CONNECTION_STATUS.OFFLINE) {
    return {
      isCurrentValid: false,
      currentValue: null,
      lastKnownValue: rawQuality !== SENSOR_QUALITY.INVALID ? numericValue : null,
      lastKnownTimestamp: reading?.timestamp || null,
      effectiveQuality: SENSOR_QUALITY.MISSING,
      isOffline: true,
      isStale: false,
      isInvalid: false,
      isMissing: true,
      statusLabel: 'Ngoại tuyến',
      variant: 'destructive',
      reason: 'Cảm biến mất kết nối, không có giá trị đo hiện tại.',
    };
  }

  if (rawQuality === SENSOR_QUALITY.INVALID) {
    return {
      isCurrentValid: false,
      currentValue: null,
      lastKnownValue: null,
      lastKnownTimestamp: reading?.timestamp || null,
      effectiveQuality: SENSOR_QUALITY.INVALID,
      isOffline: false,
      isStale: false,
      isInvalid: true,
      isMissing: false,
      statusLabel: QUALITY_META[SENSOR_QUALITY.INVALID].label,
      variant: QUALITY_META[SENSOR_QUALITY.INVALID].variant,
      reason: 'Cảm biến trực tuyến nhưng trả về giá trị lỗi/không hợp lệ.',
    };
  }

  if (connectionStatus === CONNECTION_STATUS.STALE || rawQuality === SENSOR_QUALITY.STALE) {
    return {
      isCurrentValid: false,
      currentValue: null,
      lastKnownValue: numericValue,
      lastKnownTimestamp: reading?.timestamp || null,
      effectiveQuality: SENSOR_QUALITY.STALE,
      isOffline: false,
      isStale: true,
      isInvalid: false,
      isMissing: false,
      statusLabel: QUALITY_META[SENSOR_QUALITY.STALE].label,
      variant: QUALITY_META[SENSOR_QUALITY.STALE].variant,
      reason: 'Dữ liệu đã cũ, không thay thế cho giá trị hiện tại.',
    };
  }

  if (
    connectionStatus === CONNECTION_STATUS.ONLINE &&
    rawQuality === SENSOR_QUALITY.VALID &&
    numericValue !== null
  ) {
    return {
      isCurrentValid: true,
      currentValue: numericValue,
      lastKnownValue: numericValue,
      lastKnownTimestamp: reading?.timestamp || null,
      effectiveQuality: SENSOR_QUALITY.VALID,
      isOffline: false,
      isStale: false,
      isInvalid: false,
      isMissing: false,
      statusLabel: QUALITY_META[SENSOR_QUALITY.VALID].label,
      variant: QUALITY_META[SENSOR_QUALITY.VALID].variant,
      reason: '',
    };
  }

  return {
    isCurrentValid: false,
    currentValue: null,
    lastKnownValue: null,
    lastKnownTimestamp: reading?.timestamp || null,
    effectiveQuality: SENSOR_QUALITY.MISSING,
    isOffline: false,
    isStale: false,
    isInvalid: false,
    isMissing: true,
    statusLabel: QUALITY_META[SENSOR_QUALITY.MISSING].label,
    variant: QUALITY_META[SENSOR_QUALITY.MISSING].variant,
    reason: 'Chưa có dữ liệu hợp lệ.',
  };
}

/**
 * Evaluate a valid numeric value against a configured threshold object.
 * Returns null if no threshold is configured or value is null.
 */
export function evaluateThresholdStatus(value, threshold) {
  if (!threshold || typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }

  if (
    (typeof threshold.criticalHigh === 'number' && value >= threshold.criticalHigh) ||
    (typeof threshold.criticalLow === 'number' && value <= threshold.criticalLow)
  ) {
    return {
      level: 'critical',
      label: 'Vượt ngưỡng nguy hiểm',
      variant: 'destructive',
      cardStatus: 'critical',
    };
  }

  if (
    (typeof threshold.warningHigh === 'number' && value >= threshold.warningHigh) ||
    (typeof threshold.warningLow === 'number' && value <= threshold.warningLow)
  ) {
    return {
      level: 'warning',
      label: 'Vượt ngưỡng cảnh báo',
      variant: 'warning',
      cardStatus: 'warning',
    };
  }

  return {
    level: 'normal',
    label: 'Trong ngưỡng cho phép',
    variant: 'success',
    cardStatus: 'normal',
  };
}

export function getQualityMeta(quality) {
  return QUALITY_META[quality] || QUALITY_META[SENSOR_QUALITY.MISSING];
}

export function getCalibrationMeta(calibrationStatus) {
  return CALIBRATION_META[calibrationStatus] || CALIBRATION_META[SENSOR_CALIBRATION_STATUS.UNKNOWN];
}

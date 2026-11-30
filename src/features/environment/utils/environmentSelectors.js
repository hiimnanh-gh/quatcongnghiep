import { ALERT_STATUS } from '@/constants/alertStatus';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_CALIBRATION_STATUS, SENSOR_QUALITY } from '@/constants/sensorType';
import {
  evaluateMeasurementStatus,
  evaluateThresholdStatus,
} from '@/features/environment/utils/measurementQuality';
import {
  getBarnChartColor,
  getSensorTypeMeta,
  ORDERED_SENSOR_TYPES,
} from '@/features/environment/utils/sensorFormatters';
import { parseValidDate } from '@/utils/formatDateTime';
import { toValidNumber } from '@/utils/formatNumber';

export const SENSOR_SORT_OPTIONS = Object.freeze([
  { value: 'id_asc', label: 'Mã cảm biến (A–Z)' },
  { value: 'name_asc', label: 'Tên cảm biến (A–Z)' },
  { value: 'value_desc', label: 'Giá trị cao nhất' },
  { value: 'quality_issue', label: 'Ưu tiên lỗi/cảnh báo' },
]);

const QUALITY_ISSUE_PRIORITY = Object.freeze({
  [SENSOR_QUALITY.INVALID]: 4,
  [SENSOR_QUALITY.MISSING]: 3,
  [SENSOR_QUALITY.STALE]: 2,
  [SENSOR_QUALITY.VALID]: 1,
});

/**
 * Join sensors with latest reading, barn info, measurement evaluation, and active alert counts.
 */
export function buildSensorItems(sensors = [], readings = [], barns = [], alerts = []) {
  const readingMap = new Map(readings.map((r) => [r.sensorId, r]));
  const barnMap = new Map(barns.map((b) => [b.id, b]));
  const activeAlertsBySensor = new Map();

  for (const alert of alerts) {
    if (alert.status === ALERT_STATUS.RESOLVED) continue;
    if (!alert.deviceId) continue;
    activeAlertsBySensor.set(alert.deviceId, (activeAlertsBySensor.get(alert.deviceId) || 0) + 1);
  }

  return sensors.map((sensor) => {
    const reading = readingMap.get(sensor.id) || null;
    const barn = barnMap.get(sensor.barnId) || null;
    const measurement = evaluateMeasurementStatus(sensor, reading);
    return {
      sensor,
      reading,
      barn,
      measurement,
      activeAlertCount: activeAlertsBySensor.get(sensor.id) || 0,
    };
  });
}

/**
 * Filter and sort sensor items cleanly.
 */
export function filterAndSortSensors(
  items = [],
  { search = '', barnId = '', type = '', quality = '', connectionStatus = '', sortBy = 'id_asc' } = {}
) {
  const q = search.trim().toLowerCase();

  const filtered = items.filter((item) => {
    const { sensor, barn, measurement } = item;
    if (barnId && sensor.barnId !== barnId) return false;
    if (type && sensor.type !== type) return false;
    if (connectionStatus && sensor.connectionStatus !== connectionStatus) return false;
    if (quality && measurement.effectiveQuality !== quality) return false;
    if (q) {
      const hay = `${sensor.id} ${sensor.name} ${sensor.location || ''} ${barn?.name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'name_asc') {
      return a.sensor.name.localeCompare(b.sensor.name, 'vi');
    }
    if (sortBy === 'value_desc') {
      const av = a.measurement.currentValue ?? -Infinity;
      const bv = b.measurement.currentValue ?? -Infinity;
      return bv - av;
    }
    if (sortBy === 'quality_issue') {
      const ap = QUALITY_ISSUE_PRIORITY[a.measurement.effectiveQuality] || 0;
      const bp = QUALITY_ISSUE_PRIORITY[b.measurement.effectiveQuality] || 0;
      if (bp !== ap) return bp - ap;
      return a.sensor.id.localeCompare(b.sensor.id);
    }
    return a.sensor.id.localeCompare(b.sensor.id);
  });
}

/**
 * Resolve threshold for a sensorType in the active scope.
 * Only returns a single threshold when viewing a specific barn OR when all matched thresholds match identically.
 */
export function resolveScopedThreshold(thresholds = [], sensorType, selectedBarnId = '') {
  const matching = thresholds.filter((t) => {
    if (t.sensorType !== sensorType) return false;
    if (selectedBarnId && t.barnId !== selectedBarnId) return false;
    return true;
  });

  if (matching.length === 0) {
    return { threshold: null, scopeStatus: 'unconfigured' };
  }

  if (selectedBarnId || matching.length === 1) {
    return { threshold: matching[0], scopeStatus: 'configured' };
  }

  return { threshold: null, scopeStatus: 'per_barn_varies' };
}

/**
 * Calculate KPI summary cards for all 6 environmental sensor types.
 * Strictly excludes stale, invalid, missing, and offline readings.
 */
export function calculateEnvironmentKpis({
  sensors = [],
  readings = [],
  thresholds = [],
  selectedBarnId = '',
}) {
  const readingMap = new Map(readings.map((r) => [r.sensorId, r]));

  return ORDERED_SENSOR_TYPES.map((sensorType) => {
    const meta = getSensorTypeMeta(sensorType);
    const typeSensors = sensors.filter((s) => s.type === sensorType);
    const hasSensors = typeSensors.length > 0;

    let sum = 0;
    let validCount = 0;
    let staleCount = 0;
    let invalidCount = 0;
    let offlineCount = 0;
    let latestValidMs = null;
    let latestValidTimestamp = null;
    let latestStaleTimestamp = null;
    let latestStaleValue = null;

    for (const sensor of typeSensors) {
      const reading = readingMap.get(sensor.id) || null;
      const evalResult = evaluateMeasurementStatus(sensor, reading);

      if (evalResult.isOffline) offlineCount += 1;
      else if (evalResult.isInvalid) invalidCount += 1;
      else if (evalResult.isStale) {
        staleCount += 1;
        if (evalResult.lastKnownValue !== null) {
          latestStaleValue = evalResult.lastKnownValue;
          latestStaleTimestamp = evalResult.lastKnownTimestamp;
        }
      }

      if (evalResult.isCurrentValid) {
        sum += evalResult.currentValue;
        validCount += 1;
        const parsed = parseValidDate(reading?.timestamp);
        if (parsed && (latestValidMs === null || parsed.getTime() > latestValidMs)) {
          latestValidMs = parsed.getTime();
          latestValidTimestamp = reading.timestamp;
        }
      }
    }

    const average =
      validCount > 0 ? Number((sum / validCount).toFixed(meta.precision)) : null;

    const { threshold, scopeStatus } = resolveScopedThreshold(
      thresholds,
      sensorType,
      selectedBarnId
    );
    const thresholdEval = evaluateThresholdStatus(average, threshold);

    let qualitySummary = SENSOR_QUALITY.VALID;
    if (!hasSensors) {
      qualitySummary = 'unsupported';
    } else if (validCount === 0) {
      if (invalidCount > 0) qualitySummary = SENSOR_QUALITY.INVALID;
      else if (staleCount > 0) qualitySummary = SENSOR_QUALITY.STALE;
      else qualitySummary = SENSOR_QUALITY.MISSING;
    }

    return {
      sensorType,
      label: meta.label,
      shortLabel: meta.shortLabel,
      unit: meta.unit,
      precision: meta.precision,
      isPrimaryMvp: meta.isPrimaryMvp,
      hasSensors,
      totalSensors: typeSensors.length,
      validCount,
      staleCount,
      invalidCount,
      offlineCount,
      value: average,
      unavailable: !hasSensors || validCount === 0,
      qualitySummary,
      latestValidTimestamp,
      latestStaleValue,
      latestStaleTimestamp,
      threshold,
      thresholdScopeStatus: scopeStatus,
      thresholdEval,
    };
  });
}

/**
 * Compute sensor availability, quality breakdown, and calibration attention counts.
 */
export function calculateSensorAvailability(sensors = [], readings = []) {
  const readingMap = new Map(readings.map((r) => [r.sensorId, r]));
  const summary = {
    total: sensors.length,
    online: 0,
    staleConnection: 0,
    offline: 0,
    validReadings: 0,
    staleReadings: 0,
    invalidReadings: 0,
    missingReadings: 0,
    calibrationAttention: 0,
  };

  for (const sensor of sensors) {
    if (sensor.connectionStatus === CONNECTION_STATUS.ONLINE) summary.online += 1;
    else if (sensor.connectionStatus === CONNECTION_STATUS.STALE) summary.staleConnection += 1;
    else if (sensor.connectionStatus === CONNECTION_STATUS.OFFLINE) summary.offline += 1;

    if (
      sensor.calibrationStatus === SENSOR_CALIBRATION_STATUS.DUE ||
      sensor.calibrationStatus === SENSOR_CALIBRATION_STATUS.OVERDUE
    ) {
      summary.calibrationAttention += 1;
    }

    const evalResult = evaluateMeasurementStatus(sensor, readingMap.get(sensor.id) || null);
    if (evalResult.effectiveQuality === SENSOR_QUALITY.VALID) summary.validReadings += 1;
    else if (evalResult.effectiveQuality === SENSOR_QUALITY.STALE) summary.staleReadings += 1;
    else if (evalResult.effectiveQuality === SENSOR_QUALITY.INVALID) summary.invalidReadings += 1;
    else summary.missingReadings += 1;
  }

  return summary;
}

/**
 * Compute min, max, average, and valid point count from historical sensor points.
 * Excludes null/missing/invalid points.
 */
export function computeHistoryStats(points = [], precision = 1) {
  let min = null;
  let max = null;
  let sum = 0;
  let count = 0;

  for (const point of points) {
    if (point.quality && point.quality !== SENSOR_QUALITY.VALID) continue;
    const val = toValidNumber(point.value);
    if (val === null) continue;
    if (min === null || val < min) min = val;
    if (max === null || val > max) max = val;
    sum += val;
    count += 1;
  }

  return {
    min: min !== null ? Number(min.toFixed(precision)) : null,
    max: max !== null ? Number(max.toFixed(precision)) : null,
    avg: count > 0 ? Number((sum / count).toFixed(precision)) : null,
    validPointCount: count,
    totalPointCount: points.length,
  };
}

/**
 * Merge multiple sensor history series into a unified TimeSeriesChart dataset preserving null gaps.
 */
export function mergeMultiSensorSeries(seriesEntries = [], barns = []) {
  const byTimestamp = new Map();
  const series = [];

  seriesEntries.forEach((entry) => {
    const key = entry.key;
    series.push({
      key,
      label: entry.label,
      color: entry.color || getBarnChartColor(entry.barnId, barns),
      unit: entry.unit,
    });

    for (const point of entry.points || []) {
      if (!point.timestamp) continue;
      if (!byTimestamp.has(point.timestamp)) {
        byTimestamp.set(point.timestamp, { timestamp: point.timestamp });
      }
      const row = byTimestamp.get(point.timestamp);
      const isValid = !point.quality || point.quality === SENSOR_QUALITY.VALID;
      row[key] = isValid ? toValidNumber(point.value) : null;
    }
  });

  const data = Array.from(byTimestamp.values()).sort(
    (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
  );

  return { data, series };
}

/**
 * Build barn comparison dataset for a single compatible metric or availability/warning counts.
 */
export function buildBarnComparisonData({
  barns = [],
  sensors = [],
  readings = [],
  thresholds = [],
  alerts = [],
  mode = 'temperature',
}) {
  const readingMap = new Map(readings.map((r) => [r.sensorId, r]));

  if (mode === 'availability') {
    return {
      yUnit: 'cảm biến',
      series: [
        { key: 'validCount', label: 'Đo hợp lệ', color: 'var(--status-running-fg)', unit: 'cảm biến' },
        { key: 'issueCount', label: 'Cũ / Lỗi / Mất kết nối', color: 'var(--status-warning-fg)', unit: 'cảm biến' },
      ],
      rows: barns.map((barn) => {
        const barnSensors = sensors.filter((s) => s.barnId === barn.id);
        let validCount = 0;
        let issueCount = 0;
        for (const sensor of barnSensors) {
          const res = evaluateMeasurementStatus(sensor, readingMap.get(sensor.id) || null);
          if (res.isCurrentValid) validCount += 1;
          else issueCount += 1;
        }
        return {
          barnId: barn.id,
          label: barn.name,
          validCount,
          issueCount,
          sampleCount: barnSensors.length,
        };
      }),
    };
  }

  if (mode === 'warnings') {
    return {
      yUnit: 'cảnh báo',
      series: [
        { key: 'warningCount', label: 'Cảnh báo môi trường đang mở', color: 'var(--status-fault-fg)', unit: 'cảnh báo' },
      ],
      rows: barns.map((barn) => {
        const barnSensorIds = new Set(sensors.filter((s) => s.barnId === barn.id).map((s) => s.id));
        const activeEnvAlerts = alerts.filter(
          (a) =>
            a.status !== ALERT_STATUS.RESOLVED &&
            a.barnId === barn.id &&
            (a.category === 'environment' || a.category === 'connectivity' || barnSensorIds.has(a.deviceId))
        );
        return {
          barnId: barn.id,
          label: barn.name,
          warningCount: activeEnvAlerts.length,
          sampleCount: barnSensorIds.size,
        };
      }),
    };
  }

  const meta = getSensorTypeMeta(mode);
  return {
    yUnit: meta.unit,
    series: [{ key: 'value', label: meta.label, color: meta.color, unit: meta.unit }],
    rows: barns.map((barn) => {
      const barnSensors = sensors.filter((s) => s.barnId === barn.id && s.type === mode);
      let sum = 0;
      let validCount = 0;
      for (const sensor of barnSensors) {
        const res = evaluateMeasurementStatus(sensor, readingMap.get(sensor.id) || null);
        if (res.isCurrentValid) {
          sum += res.currentValue;
          validCount += 1;
        }
      }
      const value = validCount > 0 ? Number((sum / validCount).toFixed(meta.precision)) : null;
      const threshold = thresholds.find((t) => t.barnId === barn.id && t.sensorType === mode) || null;
      return {
        barnId: barn.id,
        label: barn.name,
        value,
        sampleCount: validCount,
        totalSensors: barnSensors.length,
        thresholdEval: evaluateThresholdStatus(value, threshold),
      };
    }),
  };
}

/**
 * Filter relevant environmental, connectivity, and sensor alerts without fabricating duplicates.
 */
export function selectEnvironmentAlerts(alerts = [], sensors = [], barnIdsSet = null) {
  const sensorIdSet = new Set(sensors.map((s) => s.id));

  return alerts
    .filter((alert) => {
      if (barnIdsSet && barnIdsSet.size > 0 && !barnIdsSet.has(alert.barnId)) return false;
      const isEnvCategory =
        alert.category === 'environment' ||
        alert.category === 'connectivity' ||
        alert.category === 'calibration';
      const isSensorDevice = sensorIdSet.has(alert.deviceId);
      return isEnvCategory || isSensorDevice;
    })
    .sort((a, b) => Date.parse(b.occurredAt || 0) - Date.parse(a.occurredAt || 0));
}

/**
 * Determine the latest valid timestamp across all valid sensor readings.
 */
export function getLatestValidReadingTimestamp(sensors = [], readings = []) {
  const sensorMap = new Map(sensors.map((s) => [s.id, s]));
  let latestMs = null;
  let latestIso = null;

  for (const reading of readings) {
    const sensor = sensorMap.get(reading.sensorId);
    const evalResult = evaluateMeasurementStatus(sensor, reading);
    if (!evalResult.isCurrentValid || !reading.timestamp) continue;
    const parsed = parseValidDate(reading.timestamp);
    if (parsed && (latestMs === null || parsed.getTime() > latestMs)) {
      latestMs = parsed.getTime();
      latestIso = reading.timestamp;
    }
  }

  return latestIso;
}

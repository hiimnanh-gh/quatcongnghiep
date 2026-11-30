import { ALERT_SEVERITY } from '@/constants/alertSeverity';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { parseValidDate } from '@/utils/formatDateTime';
import { toValidNumber } from '@/utils/formatNumber';

const SEVERITY_PRIORITY = Object.freeze({
  [ALERT_SEVERITY.CRITICAL]: 3,
  [ALERT_SEVERITY.WARNING]: 2,
  [ALERT_SEVERITY.INFO]: 1,
});

/**
 * Filter barns by selected farm and optional barnId.
 * @param {Array<object>} barns
 * @param {string} [farmId]
 * @param {string} [barnId]
 * @returns {Array<object>}
 */
export function filterBarnsByFarmAndBarn(barns = [], farmId = '', barnId = '') {
  return barns.filter((barn) => {
    if (farmId && barn.farmId !== farmId) return false;
    if (barnId && barn.id !== barnId) return false;
    return true;
  });
}

/**
 * Filter a list of items that belong to any barn in barnIdsSet.
 * @param {Array<object>} items
 * @param {Set<string>} barnIdsSet
 * @param {(item: object) => string} [getBarnId]
 * @returns {Array<object>}
 */
export function filterItemsByBarnIds(items = [], barnIdsSet, getBarnId = (item) => item.barnId) {
  if (!barnIdsSet || barnIdsSet.size === 0) return [];
  return items.filter((item) => barnIdsSet.has(getBarnId(item)));
}

/**
 * Check whether a fan telemetry record represents a confirmed currently running fan.
 * Offline, unknown, or stale connections are never counted as confirmed running.
 * @param {object|null|undefined} telemetry
 * @returns {boolean}
 */
export function isConfirmedRunningFan(telemetry) {
  if (!telemetry) return false;
  return (
    telemetry.connectionStatus === CONNECTION_STATUS.ONLINE &&
    telemetry.actualOperatingState === DEVICE_STATUS.RUNNING
  );
}

/**
 * Check whether a sensor reading is fresh and valid for current average calculation.
 * Excludes non-valid quality, non-finite values, and offline/stale/unknown sensors.
 * @param {object|null|undefined} reading
 * @param {object|null|undefined} sensor
 * @returns {boolean}
 */
export function isValidCurrentSensorReading(
  reading,
  sensor,
  { staleThresholdSeconds = 120, nowMs = Date.now() } = {}
) {
  if (!reading || !sensor) return false;
  if (sensor.connectionStatus !== CONNECTION_STATUS.ONLINE) return false;
  if (reading.quality !== SENSOR_QUALITY.VALID) return false;
  if (toValidNumber(reading.value) === null) return false;

  if (typeof staleThresholdSeconds === 'number' && staleThresholdSeconds > 0) {
    const parsedMs = reading.timestamp ? Date.parse(reading.timestamp) : NaN;
    if (Number.isNaN(parsedMs)) return false;
    if (nowMs - parsedMs > staleThresholdSeconds * 1000) return false;
  }

  return true;
}

/**
 * Compute valid average value for a given sensor type across filtered sensors and readings.
 * Returns null (never 0) when no valid fresh readings exist.
 * @param {string} sensorType
 * @param {Array<object>} sensors
 * @param {Array<object>} readings
 * @returns {{ average: number|null, sampleCount: number, latestTimestamp: string|null }}
 */
export function calculateValidSensorAverage(sensorType, sensors = [], readings = []) {
  const targetSensors = sensors.filter((sensor) => sensor.type === sensorType);
  const sensorMap = new Map(targetSensors.map((sensor) => [sensor.id, sensor]));

  let sum = 0;
  let sampleCount = 0;
  let latestMs = null;
  let latestTimestamp = null;

  for (const reading of readings) {
    const sensor = sensorMap.get(reading.sensorId);
    if (!isValidCurrentSensorReading(reading, sensor)) continue;

    const numericValue = toValidNumber(reading.value);
    if (numericValue === null) continue;

    sum += numericValue;
    sampleCount += 1;

    const parsed = parseValidDate(reading.timestamp);
    if (parsed && (latestMs === null || parsed.getTime() > latestMs)) {
      latestMs = parsed.getTime();
      latestTimestamp = reading.timestamp;
    }
  }

  return {
    average: sampleCount > 0 ? Number((sum / sampleCount).toFixed(1)) : null,
    sampleCount,
    latestTimestamp,
  };
}

/**
 * Categorize fans into mutually exclusive status buckets for DonutChart.
 * Connection status takes precedence for offline/unknown/stale so operating state
 * is never conflated with disconnected hardware.
 * @param {Array<object>} fans
 * @param {Array<object>} fanTelemetry
 * @returns {{ total: number, categories: Array<{ key: string, name: string, value: number, color: string, filterParams: string }> }}
 */
export function categorizeFanStatuses(fans = [], fanTelemetry = []) {
  const telemetryMap = new Map(fanTelemetry.map((item) => [item.fanId, item]));
  const counts = {
    running: 0,
    stopped: 0,
    transitioning: 0,
    fault: 0,
    offline: 0,
    unknown: 0,
  };

  for (const fan of fans) {
    const telemetry = telemetryMap.get(fan.id);
    if (!telemetry) {
      counts.unknown += 1;
      continue;
    }

    if (telemetry.connectionStatus === CONNECTION_STATUS.OFFLINE) {
      counts.offline += 1;
      continue;
    }

    if (telemetry.connectionStatus !== CONNECTION_STATUS.ONLINE) {
      counts.unknown += 1;
      continue;
    }

    switch (telemetry.actualOperatingState) {
      case DEVICE_STATUS.RUNNING:
        counts.running += 1;
        break;
      case DEVICE_STATUS.STOPPED:
        counts.stopped += 1;
        break;
      case DEVICE_STATUS.STARTING:
      case DEVICE_STATUS.STOPPING:
        counts.transitioning += 1;
        break;
      case DEVICE_STATUS.FAULT:
        counts.fault += 1;
        break;
      default:
        counts.unknown += 1;
        break;
    }
  }

  const definitions = [
    {
      key: 'running',
      name: 'Đang hoạt động',
      value: counts.running,
      color: 'var(--status-running)',
      filterParams: 'status=running',
    },
    {
      key: 'stopped',
      name: 'Đã dừng',
      value: counts.stopped,
      color: 'var(--status-stopped)',
      filterParams: 'status=stopped',
    },
    {
      key: 'transitioning',
      name: 'Đang chuyển trạng thái',
      value: counts.transitioning,
      color: 'var(--status-starting)',
      filterParams: 'status=starting',
    },
    {
      key: 'fault',
      name: 'Gặp sự cố',
      value: counts.fault,
      color: 'var(--status-fault)',
      filterParams: 'status=fault',
    },
    {
      key: 'offline',
      name: 'Ngoại tuyến',
      value: counts.offline,
      color: 'var(--status-offline)',
      filterParams: 'connection=offline',
    },
    {
      key: 'unknown',
      name: 'Chưa xác định',
      value: counts.unknown,
      color: 'var(--status-unknown)',
      filterParams: 'status=unknown',
    },
  ];

  return {
    total: fans.length,
    categories: definitions.filter((item) => item.value > 0),
    allCategories: definitions,
  };
}

/**
 * Find the most recent valid timestamp across telemetry, sensor readings, and gateways.
 * @param {object} params
 * @param {Array<object>} [params.fanTelemetry]
 * @param {Array<object>} [params.sensorReadings]
 * @param {Array<object>} [params.gateways]
 * @returns {string|null}
 */
export function getLatestValidTimestamp({
  fanTelemetry = [],
  sensorReadings = [],
  gateways = [],
} = {}) {
  let latestMs = null;
  let latestIso = null;

  const inspect = (ts) => {
    const parsed = parseValidDate(ts);
    if (!parsed) return;
    if (latestMs === null || parsed.getTime() > latestMs) {
      latestMs = parsed.getTime();
      latestIso = parsed.toISOString();
    }
  };

  for (const item of fanTelemetry) inspect(item.timestamp);
  for (const item of sensorReadings) {
    if (item.quality === SENSOR_QUALITY.VALID) inspect(item.timestamp);
  }
  for (const gw of gateways) inspect(gw.lastHeartbeat);

  return latestIso;
}

/**
 * Determine whether any scoped device, gateway, or sensor reading is stale or offline.
 * @param {object} params
 * @returns {boolean}
 */
export function hasStaleOrOfflineDevices({
  fanTelemetry = [],
  sensorReadings = [],
  gateways = [],
} = {}) {
  const hasOfflineGateway = gateways.some((gw) => gw.connectionStatus !== CONNECTION_STATUS.ONLINE);
  const hasStaleOrOfflineFan = fanTelemetry.some(
    (item) => item.connectionStatus !== CONNECTION_STATUS.ONLINE
  );
  const hasStaleReading = sensorReadings.some(
    (item) => item.quality === SENSOR_QUALITY.STALE || item.quality === SENSOR_QUALITY.INVALID
  );
  return hasOfflineGateway || hasStaleOrOfflineFan || hasStaleReading;
}

/**
 * Calculate the 6 primary dashboard KPIs from service data.
 * @param {object} params
 */
export function calculateDashboardKpis({
  barns = [],
  fans = [],
  fanTelemetry = [],
  sensors = [],
  sensorReadings = [],
  energySummary = null,
  alerts = [],
}) {
  const telemetryMap = new Map(fanTelemetry.map((item) => [item.fanId, item]));
  let confirmedRunningFans = 0;
  for (const fan of fans) {
    if (isConfirmedRunningFan(telemetryMap.get(fan.id))) {
      confirmedRunningFans += 1;
    }
  }

  const temperature = calculateValidSensorAverage(SENSOR_TYPE.TEMPERATURE, sensors, sensorReadings);
  const humidity = calculateValidSensorAverage(SENSOR_TYPE.HUMIDITY, sensors, sensorReadings);

  const unresolvedAlerts = alerts.filter((alert) => alert.status !== ALERT_STATUS.RESOLVED);
  const criticalAlertCount = unresolvedAlerts.filter(
    (alert) => alert.severity === ALERT_SEVERITY.CRITICAL
  ).length;

  const energyReadings = energySummary?.readings || [];
  const hasEnergyData = energyReadings.length > 0;
  const totalEnergyKwh = hasEnergyData
    ? Number(
        energyReadings
          .reduce((sum, item) => sum + (toValidNumber(item.energyKwh) || 0), 0)
          .toFixed(2)
      )
    : null;

  return {
    totalBarns: barns.length,
    runningFans: confirmedRunningFans,
    totalFans: fans.length,
    avgTemperature: temperature.average,
    temperatureSamples: temperature.sampleCount,
    temperatureTimestamp: temperature.latestTimestamp,
    avgHumidity: humidity.average,
    humiditySamples: humidity.sampleCount,
    humidityTimestamp: humidity.latestTimestamp,
    todayEnergyKwh: totalEnergyKwh,
    unresolvedAlertCount: unresolvedAlerts.length,
    criticalAlertCount,
  };
}

/**
 * Build barn overview card view models from barns, gateways, fans, sensors, readings, and alerts.
 */
export function buildBarnOverviewItems({
  barns = [],
  gateways = [],
  fans = [],
  fanTelemetry = [],
  sensors = [],
  sensorReadings = [],
  alerts = [],
}) {
  const gatewayMap = new Map(gateways.map((gw) => [gw.id, gw]));
  const telemetryMap = new Map(fanTelemetry.map((item) => [item.fanId, item]));
  const readingMap = new Map(sensorReadings.map((item) => [item.sensorId, item]));

  return barns.map((barn) => {
    const gateway = gatewayMap.get(barn.gatewayId) || null;
    const barnFans = fans.filter((fan) => fan.barnId === barn.id);
    const barnFanTelemetry = barnFans.map((fan) => ({
      fan,
      telemetry: telemetryMap.get(fan.id) || null,
    }));

    const runningCount = barnFanTelemetry.filter((entry) =>
      isConfirmedRunningFan(entry.telemetry)
    ).length;

    const barnSensors = sensors.filter((sensor) => sensor.barnId === barn.id);
    const tempSensor = barnSensors.find((s) => s.type === SENSOR_TYPE.TEMPERATURE) || null;
    const humSensor = barnSensors.find((s) => s.type === SENSOR_TYPE.HUMIDITY) || null;
    const tempReading = tempSensor ? readingMap.get(tempSensor.id) || null : null;
    const humReading = humSensor ? readingMap.get(humSensor.id) || null : null;

    const currentTemperature = isValidCurrentSensorReading(tempReading, tempSensor)
      ? toValidNumber(tempReading.value)
      : null;
    const currentHumidity = isValidCurrentSensorReading(humReading, humSensor)
      ? toValidNumber(humReading.value)
      : null;

    const unresolvedAlerts = alerts.filter(
      (alert) => alert.barnId === barn.id && alert.status !== ALERT_STATUS.RESOLVED
    );

    const lastUpdatedAt = getLatestValidTimestamp({
      fanTelemetry: barnFanTelemetry.map((e) => e.telemetry).filter(Boolean),
      sensorReadings: [tempReading, humReading].filter(Boolean),
      gateways: gateway ? [gateway] : [],
    });

    const connectionStatus = gateway?.connectionStatus || CONNECTION_STATUS.UNKNOWN;

    return {
      barn,
      gateway,
      connectionStatus,
      fans: barnFanTelemetry,
      runningFanCount: runningCount,
      totalFanCount: barnFans.length,
      currentTemperature,
      temperatureQuality: tempReading?.quality || null,
      currentHumidity,
      humidityQuality: humReading?.quality || null,
      unresolvedAlertCount: unresolvedAlerts.length,
      lastUpdatedAt: lastUpdatedAt || barn.updatedAt || null,
    };
  });
}

/**
 * Sort unresolved and important alerts for the dashboard RecentAlerts card.
 * @param {Array<object>} alerts
 * @param {number} [limit]
 * @returns {Array<object>}
 */
export function selectRecentImportantAlerts(alerts = [], limit = 5) {
  return [...alerts]
    .sort((a, b) => {
      const aResolved = a.status === ALERT_STATUS.RESOLVED ? 1 : 0;
      const bResolved = b.status === ALERT_STATUS.RESOLVED ? 1 : 0;
      if (aResolved !== bResolved) return aResolved - bResolved;

      const sevDiff = (SEVERITY_PRIORITY[b.severity] || 0) - (SEVERITY_PRIORITY[a.severity] || 0);
      if (sevDiff !== 0) return sevDiff;

      return Date.parse(b.occurredAt || '') - Date.parse(a.occurredAt || '');
    })
    .slice(0, limit);
}

/**
 * Build per-barn energy summary and identify barns without power monitoring capability.
 */
export function buildEnergyOverviewData({ barns = [], fans = [], energySummary = null }) {
  const readings = energySummary?.readings || [];
  const powerCapableFanCount = fans.filter(
    (fan) => fan.capabilities?.supportsPowerMeasurement === true
  ).length;

  const byBarn = barns.map((barn) => {
    const barnReadings = readings.filter((item) => item.barnId === barn.id);
    const barnFans = fans.filter((fan) => fan.barnId === barn.id);
    const hasPowerMonitoring =
      barnFans.some((fan) => fan.capabilities?.supportsPowerMeasurement === true) ||
      barnReadings.length > 0;

    if (!hasPowerMonitoring || barnReadings.length === 0) {
      return {
        barnId: barn.id,
        barnName: barn.name,
        hasPowerMonitoring,
        powerKw: null,
        energyKwh: null,
      };
    }

    const powerKw = Number(
      barnReadings.reduce((sum, item) => sum + (toValidNumber(item.powerKw) || 0), 0).toFixed(2)
    );
    const energyKwh = Number(
      barnReadings.reduce((sum, item) => sum + (toValidNumber(item.energyKwh) || 0), 0).toFixed(2)
    );

    return {
      barnId: barn.id,
      barnName: barn.name,
      hasPowerMonitoring: true,
      powerKw,
      energyKwh,
    };
  });

  const totalPowerKw =
    readings.length > 0
      ? Number(
          readings.reduce((sum, item) => sum + (toValidNumber(item.powerKw) || 0), 0).toFixed(2)
        )
      : null;

  const totalEnergyKwh =
    readings.length > 0
      ? Number(
          readings.reduce((sum, item) => sum + (toValidNumber(item.energyKwh) || 0), 0).toFixed(2)
        )
      : null;

  return {
    totalPowerKw,
    totalEnergyKwh,
    powerCapableFanCount,
    totalFanCount: fans.length,
    byBarn,
    barnsWithoutMonitoring: byBarn.filter((item) => !item.hasPowerMonitoring),
  };
}

/**
 * Merge per-barn historical sensor readings into a TimeSeriesChart-compatible dataset
 * while preserving missing-data gaps as null.
 * @param {Array<{ barnId: string, barnName: string, points: Array<object> }>} barnSeriesList
 * @returns {{ data: Array<object>, series: Array<{ key: string, label: string, color: string }> }}
 */
export function mergeBarnTimeSeries(barnSeriesList = []) {
  const rowMap = new Map();

  barnSeriesList.forEach(({ barnId, points = [] }) => {
    for (const point of points) {
      if (!point.timestamp) continue;
      if (!rowMap.has(point.timestamp)) {
        rowMap.set(point.timestamp, { timestamp: point.timestamp });
      }
      const row = rowMap.get(point.timestamp);
      const isMissing = point.quality === SENSOR_QUALITY.MISSING || point.value === null;
      row[barnId] = isMissing ? null : toValidNumber(point.value);
    }
  });

  const data = Array.from(rowMap.values()).sort(
    (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
  );

  const series = barnSeriesList.map((entry, idx) => ({
    key: entry.barnId,
    label: entry.barnName,
    color: `var(--chart-${(idx % 6) + 1})`,
  }));

  return { data, series };
}

/**
 * Extract validated threshold reference lines from automation rules only.
 * Never invents universal thresholds.
 * @param {Array<object>} rules
 * @param {string} sensorType
 * @param {Set<string>} barnIdsSet
 * @returns {Array<{ y: number, label: string, color: string }>}
 */
export function extractConfiguredThresholds(rules = [], sensorType, barnIdsSet) {
  const seen = new Set();
  const lines = [];

  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.sensorType !== sensorType) continue;
    if (barnIdsSet && barnIdsSet.size > 0 && !barnIdsSet.has(rule.barnId)) continue;
    const threshold = toValidNumber(rule.threshold);
    if (threshold === null) continue;
    const dedupeKey = `${rule.barnId}-${threshold}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    lines.push({
      y: threshold,
      label: `Ngưỡng ${rule.barnId}: ${threshold}${rule.unit ? ` ${rule.unit}` : ''}`,
      color: 'var(--status-warning)',
    });
  }

  return lines;
}

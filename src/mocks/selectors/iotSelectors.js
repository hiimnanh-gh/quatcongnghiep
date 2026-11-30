import { ALERT_STATUS } from '@/constants/alertStatus';
import { SENSOR_QUALITY } from '@/constants/sensorType';
import { MOCK_ALERTS } from '@/mocks/data/alerts.mock';
import { MOCK_BARNS } from '@/mocks/data/barns.mock';
import { MOCK_FAN_TELEMETRY } from '@/mocks/data/fanTelemetry.mock';
import { MOCK_FANS } from '@/mocks/data/fans.mock';
import { MOCK_GATEWAYS } from '@/mocks/data/gateways.mock';
import { MOCK_SENSOR_READINGS } from '@/mocks/data/sensorReadings.mock';
import { MOCK_SENSORS } from '@/mocks/data/sensors.mock';

export function findBarnById(barnId, barns = MOCK_BARNS) {
  return barns.find((barn) => barn.id === barnId) || null;
}

export function findFansByBarn(barnId, fans = MOCK_FANS) {
  return fans.filter((fan) => fan.barnId === barnId);
}

export function findSensorsByBarn(barnId, sensors = MOCK_SENSORS) {
  return sensors.filter((sensor) => sensor.barnId === barnId);
}

export function findGatewayById(gatewayId, gateways = MOCK_GATEWAYS) {
  return gateways.find((gw) => gw.id === gatewayId) || null;
}

export function countFansByOperatingState(telemetryList = MOCK_FAN_TELEMETRY) {
  return telemetryList.reduce((acc, item) => {
    const key = item.actualOperatingState || 'unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

export function countDevicesByConnectionState(devices = MOCK_FAN_TELEMETRY) {
  return devices.reduce((acc, item) => {
    const key = item.connectionStatus || 'unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

/**
 * Calculate valid environmental averages per sensor type for a barn.
 * Explicitly excludes stale, invalid, and missing readings.
 */
export function calculateValidEnvironmentalAverages(
  barnId,
  sensors = MOCK_SENSORS,
  readings = MOCK_SENSOR_READINGS
) {
  const barnSensors = barnId ? findSensorsByBarn(barnId, sensors) : sensors;
  const sensorById = new Map(barnSensors.map((s) => [s.id, s]));
  const buckets = new Map();

  for (const reading of readings) {
    const sensor = sensorById.get(reading.sensorId);
    if (!sensor) continue;
    if (reading.quality !== SENSOR_QUALITY.VALID) continue;
    if (typeof reading.value !== 'number' || !Number.isFinite(reading.value)) continue;

    if (!buckets.has(sensor.type)) {
      buckets.set(sensor.type, { sum: 0, count: 0, unit: sensor.unit });
    }
    const entry = buckets.get(sensor.type);
    entry.sum += reading.value;
    entry.count += 1;
  }

  const result = {};
  buckets.forEach((entry, type) => {
    result[type] = {
      average: Number((entry.sum / entry.count).toFixed(2)),
      sampleCount: entry.count,
      unit: entry.unit,
    };
  });
  return result;
}

export function findUnresolvedAlerts(alerts = MOCK_ALERTS) {
  return alerts.filter((alert) => alert.status !== ALERT_STATUS.RESOLVED);
}

export function filterHistoricalReadings(
  readings = [],
  { fromMs, toMs, includeMissing = true } = {}
) {
  return readings.filter((item) => {
    if (!includeMissing && (item.value === null || item.quality === SENSOR_QUALITY.MISSING)) {
      return false;
    }
    const ts = Date.parse(item.timestamp);
    if (Number.isNaN(ts)) return false;
    if (typeof fromMs === 'number' && ts < fromMs) return false;
    if (typeof toMs === 'number' && ts > toMs) return false;
    return true;
  });
}

export function resolveFanWithContext(
  fanId,
  {
    fans = MOCK_FANS,
    telemetry = MOCK_FAN_TELEMETRY,
    barns = MOCK_BARNS,
    gateways = MOCK_GATEWAYS,
  } = {}
) {
  const fan = fans.find((f) => f.id === fanId) || null;
  if (!fan) return null;

  const fanTelemetry = telemetry.find((t) => t.fanId === fan.id) || null;
  const barn = findBarnById(fan.barnId, barns);
  const gateway = barn ? findGatewayById(barn.gatewayId, gateways) : null;

  return { fan, telemetry: fanTelemetry, barn, gateway };
}

export function calculateSummaryMetrics({
  barns = MOCK_BARNS,
  fans = MOCK_FANS,
  telemetry = MOCK_FAN_TELEMETRY,
  sensors = MOCK_SENSORS,
  readings = MOCK_SENSOR_READINGS,
  alerts = MOCK_ALERTS,
} = {}) {
  const fanStates = countFansByOperatingState(telemetry);
  const fanConnections = countDevicesByConnectionState(telemetry);
  const unresolvedAlerts = findUnresolvedAlerts(alerts);
  const envAverages = calculateValidEnvironmentalAverages(null, sensors, readings);

  return {
    totalBarns: barns.length,
    totalFans: fans.length,
    fanStates,
    fanConnections,
    unresolvedAlertCount: unresolvedAlerts.length,
    envAverages,
  };
}

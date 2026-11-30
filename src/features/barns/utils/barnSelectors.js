import { ALERT_SEVERITY } from '@/constants/alertSeverity';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import {
  getLatestValidTimestamp,
  isConfirmedRunningFan,
  isValidCurrentSensorReading,
} from '@/features/dashboard/utils/dashboardSelectors';
import { parseValidDate } from '@/utils/formatDateTime';
import { toValidNumber } from '@/utils/formatNumber';

export const BARN_HEALTH_STATUS = Object.freeze({
  NORMAL: 'normal',
  ATTENTION: 'attention',
});

export const BARN_SORT_OPTIONS = Object.freeze([
  { value: 'name_asc', label: 'Tên chuồng (A–Z)' },
  { value: 'temp_desc', label: 'Nhiệt độ (Cao → Thấp)' },
  { value: 'temp_asc', label: 'Nhiệt độ (Thấp → Cao)' },
  { value: 'alerts_desc', label: 'Số cảnh báo (Nhiều nhất)' },
  { value: 'updated_desc', label: 'Cập nhật mới nhất' },
]);

/**
 * Build rich barn view models keeping connection health, equipment faults, and alerts distinct.
 */
export function buildBarnManagementItems({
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
    const connectionStatus = gateway?.connectionStatus || CONNECTION_STATUS.UNKNOWN;

    const barnFans = fans.filter((fan) => fan.barnId === barn.id);
    const fanEntries = barnFans.map((fan) => ({
      fan,
      telemetry: telemetryMap.get(fan.id) || null,
    }));

    const runningFanCount = fanEntries.filter((entry) =>
      isConfirmedRunningFan(entry.telemetry)
    ).length;

    const faultedFanCount = fanEntries.filter(
      (entry) =>
        entry.telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE &&
        entry.telemetry?.actualOperatingState === DEVICE_STATUS.FAULT
    ).length;

    const barnSensors = sensors.filter((sensor) => sensor.barnId === barn.id);
    const tempSensor = barnSensors.find((s) => s.type === SENSOR_TYPE.TEMPERATURE) || null;
    const humSensor = barnSensors.find((s) => s.type === SENSOR_TYPE.HUMIDITY) || null;
    const tempReading = tempSensor ? readingMap.get(tempSensor.id) || null : null;
    const humReading = humSensor ? readingMap.get(humSensor.id) || null : null;

    const isTempValid = isValidCurrentSensorReading(tempReading, tempSensor);
    const isHumValid = isValidCurrentSensorReading(humReading, humSensor);

    const currentTemperature = isTempValid ? toValidNumber(tempReading.value) : null;
    const currentHumidity = isHumValid ? toValidNumber(humReading.value) : null;

    const isTempStale =
      tempReading?.quality === SENSOR_QUALITY.STALE ||
      tempSensor?.connectionStatus === CONNECTION_STATUS.STALE;
    const isHumStale =
      humReading?.quality === SENSOR_QUALITY.STALE ||
      humSensor?.connectionStatus === CONNECTION_STATUS.STALE;

    const unresolvedAlerts = alerts.filter(
      (alert) => alert.barnId === barn.id && alert.status !== ALERT_STATUS.RESOLVED
    );
    const criticalAlertCount = unresolvedAlerts.filter(
      (alert) => alert.severity === ALERT_SEVERITY.CRITICAL
    ).length;

    const lastUpdatedAt =
      getLatestValidTimestamp({
        fanTelemetry: fanEntries.map((entry) => entry.telemetry).filter(Boolean),
        sensorReadings: [tempReading, humReading].filter(Boolean),
        gateways: gateway ? [gateway] : [],
      }) ||
      barn.updatedAt ||
      null;

    const needsAttention =
      connectionStatus !== CONNECTION_STATUS.ONLINE ||
      faultedFanCount > 0 ||
      unresolvedAlerts.length > 0 ||
      isTempStale ||
      isHumStale;

    const operationalHealth = needsAttention
      ? BARN_HEALTH_STATUS.ATTENTION
      : BARN_HEALTH_STATUS.NORMAL;

    return {
      barn,
      gateway,
      connectionStatus,
      operationalHealth,
      fans: fanEntries,
      runningFanCount,
      totalFanCount: barnFans.length,
      faultedFanCount,
      currentTemperature,
      currentHumidity,
      isTempStale,
      isHumStale,
      unresolvedAlertCount: unresolvedAlerts.length,
      criticalAlertCount,
      lastUpdatedAt,
    };
  });
}

/**
 * Calculate summary KPI metrics for BarnsPage from barn view models.
 */
export function calculateBarnSummaryMetrics(items = []) {
  let normalBarns = 0;
  let attentionBarns = 0;
  let runningFans = 0;
  let totalFans = 0;

  for (const item of items) {
    if (item.operationalHealth === BARN_HEALTH_STATUS.NORMAL) {
      normalBarns += 1;
    } else {
      attentionBarns += 1;
    }
    runningFans += item.runningFanCount || 0;
    totalFans += item.totalFanCount || 0;
  }

  return {
    totalBarns: items.length,
    normalBarns,
    attentionBarns,
    runningFans,
    totalFans,
  };
}

/**
 * Filter and sort barn view models according to active search, filter, and sort state.
 */
export function filterAndSortBarnItems(items = [], filters = {}) {
  const search = (filters.search || '').trim().toLowerCase();

  const filtered = items.filter((item) => {
    const { barn } = item;
    if (search) {
      const matchesName = barn.name.toLowerCase().includes(search);
      const matchesCode = barn.code.toLowerCase().includes(search);
      const matchesId = barn.id.toLowerCase().includes(search);
      if (!matchesName && !matchesCode && !matchesId) return false;
    }

    if (filters.livestockType && barn.livestockType !== filters.livestockType) return false;
    if (filters.connectionStatus && item.connectionStatus !== filters.connectionStatus)
      return false;
    if (filters.operationalHealth && item.operationalHealth !== filters.operationalHealth) {
      return false;
    }
    if (filters.operationMode && barn.operationMode !== filters.operationMode) return false;
    if (filters.hasAlerts === 'with_alerts' && item.unresolvedAlertCount === 0) return false;
    if (filters.hasAlerts === 'no_alerts' && item.unresolvedAlertCount > 0) return false;

    return true;
  });

  const sortBy = filters.sortBy || 'name_asc';
  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'temp_desc': {
        const aVal = a.currentTemperature ?? -Infinity;
        const bVal = b.currentTemperature ?? -Infinity;
        return bVal - aVal;
      }
      case 'temp_asc': {
        const aVal = a.currentTemperature ?? Infinity;
        const bVal = b.currentTemperature ?? Infinity;
        return aVal - bVal;
      }
      case 'alerts_desc':
        return b.unresolvedAlertCount - a.unresolvedAlertCount;
      case 'updated_desc': {
        const aTs = parseValidDate(a.lastUpdatedAt)?.getTime() || 0;
        const bTs = parseValidDate(b.lastUpdatedAt)?.getTime() || 0;
        return bTs - aTs;
      }
      case 'name_asc':
      default:
        return a.barn.name.localeCompare(b.barn.name, 'vi');
    }
  });
}

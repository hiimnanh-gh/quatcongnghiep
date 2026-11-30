import { COMMAND_STATUS } from '@/constants/commandStatus';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { isConfirmedRunningFan } from '@/features/dashboard/utils/dashboardSelectors';

const ACTIVE_STATUSES = new Set([
  COMMAND_STATUS.CREATED,
  COMMAND_STATUS.SUBMITTED,
  COMMAND_STATUS.PENDING,
  COMMAND_STATUS.ACCEPTED,
]);

export const FAN_SORT_OPTIONS = Object.freeze([
  { value: 'name_asc', label: 'Tên quạt (A–Z)' },
  { value: 'speed_desc', label: 'Tốc độ (Cao → Thấp)' },
  { value: 'power_desc', label: 'Công suất (Cao → Thấp)' },
  { value: 'updated_desc', label: 'Cập nhật mới nhất' },
]);

/**
 * Combine fans, telemetry, barns, and pending commands into unified view models.
 */
export function buildFanManagementItems({
  fans = [],
  fanTelemetry = [],
  barns = [],
  commands = [],
}) {
  const telemetryMap = new Map(fanTelemetry.map((item) => [item.fanId, item]));
  const barnMap = new Map(barns.map((barn) => [barn.id, barn]));

  return fans.map((fan) => {
    const telemetry = telemetryMap.get(fan.id) || null;
    const barn = barnMap.get(fan.barnId) || null;
    const pendingCommand =
      commands.find((cmd) => cmd.deviceId === fan.id && ACTIVE_STATUSES.has(cmd.status)) || null;

    return {
      fan,
      telemetry,
      barn,
      pendingCommand,
      isConfirmedRunning: isConfirmedRunningFan(telemetry),
    };
  });
}

/**
 * Calculate the 6 primary summary KPIs for FansPage.
 */
export function calculateFanSummaryMetrics(items = [], allCommands = []) {
  let runningFans = 0;
  let stoppedFans = 0;
  let faultFans = 0;
  let offlineFans = 0;

  for (const item of items) {
    const tel = item.telemetry;
    if (!tel || tel.connectionStatus === CONNECTION_STATUS.OFFLINE) {
      offlineFans += 1;
      continue;
    }
    if (tel.connectionStatus !== CONNECTION_STATUS.ONLINE) {
      continue;
    }
    if (tel.actualOperatingState === DEVICE_STATUS.RUNNING) runningFans += 1;
    else if (tel.actualOperatingState === DEVICE_STATUS.STOPPED) stoppedFans += 1;
    else if (tel.actualOperatingState === DEVICE_STATUS.FAULT) faultFans += 1;
  }

  const scopedFanIds = new Set(items.map((item) => item.fan.id));
  const pendingCommands = allCommands.filter(
    (cmd) => scopedFanIds.has(cmd.deviceId) && ACTIVE_STATUSES.has(cmd.status)
  ).length;

  return {
    totalFans: items.length,
    runningFans,
    stoppedFans,
    faultFans,
    offlineFans,
    pendingCommands,
  };
}

/**
 * Filter and sort fan management items.
 */
export function filterAndSortFanItems(items = [], filters = {}) {
  const search = (filters.search || '').trim().toLowerCase();

  const filtered = items.filter((item) => {
    const { fan, telemetry } = item;
    if (search) {
      const matchName = fan.name.toLowerCase().includes(search);
      const matchCode = fan.code.toLowerCase().includes(search);
      const matchId = fan.id.toLowerCase().includes(search);
      if (!matchName && !matchCode && !matchId) return false;
    }

    if (filters.barnId && fan.barnId !== filters.barnId) return false;
    if (filters.status && (telemetry?.actualOperatingState || 'unknown') !== filters.status) {
      return false;
    }
    if (filters.connection && (telemetry?.connectionStatus || 'unknown') !== filters.connection) {
      return false;
    }
    if (filters.mode && (telemetry?.actualMode || 'UNKNOWN') !== filters.mode) return false;
    if (filters.capability === 'variable_speed' && !fan.capabilities?.supportsSpeedControl) {
      return false;
    }
    if (filters.capability === 'on_off_only' && fan.capabilities?.supportsSpeedControl) {
      return false;
    }
    if (filters.capability === 'power_monitored' && !fan.capabilities?.supportsPowerMeasurement) {
      return false;
    }

    return true;
  });

  const sortBy = filters.sortBy || 'name_asc';
  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'speed_desc':
        return (b.telemetry?.actualSpeed ?? -1) - (a.telemetry?.actualSpeed ?? -1);
      case 'power_desc':
        return (b.telemetry?.power ?? -1) - (a.telemetry?.power ?? -1);
      case 'updated_desc':
        return Date.parse(b.telemetry?.timestamp || 0) - Date.parse(a.telemetry?.timestamp || 0);
      case 'name_asc':
      default:
        return a.fan.name.localeCompare(b.fan.name, 'vi');
    }
  });
}

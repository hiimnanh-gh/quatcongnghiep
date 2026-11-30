import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { calculateElectricityCost } from '@/features/energy/utils/electricityCost';
import { computePeakAndAvgPower } from '@/features/energy/utils/energyCalculations';
import { parseValidDate } from '@/utils/formatDateTime';
import { toValidNumber } from '@/utils/formatNumber';

/**
 * Join fans, telemetry, energyReadings, and barns into unified energy device items.
 * Never counts unsupported devices as 0 kW; distinguishes measured vs estimated.
 */
export function buildEnergyDeviceItems({
  fans = [],
  fanTelemetry = [],
  energyReadings = [],
  barns = [],
  tariff,
}) {
  const telemetryMap = new Map(fanTelemetry.map((t) => [t.fanId, t]));
  // Only use fan-level energy readings (fanId != null) to avoid double-counting gateway meters
  const energyByFan = new Map(
    energyReadings.filter((e) => Boolean(e.fanId)).map((e) => [e.fanId, e])
  );
  const barnMap = new Map(barns.map((b) => [b.id, b]));

  return fans.map((fan) => {
    const telemetry = telemetryMap.get(fan.id) || null;
    const energyRecord = energyByFan.get(fan.id) || null;
    const barn = barnMap.get(fan.barnId) || null;
    const supportsPower = Boolean(fan.capabilities?.supportsPowerMeasurement);
    const isOnline = telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
    const isStale = telemetry?.connectionStatus === CONNECTION_STATUS.STALE;
    const isOffline = telemetry?.connectionStatus === CONNECTION_STATUS.OFFLINE;

    let quality = 'valid';
    if (!supportsPower) quality = 'unsupported';
    else if (isOffline) quality = 'offline';
    else if (isStale) quality = 'stale';
    else if (toValidNumber(telemetry?.power) === null && toValidNumber(energyRecord?.powerKw) === null) {
      quality = 'missing';
    }

    const currentPowerKw =
      supportsPower && isOnline
        ? toValidNumber(telemetry?.power) ?? toValidNumber(energyRecord?.powerKw)
        : null;

    const energyKwh = supportsPower ? toValidNumber(energyRecord?.energyKwh) : null;
    const classification = energyKwh !== null ? 'measured' : 'unavailable';
    const operatingHours = toValidNumber(telemetry?.operatingHours);
    const cost = calculateElectricityCost(energyKwh, tariff);

    return {
      fan,
      telemetry,
      barn,
      supportsPower,
      quality,
      classification,
      ratedPowerKw: toValidNumber(fan.ratedPower),
      currentPowerKw,
      energyKwh,
      operatingHours,
      estimatedCostVnd: cost.costVnd,
      timestamp: energyRecord?.timestamp || telemetry?.timestamp || null,
    };
  });
}

/**
 * Calculate summary KPI metrics without double-counting gateway & fan meters or inventing trends.
 */
export function calculateEnergyKpis({
  deviceItems = [],
  barnHistories = [],
  tariff,
  rangeDays = 1,
  previousPeriodKwh = null,
}) {
  const supportedDevices = deviceItems.filter((d) => d.supportsPower);
  const validPowerDevices = deviceItems.filter((d) => d.currentPowerKw !== null);

  const totalCurrentPowerKw =
    validPowerDevices.length > 0
      ? Number(validPowerDevices.reduce((sum, d) => sum + d.currentPowerKw, 0).toFixed(2))
      : null;

  const allHistoryPoints = barnHistories.flatMap((h) => h.points || []);
  const historyStats = computePeakAndAvgPower(allHistoryPoints, 'powerKw');

  const historyEnergySum = allHistoryPoints.reduce((sum, pt) => {
    const val = toValidNumber(pt.energyKwh);
    return val !== null ? sum + val : sum;
  }, 0);

  const deviceEnergySum = deviceItems.reduce((sum, d) => sum + (d.energyKwh ?? 0), 0);
  const hasHistoryEnergy = allHistoryPoints.some((pt) => toValidNumber(pt.energyKwh) !== null);
  const hasDeviceEnergy = deviceItems.some((d) => d.energyKwh !== null);

  const totalEnergyKwh = hasHistoryEnergy
    ? Number(historyEnergySum.toFixed(2))
    : hasDeviceEnergy
      ? Number(deviceEnergySum.toFixed(2))
      : null;

  const cost = calculateElectricityCost(totalEnergyKwh, tariff);
  const avgDailyEnergyKwh =
    totalEnergyKwh !== null && rangeDays > 0
      ? Number((totalEnergyKwh / rangeDays).toFixed(2))
      : null;

  const peakPowerKw = historyStats.peakKw ?? (
    validPowerDevices.length > 0
      ? Math.max(...validPowerDevices.map((d) => d.currentPowerKw))
      : null
  );

  // Only compute comparison trend when valid previousPeriodKwh > 0 exists
  let trendPercent = null;
  if (
    totalEnergyKwh !== null &&
    typeof previousPeriodKwh === 'number' &&
    previousPeriodKwh > 0
  ) {
    trendPercent = Number((((totalEnergyKwh - previousPeriodKwh) / previousPeriodKwh) * 100).toFixed(1));
  }

  let latestValidTimestamp = null;
  let latestMs = null;
  for (const item of validPowerDevices) {
    const parsed = parseValidDate(item.timestamp);
    if (parsed && (latestMs === null || parsed.getTime() > latestMs)) {
      latestMs = parsed.getTime();
      latestValidTimestamp = item.timestamp;
    }
  }

  return {
    totalCurrentPowerKw,
    totalEnergyKwh,
    estimatedCostVnd: cost.costVnd,
    avgDailyEnergyKwh,
    peakPowerKw,
    validDeviceCount: validPowerDevices.length,
    supportedDeviceCount: supportedDevices.length,
    totalDeviceCount: deviceItems.length,
    incompleteCoverage: validPowerDevices.length < deviceItems.length,
    trendPercent,
    latestValidTimestamp,
  };
}

/**
 * Merge barn historical power (kW) or energy (kWh) series preserving missing-data gaps.
 */
export function mergeBarnEnergySeries(barnHistories = [], barns = [], valueKey = 'powerKw') {
  const byTimestamp = new Map();
  const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
  const series = barnHistories.map((entry, idx) => {
    const barn = barns.find((b) => b.id === entry.barnId);
    return {
      key: entry.barnId,
      label: barn ? barn.name : entry.barnId,
      color: colors[idx % colors.length],
      unit: valueKey === 'powerKw' ? 'kW' : 'kWh',
    };
  });

  for (const entry of barnHistories) {
    for (const pt of entry.points || []) {
      if (!pt.timestamp) continue;
      if (!byTimestamp.has(pt.timestamp)) {
        byTimestamp.set(pt.timestamp, { timestamp: pt.timestamp });
      }
      const row = byTimestamp.get(pt.timestamp);
      row[entry.barnId] = toValidNumber(pt[valueKey]);
    }
  }

  const data = Array.from(byTimestamp.values()).sort(
    (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
  );

  return { data, series };
}

/**
 * Aggregate barn histories into daily kWh totals for multi-day bar charts.
 */
export function aggregateDailyEnergyByBarn(barnHistories = [], barns = []) {
  const byDate = new Map();
  const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];

  const series = barnHistories.map((entry, idx) => {
    const barn = barns.find((b) => b.id === entry.barnId);
    return {
      key: entry.barnId,
      label: barn ? barn.name : entry.barnId,
      color: colors[idx % colors.length],
      unit: 'kWh',
    };
  });

  for (const entry of barnHistories) {
    for (const pt of entry.points || []) {
      if (!pt.timestamp) continue;
      const val = toValidNumber(pt.energyKwh);
      if (val === null) continue;
      const dateKey = pt.timestamp.slice(0, 10);
      if (!byDate.has(dateKey)) {
        byDate.set(dateKey, { label: dateKey });
      }
      const row = byDate.get(dateKey);
      row[entry.barnId] = Number(((row[entry.barnId] || 0) + val).toFixed(2));
    }
  }

  return {
    data: Array.from(byDate.values()).sort((a, b) => a.label.localeCompare(b.label)),
    series,
  };
}

/**
 * Build barn-level comparison metrics from histories and device items.
 */
export function buildBarnEnergyComparison({
  barns = [],
  deviceItems = [],
  barnHistories = [],
  tariff,
}) {
  const historyByBarn = new Map(barnHistories.map((h) => [h.barnId, h.points || []]));

  return barns.map((barn) => {
    const barnDevices = deviceItems.filter((d) => d.fan.barnId === barn.id);
    const validPower = barnDevices.filter((d) => d.currentPowerKw !== null);
    const points = historyByBarn.get(barn.id) || [];
    const powerStats = computePeakAndAvgPower(points, 'powerKw');

    const totalEnergyKwh =
      points.length > 0
        ? Number(points.reduce((s, p) => s + (toValidNumber(p.energyKwh) ?? 0), 0).toFixed(2))
        : barnDevices.some((d) => d.energyKwh !== null)
          ? Number(barnDevices.reduce((s, d) => s + (d.energyKwh ?? 0), 0).toFixed(2))
          : null;

    const operatingHours = barnDevices.reduce((s, d) => s + (d.operatingHours ?? 0), 0);
    const cost = calculateElectricityCost(totalEnergyKwh, tariff);

    return {
      barnId: barn.id,
      label: barn.name,
      totalEnergyKwh,
      avgPowerKw: powerStats.avgKw,
      peakPowerKw: powerStats.peakKw,
      operatingHours: Number(operatingHours.toFixed(1)),
      estimatedCostVnd: cost.costVnd,
      validDeviceCount: validPower.length,
      totalDeviceCount: barnDevices.length,
    };
  });
}

/**
 * Compute read-only operational efficiency metrics (never treats rated power as measured).
 */
export function calculateEfficiencyOverview({ deviceItems = [], totalEnergyKwh = null }) {
  const validDevices = deviceItems.filter((d) => d.currentPowerKw !== null);
  const runningHoursTotal = deviceItems.reduce((s, d) => s + (d.operatingHours ?? 0), 0);
  const ratedPowerSum = validDevices.reduce((s, d) => s + (d.ratedPowerKw ?? 0), 0);
  const actualPowerSum = validDevices.reduce((s, d) => s + d.currentPowerKw, 0);

  const avgPowerWhileOperatingKw =
    validDevices.length > 0 ? Number((actualPowerSum / validDevices.length).toFixed(2)) : null;

  const energyPerOperatingHourKwh =
    totalEnergyKwh !== null && runningHoursTotal > 0
      ? Number((totalEnergyKwh / runningHoursTotal).toFixed(3))
      : null;

  const ratedLoadPercent =
    ratedPowerSum > 0 && validDevices.length > 0
      ? Number(((actualPowerSum / ratedPowerSum) * 100).toFixed(1))
      : null;

  const validCoveragePercent =
    deviceItems.length > 0
      ? Number(((validDevices.length / deviceItems.length) * 100).toFixed(1))
      : 0;

  return {
    energyPerOperatingHourKwh,
    avgPowerWhileOperatingKw,
    totalOperatingHours: Number(runningHoursTotal.toFixed(1)),
    ratedLoadPercent,
    validCoveragePercent,
  };
}

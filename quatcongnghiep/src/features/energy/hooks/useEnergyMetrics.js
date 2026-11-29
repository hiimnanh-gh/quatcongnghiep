import { useMemo } from 'react';
import {
  aggregateDailyEnergyByBarn,
  buildBarnEnergyComparison,
  buildEnergyDeviceItems,
  calculateEfficiencyOverview,
  calculateEnergyKpis,
  mergeBarnEnergySeries,
} from '@/features/energy/utils/energyAggregations';

const RANGE_DAYS_MAP = { today: 1, '24h': 1, '7d': 7, '30d': 30 };

function computeRangeDays(timeRange, customRange) {
  if (timeRange === 'custom' && customRange?.from && customRange?.to) {
    const ms = Date.parse(customRange.to) - Date.parse(customRange.from);
    if (!Number.isNaN(ms) && ms >= 0) {
      return Math.max(1, Math.round(ms / (24 * 60 * 60 * 1000)) + 1);
    }
  }
  return RANGE_DAYS_MAP[timeRange] || 1;
}

/**
 * Derive memoized energy KPIs, device items, barn comparisons, chart series, and efficiency metrics.
 */
export function useEnergyMetrics({
  barns = [],
  fans = [],
  fanTelemetry = [],
  energyReadings = [],
  barnHistories = [],
  filters = {},
  tariff,
}) {
  const scopedBarns = useMemo(
    () => (filters.barnId ? barns.filter((b) => b.id === filters.barnId) : barns),
    [barns, filters.barnId]
  );

  const allDeviceItems = useMemo(
    () =>
      buildEnergyDeviceItems({
        fans,
        fanTelemetry,
        energyReadings,
        barns,
        tariff,
      }),
    [fans, fanTelemetry, energyReadings, barns, tariff]
  );

  const filteredDeviceItems = useMemo(() => {
    const q = (filters.search || '').trim().toLowerCase();
    return allDeviceItems.filter((item) => {
      if (filters.barnId && item.fan.barnId !== filters.barnId) return false;
      if (filters.fanId && item.fan.id !== filters.fanId) return false;
      if (q) {
        const hay = `${item.fan.id} ${item.fan.code} ${item.fan.name} ${item.barn?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allDeviceItems, filters.barnId, filters.fanId, filters.search]);

  const rangeDays = useMemo(
    () => computeRangeDays(filters.timeRange, filters.customRange),
    [filters.timeRange, filters.customRange]
  );

  const kpis = useMemo(
    () =>
      calculateEnergyKpis({
        deviceItems: filteredDeviceItems,
        barnHistories,
        tariff,
        rangeDays,
      }),
    [filteredDeviceItems, barnHistories, tariff, rangeDays]
  );

  const powerTrend = useMemo(
    () => mergeBarnEnergySeries(barnHistories, scopedBarns, 'powerKw'),
    [barnHistories, scopedBarns]
  );

  const energyHourlyTrend = useMemo(
    () => mergeBarnEnergySeries(barnHistories, scopedBarns, 'energyKwh'),
    [barnHistories, scopedBarns]
  );

  const dailyEnergyComparison = useMemo(
    () => aggregateDailyEnergyByBarn(barnHistories, scopedBarns),
    [barnHistories, scopedBarns]
  );

  const barnComparisons = useMemo(
    () =>
      buildBarnEnergyComparison({
        barns: scopedBarns,
        deviceItems: allDeviceItems,
        barnHistories,
        tariff,
      }),
    [scopedBarns, allDeviceItems, barnHistories, tariff]
  );

  const efficiency = useMemo(
    () =>
      calculateEfficiencyOverview({
        deviceItems: filteredDeviceItems,
        totalEnergyKwh: kpis.totalEnergyKwh,
      }),
    [filteredDeviceItems, kpis.totalEnergyKwh]
  );

  return {
    scopedBarns,
    allDeviceItems,
    filteredDeviceItems,
    kpis,
    powerTrend,
    energyHourlyTrend,
    dailyEnergyComparison,
    barnComparisons,
    efficiency,
  };
}

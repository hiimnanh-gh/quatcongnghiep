import { useMemo } from 'react';
import {
  buildBarnComparisonData,
  buildSensorItems,
  calculateEnvironmentKpis,
  calculateSensorAvailability,
  filterAndSortSensors,
  getLatestValidReadingTimestamp,
  selectEnvironmentAlerts,
} from '@/features/environment/utils/environmentSelectors';

/**
 * Derive all memoized environmental KPIs, sensor list, availability, and alert views
 * from raw TanStack Query responses without duplicating state.
 */
export function useEnvironmentMetrics({
  barns = [],
  sensors = [],
  readings = [],
  thresholds = [],
  alerts = [],
  filters = {},
}) {
  const barnIdsSet = useMemo(() => new Set(barns.map((b) => b.id)), [barns]);

  const scopedBarns = useMemo(
    () => (filters.barnId ? barns.filter((b) => b.id === filters.barnId) : barns),
    [barns, filters.barnId]
  );

  const scopedBarnIdsSet = useMemo(
    () => new Set(scopedBarns.map((b) => b.id)),
    [scopedBarns]
  );

  const farmSensors = useMemo(
    () => sensors.filter((s) => barnIdsSet.has(s.barnId)),
    [sensors, barnIdsSet]
  );

  const scopedSensors = useMemo(
    () => farmSensors.filter((s) => scopedBarnIdsSet.has(s.barnId)),
    [farmSensors, scopedBarnIdsSet]
  );

  const kpis = useMemo(
    () =>
      calculateEnvironmentKpis({
        sensors: scopedSensors,
        readings,
        thresholds,
        selectedBarnId: filters.barnId || '',
      }),
    [scopedSensors, readings, thresholds, filters.barnId]
  );

  const availability = useMemo(
    () => calculateSensorAvailability(scopedSensors, readings),
    [scopedSensors, readings]
  );

  const allSensorItems = useMemo(
    () => buildSensorItems(farmSensors, readings, barns, alerts),
    [farmSensors, readings, barns, alerts]
  );

  const filteredSensors = useMemo(
    () => filterAndSortSensors(allSensorItems, filters),
    [allSensorItems, filters]
  );

  const environmentalAlerts = useMemo(
    () => selectEnvironmentAlerts(alerts, scopedSensors, scopedBarnIdsSet),
    [alerts, scopedSensors, scopedBarnIdsSet]
  );

  const lastValidTimestamp = useMemo(
    () => getLatestValidReadingTimestamp(scopedSensors, readings),
    [scopedSensors, readings]
  );

  const getBarnComparison = useMemo(
    () => (mode) =>
      buildBarnComparisonData({
        barns,
        sensors: farmSensors,
        readings,
        thresholds,
        alerts,
        mode,
      }),
    [barns, farmSensors, readings, thresholds, alerts]
  );

  return {
    scopedBarns,
    farmSensors,
    scopedSensors,
    kpis,
    availability,
    allSensorItems,
    filteredSensors,
    environmentalAlerts,
    lastValidTimestamp,
    getBarnComparison,
  };
}

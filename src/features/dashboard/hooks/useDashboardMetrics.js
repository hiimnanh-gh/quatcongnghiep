import { useMemo } from 'react';
import {
  buildBarnOverviewItems,
  buildEnergyOverviewData,
  calculateDashboardKpis,
  categorizeFanStatuses,
  filterBarnsByFarmAndBarn,
  filterItemsByBarnIds,
  getLatestValidTimestamp,
  hasStaleOrOfflineDevices,
  selectRecentImportantAlerts,
} from '@/features/dashboard/utils/dashboardSelectors';

/**
 * Derive scoped KPIs, fan status distribution, barn cards, alerts, energy, and gateway summaries.
 */
export function useDashboardMetrics({ overview, farmId = '', barnId = '' }) {
  const farms = useMemo(() => overview.farmsQuery.data || [], [overview.farmsQuery.data]);
  const allBarns = useMemo(() => overview.barnsQuery.data || [], [overview.barnsQuery.data]);
  const allFans = useMemo(() => overview.fansQuery.data || [], [overview.fansQuery.data]);
  const allTelemetry = useMemo(
    () => overview.fanTelemetryQuery.data || [],
    [overview.fanTelemetryQuery.data]
  );
  const allSensors = useMemo(() => overview.sensorsQuery.data || [], [overview.sensorsQuery.data]);
  const allReadings = useMemo(
    () => overview.sensorReadingsQuery.data || [],
    [overview.sensorReadingsQuery.data]
  );
  const allGateways = useMemo(
    () => overview.gatewaysQuery.data || [],
    [overview.gatewaysQuery.data]
  );
  const allAlerts = useMemo(() => overview.alertsQuery.data || [], [overview.alertsQuery.data]);
  const energySummary = overview.energyQuery.data || null;
  const auditLogs = useMemo(
    () => overview.auditLogsQuery.data?.items || [],
    [overview.auditLogsQuery.data]
  );
  const automationRules = useMemo(
    () => overview.automationQuery.data?.rules || [],
    [overview.automationQuery.data]
  );

  return useMemo(() => {
    const selectedFarm = farms.find((farm) => farm.id === farmId) || farms[0] || null;
    const farmBarns = filterBarnsByFarmAndBarn(allBarns, farmId, '');
    const scopedBarns = filterBarnsByFarmAndBarn(allBarns, farmId, barnId);
    const scopedBarnIds = new Set(scopedBarns.map((b) => b.id));

    const scopedFans = filterItemsByBarnIds(allFans, scopedBarnIds);
    const scopedFanIds = new Set(scopedFans.map((f) => f.id));
    const scopedTelemetry = allTelemetry.filter((t) => scopedFanIds.has(t.fanId));

    const scopedSensors = filterItemsByBarnIds(allSensors, scopedBarnIds);
    const scopedSensorIds = new Set(scopedSensors.map((s) => s.id));
    const scopedReadings = allReadings.filter((r) => scopedSensorIds.has(r.sensorId));

    const scopedAlerts = filterItemsByBarnIds(allAlerts, scopedBarnIds);
    const scopedGatewayIds = new Set(scopedBarns.map((b) => b.gatewayId).filter(Boolean));
    const scopedGateways = allGateways.filter((gw) => scopedGatewayIds.has(gw.id));

    const kpis = calculateDashboardKpis({
      barns: scopedBarns,
      fans: scopedFans,
      fanTelemetry: scopedTelemetry,
      sensors: scopedSensors,
      sensorReadings: scopedReadings,
      energySummary,
      alerts: scopedAlerts,
    });

    const fanDistribution = categorizeFanStatuses(scopedFans, scopedTelemetry);

    const barnCards = buildBarnOverviewItems({
      barns: scopedBarns,
      gateways: scopedGateways,
      fans: scopedFans,
      fanTelemetry: scopedTelemetry,
      sensors: scopedSensors,
      sensorReadings: scopedReadings,
      alerts: scopedAlerts,
    });

    const recentAlerts = selectRecentImportantAlerts(scopedAlerts, 5);

    const energyOverview = buildEnergyOverviewData({
      barns: scopedBarns,
      fans: scopedFans,
      energySummary,
    });

    const gatewayItems = scopedGateways.map((gw) => {
      const associatedBarns = scopedBarns.filter((b) => b.gatewayId === gw.id);
      const associatedBarnIds = new Set(associatedBarns.map((b) => b.id));
      const connectedFansCount = scopedFans.filter((f) => associatedBarnIds.has(f.barnId)).length;
      const connectedSensorsCount = scopedSensors.filter((s) =>
        associatedBarnIds.has(s.barnId)
      ).length;

      return {
        gateway: gw,
        barns: associatedBarns,
        connectedFansCount,
        connectedSensorsCount,
        totalDevicesCount: connectedFansCount + connectedSensorsCount,
      };
    });

    const lastValidTimestamp = getLatestValidTimestamp({
      fanTelemetry: scopedTelemetry,
      sensorReadings: scopedReadings,
      gateways: scopedGateways,
    });

    const hasStaleData = hasStaleOrOfflineDevices({
      fanTelemetry: scopedTelemetry,
      sensorReadings: scopedReadings,
      gateways: scopedGateways,
    });

    return {
      farms,
      selectedFarm,
      farmBarns,
      scopedBarns,
      scopedBarnIds,
      scopedSensors,
      kpis,
      fanDistribution,
      barnCards,
      recentAlerts,
      recentActivities: auditLogs,
      energyOverview,
      gatewayItems,
      automationRules,
      lastValidTimestamp,
      hasStaleData,
    };
  }, [
    farms,
    allBarns,
    allFans,
    allTelemetry,
    allSensors,
    allReadings,
    allGateways,
    allAlerts,
    energySummary,
    auditLogs,
    automationRules,
    farmId,
    barnId,
  ]);
}

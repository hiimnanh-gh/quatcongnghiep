import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { alertService } from '@/features/alerts/services/alertService';
import { barnService } from '@/features/barns/services/barnService';
import { farmService } from '@/features/barns/services/farmService';
import {
  buildBarnManagementItems,
  calculateBarnSummaryMetrics,
  filterAndSortBarnItems,
} from '@/features/barns/utils/barnSelectors';
import {
  getLatestValidTimestamp,
  hasStaleOrOfflineDevices,
} from '@/features/dashboard/utils/dashboardSelectors';
import { sensorService } from '@/features/environment/services/sensorService';
import { fanService } from '@/features/fans/services/fanService';
import { gatewayService } from '@/services/gatewayService';
import { useFarmStore } from '@/stores/farmStore';

/**
 * Fetch and aggregate barn management data, summary KPIs, and filtered/sorted items.
 */
export function useBarnMetrics(filters = {}) {
  const queryClient = useQueryClient();
  const selectedFarmId = useFarmStore((state) => state.selectedFarmId);

  const farmsQuery = useQuery({
    queryKey: queryKeys.farms.all,
    queryFn: ({ signal }) => farmService.getFarms({ signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const barnsQuery = useQuery({
    queryKey: queryKeys.barns.list({ farmId: selectedFarmId || undefined }),
    queryFn: ({ signal }) =>
      barnService.getBarns({ farmId: selectedFarmId || undefined }, { signal }),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
  });

  const fansQuery = useQuery({
    queryKey: queryKeys.fans.all,
    queryFn: ({ signal }) => fanService.getFans({}, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const fanTelemetryQuery = useQuery({
    queryKey: queryKeys.fans.telemetry(),
    queryFn: ({ signal }) => fanService.getFanTelemetry({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const sensorsQuery = useQuery({
    queryKey: queryKeys.sensors.all,
    queryFn: ({ signal }) => sensorService.getSensors({}, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const sensorReadingsQuery = useQuery({
    queryKey: queryKeys.sensors.readings(),
    queryFn: ({ signal }) => sensorService.getSensorReadings({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const gatewaysQuery = useQuery({
    queryKey: queryKeys.gateways.all,
    queryFn: ({ signal }) => gatewayService.getGateways({ signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const alertsQuery = useQuery({
    queryKey: queryKeys.alerts.all,
    queryFn: ({ signal }) => alertService.getAlerts({}, { signal }),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const root = query.queryKey?.[0];
        return ['farms', 'barns', 'fans', 'sensors', 'gateways', 'alerts'].includes(root);
      },
    });
  }, [queryClient]);

  const barns = useMemo(() => barnsQuery.data || [], [barnsQuery.data]);
  const farms = useMemo(() => farmsQuery.data || [], [farmsQuery.data]);
  const fans = useMemo(() => fansQuery.data || [], [fansQuery.data]);
  const fanTelemetry = useMemo(() => fanTelemetryQuery.data || [], [fanTelemetryQuery.data]);
  const sensors = useMemo(() => sensorsQuery.data || [], [sensorsQuery.data]);
  const sensorReadings = useMemo(() => sensorReadingsQuery.data || [], [sensorReadingsQuery.data]);
  const gateways = useMemo(() => gatewaysQuery.data || [], [gatewaysQuery.data]);
  const alerts = useMemo(() => alertsQuery.data || [], [alertsQuery.data]);

  const derived = useMemo(() => {
    const selectedFarm = farms.find((farm) => farm.id === selectedFarmId) || farms[0] || null;
    const allItems = buildBarnManagementItems({
      barns,
      gateways,
      fans,
      fanTelemetry,
      sensors,
      sensorReadings,
      alerts,
    });
    const summary = calculateBarnSummaryMetrics(allItems);
    const filteredItems = filterAndSortBarnItems(allItems, filters);

    const scopedBarnIds = new Set(barns.map((b) => b.id));
    const scopedFanIds = new Set(fans.filter((f) => scopedBarnIds.has(f.barnId)).map((f) => f.id));
    const scopedSensorIds = new Set(
      sensors.filter((s) => scopedBarnIds.has(s.barnId)).map((s) => s.id)
    );
    const scopedGatewayIds = new Set(barns.map((b) => b.gatewayId).filter(Boolean));

    const scopedTelemetry = fanTelemetry.filter((t) => scopedFanIds.has(t.fanId));
    const scopedReadings = sensorReadings.filter((r) => scopedSensorIds.has(r.sensorId));
    const scopedGateways = gateways.filter((g) => scopedGatewayIds.has(g.id));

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
      selectedFarm,
      allItems,
      filteredItems,
      summary,
      lastValidTimestamp,
      hasStaleData,
    };
  }, [
    farms,
    selectedFarmId,
    barns,
    gateways,
    fans,
    fanTelemetry,
    sensors,
    sensorReadings,
    alerts,
    filters,
  ]);

  const hasPartialFailure =
    !barnsQuery.isError &&
    (fansQuery.isError ||
      fanTelemetryQuery.isError ||
      sensorsQuery.isError ||
      sensorReadingsQuery.isError ||
      gatewaysQuery.isError ||
      alertsQuery.isError);

  return {
    ...derived,
    selectedFarmId,
    barns,
    gateways,
    isInitialLoading: barnsQuery.isLoading && !barnsQuery.data,
    isBarnsError: barnsQuery.isError,
    barnsError: barnsQuery.error,
    hasPartialFailure,
    isRefreshing:
      barnsQuery.isFetching ||
      fansQuery.isFetching ||
      fanTelemetryQuery.isFetching ||
      sensorsQuery.isFetching ||
      sensorReadingsQuery.isFetching ||
      gatewaysQuery.isFetching ||
      alertsQuery.isFetching,
    refetchAll,
  };
}

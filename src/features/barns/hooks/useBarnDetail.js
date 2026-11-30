import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';
import { ALERT_STATUS } from '@/constants/alertStatus';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { alertService } from '@/features/alerts/services/alertService';
import { barnService } from '@/features/barns/services/barnService';
import {
  getLatestValidTimestamp,
  hasStaleOrOfflineDevices,
  isConfirmedRunningFan,
  isValidCurrentSensorReading,
} from '@/features/dashboard/utils/dashboardSelectors';
import { energyService } from '@/features/energy/services/energyService';
import { sensorService } from '@/features/environment/services/sensorService';
import { fanService } from '@/features/fans/services/fanService';
import { historyService } from '@/features/history/services/historyService';
import { gatewayService } from '@/services/gatewayService';
import { toValidNumber } from '@/utils/formatNumber';

export function useBarnDetail(barnId, options = {}) {
  return useQuery({
    queryKey: queryKeys.barns.detail(barnId),
    queryFn: ({ signal }) => barnService.getBarnById(barnId, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
    ...options,
  });
}

/**
 * Aggregate BarnDetailPage queries with independent section loading/errors and lazy tab fetching.
 */
export function useBarnDetailData(barnId, activeTab = 'overview') {
  const queryClient = useQueryClient();

  const barnQuery = useBarnDetail(barnId);

  const layoutQuery = useQuery({
    queryKey: queryKeys.barns.layout(barnId),
    queryFn: ({ signal }) => barnService.getBarnLayout(barnId, { signal }),
    enabled: Boolean(barnId) && Boolean(barnQuery.data),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
    retry: false,
  });

  const fansQuery = useQuery({
    queryKey: queryKeys.fans.list({ barnId }),
    queryFn: ({ signal }) => fanService.getFans({ barnId }, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const fanTelemetryQuery = useQuery({
    queryKey: queryKeys.fans.telemetry({ barnId }),
    queryFn: ({ signal }) => fanService.getFanTelemetry({ barnId }, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const sensorsQuery = useQuery({
    queryKey: queryKeys.sensors.list({ barnId }),
    queryFn: ({ signal }) => sensorService.getSensors({ barnId }, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
  });

  const sensorReadingsQuery = useQuery({
    queryKey: queryKeys.sensors.readings({ barnId }),
    queryFn: ({ signal }) => sensorService.getSensorReadings({ barnId }, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const gatewaysQuery = useQuery({
    queryKey: queryKeys.gateways.all,
    queryFn: ({ signal }) => gatewayService.getGateways({ signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const alertsQuery = useQuery({
    queryKey: queryKeys.alerts.list({ barnId }),
    queryFn: ({ signal }) => alertService.getAlerts({ barnId }, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.LIVE_TELEMETRY,
  });

  const energyQuery = useQuery({
    queryKey: queryKeys.energy.summary(barnId),
    queryFn: ({ signal }) => energyService.getEnergySummary(barnId, { signal }),
    enabled: Boolean(barnId),
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const auditLogsQuery = useQuery({
    queryKey: queryKeys.history.auditLogs({ page: 1, pageSize: 20, barnId }),
    queryFn: ({ signal }) => historyService.getAuditLogs({ page: 1, pageSize: 20 }, { signal }),
    enabled: Boolean(barnId) && activeTab === 'history',
    staleTime: QUERY_STALE_TIMES.HISTORICAL,
  });

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const root = query.queryKey?.[0];
        return ['barns', 'fans', 'sensors', 'gateways', 'alerts', 'energy', 'history'].includes(
          root
        );
      },
    });
  }, [queryClient]);

  const barn = barnQuery.data || null;
  const fans = useMemo(() => fansQuery.data || [], [fansQuery.data]);
  const fanTelemetry = useMemo(() => fanTelemetryQuery.data || [], [fanTelemetryQuery.data]);
  const sensors = useMemo(() => sensorsQuery.data || [], [sensorsQuery.data]);
  const sensorReadings = useMemo(() => sensorReadingsQuery.data || [], [sensorReadingsQuery.data]);
  const gateways = useMemo(() => gatewaysQuery.data || [], [gatewaysQuery.data]);
  const alerts = useMemo(() => alertsQuery.data || [], [alertsQuery.data]);
  const energySummary = energyQuery.data || null;

  const derived = useMemo(() => {
    const gateway = barn ? gateways.find((gw) => gw.id === barn.gatewayId) || null : null;
    const telemetryMap = new Map(fanTelemetry.map((item) => [item.fanId, item]));
    const readingMap = new Map(sensorReadings.map((item) => [item.sensorId, item]));

    const runningFans = fans.filter((fan) =>
      isConfirmedRunningFan(telemetryMap.get(fan.id))
    ).length;

    const tempSensor = sensors.find((s) => s.type === SENSOR_TYPE.TEMPERATURE) || null;
    const humSensor = sensors.find((s) => s.type === SENSOR_TYPE.HUMIDITY) || null;
    const tempReading = tempSensor ? readingMap.get(tempSensor.id) || null : null;
    const humReading = humSensor ? readingMap.get(humSensor.id) || null : null;

    const currentTemperature = isValidCurrentSensorReading(tempReading, tempSensor)
      ? toValidNumber(tempReading.value)
      : null;
    const currentHumidity = isValidCurrentSensorReading(humReading, humSensor)
      ? toValidNumber(humReading.value)
      : null;

    const onlineSensors = sensors.filter(
      (s) => s.connectionStatus === CONNECTION_STATUS.ONLINE
    ).length;

    const unresolvedAlerts = alerts.filter((a) => a.status !== ALERT_STATUS.RESOLVED);

    const hasPowerSupport =
      fans.some((fan) => fan.capabilities?.supportsPowerMeasurement === true) &&
      (energySummary?.readings?.length || 0) > 0;
    const currentPowerKw = hasPowerSupport ? toValidNumber(energySummary?.totalPowerKw) : null;

    const lastValidTimestamp = getLatestValidTimestamp({
      fanTelemetry,
      sensorReadings,
      gateways: gateway ? [gateway] : [],
    });

    const hasStaleData = hasStaleOrOfflineDevices({
      fanTelemetry,
      sensorReadings,
      gateways: gateway ? [gateway] : [],
    });

    const relatedDeviceIds = new Set([
      barnId,
      ...fans.map((f) => f.id),
      ...sensors.map((s) => s.id),
      ...(gateway ? [gateway.id] : []),
    ]);

    const barnAuditLogs = (auditLogsQuery.data?.items || []).filter(
      (entry) => relatedDeviceIds.has(entry.targetId) || entry.summary?.includes(barnId)
    );

    return {
      gateway,
      telemetryMap,
      readingMap,
      kpis: {
        currentTemperature,
        currentHumidity,
        runningFans,
        totalFans: fans.length,
        currentPowerKw,
        hasPowerSupport,
        unresolvedAlertCount: unresolvedAlerts.length,
        onlineSensors,
        totalSensors: sensors.length,
      },
      lastValidTimestamp,
      hasStaleData,
      barnAuditLogs,
    };
  }, [
    barn,
    barnId,
    fans,
    fanTelemetry,
    sensors,
    sensorReadings,
    gateways,
    alerts,
    energySummary,
    auditLogsQuery.data,
  ]);

  return {
    barn,
    layout: layoutQuery.data || null,
    layoutError: layoutQuery.isError ? layoutQuery.error : null,
    fans,
    fanTelemetry,
    sensors,
    sensorReadings,
    alerts,
    energySummary,
    ...derived,
    barnQuery,
    fansQuery,
    fanTelemetryQuery,
    sensorsQuery,
    sensorReadingsQuery,
    gatewaysQuery,
    alertsQuery,
    energyQuery,
    auditLogsQuery,
    isInitialLoading: barnQuery.isLoading && !barnQuery.data,
    isRefreshing:
      barnQuery.isFetching ||
      fansQuery.isFetching ||
      fanTelemetryQuery.isFetching ||
      sensorsQuery.isFetching ||
      sensorReadingsQuery.isFetching ||
      gatewaysQuery.isFetching ||
      alertsQuery.isFetching,
    refetchAll,
  };
}

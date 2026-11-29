import { useMemo } from 'react';
import { useAlerts } from '@/features/alerts/hooks/useAlerts';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { useSensorReadings } from '@/features/environment/hooks/useSensorReadings';
import { useSensors } from '@/features/environment/hooks/useSensors';
import { sensorService } from '@/features/environment/services/sensorService';
import { evaluateMeasurementStatus } from '@/features/environment/utils/measurementQuality';
import { useQuery } from '@tanstack/react-query';
import { QUERY_STALE_TIMES } from '@/config/queryClient';
import { queryKeys } from '@/config/queryKeys';

/**
 * Resolve complete context for a single sensor using shared TanStack Query caches.
 */
export function useSensorDetail(sensorId, { enabled = true } = {}) {
  const isEnabled = Boolean(sensorId) && enabled;

  const sensorsQuery = useSensors({}, { enabled: isEnabled });
  const readingsQuery = useSensorReadings({}, { enabled: isEnabled });
  const barnsQuery = useBarns({}, { enabled: isEnabled });
  const alertsQuery = useAlerts({}, { enabled: isEnabled });
  const thresholdsQuery = useQuery({
    queryKey: queryKeys.sensors.thresholds(),
    queryFn: ({ signal }) => sensorService.getEnvironmentThresholds({}, { signal }),
    staleTime: QUERY_STALE_TIMES.CONFIGURATION,
    enabled: isEnabled,
  });

  return useMemo(() => {
    const sensor = (sensorsQuery.data || []).find((s) => s.id === sensorId) || null;
    const reading = (readingsQuery.data || []).find((r) => r.sensorId === sensorId) || null;
    const barn = sensor ? (barnsQuery.data || []).find((b) => b.id === sensor.barnId) || null : null;
    const threshold = sensor
      ? (thresholdsQuery.data || []).find(
          (t) => t.barnId === sensor.barnId && t.sensorType === sensor.type
        ) || null
      : null;
    const relatedAlerts = sensor
      ? (alertsQuery.data || []).filter(
          (a) =>
            a.deviceId === sensor.id ||
            (a.barnId === sensor.barnId && a.category === 'environment')
        )
      : [];
    const measurement = evaluateMeasurementStatus(sensor, reading);

    return {
      sensor,
      reading,
      barn,
      threshold,
      relatedAlerts,
      measurement,
      isLoading:
        (sensorsQuery.isLoading && !sensorsQuery.data) ||
        (readingsQuery.isLoading && !readingsQuery.data),
      isError: sensorsQuery.isError || readingsQuery.isError,
    };
  }, [
    sensorId,
    sensorsQuery.data,
    sensorsQuery.isLoading,
    sensorsQuery.isError,
    readingsQuery.data,
    readingsQuery.isLoading,
    readingsQuery.isError,
    barnsQuery.data,
    thresholdsQuery.data,
    alertsQuery.data,
  ]);
}

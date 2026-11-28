import { useMemo } from 'react';

/**
 * Join barn layout coordinates with live fan telemetry, sensor readings, and gateway state.
 */
export function useBarnScada({
  layout,
  fans = [],
  fanTelemetry = [],
  sensors = [],
  sensorReadings = [],
  gateway = null,
}) {
  return useMemo(() => {
    if (!layout) {
      return {
        hasLayout: false,
        width: 1000,
        height: 500,
        dimensionsLabel: '',
        corridors: [],
        pens: [],
        intakes: [],
        scadaFans: [],
        scadaSensors: [],
        gateway,
      };
    }

    const fanMap = new Map(fans.map((f) => [f.id, f]));
    const telemetryMap = new Map(fanTelemetry.map((t) => [t.fanId, t]));
    const sensorMap = new Map(sensors.map((s) => [s.id, s]));
    const readingMap = new Map(sensorReadings.map((r) => [r.sensorId, r]));

    const scadaFans = (layout.fans || []).map((node) => ({
      ...node,
      fan: fanMap.get(node.deviceId) || null,
      telemetry: telemetryMap.get(node.deviceId) || null,
    }));

    const scadaSensors = (layout.sensors || []).map((node) => ({
      ...node,
      sensor: sensorMap.get(node.deviceId) || null,
      reading: readingMap.get(node.deviceId) || null,
    }));

    return {
      hasLayout: true,
      width: layout.coordinateSystem?.width || 1000,
      height: layout.coordinateSystem?.height || 500,
      dimensionsLabel: layout.dimensionsLabel || '',
      isFictionalDemo: Boolean(layout.isFictionalDemo),
      corridors: layout.corridors || [],
      pens: layout.pens || [],
      intakes: layout.intakes || [],
      scadaFans,
      scadaSensors,
      gateway,
    };
  }, [layout, fans, fanTelemetry, sensors, sensorReadings, gateway]);
}

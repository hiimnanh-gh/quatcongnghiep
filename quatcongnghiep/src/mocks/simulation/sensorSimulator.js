import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_TYPE } from '@/constants/sensorType';
import { clampNumber } from '@/mocks/simulation/simulationClock';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';

const SENSOR_BOUNDS = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: { min: 20, max: 40, delta: 0.4, decimals: 1 },
  [SENSOR_TYPE.HUMIDITY]: { min: 45, max: 95, delta: 1.2, decimals: 1 },
  [SENSOR_TYPE.AMMONIA]: { min: 2, max: 45, delta: 0.8, decimals: 1 },
  [SENSOR_TYPE.CO2]: { min: 400, max: 3500, delta: 45, decimals: 0 },
  [SENSOR_TYPE.AIRFLOW]: { min: 0.4, max: 4.5, delta: 0.15, decimals: 2 },
  [SENSOR_TYPE.STATIC_PRESSURE]: { min: 5, max: 55, delta: 1.5, decimals: 1 },
});

export function stepSensorSimulation(repo, clock, timestamp) {
  const events = [];
  const staleActive = isScenarioActive(repo, SIMULATION_SCENARIO.STALE_TELEMETRY);
  const sensorDisconnected = isScenarioActive(repo, SIMULATION_SCENARIO.SENSOR_DISCONNECTED);
  const invalidActive = isScenarioActive(repo, SIMULATION_SCENARIO.INVALID_MEASUREMENTS);

  if (staleActive) {
    return events;
  }

  repo.sensors.forEach((sensor) => {
    const readingIndex = repo.sensorReadings.findIndex((r) => r.sensorId === sensor.id);
    if (readingIndex === -1) return;

    const current = repo.sensorReadings[readingIndex];

    if (sensorDisconnected && sensor.id === 'SEN-A01') {
      const nextReading = {
        ...current,
        connectionStatus: CONNECTION_STATUS.OFFLINE,
        isValid: false,
      };
      repo.sensorReadings[readingIndex] = nextReading;
      events.push({
        eventId: `EVT-SEN-${clock.nextSequence()}`,
        eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
        entityId: sensor.id,
        timestamp,
        source: 'mock-simulation',
        sequence: clock.getSequence(),
        payload: { ...nextReading, barnId: sensor.barnId },
      });
      return;
    }

    if (sensor.connectionStatus === CONNECTION_STATUS.OFFLINE) {
      return;
    }

    const bounds = SENSOR_BOUNDS[sensor.type] || { min: 0, max: 100, delta: 0.5, decimals: 1 };
    const baseValue = typeof current.value === 'number' ? current.value : (bounds.min + bounds.max) / 2;
    const nextValue = clampNumber(
      baseValue + clock.nextSignedDelta(bounds.delta),
      bounds.min,
      bounds.max,
      bounds.decimals
    );

    const nextReading = {
      ...current,
      value: nextValue,
      connectionStatus: CONNECTION_STATUS.ONLINE,
      isValid: true,
      timestamp,
    };

    repo.sensorReadings[readingIndex] = nextReading;
    events.push({
      eventId: `EVT-SEN-${clock.nextSequence()}`,
      eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
      entityId: sensor.id,
      timestamp,
      source: 'mock-simulation',
      sequence: clock.getSequence(),
      payload: { ...nextReading, barnId: sensor.barnId },
    });
  });

  if (invalidActive) {
    // Intentionally emit a malformed event (missing timestamp/invalid eventType) to verify Zod rejection
    events.push({
      eventId: `EVT-INVALID-${clock.nextSequence()}`,
      eventType: 'UNKNOWN_INVALID_EVENT',
      entityId: 'SEN-A01',
      timestamp: 'not-a-valid-timestamp',
      source: 'mock-simulation',
      payload: { value: 'NaN' },
    });
  }

  return events;
}

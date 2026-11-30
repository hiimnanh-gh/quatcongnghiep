import { clampNumber } from '@/mocks/simulation/simulationClock';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';

export function stepEnergySimulation(repo, clock, timestamp, intervalMs = 4000) {
  const events = [];
  if (isScenarioActive(repo, SIMULATION_SCENARIO.STALE_TELEMETRY)) {
    return events;
  }

  const hoursDelta = intervalMs / 3_600_000;

  repo.energyReadings.forEach((reading, idx) => {
    const telemetry = repo.fanTelemetry.find((t) => t.fanId === reading.fanId);
    const powerKw =
      telemetry && typeof telemetry.power === 'number'
        ? clampNumber(telemetry.power, 0, 50, 2)
        : reading.powerKw;
    const energyKwh = clampNumber(reading.energyKwh + powerKw * hoursDelta, 0, 999999, 3);

    const nextReading = {
      ...reading,
      powerKw,
      energyKwh,
      timestamp,
    };
    repo.energyReadings[idx] = nextReading;

    events.push({
      eventId: `EVT-ENG-${clock.nextSequence()}`,
      eventType: REALTIME_EVENT_TYPE.ENERGY_READING_UPDATED,
      entityId: reading.id,
      timestamp,
      source: 'mock-simulation',
      sequence: clock.getSequence(),
      payload: nextReading,
    });
  });

  return events;
}

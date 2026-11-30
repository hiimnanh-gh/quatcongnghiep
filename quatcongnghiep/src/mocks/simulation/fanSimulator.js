import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { clampNumber } from '@/mocks/simulation/simulationClock';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';

export function stepFanSimulation(repo, clock, timestamp) {
  const events = [];
  const staleActive = isScenarioActive(repo, SIMULATION_SCENARIO.STALE_TELEMETRY);
  const faultActive = isScenarioActive(repo, SIMULATION_SCENARIO.FAN_FAULT);

  if (staleActive) {
    return events;
  }

  repo.fans.forEach((fan) => {
    const idx = repo.fanTelemetry.findIndex((t) => t.fanId === fan.id);
    if (idx === -1) return;

    const current = repo.fanTelemetry[idx];
    const caps = fan.capabilities || {};

    if (faultActive && fan.id === 'FAN-A02') {
      const statusChanged = current.actualOperatingState !== DEVICE_STATUS.FAULT;
      const nextTelemetry = {
        ...current,
        actualOperatingState: DEVICE_STATUS.FAULT,
        actualSpeed: 0,
        rpm: caps.supportsRpmMeasurement ? 0 : null,
        power: caps.supportsPowerMeasurement ? 0 : null,
        motorTemperature: caps.supportsMotorTemperature ? 68.5 : null,
        faultCode: 'E-OVERHEAT',
        timestamp,
      };
      repo.fanTelemetry[idx] = nextTelemetry;
      events.push({
        eventId: `EVT-FAN-${clock.nextSequence()}`,
        eventType: statusChanged
          ? REALTIME_EVENT_TYPE.FAN_STATUS_CHANGED
          : REALTIME_EVENT_TYPE.FAN_TELEMETRY_UPDATED,
        entityId: fan.id,
        timestamp,
        source: 'mock-simulation',
        sequence: clock.getSequence(),
        payload: { ...nextTelemetry, barnId: fan.barnId },
      });
      return;
    }

    if (current.connectionStatus === CONNECTION_STATUS.OFFLINE) {
      return;
    }

    const isRunning = current.actualOperatingState === DEVICE_STATUS.RUNNING;
    const speed = typeof current.actualSpeed === 'number' ? current.actualSpeed : 0;

    const nextRpm = caps.supportsRpmMeasurement
      ? isRunning
        ? clampNumber((speed / 100) * 1450 + clock.nextSignedDelta(18), 0, 1600, 0)
        : 0
      : null;

    const ratedKw = fan.ratedPower || 1.1;
    const nextPowerKw = caps.supportsPowerMeasurement
      ? isRunning
        ? clampNumber(ratedKw * (speed / 100) + clock.nextSignedDelta(0.03), 0, ratedKw * 1.15, 2)
        : 0
      : null;

    const nextMotorTemp = caps.supportsMotorTemperature
      ? isRunning
        ? clampNumber((current.motorTemperature ?? 42) + clock.nextSignedDelta(0.4), 32, 58, 1)
        : clampNumber((current.motorTemperature ?? 30) - 0.2, 24, 45, 1)
      : null;

    const nextRuntimeHours = caps.supportsRuntimeMeasurement && isRunning
      ? clampNumber((current.runtimeHours ?? 100) + 0.01, 0, 99999, 2)
      : current.runtimeHours;

    const nextTelemetry = {
      ...current,
      rpm: nextRpm,
      power: nextPowerKw,
      motorTemperature: nextMotorTemp,
      runtimeHours: nextRuntimeHours,
      timestamp,
    };

    repo.fanTelemetry[idx] = nextTelemetry;
    events.push({
      eventId: `EVT-FAN-${clock.nextSequence()}`,
      eventType: REALTIME_EVENT_TYPE.FAN_TELEMETRY_UPDATED,
      entityId: fan.id,
      timestamp,
      source: 'mock-simulation',
      sequence: clock.getSequence(),
      payload: { ...nextTelemetry, barnId: fan.barnId },
    });
  });

  return events;
}

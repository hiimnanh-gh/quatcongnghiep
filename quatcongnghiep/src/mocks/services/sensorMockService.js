import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { generateSensorHistory } from '@/mocks/generators/generateSensorHistory';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { isScenarioActive, SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { environmentThresholdSchema } from '@/schemas/environmentThreshold.schema';
import { sensorSchema } from '@/schemas/sensor.schema';
import { sensorReadingSchema } from '@/schemas/sensorReading.schema';
import { validateListResponse } from '@/services/api/responseValidator';

const HISTORY_PROFILE_BY_TYPE = Object.freeze({
  [SENSOR_TYPE.TEMPERATURE]: { baseValue: 28.5, amplitude: 2.2 },
  [SENSOR_TYPE.HUMIDITY]: { baseValue: 68.0, amplitude: 6.5 },
  [SENSOR_TYPE.AMMONIA]: { baseValue: 11.5, amplitude: 2.8 },
  [SENSOR_TYPE.CO2]: { baseValue: 1420, amplitude: 240 },
  [SENSOR_TYPE.AIR_VELOCITY]: { baseValue: 1.8, amplitude: 0.4 },
  [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: { baseValue: 18.0, amplitude: 4.0 },
});

function hashStringSeed(str = '') {
  let hash = 1042;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100000;
  }
  return hash;
}

export const sensorMockService = {
  getSensors(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const filtered = repo.sensors.filter((sensor) => {
        if (filters.barnId && sensor.barnId !== filters.barnId) return false;
        if (filters.type && sensor.type !== filters.type) return false;
        return true;
      });
      return validateListResponse(sensorSchema, filtered, 'sensorMockService.getSensors');
    }, options);
  },

  getSensorReadings(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      let list = repo.sensorReadings;
      if (filters.sensorId) {
        list = list.filter((item) => item.sensorId === filters.sensorId);
      }
      if (filters.barnId) {
        const barnSensorIds = new Set(
          repo.sensors.filter((s) => s.barnId === filters.barnId).map((s) => s.id)
        );
        list = list.filter((item) => barnSensorIds.has(item.sensorId));
      }
      return validateListResponse(sensorReadingSchema, list, 'sensorMockService.getSensorReadings');
    }, options);
  },

  getSensorHistory(sensorId, range = '24h', options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const sensor = repo.sensors.find((s) => s.id === sensorId);
      const reading = repo.sensorReadings.find((r) => r.sensorId === sensorId);
      const profile = HISTORY_PROFILE_BY_TYPE[sensor?.type] || { baseValue: 28.0, amplitude: 2.2 };
      const validReadingValue =
        reading?.quality === SENSOR_QUALITY.VALID &&
        typeof reading?.value === 'number' &&
        Number.isFinite(reading.value)
          ? reading.value
          : profile.baseValue;

      return generateSensorHistory({
        sensorId,
        range,
        from: options.from,
        to: options.to,
        baseValue: validReadingValue,
        amplitude: profile.amplitude,
        unit: sensor?.unit || '°C',
        seed: hashStringSeed(sensorId),
        includeSimulatedGaps: Boolean(
          options.includeSimulatedGaps ||
            sensor?.connectionStatus === CONNECTION_STATUS.OFFLINE ||
            isScenarioActive(repo, SIMULATION_SCENARIO.SENSOR_DISCONNECTED) ||
            isScenarioActive(repo, SIMULATION_SCENARIO.STALE_TELEMETRY) ||
            isScenarioActive(repo, SIMULATION_SCENARIO.GATEWAY_DISCONNECTED)
        ),
      });
    }, options);
  },

  getEnvironmentThresholds(filters = {}, options = {}) {
    return simulateMockRequest(() => {
      const repo = getMockRepository();
      const filtered = (repo.environmentThresholds || []).filter((item) => {
        if (filters.barnId && item.barnId !== filters.barnId) return false;
        if (filters.sensorType && item.sensorType !== filters.sensorType) return false;
        return true;
      });
      return validateListResponse(
        environmentThresholdSchema,
        filtered,
        'sensorMockService.getEnvironmentThresholds'
      );
    }, options);
  },
};

import { generateSensorHistory } from '@/mocks/generators/generateSensorHistory';
import { getMockRepository, simulateMockRequest } from '@/mocks/mockRepository';
import { sensorSchema } from '@/schemas/sensor.schema';
import { sensorReadingSchema } from '@/schemas/sensorReading.schema';
import { validateListResponse } from '@/services/api/responseValidator';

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
      return generateSensorHistory({
        sensorId,
        range,
        unit: sensor?.unit || '°C',
      });
    }, options);
  },
};

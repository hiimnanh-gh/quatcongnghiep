import { sensorMockService } from '@/mocks/services/sensorMockService';
import { sensorSchema } from '@/schemas/sensor.schema';
import { sensorReadingSchema } from '@/schemas/sensorReading.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realSensorService = {
  async getSensors(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.SENSORS, {
      params: filters,
      signal: options.signal,
    });
    return validateListResponse(sensorSchema, res.data, 'sensorService.getSensors');
  },
  async getSensorReadings(filters = {}, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.SENSOR_READINGS, {
      params: filters,
      signal: options.signal,
    });
    return validateListResponse(sensorReadingSchema, res.data, 'sensorService.getSensorReadings');
  },
  async getSensorHistory(sensorId, range = '24h', options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.SENSOR_HISTORY(sensorId), {
      params: { range },
      signal: options.signal,
    });
    return res.data;
  },
};

export const sensorService = selectService(sensorMockService, realSensorService);

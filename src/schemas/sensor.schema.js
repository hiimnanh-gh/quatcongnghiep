import { z } from 'zod';
import { CONNECTION_STATUS_VALUES } from '@/constants/connectionStatus';
import { MEASUREMENT_UNIT_VALUES } from '@/constants/measurementUnits';
import { SENSOR_CALIBRATION_VALUES, SENSOR_TYPE_VALUES } from '@/constants/sensorType';
import { entityIdSchema } from '@/schemas/common.schema';

export const sensorSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  name: z.string().trim().min(1),
  type: z.enum(SENSOR_TYPE_VALUES),
  unit: z.enum(MEASUREMENT_UNIT_VALUES),
  location: z.string().trim().min(1),
  connectionStatus: z.enum(CONNECTION_STATUS_VALUES),
  calibrationStatus: z.enum(SENSOR_CALIBRATION_VALUES),
});

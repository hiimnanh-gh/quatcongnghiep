import { z } from 'zod';
import { MEASUREMENT_UNIT_VALUES } from '@/constants/measurementUnits';
import { SENSOR_QUALITY_VALUES } from '@/constants/sensorType';
import { entityIdSchema, isoTimestampSchema, nullableFiniteNumber } from '@/schemas/common.schema';

export const sensorReadingSchema = z.object({
  sensorId: entityIdSchema,
  value: nullableFiniteNumber,
  unit: z.enum(MEASUREMENT_UNIT_VALUES),
  quality: z.enum(SENSOR_QUALITY_VALUES),
  timestamp: isoTimestampSchema.nullable(),
});

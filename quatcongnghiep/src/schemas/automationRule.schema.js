import { z } from 'zod';
import { MEASUREMENT_UNIT_VALUES } from '@/constants/measurementUnits';
import { SENSOR_TYPE_VALUES } from '@/constants/sensorType';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';

export const automationRuleSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  name: z.string().trim().min(1),
  enabled: z.boolean(),
  sensorType: z.enum(SENSOR_TYPE_VALUES),
  condition: z.enum(['gt', 'gte', 'lt', 'lte', 'between']),
  threshold: z.number(),
  hysteresis: z.number().nonnegative(),
  unit: z.enum(MEASUREMENT_UNIT_VALUES),
  targetFanIds: z.array(entityIdSchema).min(1),
  targetSpeed: z.number().min(0).max(100),
  isSimulatedConfig: z.boolean().default(true),
  updatedAt: isoTimestampSchema,
});

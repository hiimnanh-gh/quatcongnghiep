import { z } from 'zod';
import { GROWTH_STAGE_VALUES, LIVESTOCK_TYPE_VALUES } from '@/constants/livestockType';
import { MEASUREMENT_UNIT_VALUES } from '@/constants/measurementUnits';
import { SENSOR_TYPE_VALUES } from '@/constants/sensorType';
import { entityIdSchema, nullableFiniteNumber } from '@/schemas/common.schema';

export const environmentThresholdSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  sensorType: z.enum(SENSOR_TYPE_VALUES),
  livestockType: z.enum(LIVESTOCK_TYPE_VALUES),
  growthStage: z.enum(GROWTH_STAGE_VALUES),
  unit: z.enum(MEASUREMENT_UNIT_VALUES),
  acceptableMin: nullableFiniteNumber,
  acceptableMax: nullableFiniteNumber,
  warningLow: nullableFiniteNumber,
  warningHigh: nullableFiniteNumber,
  criticalLow: nullableFiniteNumber,
  criticalHigh: nullableFiniteNumber,
  policyName: z.string().trim().min(1),
  isSimulatedConfig: z.boolean().default(true),
});

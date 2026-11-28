import { z } from 'zod';
import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { entityIdSchema, isoTimestampSchema, nullableFiniteNumber } from '@/schemas/common.schema';

export const energyReadingSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  fanId: entityIdSchema.nullable(),
  powerKw: nullableFiniteNumber,
  energyKwh: nullableFiniteNumber,
  powerUnit: z.literal(MEASUREMENT_UNITS.KILOWATT),
  energyUnit: z.literal(MEASUREMENT_UNITS.KILOWATT_HOUR),
  timestamp: isoTimestampSchema,
});

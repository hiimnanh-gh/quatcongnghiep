import { z } from 'zod';
import { GROWTH_STAGE_VALUES, LIVESTOCK_TYPE_VALUES } from '@/constants/livestockType';
import { OPERATION_MODE_VALUES } from '@/constants/operationMode';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';

export const barnSchema = z.object({
  id: entityIdSchema,
  farmId: entityIdSchema,
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  livestockType: z.enum(LIVESTOCK_TYPE_VALUES),
  animalCount: z.number().int().nonnegative(),
  growthStage: z.enum(GROWTH_STAGE_VALUES),
  area: z.number().positive(),
  operationMode: z.enum(OPERATION_MODE_VALUES),
  gatewayId: entityIdSchema,
  createdAt: isoTimestampSchema,
  updatedAt: isoTimestampSchema,
});

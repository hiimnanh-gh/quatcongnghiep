import { z } from 'zod';
import { GROWTH_STAGE_VALUES, LIVESTOCK_TYPE_VALUES } from '@/constants/livestockType';

export const livestockSchema = z.object({
  type: z.enum(LIVESTOCK_TYPE_VALUES),
  animalCount: z.number().int().nonnegative(),
  growthStage: z.enum(GROWTH_STAGE_VALUES),
});

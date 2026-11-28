import { z } from 'zod';
import { entityIdSchema } from '@/schemas/common.schema';

export const ventilationStageSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  stageNumber: z.number().int().min(1).max(10),
  name: z.string().trim().min(1),
  minTemperature: z.number(),
  maxTemperature: z.number(),
  targetSpeed: z.number().min(0).max(100),
  activeFanIds: z.array(entityIdSchema),
  isSimulatedConfig: z.boolean().default(true),
});

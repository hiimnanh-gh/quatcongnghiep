import { z } from 'zod';
import { entityIdSchema } from '@/schemas/common.schema';

export const ventilationStageSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  stageNumber: z.number().int().min(1).max(10),
  name: z.string().trim().min(1),
  description: z.string().optional(),
  minTemperature: z.number(),
  maxTemperature: z.number(),
  releaseTemperature: z.number().nullable().optional(),
  targetSpeed: z.number().min(0).max(100),
  activeFanIds: z.array(entityIdSchema),
  priority: z.number().int().min(1).max(100).default(50),
  minRunningFansRequired: z.number().int().nonnegative().optional(),
  isSimulatedConfig: z.boolean().default(true),
});

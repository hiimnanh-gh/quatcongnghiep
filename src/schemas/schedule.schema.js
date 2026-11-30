import { z } from 'zod';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';

export const scheduleSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  name: z.string().trim().min(1),
  enabled: z.boolean(),
  scheduleType: z.enum(['daily', 'weekly']).default('weekly'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
  targetStageId: entityIdSchema.nullable().optional(),
  targetFanIds: z.array(entityIdSchema).min(1),
  targetSpeed: z.number().min(0).max(100),
  timezone: z.string().default('Asia/Ho_Chi_Minh'),
  isSimulatedConfig: z.boolean().default(true),
  updatedAt: isoTimestampSchema,
});

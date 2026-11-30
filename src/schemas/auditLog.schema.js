import { z } from 'zod';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';

export const auditLogSchema = z.object({
  id: entityIdSchema,
  actorId: entityIdSchema,
  actorName: z.string().trim().min(1),
  action: z.string().trim().min(1),
  targetType: z.enum(['fan', 'barn', 'automation', 'schedule', 'alert', 'user', 'system']),
  targetId: entityIdSchema,
  barnId: entityIdSchema.nullable().optional(),
  summary: z.string().trim().min(1),
  result: z.enum(['success', 'failed', 'blocked']).default('success'),
  beforeValue: z.string().nullable().optional(),
  afterValue: z.string().nullable().optional(),
  relatedCommandId: entityIdSchema.nullable().optional(),
  relatedAlertId: entityIdSchema.nullable().optional(),
  isSimulatedRecord: z.boolean().default(true),
  timestamp: isoTimestampSchema,
});

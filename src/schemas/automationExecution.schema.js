import { z } from 'zod';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';

export const automationExecutionSchema = z.object({
  id: entityIdSchema,
  ruleId: entityIdSchema,
  ruleName: z.string().trim().min(1),
  barnId: entityIdSchema,
  triggerSummary: z.string().trim().min(1),
  proposedAction: z.string().trim().min(1),
  executedAt: isoTimestampSchema,
  status: z.enum(['simulated_executed', 'blocked', 'failed', 'skipped']),
  blockReason: z.string().nullable().optional(),
  commandId: entityIdSchema.nullable().optional(),
  isSimulatedRecord: z.boolean().default(true),
});

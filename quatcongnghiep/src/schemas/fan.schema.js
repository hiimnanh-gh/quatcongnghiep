import { z } from 'zod';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';
import { fanCapabilitiesSchema } from '@/schemas/fanCapabilities.schema';

export const fanSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  manufacturer: z.string().trim().min(1),
  model: z.string().trim().min(1),
  ratedPower: z.number().positive(),
  ratedVoltage: z.number().positive(),
  description: z.string().trim().optional(),
  location: z.string().trim().optional(),
  capabilities: fanCapabilitiesSchema,
  createdAt: isoTimestampSchema,
});

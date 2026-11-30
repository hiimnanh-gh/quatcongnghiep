import { z } from 'zod';
import { entityIdSchema } from '@/schemas/common.schema';

export const farmSchema = z.object({
  id: entityIdSchema,
  name: z.string().trim().min(1),
  address: z.string().trim().min(1),
  timezone: z.string().trim().min(1),
  description: z.string().optional().default(''),
});

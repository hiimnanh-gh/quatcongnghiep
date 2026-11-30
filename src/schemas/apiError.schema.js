import { z } from 'zod';

export const apiErrorSchema = z.object({
  code: z.string().trim().min(1),
  message: z.string().trim().min(1),
  status: z.number().int().min(100).max(599).optional(),
  details: z.record(z.string(), z.unknown()).optional(),
  timestamp: z.string().optional(),
});

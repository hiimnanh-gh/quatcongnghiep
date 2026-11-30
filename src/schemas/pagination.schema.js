import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1).max(200),
  totalItems: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

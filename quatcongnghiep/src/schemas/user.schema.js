import { z } from 'zod';
import { PERMISSION_VALUES } from '@/constants/permissions';
import { USER_ROLE_VALUES } from '@/constants/userRole';
import { entityIdSchema } from '@/schemas/common.schema';

export const userSchema = z.object({
  id: entityIdSchema,
  username: z.string().trim().min(1).optional(),
  fullName: z.string().trim().min(1),
  email: z.string().email(),
  role: z.enum(USER_ROLE_VALUES),
  permissions: z.array(z.enum(PERMISSION_VALUES)),
  farmIds: z.array(entityIdSchema),
  isActive: z.boolean(),
  createdAt: z.string().optional(),
  lastLoginAt: z.string().nullable().optional(),
});

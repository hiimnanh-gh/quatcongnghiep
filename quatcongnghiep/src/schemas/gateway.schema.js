import { z } from 'zod';
import { CONNECTION_STATUS_VALUES } from '@/constants/connectionStatus';
import { entityIdSchema, nullableIsoTimestampSchema } from '@/schemas/common.schema';

export const gatewaySchema = z.object({
  id: entityIdSchema,
  name: z.string().trim().min(1),
  barnId: entityIdSchema.nullable().optional(),
  protocol: z.string().trim().min(1),
  firmwareVersion: z.string().trim().min(1),
  connectionStatus: z.enum(CONNECTION_STATUS_VALUES),
  lastHeartbeat: nullableIsoTimestampSchema,
  description: z.string().trim().optional(),
  deviceIds: z.array(entityIdSchema).optional(),
});

import { z } from 'zod';
import { CONNECTION_STATUS_VALUES } from '@/constants/connectionStatus';
import { entityIdSchema, nullableIsoTimestampSchema } from '@/schemas/common.schema';

export const gatewaySchema = z.object({
  id: entityIdSchema,
  name: z.string().trim().min(1),
  protocol: z.string().trim().min(1),
  firmwareVersion: z.string().trim().min(1),
  connectionStatus: z.enum(CONNECTION_STATUS_VALUES),
  lastHeartbeat: nullableIsoTimestampSchema,
});

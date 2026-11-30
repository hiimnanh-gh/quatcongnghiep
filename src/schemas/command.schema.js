import { z } from 'zod';
import { COMMAND_STATUS_VALUES } from '@/constants/commandStatus';
import { COMMAND_TYPE_VALUES } from '@/constants/commandType';
import {
  entityIdSchema,
  isoTimestampSchema,
  nullableIsoTimestampSchema,
} from '@/schemas/common.schema';

export const commandSchema = z.object({
  id: entityIdSchema,
  deviceId: entityIdSchema,
  commandType: z.enum(COMMAND_TYPE_VALUES),
  requestedValue: z.union([z.string(), z.number(), z.boolean(), z.null()]),
  status: z.enum(COMMAND_STATUS_VALUES),
  requestedBy: entityIdSchema,
  requestedAt: isoTimestampSchema,
  acknowledgedAt: nullableIsoTimestampSchema,
  confirmedAt: nullableIsoTimestampSchema,
  errorCode: z.string().nullable(),
  errorMessage: z.string().nullable(),
});

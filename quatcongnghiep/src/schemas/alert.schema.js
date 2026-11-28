import { z } from 'zod';
import { ALERT_SEVERITY_VALUES } from '@/constants/alertSeverity';
import { ALERT_STATUS_VALUES } from '@/constants/alertStatus';
import {
  entityIdSchema,
  isoTimestampSchema,
  nullableFiniteNumber,
  nullableIsoTimestampSchema,
} from '@/schemas/common.schema';

export const alertSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  deviceId: entityIdSchema.nullable(),
  severity: z.enum(ALERT_SEVERITY_VALUES),
  category: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  triggerValue: nullableFiniteNumber,
  threshold: nullableFiniteNumber,
  unit: z.string().nullable(),
  occurredAt: isoTimestampSchema,
  acknowledgedAt: nullableIsoTimestampSchema,
  resolvedAt: nullableIsoTimestampSchema,
  status: z.enum(ALERT_STATUS_VALUES),
});

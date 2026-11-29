import { z } from 'zod';
import { ALERT_SEVERITY_VALUES } from '@/constants/alertSeverity';
import { ALERT_STATUS_VALUES } from '@/constants/alertStatus';
import {
  entityIdSchema,
  isoTimestampSchema,
  nullableFiniteNumber,
  nullableIsoTimestampSchema,
} from '@/schemas/common.schema';

export const alertTimelineEventSchema = z.object({
  id: z.string().trim().min(1),
  type: z.string().trim().min(1),
  title: z.string().trim().min(1),
  actor: z.string().nullable().optional(),
  note: z.string().nullable().optional(),
  timestamp: isoTimestampSchema,
});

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
  measurementQuality: z.string().nullable().optional(),
  occurredAt: isoTimestampSchema,
  lastOccurredAt: nullableIsoTimestampSchema.optional(),
  acknowledgedAt: nullableIsoTimestampSchema,
  acknowledgedBy: z.string().nullable().optional(),
  acknowledgementNote: z.string().nullable().optional(),
  resolvedAt: nullableIsoTimestampSchema,
  updatedAt: nullableIsoTimestampSchema.optional(),
  status: z.enum(ALERT_STATUS_VALUES),
  timeline: z.array(alertTimelineEventSchema).optional(),
});

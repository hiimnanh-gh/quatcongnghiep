import { z } from 'zod';
import { isoTimestampSchema } from '@/schemas/common.schema';

/**
 * Proposed frontend real-time event types (pending backend confirmation).
 */
export const REALTIME_EVENT_TYPE = Object.freeze({
  FAN_TELEMETRY_UPDATED: 'FAN_TELEMETRY_UPDATED',
  FAN_STATUS_CHANGED: 'FAN_STATUS_CHANGED',
  SENSOR_READING_UPDATED: 'SENSOR_READING_UPDATED',
  GATEWAY_STATUS_CHANGED: 'GATEWAY_STATUS_CHANGED',
  COMMAND_STATUS_CHANGED: 'COMMAND_STATUS_CHANGED',
  ALERT_CREATED: 'ALERT_CREATED',
  ALERT_UPDATED: 'ALERT_UPDATED',
  ENERGY_READING_UPDATED: 'ENERGY_READING_UPDATED',
  AUTOMATION_EXECUTION_UPDATED: 'AUTOMATION_EXECUTION_UPDATED',
});

export const REALTIME_EVENT_TYPES = Object.values(REALTIME_EVENT_TYPE);

export const realtimeEventSchema = z.object({
  eventId: z.string().trim().min(1),
  eventType: z.enum(REALTIME_EVENT_TYPES),
  entityId: z.string().trim().min(1),
  timestamp: isoTimestampSchema,
  source: z.string().trim().min(1),
  sequence: z.number().int().nonnegative().optional(),
  version: z.union([z.number().int().nonnegative(), z.string().trim().min(1)]).optional(),
  payload: z.record(z.unknown()),
});

/**
 * Validate an incoming realtime event envelope with Zod.
 * Returns `{ success: true, data }` or `{ success: false, error }` without throwing.
 * @param {unknown} rawEvent
 */
export function validateRealtimeEvent(rawEvent) {
  return realtimeEventSchema.safeParse(rawEvent);
}

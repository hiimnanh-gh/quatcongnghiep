import { z } from 'zod';
import { MEASUREMENT_UNIT_VALUES } from '@/constants/measurementUnits';
import { SENSOR_TYPE_VALUES } from '@/constants/sensorType';
import { entityIdSchema, isoTimestampSchema } from '@/schemas/common.schema';

export const ruleConditionItemSchema = z.object({
  id: z.string().trim().min(1),
  sourceType: z.enum(['sensor', 'time']).default('sensor'),
  sensorType: z.enum(SENSOR_TYPE_VALUES).optional(),
  operator: z.enum(['gt', 'gte', 'lt', 'lte', 'eq', 'between']),
  value: z.number().optional(),
  valueMax: z.number().nullable().optional(),
  unit: z.enum(MEASUREMENT_UNIT_VALUES).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export const automationRuleSchema = z.object({
  id: entityIdSchema,
  barnId: entityIdSchema,
  name: z.string().trim().min(1),
  enabled: z.boolean(),
  isDraft: z.boolean().default(false),
  sensorType: z.enum(SENSOR_TYPE_VALUES),
  condition: z.enum(['gt', 'gte', 'lt', 'lte', 'eq', 'between']),
  threshold: z.number(),
  thresholdMax: z.number().nullable().optional(),
  hysteresis: z.number().nonnegative(),
  unit: z.enum(MEASUREMENT_UNIT_VALUES),
  logicOperator: z.enum(['AND', 'OR']).default('AND'),
  conditions: z.array(ruleConditionItemSchema).optional(),
  actionType: z.enum(['request_stage', 'request_speed', 'request_fan_op', 'notify']).default('request_speed'),
  targetStageId: entityIdSchema.nullable().optional(),
  targetFanIds: z.array(entityIdSchema).min(1),
  targetSpeed: z.number().min(0).max(100),
  targetFanOperation: z.enum(['start', 'stop']).optional(),
  notificationMessage: z.string().optional(),
  priority: z.number().int().min(1).max(100).default(50),
  activationDelaySeconds: z.number().int().nonnegative().default(30),
  deactivationDelaySeconds: z.number().int().nonnegative().default(60),
  minRunningSeconds: z.number().int().nonnegative().default(120),
  minStoppedSeconds: z.number().int().nonnegative().default(60),
  cooldownSeconds: z.number().int().nonnegative().default(180),
  isSimulatedConfig: z.boolean().default(true),
  lastExecutedAt: isoTimestampSchema.nullable().optional(),
  updatedAt: isoTimestampSchema,
});

import { z } from 'zod';
import { CONNECTION_STATUS_VALUES } from '@/constants/connectionStatus';
import { DEVICE_STATUS_VALUES } from '@/constants/deviceStatus';
import { OPERATION_MODE_VALUES } from '@/constants/operationMode';
import { entityIdSchema, isoTimestampSchema, nullableFiniteNumber } from '@/schemas/common.schema';

export const fanTelemetrySchema = z.object({
  fanId: entityIdSchema,
  actualOperatingState: z.enum(DEVICE_STATUS_VALUES),
  connectionStatus: z.enum(CONNECTION_STATUS_VALUES),
  actualSpeed: z.number().min(0).max(100).nullable(),
  requestedSpeed: z.number().min(0).max(100).nullable(),
  actualMode: z.enum(OPERATION_MODE_VALUES).nullable(),
  requestedMode: z.enum(OPERATION_MODE_VALUES).nullable(),
  rpm: nullableFiniteNumber,
  current: nullableFiniteNumber,
  voltage: nullableFiniteNumber,
  power: nullableFiniteNumber,
  motorTemperature: nullableFiniteNumber,
  operatingHours: nullableFiniteNumber,
  faultCode: z.string().nullable(),
  timestamp: isoTimestampSchema.nullable(),
});

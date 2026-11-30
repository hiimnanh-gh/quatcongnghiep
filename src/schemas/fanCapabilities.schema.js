import { z } from 'zod';

export const fanCapabilitiesSchema = z
  .object({
    supportsSpeedControl: z.boolean(),
    supportsRpmMeasurement: z.boolean(),
    supportsPowerMeasurement: z.boolean(),
    supportsMotorTemperature: z.boolean(),
    supportsRuntimeMeasurement: z.boolean(),
    minimumAllowedSpeed: z.number().min(0).max(100),
    maximumAllowedSpeed: z.number().min(0).max(100),
  })
  .refine((data) => data.minimumAllowedSpeed <= data.maximumAllowedSpeed, {
    message: 'minimumAllowedSpeed must be <= maximumAllowedSpeed',
  });

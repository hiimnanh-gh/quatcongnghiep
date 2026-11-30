import { z } from 'zod';
import { OPERATION_MODE } from '@/constants/operationMode';

/**
 * Validate requested fan speed against device capability limits.
 */
export function createSpeedCommandSchema(minSpeed = 20, maxSpeed = 100) {
  return z.object({
    speed: z.coerce
      .number({ error: 'Vui lòng nhập tốc độ hợp lệ.' })
      .int('Tốc độ phải là số nguyên.')
      .min(minSpeed, `Tốc độ tối thiểu cho quạt này là ${minSpeed}%.`)
      .max(maxSpeed, `Tốc độ tối đa cho quạt này là ${maxSpeed}%.`),
  });
}

/**
 * Validate remote mode transition (AUTO <-> REMOTE only; LOCAL cannot be requested remotely).
 */
export const modeCommandSchema = z.object({
  mode: z.enum([OPERATION_MODE.AUTO, OPERATION_MODE.REMOTE], {
    error: 'Chỉ hỗ trợ chuyển đổi giữa Tự động (AUTO) và Điều khiển từ xa (REMOTE).',
  }),
});

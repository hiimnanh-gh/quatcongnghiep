import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_NAME: z.string().default('AgriVent IoT'),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_API_BASE_URL: z.string().default('http://localhost:8080/api/v1'),
  VITE_WS_URL: z.string().default('ws://localhost:8080/ws'),
  VITE_USE_MOCK_DATA: z
    .string()
    .optional()
    .transform((value) => value !== 'false'),
});

/**
 * Validate raw environment variables with Zod.
 * Defaults VITE_USE_MOCK_DATA to true when omitted in local development.
 * @param {Record<string, unknown>} rawEnv
 */
export function parseEnvConfig(rawEnv = {}) {
  const parsed = envSchema.safeParse({
    VITE_APP_NAME: rawEnv.VITE_APP_NAME || undefined,
    VITE_APP_ENV: rawEnv.VITE_APP_ENV || undefined,
    VITE_API_BASE_URL: rawEnv.VITE_API_BASE_URL || undefined,
    VITE_WS_URL: rawEnv.VITE_WS_URL || undefined,
    VITE_USE_MOCK_DATA: rawEnv.VITE_USE_MOCK_DATA,
  });

  if (parsed.success) {
    return parsed.data;
  }

  return {
    VITE_APP_NAME: 'AgriVent IoT',
    VITE_APP_ENV: 'development',
    VITE_API_BASE_URL: 'http://localhost:8080/api/v1',
    VITE_WS_URL: 'ws://localhost:8080/ws',
    VITE_USE_MOCK_DATA: true,
  };
}

export const envConfig = parseEnvConfig(import.meta.env);

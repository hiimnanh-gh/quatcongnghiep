import { z } from 'zod';
import { AppApiError } from '@/services/api/apiError';

/**
 * Validate a single response payload using a Zod schema.
 * @template T
 * @param {import('zod').ZodType<T>} schema
 * @param {unknown} data
 * @param {string} [contextLabel]
 * @returns {T}
 */
export function validateResponse(schema, data, contextLabel = 'API') {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new AppApiError({
      code: 'SCHEMA_VALIDATION_ERROR',
      message: `Dữ liệu phản hồi từ ${contextLabel} không đúng định dạng.`,
      details: { issues: parsed.error.issues },
    });
  }
  return parsed.data;
}

/**
 * Validate an array response payload using an item Zod schema.
 * @template T
 * @param {import('zod').ZodType<T>} itemSchema
 * @param {unknown} items
 * @param {string} [contextLabel]
 * @returns {T[]}
 */
export function validateListResponse(itemSchema, items, contextLabel = 'API') {
  return validateResponse(z.array(itemSchema), items, contextLabel);
}

import { z } from 'zod';

export const entityIdSchema = z.string().trim().min(2).max(64);
export const isoTimestampSchema = z.iso.datetime({ offset: true });
export const nullableIsoTimestampSchema = isoTimestampSchema.nullable();
export const nullableFiniteNumber = z.number().finite().nullable();

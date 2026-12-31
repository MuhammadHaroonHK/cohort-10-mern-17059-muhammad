import { z, type ZodType } from 'zod';
import type { ValidationErrorDetail } from '../types/api.js';
import { fieldValidationError, validationError } from '../utils/http-errors.js';

export function parseBody<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input === undefined ? {} : input);

  if (!result.success) {
    const details: ValidationErrorDetail[] = result.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join('.') : 'body',
      message: issue.message,
    }));

    throw validationError(details);
  }

  return result.data;
}

export function parseUuidId(input: unknown, label: string): string {
  const message = `Enter a valid ${label} ID.`;
  const result = z.uuid({ error: message }).safeParse(input);

  if (!result.success) {
    throw fieldValidationError('id', message);
  }

  return result.data;
}

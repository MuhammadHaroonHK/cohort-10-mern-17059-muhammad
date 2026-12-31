import { ApiError } from './api-error';

interface ErrorDetail {
  field?: string;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readErrorDetail(value: unknown): ErrorDetail | null {
  if (!isRecord(value) || typeof value.message !== 'string') {
    return null;
  }

  return {
    field: typeof value.field === 'string' ? value.field : undefined,
    message: value.message,
  };
}

export function getApiFirstDetailMessage(error: unknown): string | undefined {
  if (!(error instanceof ApiError)) {
    return undefined;
  }

  for (const detail of error.details) {
    const parsed = readErrorDetail(detail);

    if (parsed !== null) {
      return parsed.message;
    }
  }

  return undefined;
}

export function getApiFieldError(error: unknown, field: string): string | undefined {
  if (!(error instanceof ApiError)) {
    return undefined;
  }

  for (const detail of error.details) {
    const parsed = readErrorDetail(detail);

    if (parsed?.field === field) {
      return parsed.message;
    }
  }

  return undefined;
}

export function getApiFieldErrors<TField extends string>(
  error: unknown,
  allowedFields: readonly TField[],
): Partial<Record<TField, string>> {
  if (!(error instanceof ApiError)) {
    return {};
  }

  const allowed = new Set<string>(allowedFields);
  const errors: Partial<Record<TField, string>> = {};

  for (const detail of error.details) {
    const parsed = readErrorDetail(detail);

    if (parsed?.field !== undefined && allowed.has(parsed.field)) {
      errors[parsed.field as TField] = parsed.message;
    }
  }

  return errors;
}

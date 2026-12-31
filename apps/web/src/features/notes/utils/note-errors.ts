import { ApiError, getApiFieldError, getApiFirstDetailMessage } from '../../../lib/api';

export function getNoteErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!(error instanceof ApiError)) {
    return fallback;
  }

  switch (error.code) {
    case 'NETWORK_ERROR':
      return error.message;
    case 'NOT_FOUND':
      return 'This note could not be found. It may have been deleted.';
    case 'PAYLOAD_TOO_LARGE':
      return 'This note is too large to save. Try shortening its content.';
    case 'VALIDATION_ERROR':
      return getApiFirstDetailMessage(error) ?? error.message;
    default:
      return error.status >= 500
        ? 'The server could not complete the request. Please try again shortly.'
        : error.message;
  }
}

export function getNoteFieldError(error: unknown, field: string): string | undefined {
  return getApiFieldError(error, field);
}

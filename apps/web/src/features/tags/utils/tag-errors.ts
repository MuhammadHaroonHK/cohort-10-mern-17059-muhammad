import { ApiError, getApiFieldError, getApiFirstDetailMessage } from '../../../lib/api';

export function getTagErrorMessage(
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
      return 'This tag could not be found. It may have been deleted.';
    case 'TAG_ALREADY_EXISTS':
      return 'A tag with that name already exists.';
    case 'VALIDATION_ERROR':
      return getApiFirstDetailMessage(error) ?? error.message;
    default:
      return error.status >= 500
        ? 'The server could not complete the request. Please try again shortly.'
        : error.message;
  }
}

export function getTagFieldError(error: unknown, field: string): string | undefined {
  return getApiFieldError(error, field);
}

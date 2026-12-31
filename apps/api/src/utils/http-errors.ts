import type { ValidationErrorDetail } from '../types/api.js';
import { AppError } from './app-error.js';

export function validationError(
  details: ValidationErrorDetail[],
  message = 'Please check the submitted information.',
): AppError {
  return new AppError(400, 'VALIDATION_ERROR', message, details);
}

export function fieldValidationError(field: string, message: string): AppError {
  return validationError([{ field, message }]);
}

export function unauthenticatedError(): AppError {
  return new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
}

export function forbiddenOriginError(): AppError {
  return new AppError(403, 'FORBIDDEN', 'This request is not allowed.');
}

export function notFoundError(): AppError {
  return new AppError(404, 'NOT_FOUND', 'The requested resource was not found.');
}

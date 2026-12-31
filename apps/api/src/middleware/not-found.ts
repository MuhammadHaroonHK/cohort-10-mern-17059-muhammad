import type { RequestHandler } from 'express';
import { notFoundError } from '../utils/http-errors.js';

export const notFoundHandler: RequestHandler = (_request, _response, next) => {
  next(notFoundError());
};

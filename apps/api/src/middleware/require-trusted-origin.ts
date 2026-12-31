import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { forbiddenOriginError } from '../utils/http-errors.js';

export const requireTrustedOrigin: RequestHandler = (request, _response, next) => {
  const origin = request.get('origin');

  if (origin === undefined || origin !== env.FRONTEND_ORIGIN) {
    next(forbiddenOriginError());
    return;
  }

  next();
};

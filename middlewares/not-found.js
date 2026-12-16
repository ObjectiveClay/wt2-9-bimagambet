import { NotFoundError } from '../lib/errors.js';

export function notFound(req, res, next) {
  next(new NotFoundError(`${req.method} ${req.originalUrl} was not found`));
}

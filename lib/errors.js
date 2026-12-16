// Domain errors. They carry no HTTP status: the error handler maps names to statuses.
export class ValidationError extends Error {
  constructor(message = 'Validation failed', details = {}) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message = 'Conflict', details = {}) {
    super(message);
    this.name = 'ConflictError';
    this.details = details;
  }
}

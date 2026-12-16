const STATUS = { ValidationError: 400, NotFoundError: 404, ConflictError: 409 };
const NAME = { 400: 'ValidationError', 404: 'NotFound', 409: 'Conflict' };

// Four parameters: this is how Express recognises an error handler
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // body-parser errors carry their own 4xx status
  let status = STATUS[err.name] ?? (err.status >= 400 && err.status < 500 ? err.status : 500);
  let message = err.message;

  if (status === 500) {
    console.error(err.stack);
    message = 'Something went wrong on the server';
  }

  const details = err.details ?? {};
  const isApi = req.originalUrl.startsWith('/api/');

  if (isApi) {
    return res.status(status).json({
      error: NAME[status] ?? (status === 500 ? 'InternalError' : 'BadRequest'),
      message,
      ...(Object.keys(details).length ? { details } : {}),
    });
  }

  // Show the form again with messages and entered values
  if (res.locals.formView && (status === 400 || status === 409)) {
    const item = res.locals.item;
    return res.status(status).render(res.locals.formView, {
      title: item ? 'Edit pet' : 'New pet',
      pet: { ...item, ...req.body, id: item?.id },
      errors: Object.keys(details).length ? details : { form: message },
      isEdit: Boolean(item),
    });
  }

  res.status(status).render('error', { title: `Error ${status}`, status, message, details });
}

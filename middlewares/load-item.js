import * as pets from '../services/pets.service.js';

// Finds the pet by :id. A missing pet throws NotFoundError, which Express 5 sends to the error handler.
export async function loadItem(req, res, next) {
  const pet = await pets.getById(req.params.id);
  req.item = pet;
  res.locals.item = pet;
  next();
}

// Marks a route as a form page: after 400 or 409 the error handler shows this view again
export const formView = (view) => (req, res, next) => {
  res.locals.formView = view;
  next();
};

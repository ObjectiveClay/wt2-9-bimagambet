import * as pets from '../services/pets.service.js';

// ---- HTML pages ----
export async function list(req, res) {
  const items = await pets.list(req.validated);
  res.render('pets/list', { title: 'Pets', pets: items, query: req.validated });
}

export function newForm(req, res) {
  res.render('pets/form', { title: 'New pet', pet: { status: 'available' }, errors: {}, isEdit: false });
}

export async function create(req, res) {
  const pet = await pets.create(req.validated);
  res.redirect(303, `/pets/${pet.id}?msg=created`);
}

export function show(req, res) {
  res.render('pets/show', { title: req.item.name, pet: req.item });
}

export function editForm(req, res) {
  res.render('pets/form', { title: 'Edit pet', pet: req.item, errors: {}, isEdit: true });
}

export async function update(req, res) {
  await pets.update(req.item.id, req.validated);
  res.redirect(303, `/pets/${req.item.id}?msg=updated`);
}

export async function remove(req, res) {
  await pets.remove(req.item.id);
  res.redirect(303, '/pets?msg=deleted');
}

// ---- JSON endpoints (same service, other response format) ----
export async function apiList(req, res) {
  res.json(await pets.list(req.validated));
}

export function apiShow(req, res) {
  res.json(req.item);
}

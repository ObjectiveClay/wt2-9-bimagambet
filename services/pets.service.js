import * as repository from '../models/pets.repository.js';
import { NotFoundError, ConflictError } from '../lib/errors.js';

export async function list({ q, species, status, sort = 'name', order = 'asc' } = {}) {
  let pets = await repository.findAll();

  if (q) {
    const needle = q.toLowerCase();
    pets = pets.filter((pet) =>
      [pet.name, pet.breed, pet.notes].some((text) => (text ?? '').toLowerCase().includes(needle)));
  }
  if (species) pets = pets.filter((pet) => pet.species === species);
  if (status) pets = pets.filter((pet) => pet.status === status);

  const direction = order === 'desc' ? -1 : 1;
  return [...pets].sort((a, b) => {
    const x = a[sort];
    const y = b[sort];
    const result = typeof x === 'number' ? x - y : String(x).localeCompare(String(y));
    return result * direction;
  });
}

export async function getById(id) {
  const pet = await repository.findById(id);
  if (!pet) throw new NotFoundError('Pet not found');
  return pet;
}

export const create = (data) => repository.create(data);

export async function update(id, data) {
  const current = await getById(id);

  // Business rule: an adopted pet cannot go back to available or reserved
  if (current.status === 'adopted' && data.status !== 'adopted') {
    const message = 'An adopted pet cannot return to available or reserved';
    throw new ConflictError(message, { status: message });
  }
  return repository.update(id, data);
}

export async function remove(id) {
  await getById(id);
  await repository.remove(id);
}

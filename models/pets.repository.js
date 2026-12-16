import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_FILE = fileURLToPath(new URL('../data/pets.json', import.meta.url));
const file = () => process.env.PETS_FILE || DEFAULT_FILE;

async function readAll() {
  try {
    const data = JSON.parse(await readFile(file(), 'utf8'));
    if (!Array.isArray(data)) throw new Error('pets.json is not an array');
    return data;
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err; // corrupted file -> error handler -> 500
  }
}

async function writeAll(pets) {
  await mkdir(dirname(file()), { recursive: true });
  await writeFile(file(), JSON.stringify(pets, null, 2));
}

// Writes run one after another so parallel requests do not lose data
let queue = Promise.resolve();
function enqueue(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

export const findAll = () => readAll();

export async function findById(id) {
  return (await readAll()).find((pet) => pet.id === id) ?? null;
}

export const create = (data) =>
  enqueue(async () => {
    const pets = await readAll();
    const now = new Date().toISOString();
    const pet = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
    await writeAll([...pets, pet]);
    return pet;
  });

export const update = (id, data) =>
  enqueue(async () => {
    const pets = await readAll();
    const index = pets.findIndex((pet) => pet.id === id);
    if (index === -1) return null;
    pets[index] = { ...pets[index], ...data, id, updatedAt: new Date().toISOString() };
    await writeAll(pets);
    return pets[index];
  });

export const remove = (id) =>
  enqueue(async () => {
    const pets = await readAll();
    const rest = pets.filter((pet) => pet.id !== id);
    await writeAll(rest);
    return rest.length !== pets.length;
  });

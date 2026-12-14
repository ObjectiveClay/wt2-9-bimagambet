import { mkdir, readFile, writeFile } from 'node:fs/promises';

const DIR = new URL('../data/', import.meta.url);
const FILE = new URL('history.json', DIR);

export async function readHistory() {
  try {
    const data = JSON.parse(await readFile(FILE, 'utf8'));
    if (!Array.isArray(data)) throw new Error('history.json is not an array');
    return data;
  } catch (err) {
    if (err.code === 'ENOENT') return []; // нет файла
    throw err; // битый файл
  }
}

async function save(history) {
  await mkdir(DIR, { recursive: true });
  await writeFile(FILE, JSON.stringify(history, null, 2));
}

// Запист идет последовательно
let queue = Promise.resolve();
function enqueue(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

export const addRecord = (record) =>
  enqueue(async () => save([...(await readHistory()), record]));

export const clearHistory = () => enqueue(() => save([]));

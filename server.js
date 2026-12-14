import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { calculate } from './lib/calculator.js';
import { validate } from './lib/validate.js';
import { readHistory, addRecord, clearHistory } from './lib/storage.js';
import { send, sendHtml, sendJson, readBody, parseQuery } from './lib/http-utils.js';
import { formPage, resultPage, aboutPage, messagePage } from './lib/pages.js';

async function calculateAndSave(values) {
  const result = calculate(values);
  const createdAt = new Date().toISOString();
  await addRecord({ id: randomUUID(), input: values, result, createdAt });
  return { result, createdAt };
}

async function showForm(req, res) {
  sendHtml(res, 200, await formPage());
}

async function showStyle(req, res) {
  const css = await readFile(new URL('./public/style.css', import.meta.url), 'utf8');
  send(res, 200, 'text/css; charset=utf-8', css);
}

async function calculateForm(req, res) {
  const input = parseQuery(new URLSearchParams(await readBody(req)));
  const { ok, values, errors } = validate(input);
  if (!ok) return sendHtml(res, 400, await formPage(input, errors));

  const { result } = await calculateAndSave(values);
  const last = (await readHistory()).slice(-10).reverse();
  sendHtml(res, 200, resultPage(values, result, last));
}

async function calculateApi(req, res, url) {
  const { ok, values, errors } = validate(parseQuery(url.searchParams));
  if (!ok) return sendJson(res, 400, { error: 'ValidationError', details: errors });

  const { result, createdAt } = await calculateAndSave(values);
  const rounded = {
    ...result,
    humanAge: Math.round(result.humanAge * 10) / 10,
    dailyFoodG: Math.round(result.dailyFoodG * 10) / 10,
  };
  sendJson(res, 200, { input: values, result: rounded, calculatedAt: createdAt });
}

async function getHistory(req, res, url) {
  const raw = url.searchParams.get('limit') ?? '20';
  const limit = Number(raw);
  if (!/^\d+$/.test(raw) || limit < 1 || limit > 100) {
    return sendJson(res, 400, {
      error: 'ValidationError',
      details: { limit: 'Limit must be an integer from 1 to 100' },
    });
  }
  sendJson(res, 200, (await readHistory()).reverse().slice(0, limit));
}

async function getHistoryCsv(req, res) {
  const header = 'id,createdAt,species,age,weight,size,humanAge,lifeStage,dailyFoodG';
  const rows = (await readHistory()).reverse().map(({ id, createdAt, input, result }) =>
    [id, createdAt, input.species, input.age, input.weight, input.size ?? '',
      result.humanAge, result.lifeStage, result.dailyFoodG].join(','));
  send(res, 200, 'text/csv; charset=utf-8', [header, ...rows].join('\n'), {
    'Content-Disposition': 'attachment; filename="history.csv"',
  });
}

async function deleteHistory(req, res) {
  await clearHistory();
  res.writeHead(204);
  res.end();
}

async function showAbout(req, res) {
  sendHtml(res, 200, aboutPage());
}

const routes = new Map([
  ['GET /', showForm],
  ['GET /style.css', showStyle],
  ['POST /calculate', calculateForm],
  ['GET /api/calculate', calculateApi],
  ['GET /api/history', getHistory],
  ['DELETE /api/history', deleteHistory],
  ['GET /api/history.csv', getHistoryCsv],
  ['GET /about', showAbout],
]);

function sendError(res, status, path, message, headers = {}) {
  if (path.startsWith('/api/')) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
    return res.end(JSON.stringify({ error: message }));
  }
  sendHtml(res, status, messagePage(String(status), message), headers);
}

const server = http.createServer(async (req, res) => {
  const start = performance.now();
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
  });

  let path = req.url;
  try {
    const url = new URL(req.url, 'http://localhost');
    path = url.pathname;

    const handler = routes.get(`${req.method} ${path}`);
    if (handler) return await handler(req, res, url);

    const allowed = [...routes.keys()]
      .filter((key) => key.split(' ')[1] === path)
      .map((key) => key.split(' ')[0]);
    if (allowed.length) {
      return sendError(res, 405, path, 'Method Not Allowed', { Allow: allowed.join(', ') });
    }
    sendError(res, 404, path, 'Not Found');
  } catch (err) {
    if (res.headersSent) return res.end();
    if (err.status === 413) {
      return sendError(res, 413, path, 'Payload Too Large', { Connection: 'close' });
    }
    console.error(err);
    sendError(res, 500, path, 'Internal Server Error');
  }
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`http://localhost:${port}`));

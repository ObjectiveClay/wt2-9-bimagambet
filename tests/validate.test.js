import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../middlewares/validate.js';

const schema = {
  title: { type: 'string', required: true, min: 2, max: 10 },
  count: { type: 'integer', required: true, min: 1, max: 5 },
  kind: { type: 'enum', values: ['a', 'b'], required: true },
  day: { type: 'date' },
};

function run(body) {
  const req = { body };
  let error = null;
  validate(schema)(req, {}, (err) => { error = err; });
  return { req, error };
}

test('valid input passes and values are converted', () => {
  const { req, error } = run({ title: ' Hello ', count: '3', kind: 'a', day: '2026-12-16' });
  assert.equal(error, undefined);
  assert.deepEqual(req.validated, { title: 'Hello', count: 3, kind: 'a', day: '2026-12-16' });
});

test('all errors are collected at once', () => {
  const { error } = run({ title: 'x', count: '9', kind: 'z', day: 'yesterday' });
  assert.equal(error.name, 'ValidationError');
  assert.deepEqual(Object.keys(error.details).sort(), ['count', 'day', 'kind', 'title']);
});

test('empty string is missing, not zero', () => {
  const { error } = run({ title: 'ok', count: '', kind: 'a' });
  assert.equal(error.details.count, 'count is required');
});

test('integer rejects decimals and text', () => {
  assert.ok(run({ title: 'ok', count: '2.5', kind: 'a' }).error.details.count);
  assert.ok(run({ title: 'ok', count: 'abc', kind: 'a' }).error.details.count);
});

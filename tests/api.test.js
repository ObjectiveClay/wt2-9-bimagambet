import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

process.env.NODE_ENV = 'test';
let dir;
let app;

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'pets-'));
  await copyFile(new URL('../data/pets.json', import.meta.url), join(dir, 'pets.json'));
  process.env.PETS_FILE = join(dir, 'pets.json');
  app = (await import('../app.js')).default;
});
after(() => rm(dir, { recursive: true, force: true }));

const validPet = {
  name: 'Test Pet', species: 'cat', breed: 'Persian', ageMonths: '10', sex: 'male', status: 'available',
};

test('GET /api/pets returns at least 8 pets', async () => {
  const res = await request(app).get('/api/pets').expect(200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 8);
});

test('GET /api/pets?q= searches case-insensitively', async () => {
  const res = await request(app).get('/api/pets?q=BELLA').expect(200);
  assert.equal(res.body.length, 1);
  assert.equal(res.body[0].name, 'Bella');
});

test('GET /api/pets?status= filters by status', async () => {
  const res = await request(app).get('/api/pets?status=adopted').expect(200);
  assert.ok(res.body.length >= 1);
  assert.ok(res.body.every((pet) => pet.status === 'adopted'));
});

test('GET /api/pets sorts by ageMonths descending', async () => {
  const res = await request(app).get('/api/pets?sort=ageMonths&order=desc').expect(200);
  const ages = res.body.map((pet) => pet.ageMonths);
  assert.deepEqual(ages, [...ages].sort((a, b) => b - a));
});

test('GET /api/pets with an invalid sort field returns 400 JSON', async () => {
  const res = await request(app).get('/api/pets?sort=password').expect(400);
  assert.equal(res.body.error, 'ValidationError');
  assert.ok(res.body.details.sort);
});

test('GET /api/pets/:id for an unknown id returns 404 JSON', async () => {
  const res = await request(app).get('/api/pets/unknown-id').expect(404);
  assert.equal(res.body.error, 'NotFound');
});

test('GET /api/calculate returns the A1 result', async () => {
  const res = await request(app).get('/api/calculate?species=dog&age=7&weight=20&size=medium').expect(200);
  assert.deepEqual(res.body.result, { humanAge: 49, lifeStage: 'senior', dailyFoodG: 500 });
});

test('POST /pets with an invalid field returns 400 and keeps the entered values', async () => {
  const res = await request(app).post('/pets').type('form').send({ ...validPet, name: 'X', breed: 'Kept breed' }).expect(400);
  assert.match(res.text, /Name must be between 2 and 50 characters/);
  assert.match(res.text, /value="Kept breed"/);
});

test('POST /pets creates a pet and answers 303', async () => {
  const res = await request(app).post('/pets').type('form').send(validPet).expect(303);
  assert.match(res.headers.location, /^\/pets\/[0-9a-f-]{36}\?msg=created$/);
});

test('user input is escaped: <script> is not printed as HTML', async () => {
  const create = await request(app).post('/pets').type('form')
    .send({ ...validPet, name: '<script>alert(1)</script>' }).expect(303);
  const page = await request(app).get(create.headers.location).expect(200);
  assert.ok(!page.text.includes('<script>alert(1)</script>'));
  assert.ok(page.text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('business rule: an adopted pet cannot become available (409)', async () => {
  const list = await request(app).get('/api/pets?status=adopted');
  const adopted = list.body[0];
  const res = await request(app).post(`/pets/${adopted.id}`).type('form')
    .send({ ...adopted, ageMonths: String(adopted.ageMonths), vaccinated: 'on', status: 'available' }).expect(409);
  assert.match(res.text, /cannot return to available or reserved/);
});

test('unknown URL returns a 404 page, unknown API URL returns JSON', async () => {
  const page = await request(app).get('/nope').expect(404);
  assert.match(page.headers['content-type'], /html/);
  const api = await request(app).get('/api/nope').expect(404);
  assert.equal(api.body.error, 'NotFound');
});

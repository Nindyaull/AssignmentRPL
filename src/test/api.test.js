import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../main/app.js';
import { PengajuanBeasiswaService } from '../main/service.js';
import { InMemoryPengajuanRepository } from '../main/repository.js';
import { validInput } from './fixtures.js';

let server;
let base;

before(async () => {
  server = createApp(new PengajuanBeasiswaService(new InMemoryPengajuanRepository()));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}/api/v1/pengajuan-beasiswa`;
});

after(() => new Promise((resolve) => server.close(resolve)));

const post = (body) =>
  fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('API: GET /form mengembalikan daftar kolom dan kolom wajib', async () => {
  const res = await fetch(`${base}/form`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.fields.length > 0);
  assert.ok(body.requiredFields.includes('nim'));
});

test('API: POST valid -> 201, lalu GET /:id -> 200', async () => {
  const res = await post(validInput());
  assert.equal(res.status, 201);
  const created = await res.json();
  const got = await fetch(`${base}/${created.id}`);
  assert.equal(got.status, 200);
  assert.equal((await got.json()).nim, '23410100');
});

test('API: POST kolom wajib kosong -> 422 dengan detail error', async () => {
  const res = await post({ nama: 'X' });
  assert.equal(res.status, 422);
  const body = await res.json();
  assert.ok(body.errors.nim);
});

test('API: POST body bukan JSON -> 400; id tak ada -> 404', async () => {
  const bad = await fetch(base, { method: 'POST', body: '{oops' });
  assert.equal(bad.status, 400);
  assert.equal((await fetch(`${base}/9999`)).status, 404);
});

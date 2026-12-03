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
  for (const name of ['telepon', 'tempatLahir', 'tanggalLahir', 'jenisKelamin', 'nik', 'alamatDomisili']) {
    assert.ok(body.requiredFields.includes(name), `${name} harus ditandai wajib`);
  }
});

test('API: POST valid -> 201, lalu GET /:id -> 200', async () => {
  const res = await post(validInput());
  assert.equal(res.status, 201);
  const created = await res.json();
  const got = await fetch(`${base}/${created.id}`);
  assert.equal(got.status, 200);
  const saved = await got.json();
  assert.equal(saved.nim, '23410100');
  assert.equal(saved.nik, '3507012710050001');
  assert.equal(saved.telepon, '081234567890');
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


test('UI: GET / menyajikan halaman formulir BeasiswaPro', async () => {
  const res = await fetch(base.replace('/api/v1/pengajuan-beasiswa', '/'));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(await res.text(), /Formulir Pengajuan/);
});

test('UI: CSS dan JavaScript frontend tersedia', async () => {
  const origin = base.replace('/api/v1/pengajuan-beasiswa', '');
  const css = await fetch(`${origin}/styles.css`);
  const client = await fetch(`${origin}/client.js`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);
  assert.equal(client.status, 200);
  assert.match(client.headers.get('content-type'), /javascript/);
});

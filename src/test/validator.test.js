import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePengajuan } from '../main/validator.js';
import { validInput } from './fixtures.js';

test('validator: input lengkap dan benar dinyatakan valid', () => {
  const r = validatePengajuan(validInput());
  assert.equal(r.valid, true);
  assert.deepEqual(r.errors, {});
});

test('validator: kolom wajib kosong menghasilkan error per kolom', () => {
  const r = validatePengajuan({});
  assert.equal(r.valid, false);
  for (const f of ['nim', 'nama', 'email', 'prodi', 'semester', 'ipk', 'jenisBeasiswa', 'alasan']) {
    assert.ok(r.errors[f], `harus ada error untuk ${f}`);
  }
  assert.equal(r.errors.penghasilanOrtu, undefined); // kolom opsional
});

test('validator: kolom hanya spasi dianggap kosong', () => {
  const r = validatePengajuan({ ...validInput(), nama: '   ' });
  assert.equal(r.valid, false);
  assert.match(r.errors.nama, /wajib diisi/);
});

test('validator: NIM harus 8 digit', () => {
  assert.ok(validatePengajuan({ ...validInput(), nim: '123' }).errors.nim);
  assert.ok(validatePengajuan({ ...validInput(), nim: '1234abcd' }).errors.nim);
});

test('validator: IPK di luar 0-4 ditolak, string angka dikonversi', () => {
  assert.ok(validatePengajuan({ ...validInput(), ipk: 4.5 }).errors.ipk);
  const r = validatePengajuan({ ...validInput(), ipk: '3.5' });
  assert.equal(r.valid, true);
  assert.equal(r.data.ipk, 3.5);
});

test('validator: email dan jenis beasiswa tidak valid ditolak', () => {
  const r = validatePengajuan({ ...validInput(), email: 'bukan-email', jenisBeasiswa: 'XYZ' });
  assert.ok(r.errors.email);
  assert.ok(r.errors.jenisBeasiswa);
});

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
  for (const f of ['nama', 'nim', 'email', 'telepon', 'tempatLahir', 'tanggalLahir', 'jenisKelamin', 'nik', 'alamatDomisili', 'prodi', 'semester', 'ipk', 'jenisBeasiswa', 'alasan']) {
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


test('validator: nomor telepon dibersihkan dan harus memiliki 10-15 digit', () => {
  const valid = validatePengajuan({ ...validInput(), telepon: '+62 (812) 3456-7890' });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.telepon, '+6281234567890');

  const invalid = validatePengajuan({ ...validInput(), telepon: '08123' });
  assert.ok(invalid.errors.telepon);
});

test('validator: NIK harus tepat 16 digit angka', () => {
  assert.equal(validatePengajuan({ ...validInput(), nik: '1234567890123456' }).valid, true);
  assert.ok(validatePengajuan({ ...validInput(), nik: '123456789012345' }).errors.nik);
  assert.ok(validatePengajuan({ ...validInput(), nik: '123456789012345X' }).errors.nik);
});

test('validator: tanggal lahir harus valid dan tidak boleh di masa depan', () => {
  assert.equal(validatePengajuan({ ...validInput(), tanggalLahir: '2005-10-27' }).valid, true);
  assert.ok(validatePengajuan({ ...validInput(), tanggalLahir: '2026-02-30' }).errors.tanggalLahir);
  assert.ok(validatePengajuan({ ...validInput(), tanggalLahir: '2099-01-01' }).errors.tanggalLahir);
});

test('validator: jenis kelamin harus dipilih dari opsi yang tersedia', () => {
  assert.equal(validatePengajuan({ ...validInput(), jenisKelamin: 'Perempuan' }).valid, true);
  assert.ok(validatePengajuan({ ...validInput(), jenisKelamin: 'Tidak diketahui' }).errors.jenisKelamin);
});

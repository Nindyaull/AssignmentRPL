import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PengajuanBeasiswaService } from '../main/service.js';
import { InMemoryPengajuanRepository } from '../main/repository.js';
import { validInput } from './fixtures.js';

const makeService = () =>
  new PengajuanBeasiswaService(new InMemoryPengajuanRepository(), () => new Date('2026-12-02T00:00:00Z'));

test('service: getForm menandai kolom wajib dengan benar', () => {
  const form = makeService().getForm();
  assert.ok(form.requiredFields.includes('nim'));
  assert.ok(form.requiredFields.includes('telepon'));
  assert.ok(form.requiredFields.includes('tanggalLahir'));
  assert.ok(form.requiredFields.includes('nik'));
  assert.ok(form.requiredFields.includes('alamatDomisili'));
  assert.ok(form.requiredFields.includes('alasan'));
  assert.ok(!form.requiredFields.includes('penghasilanOrtu'));
  const nim = form.fields.find((f) => f.name === 'nim');
  assert.equal(nim.required, true);
});

test('service: submit valid menyimpan pengajuan berstatus DIAJUKAN', () => {
  const svc = makeService();
  const r = svc.submit(validInput());
  assert.equal(r.status, 'OK');
  assert.equal(r.pengajuan.status, 'DIAJUKAN');
  assert.equal(r.pengajuan.createdAt, '2026-12-02T00:00:00.000Z');
  assert.deepEqual(svc.getById(r.pengajuan.id), r.pengajuan);
});

test('service: submit dengan kolom wajib kosong tidak menyimpan apa pun', () => {
  const svc = makeService();
  const r = svc.submit({ ...validInput(), alasan: '' });
  assert.equal(r.status, 'INVALID');
  assert.ok(r.errors.alasan);
  assert.equal(svc.getById('1'), null);
});

test('service: pengajuan duplikat (NIM + jenis beasiswa sama) ditolak', () => {
  const svc = makeService();
  svc.submit(validInput());
  const r = svc.submit(validInput());
  assert.equal(r.status, 'DUPLICATE');
});

import { FORM_FIELDS, JENIS_BEASISWA, JENIS_KELAMIN } from './formSchema.js';

const NIM_REGEX = /^\d{8}$/;
const NIK_REGEX = /^\d{16}$/;
const PHONE_REGEX = /^\+?\d{10,15}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function localToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Memvalidasi data pengajuan terhadap FORM_FIELDS.
 * @returns {{ valid: boolean, errors: Record<string,string>, data: object }}
 */
export function validatePengajuan(input = {}) {
  const errors = {};
  const data = {};

  for (const field of FORM_FIELDS) {
    const raw = input[field.name];
    if (isBlank(raw)) {
      if (field.required) errors[field.name] = `${field.label} wajib diisi`;
      continue;
    }
    data[field.name] = typeof raw === 'string' ? raw.trim() : raw;
  }

  if (data.nama !== undefined && data.nama.length > 100) errors.nama = 'Nama lengkap maksimal 100 karakter';
  if (data.nim !== undefined && !NIM_REGEX.test(String(data.nim))) errors.nim = 'NIM harus 8 digit angka';
  if (data.email !== undefined && !EMAIL_REGEX.test(data.email)) errors.email = 'Format email tidak valid';

  if (data.telepon !== undefined) {
    const normalizedPhone = String(data.telepon).replace(/[\s()-]/g, '');
    if (!PHONE_REGEX.test(normalizedPhone)) {
      errors.telepon = 'Nomor telepon harus terdiri dari 10–15 digit dan hanya boleh diawali tanda +';
    } else {
      data.telepon = normalizedPhone;
    }
  }

  if (data.tempatLahir !== undefined && data.tempatLahir.length > 100) {
    errors.tempatLahir = 'Tempat lahir maksimal 100 karakter';
  }

  if (data.tanggalLahir !== undefined) {
    if (!isValidDate(data.tanggalLahir)) {
      errors.tanggalLahir = 'Tanggal lahir harus menggunakan tanggal yang valid';
    } else if (data.tanggalLahir > localToday()) {
      errors.tanggalLahir = 'Tanggal lahir tidak boleh melebihi hari ini';
    }
  }

  if (data.jenisKelamin !== undefined && !JENIS_KELAMIN.includes(data.jenisKelamin)) {
    errors.jenisKelamin = `Jenis kelamin harus salah satu dari: ${JENIS_KELAMIN.join(', ')}`;
  }
  if (data.nik !== undefined && !NIK_REGEX.test(String(data.nik))) {
    errors.nik = 'NIK harus 16 digit angka';
  }
  if (data.alamatDomisili !== undefined && data.alamatDomisili.length > 500) {
    errors.alamatDomisili = 'Alamat domisili maksimal 500 karakter';
  }

  if (data.prodi !== undefined && data.prodi.length > 120) errors.prodi = 'Program studi maksimal 120 karakter';
  if (data.semester !== undefined) {
    const semester = Number(data.semester);
    if (!Number.isInteger(semester) || semester < 1 || semester > 14) {
      errors.semester = 'Semester harus bilangan bulat 1–14';
    } else {
      data.semester = semester;
    }
  }
  if (data.ipk !== undefined) {
    const ipk = Number(data.ipk);
    if (Number.isNaN(ipk) || ipk < 0 || ipk > 4) errors.ipk = 'IPK harus antara 0.00 dan 4.00';
    else data.ipk = ipk;
  }
  if (data.jenisBeasiswa !== undefined && !JENIS_BEASISWA.includes(data.jenisBeasiswa)) {
    errors.jenisBeasiswa = `Jenis beasiswa harus salah satu dari: ${JENIS_BEASISWA.join(', ')}`;
  }
  if (data.penghasilanOrtu !== undefined) {
    const income = Number(data.penghasilanOrtu);
    if (!Number.isFinite(income) || income < 0) errors.penghasilanOrtu = 'Penghasilan harus angka >= 0';
    else data.penghasilanOrtu = income;
  }
  if (data.alasan !== undefined && data.alasan.length > 2000) {
    errors.alasan = 'Alasan pengajuan maksimal 2000 karakter';
  }

  return { valid: Object.keys(errors).length === 0, errors, data };
}

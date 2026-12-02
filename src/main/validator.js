import { FORM_FIELDS, JENIS_BEASISWA } from './formSchema.js';

const NIM_REGEX = /^\d{8}$/; // aturan domain: NIM 8 digit
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

/**
 * Memvalidasi data pengajuan terhadap FORM_FIELDS.
 * @returns {{ valid: boolean, errors: Record<string,string>, data: object }}
 *   `data` berisi nilai yang sudah dibersihkan (trim + konversi angka).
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

  // Aturan per-kolom hanya dicek jika kolom terisi.
  if (data.nim !== undefined && !NIM_REGEX.test(String(data.nim))) {
    errors.nim = 'NIM harus 8 digit angka';
  }
  if (data.email !== undefined && !EMAIL_REGEX.test(data.email)) {
    errors.email = 'Format email tidak valid';
  }
  if (data.semester !== undefined) {
    const s = Number(data.semester);
    if (!Number.isInteger(s) || s < 1 || s > 14) errors.semester = 'Semester harus bilangan bulat 1-14';
    else data.semester = s;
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
    const p = Number(data.penghasilanOrtu);
    if (Number.isNaN(p) || p < 0) errors.penghasilanOrtu = 'Penghasilan harus angka >= 0';
    else data.penghasilanOrtu = p;
  }

  return { valid: Object.keys(errors).length === 0, errors, data };
}

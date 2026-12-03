// Definisi formulir pengajuan beasiswa (FR-02).
// Schema ini menjadi sumber kebenaran untuk UI, validasi, dan dokumentasi API.

export const JENIS_BEASISWA = ['PPA', 'KIP-K', 'Prestasi', 'Yayasan'];
export const JENIS_KELAMIN = ['Laki-laki', 'Perempuan'];

export const FORM_FIELDS = [
  // Tahap 1 — Data pribadi mahasiswa (seluruhnya wajib sesuai rancangan formulir).
  { name: 'nama', label: 'Nama Lengkap', type: 'text', required: true, placeholder: 'Sesuai KTP', maxLength: 100, autocomplete: 'name' },
  { name: 'nim', label: 'NIM', type: 'text', required: true, hint: '8 digit angka', placeholder: '8 digit', maxLength: 8, inputMode: 'numeric', autocomplete: 'off' },
  { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'nama@polinema.ac.id', autocomplete: 'email', maxLength: 120 },
  { name: 'telepon', label: 'No. Telepon', type: 'tel', required: true, hint: '10–15 digit, boleh diawali +', placeholder: '08xxxxxxxxxx', maxLength: 16, inputMode: 'tel', autocomplete: 'tel' },
  { name: 'tempatLahir', label: 'Tempat Lahir', type: 'text', required: true, placeholder: 'Kota/kabupaten tempat lahir', maxLength: 100, autocomplete: 'off' },
  { name: 'tanggalLahir', label: 'Tanggal Lahir', type: 'date', required: true, autocomplete: 'bday' },
  { name: 'jenisKelamin', label: 'Jenis Kelamin', type: 'select', required: true, placeholder: '-- Pilih --', options: JENIS_KELAMIN },
  { name: 'nik', label: 'NIK', type: 'text', required: true, hint: '16 digit angka sesuai KTP', placeholder: '16 digit', maxLength: 16, inputMode: 'numeric', autocomplete: 'off' },
  { name: 'alamatDomisili', label: 'Alamat Domisili', type: 'textarea', required: true, placeholder: 'Alamat lengkap sesuai domisili', maxLength: 500, rows: 4, autocomplete: 'street-address' },

  // Tahap 2 — Informasi akademik dan beasiswa.
  { name: 'prodi', label: 'Program Studi', type: 'text', required: true, placeholder: 'Contoh: Sistem Informasi Bisnis', maxLength: 120 },
  { name: 'semester', label: 'Semester', type: 'number', required: true, hint: '1–14', placeholder: '1–14', min: 1, max: 14, step: 1 },
  { name: 'ipk', label: 'IPK', type: 'number', required: true, hint: '0.00–4.00', placeholder: '0.00–4.00', min: 0, max: 4, step: 0.01 },
  { name: 'jenisBeasiswa', label: 'Jenis Beasiswa', type: 'select', required: true, placeholder: 'Pilih jenis beasiswa', options: JENIS_BEASISWA },
  { name: 'penghasilanOrtu', label: 'Penghasilan Orang Tua (Rp/bulan)', type: 'number', required: false, placeholder: 'Contoh: 2500000', min: 0, step: 1 },

  // Tahap 3 — Alasan pengajuan.
  { name: 'alasan', label: 'Alasan Pengajuan', type: 'textarea', required: true, placeholder: 'Tuliskan alasan dan motivasi pengajuan beasiswa Anda...', maxLength: 2000, rows: 5 },
];

// Definisi formulir pengajuan beasiswa (FR-02).
// Satu sumber kebenaran: dipakai untuk menampilkan form DAN memvalidasi input,
// sehingga penanda kolom wajib tidak mungkin berbeda antara UI dan server.

export const JENIS_BEASISWA = ['PPA', 'KIP-K', 'Prestasi', 'Yayasan'];

export const FORM_FIELDS = [
  { name: 'nim', label: 'NIM', type: 'text', required: true, hint: '8 digit angka' },
  { name: 'nama', label: 'Nama Lengkap', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'prodi', label: 'Program Studi', type: 'text', required: true },
  { name: 'semester', label: 'Semester', type: 'number', required: true, hint: '1-14' },
  { name: 'ipk', label: 'IPK', type: 'number', required: true, hint: '0.00-4.00' },
  {
    name: 'jenisBeasiswa',
    label: 'Jenis Beasiswa',
    type: 'select',
    required: true,
    options: JENIS_BEASISWA,
  },
  { name: 'penghasilanOrtu', label: 'Penghasilan Orang Tua (Rp/bulan)', type: 'number', required: false },
  { name: 'alasan', label: 'Alasan Pengajuan', type: 'textarea', required: true },
];

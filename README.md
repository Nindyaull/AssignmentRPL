# PengajuanBeasiswa — FR-02 (Formulir Pengajuan Beasiswa)

Implementasi **FR-02**: *Sistem harus menyediakan formulir agar mahasiswa dapat mengisi data
pengajuan beasiswa* — formulir dapat diisi dan kolom wajib ditandai.

## Struktur
| Folder | Isi |
|---|---|
| `public/` | Frontend BeasiswaPro (HTML, CSS, JavaScript) |
| `src/main` | Kode sumber backend (controller `app.js`, service, validator, repository, `formSchema.js`) |
| `src/test` | Unit & API test (20 kasus untuk validasi, service, API, dan UI) |
| `scripts/` | Build |
| `docs/` | Spesifikasi API (`openapi.yaml`) |
| `.github/workflows/ci.yml` | CI: lint → test → build |

## Menjalankan
```bash
npm ci
npm run lint
npm test
npm run build
npm start        # http://localhost:3000
```
Butuh Node.js >= 20 (tanpa dependensi runtime).

## Antarmuka Web

Buka `http://localhost:3000` untuk menggunakan formulir web. Halaman mengambil definisi field dari endpoint `GET /api/v1/pengajuan-beasiswa/form`, lalu mengirim pengajuan ke endpoint `POST /api/v1/pengajuan-beasiswa`. Formulir dibagi menjadi tiga tahap: data pribadi, informasi akademik & beasiswa, dan alasan pengajuan.

## Dokumentasi API
Base path: `/api/v1/pengajuan-beasiswa` — spesifikasi lengkap di [`docs/openapi.yaml`](docs/openapi.yaml).

| Metode | Path | Deskripsi | Respons |
|---|---|---|---|
| GET | `/form` | Struktur form + `requiredFields` | 200 |
| POST | `/` | Kirim pengajuan | 201 / 400 / 409 / 422 |
| GET | `/{id}` | Detail pengajuan | 200 / 404 |

Kolom wajib: `nama`, `nim`, `email`, `telepon`, `tempatLahir`, `tanggalLahir`, `jenisKelamin`, `nik`, `alamatDomisili`, `prodi`, `semester`, `ipk`, `jenisBeasiswa`, `alasan`.
Opsional: `penghasilanOrtu`. Nomor telepon divalidasi 10–15 digit, NIK 16 digit, tanggal lahir harus valid dan tidak boleh di masa depan.

Contoh:
```bash
curl -X POST localhost:3000/api/v1/pengajuan-beasiswa \
  -H 'Content-Type: application/json' \
  -d '{"nama":"Nindya","nim":"23410100","email":"n@polinema.ac.id","telepon":"081234567890","tempatLahir":"Malang","tanggalLahir":"2005-10-27","jenisKelamin":"Perempuan","nik":"3507012710050001","alamatDomisili":"Jl. Soekarno Hatta, Malang","prodi":"TI","semester":5,"ipk":3.75,"jenisBeasiswa":"PPA","alasan":"Butuh biaya kuliah"}'
```
Jika kolom wajib kosong → `422` `{"message":"Validasi gagal","errors":{"nim":"NIM wajib diisi", ...}}`.

## Traceability
| Req | Komponen | Test |
|---|---|---|
| FR-02 | `formSchema.js`, `validator.js`, `service.js`, `app.js` | `validator.test.js`, `service.test.js`, `api.test.js` |

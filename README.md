# PengajuanBeasiswa — FR-02 (Formulir Pengajuan Beasiswa)

Implementasi **FR-02**: *Sistem harus menyediakan formulir agar mahasiswa dapat mengisi data
pengajuan beasiswa* — formulir dapat diisi dan kolom wajib ditandai.

## Struktur
| Folder | Isi |
|---|---|
| `src/main` | Kode sumber (controller `app.js`, service, validator, repository, `formSchema.js`) |
| `src/test` | Unit & API test (14 kasus) |
| `scripts/` | Build |
| `docs/` | Spesifikasi API (`openapi.yaml`) |
| `.github/workflows/ci.yml` | CI: lint → test → build |

## Menjalankan
```bash
npm install
npm run lint
npm test
npm run build
npm start        # http://localhost:3000
```
Butuh Node.js >= 20 (tanpa dependensi runtime).

## Dokumentasi API
Base path: `/api/v1/pengajuan-beasiswa` — spesifikasi lengkap di [`docs/openapi.yaml`](docs/openapi.yaml).

| Metode | Path | Deskripsi | Respons |
|---|---|---|---|
| GET | `/form` | Struktur form + `requiredFields` | 200 |
| POST | `/` | Kirim pengajuan | 201 / 400 / 409 / 422 |
| GET | `/{id}` | Detail pengajuan | 200 / 404 |

Kolom wajib: `nim`, `nama`, `email`, `prodi`, `semester`, `ipk`, `jenisBeasiswa`, `alasan`.
Opsional: `penghasilanOrtu`.

Contoh:
```bash
curl -X POST localhost:3000/api/v1/pengajuan-beasiswa \
  -H 'Content-Type: application/json' \
  -d '{"nim":"23410100","nama":"Nindya","email":"n@polinema.ac.id","prodi":"TI","semester":5,"ipk":3.75,"jenisBeasiswa":"PPA","alasan":"Butuh biaya kuliah"}'
```
Jika kolom wajib kosong → `422` `{"message":"Validasi gagal","errors":{"nim":"NIM wajib diisi", ...}}`.

## Traceability
| Req | Komponen | Test |
|---|---|---|
| FR-02 | `formSchema.js`, `validator.js`, `service.js`, `app.js` | `validator.test.js`, `service.test.js`, `api.test.js` |

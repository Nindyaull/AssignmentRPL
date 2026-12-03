## Ringkasan
Implementasi **FR-02** (Formulir Pengajuan Beasiswa) — formulir dapat diisi dan kolom wajib ditandai.

## Perubahan
- Definisi form + penanda kolom wajib (`formSchema.js`)
- Validasi server (`validator.js`), service, repository in-memory, endpoint REST
- 14 test (validator, service, API)
- CI GitHub Actions: lint → test → build
- Dokumentasi API (`docs/openapi.yaml`, README)

## Checklist
- [ ] `npm run lint` lulus
- [ ] `npm test` lulus
- [ ] `npm run build` lulus
- [ ] CI hijau

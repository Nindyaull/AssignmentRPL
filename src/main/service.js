import { FORM_FIELDS } from './formSchema.js';
import { validatePengajuan } from './validator.js';

export class PengajuanBeasiswaService {
  constructor(repo, clock = () => new Date()) {
    this.repo = repo;
    this.clock = clock;
  }

  /** FR-02: struktur formulir beserta penanda kolom wajib. */
  getForm() {
    return {
      fields: FORM_FIELDS,
      requiredFields: FORM_FIELDS.filter((f) => f.required).map((f) => f.name),
    };
  }

  /** FR-02: formulir dapat diisi & disimpan. */
  submit(input) {
    const { valid, errors, data } = validatePengajuan(input);
    if (!valid) return { status: 'INVALID', errors };

    if (this.repo.existsByNimAndJenis(data.nim, data.jenisBeasiswa)) {
      return {
        status: 'DUPLICATE',
        errors: { jenisBeasiswa: 'Pengajuan untuk NIM dan jenis beasiswa ini sudah ada' },
      };
    }

    const saved = this.repo.save({
      ...data,
      status: 'DIAJUKAN',
      createdAt: this.clock().toISOString(),
    });
    return { status: 'OK', pengajuan: saved };
  }

  getById(id) {
    return this.repo.findById(id);
  }
}

// Repository in-memory. Bisa diganti implementasi DB tanpa mengubah service
// (pola Repository, Pertemuan 14).
export class InMemoryPengajuanRepository {
  #items = new Map();
  #seq = 0;

  save(pengajuan) {
    const id = String(++this.#seq);
    const record = { id, ...pengajuan };
    this.#items.set(id, record);
    return record;
  }

  findById(id) {
    return this.#items.get(String(id)) ?? null;
  }

  existsByNimAndJenis(nim, jenisBeasiswa) {
    for (const item of this.#items.values()) {
      if (item.nim === nim && item.jenisBeasiswa === jenisBeasiswa) return true;
    }
    return false;
  }
}

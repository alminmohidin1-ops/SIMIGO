const total = () => state.categories.reduce((a, c) => a + c.balance, 0);
function nominal(v) {
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n < 1 || n > 1e12) throw new Error('Nominal harus angka bulat lebih dari 0.');
  return n;
}
// Mencatat transaksi; saldo sudah diubah oleh pemanggil
function catat(type, amount, before, alloc, note) {
  const d = new Date(), tgl = d.toLocaleDateString('sv').replaceAll('-', '');
  const t = { id: uid(), no: `SMN-${tgl}-${String(++state.seq).padStart(4, '0')}`, type, amount, before,
    after: total(), alloc, note, date: d.toISOString() };
  state.tx.unshift(t);
  return t;
}
function setor(v, note = '') {
  const amount = nominal(v), before = total(), aktif = state.categories.filter(c => c.percent > 0);
  const bagian = aktif.map(c => Math.floor(amount * c.percent / 100));
  bagian[0] += amount - bagian.reduce((a, b) => a + b, 0); // sisa pembulatan
  aktif.forEach((c, i) => c.balance += bagian[i]);
  const t = catat('masuk', amount, before, aktif.map((c, i) => ({ name: c.name, amount: bagian[i] })), note);
  const tercapai = cekTarget(); save();
  return { t, tercapai };
}
function tarik(catId, v, note = '') {
  const amount = nominal(v), c = state.categories.find(x => x.id === catId), before = total();
  if (!c) throw new Error('Pilih kategori.');
  if (c.locked) throw new Error(`${c.name} terkunci. Buka kuncinya dulu di menu Tabungan.`);
  if (c.balance < amount) throw new Error('Saldo kategori tidak cukup.');
  c.balance -= amount;
  const t = catat('keluar', amount, before, [{ name: c.name, amount }], note);
  save();
  return { t };
}
const acak = s => { let h = 2166136261; for (const x of 'simpan' + s) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return String(h >>> 0); };
function cekPin() {
  if (state.pin && acak(prompt('Masukkan PIN') || '') !== state.pin) throw new Error('PIN salah.');
}
function aturPin(v) {
  cekPin();
  if (v && !/^\d{4,6}$/.test(v)) throw new Error('PIN harus 4–6 angka.');
  state.pin = v ? acak(v) : null; save();
}
function kunci(id) {
  const c = state.categories.find(x => x.id === id);
  if (c.locked) cekPin();
  c.locked = !c.locked; save();
}
function aturKategori(f) {
  const list = state.categories.map(c => ({ ...c, name: f.get('n' + c.id).trim(), percent: Number(f.get('p' + c.id)) }));
  const nama = f.get('namaBaru').trim();
  if (nama) list.push({ id: uid(), name: nama, percent: Number(f.get('persenBaru')), balance: 0, locked: false });
  if (list.some(c => !c.name || !Number.isInteger(c.percent) || c.percent < 0 || c.percent > 100)) throw new Error('Isi nama dan persentase 0–100.');
  const jumlah = list.reduce((a, c) => a + c.percent, 0);
  if (jumlah !== 100) throw new Error(`Total persentase harus 100% (sekarang ${jumlah}%).`);
  cekPin();
  state.categories = list; save();
}
function hapusKategori(id) {
  const c = state.categories.find(x => x.id === id);
  if (c.balance || c.percent) throw new Error('Kategori hanya bisa dihapus jika saldo Rp0 dan persentase 0%.');
  cekPin();
  state.categories = state.categories.filter(x => x !== c); save();
}

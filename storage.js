const KEY = 'simpan-v1';
const baru = () => ({ started: false, pin: null, seq: 0, goals: [], tx: [], categories: [
  { id: uid(), name: 'Simpanan Utama', percent: 70, balance: 0, locked: false },
  { id: uid(), name: 'Dana Darurat', percent: 20, balance: 0, locked: false },
  { id: uid(), name: 'Dana Bebas', percent: 10, balance: 0, locked: false }] });
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
let state, rusak = false;
try { state = JSON.parse(localStorage.getItem(KEY)) || baru(); }
catch { state = baru(); rusak = true; } // data lama tidak ditimpa
function save() {
  if (rusak) throw new Error('Data tersimpan tidak terbaca. Pulihkan dari backup.');
  localStorage.setItem(KEY, JSON.stringify(state));
}
// Foto disimpan di IndexedDB (id foto = id transaksi)
function idb(mode, fn) {
  return new Promise((ok, gagal) => {
    const buka = indexedDB.open('simpan', 1);
    buka.onupgradeneeded = () => buka.result.createObjectStore('foto', { keyPath: 'id' });
    buka.onerror = () => gagal(buka.error);
    buka.onsuccess = () => {
      const db = buka.result, t = db.transaction('foto', mode), r = fn(t.objectStore('foto'));
      t.oncomplete = () => { db.close(); ok(r.result); };
      t.onerror = () => gagal(t.error);
    };
  });
}
async function backup() {
  const data = { app: 'SIMPAN', state, foto: await idb('readonly', s => s.getAll()) };
  unduh(URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), 'simpan-backup.json');
}
async function restore(file) {
  const d = JSON.parse(await file.text()), s = d.state;
  const angka = n => Number.isSafeInteger(n) && n >= 0;
  const aman = x => /^[a-z0-9]+$/i.test(x.id);
  if (d.app !== 'SIMPAN' || !s || ![s.categories, s.goals, s.tx, d.foto].every(Array.isArray)
    || ![...s.categories, ...s.goals, ...s.tx].every(aman)
    || !s.categories.every(c => angka(c.balance) && angka(c.percent))
    || s.categories.reduce((a, c) => a + c.percent, 0) !== 100) throw new Error('File backup tidak valid.');
  await idb('readwrite', st => { st.clear(); d.foto.forEach(f => st.put(f)); return {}; });
  state = s; rusak = false; save();
}

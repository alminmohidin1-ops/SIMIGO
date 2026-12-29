const $ = s => document.querySelector(s);
const MENU = [['beranda', '🏠', 'Beranda'], ['tabungan', '💰', 'Tabungan'], ['target', '🎯', 'Target'], ['riwayat', '🧾', 'Riwayat'], ['profil', '👤', 'Profil']];
let halaman = 'beranda';
const tombol = (act, label, id = '', kelas = '') => `<button class="btn ${kelas}" data-act="${act}" data-id="${id}">${label}</button>`;
const input = (label, name, attr = '') => `<label>${label}<input name="${name}" ${attr}></label>`;
const kartuKategori = () => state.categories.map(c => `<div class="kartu"><small>${esc(c.name)} · ${c.percent}%</small><h3>${rp(c.balance)}</h3>${c.locked ? '🔒 Terkunci' : '🔓 Terbuka'}</div>`).join('');
const kartuTarget = (g, aksi) => `<div class="kartu"><b>${esc(g.name)}</b><small>${rp(g.amount)} · ${g.done ? 'Tercapai' : persenTarget(g) + '%'}</small><progress max="100" value="${persenTarget(g)}"></progress>
${aksi ? `<div class="dua">${tombol('ubahTarget', g.done ? 'Lanjutkan' : 'Ubah', g.id)}${tombol('ulang', 'Ulangi', g.id)}${tombol('hapusTarget', 'Hapus', g.id)}</div>` : ''}</div>`;
const VIEW = {
  beranda: () => `<header class="saldo"><small>TOTAL TABUNGAN</small><h1>${rp(total())}</h1></header>
    <div class="dua">${tombol('setor', 'Tambah Tabungan', '', 'utama')}${tombol('tarik', 'Tarik Tunai')}${tombol('ubahTarget', 'Buat Target')}${tombol('pindah', 'Lihat Riwayat', 'riwayat')}</div>
    <div class="grid">${kartuKategori()}</div><div class="kartu"><h3>Perkembangan tabungan</h3>${grafik()}</div>
    <h3>Target</h3>${state.goals.map(g => kartuTarget(g)).join('') || '<p>Belum ada target.</p>'}`,
  tabungan: () => `<h1>Tabungan</h1><div class="grid">${state.categories.map(c => `<div class="kartu"><b>${esc(c.name)}</b><h3>${rp(c.balance)}</h3>${tombol('kunci', c.locked ? '🔒 Buka kunci' : '🔓 Kunci', c.id)}${tombol('hapusKat', 'Hapus', c.id)}</div>`).join('')}</div>
    <form class="kartu" data-form="kategori"><h3>Persentase setoran berikutnya (total 100%)</h3>
    ${state.categories.map(c => `<div class="kat"><input name="n${c.id}" value="${esc(c.name)}" aria-label="Nama"><input type="number" name="p${c.id}" value="${c.percent}" min="0" max="100" aria-label="Persen"></div>`).join('')}
    <div class="kat"><input name="namaBaru" placeholder="Kategori baru"><input type="number" name="persenBaru" value="0" min="0" max="100" aria-label="Persen baru"></div><button class="btn utama">Simpan</button></form>`,
  target: () => `<h1>Target</h1>${tombol('ubahTarget', 'Buat Target', '', 'utama')}<p>Contoh: makan durian Rp150.000, beli HP Rp3.000.000, liburan Rp2.000.000.</p>${state.goals.map(g => kartuTarget(g, true)).join('')}`,
  riwayat,
  profil: () => `<h1>Profil</h1><div class="kartu"><p>Data tersimpan hanya di browser ini dan belum tersinkron antarperangkat. Buat backup secara berkala.</p>${tombol('backup', 'Backup data')}
    <label>Restore dari file JSON<input type="file" id="restore" accept=".json"></label></div>
    <form class="kartu" data-form="pin">${input(state.pin ? 'PIN baru (kosongkan untuk menghapus)' : 'PIN opsional (4–6 angka)', 'pin', 'type="password" inputmode="numeric"')}<button class="btn utama">Simpan PIN</button></form>`
};
function render() {
  if (!state.started) {
    $('#nav').hidden = true;
    $('#app').innerHTML = `<section class="saldo buka"><img src="assets/icons/logo.svg" width="72" alt="Logo SIMPAN"><h1>Selamat Datang di SIMPAN</h1><p>Mulai menabung, atur uangmu, dan wujudkan impianmu.</p>
    ${tombol('mulai', 'Mulai Menabung', '', 'utama')}${tombol('cara', 'Lihat Cara Kerja')}</section>`;
    return;
  }
  $('#nav').hidden = false;
  $('#nav').innerHTML = MENU.map(([id, ikon, l]) => `<button data-act="pindah" data-id="${id}" class="${id === halaman ? 'aktif' : ''}"><span>${ikon}</span>${l}</button>`).join('');
  $('#app').innerHTML = VIEW[halaman]();
}
function buka(html) { $('#modal').innerHTML = `<button class="tutup" data-act="tutup" aria-label="Tutup">✕</button>${html}`; if (!$('#modal').open) $('#modal').showModal(); }
function pesan(teks) {
  const p = document.createElement('div');
  p.className = 'pesan'; p.textContent = teks;
  ($('#modal').open ? $('#modal') : document.body).append(p);
  setTimeout(() => p.remove(), 3500);
}
function rayakan() { confetti(); pesan('SELAMAT! TARGET KAMU TERCAPAI!'); }
const ACT = {
  mulai: () => { state.started = true; save(); halaman = 'tabungan'; pesan('Atur persentase, lalu tambah tabungan dari Beranda.'); },
  cara: () => buka('<h2>Cara kerja</h2><ol><li>Atur kategori dan persentasenya.</li><li>Tambah uang, lalu uang dibagi otomatis.</li><li>Kunci kategori yang tidak boleh ditarik.</li><li>Buat target dan pantau kemajuannya.</li></ol>'),
  pindah: id => halaman = id,
  tutup: () => $('#modal').close(),
  setor: () => buka(`<form data-form="setor"><h2>Tambah Tabungan</h2>${input('Nominal', 'jumlah', 'type="number" min="1" required')}${input('Catatan', 'note')}<button class="btn utama">Simpan</button></form>`),
  tarik: () => buka(`<form data-form="tarik"><h2>Tarik Tunai</h2><label>Kategori<select name="kat">${state.categories.map(c => `<option value="${c.id}">${esc(c.name)} · ${rp(c.balance)}${c.locked ? ' 🔒' : ''}</option>`).join('')}</select></label>${input('Nominal', 'jumlah', 'type="number" min="1" required')}${input('Catatan', 'note')}<button class="btn utama">Tarik</button></form>`),
  ubahTarget: id => { const g = state.goals.find(x => x.id === id); buka(`<form data-form="target" data-id="${id}"><h2>Target</h2>${input('Nama', 'nama', `required value="${esc(g?.name)}"`)}${input('Nominal (naikkan untuk melanjutkan)', 'jumlah', `type="number" min="1" required value="${g?.amount ?? ''}"`)}<button class="btn utama">Simpan target</button></form>`); },
  ulang: ulangTarget,
  hapusTarget: id => confirm('Hapus target ini?') && hapusTarget(id),
  kunci, hapusKat: hapusKategori, backup,
  titik: (_, el) => { $('#info').textContent = rp(+el.dataset.v); },
  struk: bukaStruk
};
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const { act, id } = el.dataset;
  try {
    if (['png', 'pdf', 'cetak', 'bagikan'].includes(act)) return await aksiStruk(act, id);
    await ACT[act](id, el);
    if (['mulai', 'pindah', 'ulang', 'hapusTarget', 'kunci', 'hapusKat'].includes(act)) render();
  } catch (err) { pesan(err.message); }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, f = new FormData(form), id = form.dataset.id, jenis = form.dataset.form;
  try {
    if (jenis === 'setor' || jenis === 'tarik') {
      const h = jenis === 'setor' ? setor(f.get('jumlah'), f.get('note')) : tarik(f.get('kat'), f.get('jumlah'), f.get('note'));
      render(); await bukaStruk(h.t.id);
      if (h.tercapai) rayakan();
    } else if (jenis === 'target') {
      const tercapai = simpanTarget(id, f.get('nama'), f.get('jumlah'));
      $('#modal').close(); render();
      if (tercapai) rayakan();
    } else if (jenis === 'foto') { await simpanFoto(id, f); render(); await bukaStruk(id); pesan('Foto tersimpan.'); }
    else { jenis === 'pin' ? aturPin(f.get('pin')) : aturKategori(f); render(); pesan('Tersimpan.'); }
  } catch (err) { pesan(err.message); }
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.filter) { filter[el.dataset.filter] = el.value; render(); }
  if (el.id === 'restore' && el.files[0] && confirm('Ganti semua data dengan isi backup?')) {
    try { await restore(el.files[0]); render(); pesan('Data dipulihkan.'); } catch (err) { pesan(err.message); }
  }
});
render();

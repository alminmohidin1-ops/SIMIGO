const rp = n => 'Rp' + n.toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const waktu = d => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const filter = { jenis: '', tgl: '' };
function barisTx(t) {
  return `<button class="baris" data-act="struk" data-id="${t.id}"><span>${esc(t.alloc.map(a => a.name).join(', '))}
  <small>${waktu(t.date)} · Berhasil${t.hasPhoto ? ' · 📷' : ''} · Lihat struk</small></span>
  <b class="${t.type}">${t.type === 'masuk' ? '+' : '−'}${rp(t.amount)}</b></button>`;
}
function riwayat() {
  const list = state.tx.filter(t => (!filter.jenis || t.type === filter.jenis) && (!filter.tgl || new Date(t.date).toLocaleDateString('sv') === filter.tgl));
  return `<h1>Riwayat</h1><div class="kartu dua">
  <label>Jenis<select data-filter="jenis">${[['', 'Semua'], ['masuk', 'Pemasukan'], ['keluar', 'Penarikan']].map(([v, l]) => `<option value="${v}" ${filter.jenis === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>Tanggal<input type="date" data-filter="tgl" value="${filter.tgl}"></label></div>
  <div class="kartu">${list.map(barisTx).join('') || '<p>Belum ada transaksi.</p>'}</div>`;
}
function grafik() {
  const data = state.tx.slice(0, 15).reverse();
  if (!data.length) return '<p>Grafik muncul setelah ada transaksi.</p>';
  const nilai = [data[0].before, ...data.map(t => t.after)], maks = Math.max(...nilai, 1);
  const titik = nilai.map((v, i) => [10 + i * 280 / (nilai.length - 1), 110 - v / maks * 100]);
  return `<svg viewBox="0 0 300 120" role="img" aria-label="Grafik saldo"><polyline points="${titik.join(' ')}" fill="none" stroke="#10b981" stroke-width="3"/>
  ${titik.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" data-act="titik" data-v="${nilai[i]}" fill="#10b981"><title>${rp(nilai[i])}</title></circle>`).join('')}</svg><small id="info">Ketuk titik untuk melihat saldo.</small>`;
}

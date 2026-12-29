function unduh(url, nama) { const a = document.createElement('a'); a.href = url; a.download = nama; a.click(); }
const br = (a, b) => `<div class="baris"><span>${a}</span><b>${b}</b></div>`;
async function bukaStruk(id) {
  const t = state.tx.find(x => x.id === id), masuk = t.type === 'masuk';
  const foto = await idb('readonly', s => s.get(id)).catch(() => null);
  buka(`<article id="struk" class="${t.type}"><header><b>SIMPAN</b><p>Bukti ${masuk ? 'Pemasukan' : 'Penarikan'}</p><h2>${masuk ? '+' : '−'}${rp(t.amount)}</h2><p>✓ Berhasil</p></header>
  ${br('Nomor', t.no)}${br('Waktu', waktu(t.date))}<hr>${t.alloc.map(a => br(esc(a.name), rp(a.amount))).join('')}<hr>
  ${br('Saldo sebelum', rp(t.before))}${br('Saldo sesudah', rp(t.after))}${t.note ? br('Catatan', esc(t.note)) : ''}</article>
  <div class="dua">${[['png', 'Download PNG'], ['pdf', 'Download PDF'], ['cetak', 'Cetak'], ['bagikan', 'Bagikan']].map(([a, l]) => `<button class="btn" data-act="${a}" data-id="${id}">${l}</button>`).join('')}</div>
  <h3>Foto bukti</h3>${foto && /^data:image\//.test(foto.data) ? `<img src="${esc(foto.data)}" alt="Foto bukti"><p>${esc(foto.note)}</p>` : ''}
  <form data-form="foto" data-id="${id}"><label>Dari galeri<input type="file" name="galeri" accept="image/jpeg,image/png,image/webp"></label>
  <label>Dari kamera<input type="file" name="kamera" accept="image/*" capture="environment"></label>
  <label>Keterangan<input name="note" maxlength="100"></label><button class="btn utama">Simpan foto</button></form>`);
}
async function simpanFoto(id, f) {
  const file = [f.get('galeri'), f.get('kamera')].find(x => x && x.size);
  if (!file) throw new Error('Pilih foto dulu.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3e6) throw new Error('Foto harus JPG, PNG, atau WEBP, maksimal 3 MB.');
  const data = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file); });
  await idb('readwrite', s => s.put({ id, data, note: f.get('note') }));
  state.tx.find(t => t.id === id).hasPhoto = true; save();
}
async function kanvas() {
  if (!window.html2canvas) throw new Error('Butuh internet untuk memuat pembuat gambar.');
  return html2canvas(document.getElementById('struk'), { scale: 2 });
}
async function aksiStruk(act, id) {
  const t = state.tx.find(x => x.id === id);
  if (act === 'cetak') return window.print();
  const c = await kanvas();
  if (act === 'png') return unduh(c.toDataURL(), t.no + '.png');
  if (act === 'pdf') {
    if (!window.jspdf) throw new Error('Butuh internet untuk membuat PDF.');
    const h = c.height * 90 / c.width, d = new jspdf.jsPDF({ format: [100, h + 10], orientation: h + 10 > 100 ? 'p' : 'l' });
    d.addImage(c.toDataURL(), 'PNG', 5, 5, 90, h);
    return d.save(t.no + '.pdf');
  }
  const blob = await new Promise(ok => c.toBlob(ok));
  const data = { files: [new File([blob], t.no + '.png', { type: 'image/png' })] };
  if (navigator.canShare?.(data)) await navigator.share(data).catch(() => {});
  else window.open('https://wa.me/?text=' + encodeURIComponent(`SIMPAN ${t.no}: ${rp(t.amount)} berhasil`), '_blank');
}

const persenTarget = g => g.done ? 100 : Math.max(0, Math.min(100, Math.floor((total() - g.base) / g.amount * 100)));
function cekTarget() {
  const baruTercapai = state.goals.filter(g => !g.done && total() - g.base >= g.amount);
  baruTercapai.forEach(g => g.done = true);
  return baruTercapai.length > 0;
}
function simpanTarget(id, nama, v) {
  const amount = nominal(v), g = state.goals.find(x => x.id === id);
  if (!nama.trim()) throw new Error('Nama target wajib diisi.');
  if (g) Object.assign(g, { name: nama.trim(), amount, done: false });
  else state.goals.push({ id: uid(), name: nama.trim(), amount, base: 0, done: false });
  const hasil = cekTarget(); save();
  return hasil;
}
function ulangTarget(id) {
  const g = state.goals.find(x => x.id === id);
  g.base = total(); g.done = false; save(); // dihitung lagi dari saldo saat ini
}
function hapusTarget(id) { state.goals = state.goals.filter(g => g.id !== id); save(); }
function confetti() {
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    p.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360} 85% 55%);animation-delay:${Math.random()}s`;
    document.body.append(p);
    setTimeout(() => p.remove(), 3500);
  }
}

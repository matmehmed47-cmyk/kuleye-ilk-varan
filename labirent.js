// Labirentin saf geometrisi (three.js bilmez): duvarlar, çarpma, yol bulma. Ölçüler metre.
export const M = 3, R0 = 1.5, YARI = 0.27;
const TAU = Math.PI * 2, N = [[10, 20, 20, 20, 40, 40, 40, 40, 40, 40, 40], [10, 20, 20, 40, 40, 40, 40, 40, 40, 40]];
const kal = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function labirentKur(kayit, ayna) {
  const n = N[kayit.t], bes = kayit.t === 1, son = n.length - 1, ac = new Set(), kom = new Map();
  const ad = (j, i) => j + ':' + ((i % n[j]) + n[j]) % n[j];
  const P = (r, t) => { if (bes) r *= 1.12 / 0.9 * Math.cos(Math.PI / 5) / Math.cos((((t % (TAU / 5)) + TAU / 5) % (TAU / 5)) - Math.PI / 5);
    const a = (ayna ? -t : t) - Math.PI / 2; return [r * M * Math.cos(a), r * M * Math.sin(a)]; };
  const ekle = (a, b) => { ac.add(a + '|' + b); ac.add(b + '|' + a); if (!kom.has(a)) kom.set(a, []); if (!kom.has(b)) kom.set(b, []); kom.get(a).push(b); kom.get(b).push(a); };
  for (let t = 0; t < 5; t++) {
    ekle('C', ad(0, kayit.m + t * n[0] / 5));
    for (const [j, i0, y] of kayit.e) { const i = i0 + t * n[j] / 5; if (y === 0) ekle(ad(j, i), ad(j, i + 1)); else ekle(ad(j, i), ad(j + 1, i * (n[j + 1] / n[j]) + y - 1)); } }
  const giris = [0, 1, 2, 3, 4].map(t => (kayit.g + t * n[son] / 5));
  const yay = (r, a, b) => { const m = bes ? 1 : Math.max(1, Math.ceil(r * (b - a) / 0.32)); return Array.from({ length: m + 1 }, (_, i) => P(r, a + (b - a) * i / m)); };
  const duvar = [], kapi = [];
  for (let j = 0; j <= son; j++) { const w = TAU / n[j], r = R0 + j;
    for (let i = 0; i < n[j]; i++) {
      if (!ac.has(ad(j, i) + '|' + ad(j, i + 1))) duvar.push([P(r, (i + 1) * w), P(r + 1, (i + 1) * w)]);
      const ic = j === 0 ? 'C' : ad(j - 1, Math.floor(i * n[j - 1] / n[j])); if (!ac.has(ad(j, i) + '|' + ic)) duvar.push(yay(r, i * w, (i + 1) * w));
      if (j === son) { const g = giris.indexOf(i); (g < 0 ? duvar : kapi).push(yay(r + 1, i * w, (i + 1) * w)); } } }
  // çarpma ızgarası
  const izg = new Map(), B = 3, seg = [];
  for (const p of duvar.concat(kapi)) for (let i = 1; i < p.length; i++) seg.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]]);
  for (const s of seg) for (let x = Math.floor((Math.min(s[0], s[2]) - 1) / B); x <= Math.floor((Math.max(s[0], s[2]) + 1) / B); x++)
    for (let z = Math.floor((Math.min(s[1], s[3]) - 1) / B); z <= Math.floor((Math.max(s[1], s[3]) + 1) / B); z++) { const k = x + ',' + z; if (!izg.has(k)) izg.set(k, []); izg.get(k).push(s); }
  const yakin = (x, z) => izg.get(Math.floor(x / B) + ',' + Math.floor(z / B)) || [];
  const uzak = (s, x, z) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz))); return [x - s[0] - dx * t, z - s[1] - dz * t]; };
  const degiyor = (x, z, r) => yakin(x, z).some(s => { const [a, b] = uzak(s, x, z); return a * a + b * b < (r + YARI) ** 2; });
  const it = (o, r) => { for (let k = 0; k < 4; k++) { let d = false; for (const s of yakin(o.x, o.z)) { const [a, b] = uzak(s, o.x, o.z), u = Math.hypot(a, b), e = r + YARI - u; if (e > 1e-4 && u > 1e-6) { o.x += a / u * e; o.z += b / u * e; d = true; } } if (!d) break; } };
  const aci = (j, i) => (i + 0.5) * TAU / n[j], coz = (h) => h.split(':').map(Number);
  const orta = (h) => { if (h === 'C') return [0, 0]; const [j, i] = coz(h); return P(R0 + j + 0.5, aci(j, i)); };
  const uz = (a, b) => { if (a === 'C' || b === 'C') return M; const [ja, ia] = coz(a), [jb, ib] = coz(b); return (ja === jb ? 0 : M) + M * (R0 + Math.min(ja, jb) + 0.5) * Math.abs(kal(aci(ja, ia) - aci(jb, ib))); };
  const mesafe = new Map([['C', 0]]), once = new Map(), bit = new Set();   // kuleye metre cinsinden en kısa yol
  for (;;) { let a = null; for (const [h, d] of mesafe) if (!bit.has(h) && (a === null || d < mesafe.get(a))) a = h; if (a === null) break; bit.add(a);
    for (const b of kom.get(a)) { const d = mesafe.get(a) + uz(a, b); if (!mesafe.has(b) || d < mesafe.get(b) - 1e-6) { mesafe.set(b, d); once.set(b, a); } } }
  const yol = (g) => { const o = []; let a = ad(son, giris[g]); o.push(orta(a));
    while (a !== 'C') { const b = once.get(a); if (b === 'C') o.push([0, 0]); else { const [ja, ia] = coz(a), [jb, ib] = coz(b), ta = aci(ja, ia), tb = ta + kal(aci(jb, ib) - ta), r = R0 + (n[ja] > n[jb] || ja > jb ? jb : ja) + 0.5;
        if (ja > jb) o.push(P(r, ta)); for (let k = 1; k <= 4; k++) o.push(P(r, ta + (tb - ta) * k / 4)); o.push(orta(b)); } a = b; } return o; };
  const cikmaz = []; for (const [h, v] of kom) if (h !== 'C' && v.length === 1) { const [j, i] = coz(h); if (j === son && giris.includes(i)) continue; const [x, z] = orta(h), [a, b] = orta(v[0]), u = Math.hypot(x - a, z - b); cikmaz.push({ x: x + (x - a) / u * 0.75, z: z + (z - b) / u * 0.75, tur: (j * 7 + (i % (n[j] / 5)) * 3), yon: Math.atan2(x - a, z - b) }); }
  const basla = (g) => { const h = ad(son, giris[g]), [x, z] = orta(h), [a, b] = orta([...kom.get(h)].sort((q, w) => kom.get(w).length - kom.get(q).length)[0]); return { x, z, yon: Math.atan2(a - x, b - z) }; };
  const tumu = [...kom.keys()].map(h => [h, ...orta(h)]), hucre = (x, z) => { let e = null, m = 1e9; for (const q of tumu) { const d = (q[1] - x) ** 2 + (q[2] - z) ** 2; if (d < m && !engel(x, z, q[1], q[2])) { m = d; e = q[0]; } } return e || tumu.reduce((a, q) => (q[1] - x) ** 2 + (q[2] - z) ** 2 < (a[1] - x) ** 2 + (a[2] - z) ** 2 ? q : a)[0]; };
  // iki nokta arasında çit var mı (doğru parçası kesişmesi)
  const engel = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, u = Math.hypot(dx, dz), m = Math.ceil(u / 0.4); for (let i = 0; i <= m; i++) if (degiyor(ax + dx * i / m, az + dz * i / m, 0.02)) return true; return false; };
  return { orta, hucre, engel, duvar, kapi, degiyor, it, yol, basla, cikmaz, mesafe, kom, dis: (R0 + n.length) * M, bes, P, sinir: yay, ucgen: R0 + n.length };
}

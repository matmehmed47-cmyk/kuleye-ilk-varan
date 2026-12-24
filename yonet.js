// Odayı kuranın yetkileri: durdur, devam, yeniden başlat, odayı kapat, odadan çıkar. Bir de kopan, dönen, çıkan ve yalnız kalana haberler.
import { donuk, dondur, coz } from './saat.js?v=1798149413';
const $ = (k) => document.getElementById(k), yaz = (e, m) => { if (e.textContent !== m) e.textContent = m; }, gos = (e, v) => { if (e.hidden === v) e.hidden = !v; };
export function yonetKur(o) {
  const kopuk = new Map(); let el = -1, yalniz = false, uzun = false, emin = null, sonSn = 0, cikIm = '';
  const oyunda = () => { const d = o.oda(); return !!d && d.d.faz !== 'lobi' && o.mod() !== 'menu'; };
  // iki kez basınca olur: birincisi sorar
  const sor = (b, soru, f) => { b.addEventListener('click', () => { if (emin && emin.b === b) { clearTimeout(emin.z); yaz(b, emin.y); emin = null; f(); return; } if (emin) { clearTimeout(emin.z); yaz(emin.b, emin.y); } const y = b.textContent; emin = { b, y, z: setTimeout(() => { yaz(b, y); emin = null; }, 3000) }; yaz(b, soru); }); };
  for (const k of ['durH', 'durI']) { const b = $(k), f = () => { const d = o.oda(); if (d && d.sahipMi) d.durdur(); }; b.addEventListener('click', f); b.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && !e.isPrimary && document.elementFromPoint(e.clientX, e.clientY)?.closest('button') === b) f(); }); }   // öbür parmak yürürken click gelmez
  $('drDevam').addEventListener('click', () => { const d = o.oda(); if (d) d.surdur(); });
  sor($('drYeni'), 'Emin misin?', () => { const d = o.oda(); if (d) d.yenidenBasla(); }); sor($('drKapat'), 'Herkes çıkar, emin misin?', o.ayril); sor($('drCik'), 'Emin misin?', o.ayril);
  // donukken klavye oyuna gitmesin
  for (const t of ['keydown', 'keyup']) addEventListener(t, (e) => { if (donuk() && !(e.target instanceof Node && $('durdu').contains(e.target))) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  function haberler(d) { const m = o.mod(); if (d.d.el !== el) { el = d.d.el; kopuk.clear(); yalniz = uzun = false; for (const p of d.d.oyn) if (p.cik) kopuk.set(p.id, 'cik'); } if (m !== 'oyna' && m !== 'izle') return;
    for (const p of d.d.oyn) { if (p.id === d.ben) continue; const e = kopuk.get(p.id), y = p.cik ? 'cik' : d.acikMi(p.id) ? undefined : 'kop'; if (e === y || e === 'cik') continue; if (y) kopuk.set(p.id, y); else kopuk.delete(p.id); if (y === 'cik') o.bildir(`${o.ad(p.id)} oyundan çıktı`, '🚪'); else if (d.sahipMi && p.sure == null && p.kal == null) o.bildir(y ? `${o.ad(p.id)} bağlantısını kaybetti. İstersen durdur` : `${o.ad(p.id)} geri geldi`, y ? '📵' : '📶'); }
    if (d.d.son && !uzun) { uzun = true; if (d.d.oyn.every(p => p.sure == null) && m === 'oyna') o.duyur('Son 90 saniye!', 'Kuleyi henüz kimse bulamadı.'); }
    if (!yalniz && m === 'oyna' && d.d.oyn.length > 1 && d.d.oyn.every(p => p.id === d.ben || p.cik)) { yalniz = true; o.duyur('Yalnız kaldın', 'İstersen kuleyi bul, istersen Çık’a bas.'); } }
  // oda ekranında kuranın "Çıkar" düğmeleri
  function cikarYaz(d) { const e = $('cikar'), v = !!d && d.sahipMi && d.d.faz === 'lobi' && d.d.oyn.length > 1; gos(e, v); if (!v) { cikIm = ''; return; } const l = d.d.oyn.filter(p => p.id !== d.ben), im = l.map(p => p.id + p.kk).join(); if (im === cikIm) return; cikIm = im; if (emin && e.contains(emin.b)) { clearTimeout(emin.z); emin = null; } e.textContent = ''; const s = document.createElement('span'); s.textContent = 'Odadan çıkar:'; e.append(s); for (const p of l) { const b = document.createElement('button'); b.textContent = (p.kk >= 0 ? o.ad(p.id) : 'Seçmeyen') + ' ✕'; sor(b, 'Çıkarılsın mı?', () => d.cikar(p.id)); e.append(b); } }
  return { get donuk() { return donuk(); },
    // her ekran karesinde; donuksa true döner ve oyun ilerlemez
    guncelle() { const d = o.oda(), v = oyunda() && d.durak; cikarYaz(d); const b = oyunda() && d.sahipMi && !v; gos($('durH'), b); gos($('durI'), b);
      if (v !== donuk()) { document.body.classList.toggle('donuk', v); if (v) { o.dondu(); dondur(); o.ses.ses.uyu(true); sonSn = 0; } else { coz(); if (!document.hidden) o.ses.ses.uyu(false); gos($('durdu'), false); if (oyunda()) o.ses.nota(880, 0, 0.5); } if (emin) { clearTimeout(emin.z); yaz(emin.b, emin.y); emin = null; } }
      if (!v) { if (oyunda()) haberler(d); return false; }
      gos($('durdu'), true); const s = d.surer, say = s != null; if (say && !$('durdu').classList.contains('say')) o.ciz(); $('durdu').classList.toggle('say', say); gos($('drK'), !say); gos($('drS'), say); if (say) { const n = Math.max(1, Math.ceil(s)); yaz($('drS'), String(n)); if (n !== sonSn) { if (!document.hidden) o.ses.ses.uyu(false); sonSn = n; o.ses.nota(440, 0, 0.22); } return true; }
      const sh = d.sahipMi, kop = d.d.oyn.filter(p => p.id !== d.ben && !p.cik && !d.acikMi(p.id)).map(p => o.ad(p.id)); yaz($('drY'), sh ? 'Herkesin oyunu durdu. Süre de işlemiyor.' : `${o.ad(d.d.sahip)} oyunu durdurdu. Devam edince kaldığın yerden sürersin.`); yaz($('drB'), kop.length ? `📵 Bağlı değil: ${kop.join(', ')}` : ''); for (const k of ['drDevam', 'drYeni', 'drKapat']) gos($(k), sh); gos($('drCik'), !sh); return true; } }; }

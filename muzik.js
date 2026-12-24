// Fon müziği: herkes kendi telefonunda istediği parçaları ekler, yarışta sırayla çalar. Dosyalar m/*.mp3 (tasarim/muzik/yap.py üretir, -18 LUFS). Hiç eklemeyene dosya inmez.
// Tek <audio> kullanılır: iPhone bir dokunuşla yalnız o öğeye izin verir; ses düzeyi iPhone'da ancak WebAudio üstünden ayarlanır (SES.muzikYolu).
const CC4 = 'CC BY 4.0', CC3 = 'CC BY 3.0', CC0 = 'CC0', OGA = 'https://opengameart.org/content/', INC = 'https://incompetech.com/music/royalty-free/index.html?isrc=';
// k: 1 korkutucu bölümünde
export const PARCA = [
  { d: 'oyuncak', ad: 'Bozuk Oyuncak', his: 'Ağır davul, oyuncak piyano', e: '🤡', r: '#7a1f4d', on: 0, as: 'Pop Goes the Weasel', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1100724', k: 1 },
  { d: 'ninni', ad: 'Gel Oynayalım', his: 'Ürkütücü çocuk şarkısı', e: '👧', r: '#54306e', on: 20, as: 'Come Play with Me', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1400042', k: 1 },
  { d: 'ev', ad: 'Lanetli Ev', his: 'Tüyler ürperten kemanlar', e: '🏚️', r: '#3b4a3a', on: 0, as: 'This House', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1500055', k: 1 },
  { d: 'diyar', ad: 'Korku Diyarı', his: 'Piyano ve ani vuruşlar', e: '👹', r: '#7c2a12', on: 15, as: 'Welcome to HorrorLand', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1500070', k: 1 },
  { d: 'sus', ad: 'Sakın Ses Çıkarma', his: 'Koro, gittikçe büyür', e: '🤫', r: '#24465c', on: 10, as: 'Hush', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1400004', k: 1 },
  { d: 'kalp', ad: 'Kalp Atışı', his: 'Karanlık, dup dup', e: '💓', r: '#8f1f33', on: 10, as: 'Heartbeat', kim: 'tcarisland', l: CC4, u: OGA + 'heartbeat', k: 1 },
  { d: 'kovala', ad: 'Kovalamaca', his: 'Davullu, sert', e: '🥁', r: '#a34a14', on: 20, as: 'Movement Proposition', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1100778' },
  { d: 'zaman', ad: 'Zaman Daralıyor', his: 'Gergin, acele ettirir', e: '⏳', r: '#1f5f7a', on: 0, as: 'Running Out of Time', kim: 'Eric Matyas (www.soundimage.org)', l: CC3, u: OGA + 'running-out-of-time-looping' },
  { d: 'kosu', ad: 'Hızlı Koşu', his: 'Elektronik, tempolu', e: '⚡', r: '#5a36a0', on: 8, as: 'Chase!', kim: 'Ted Kerr', l: CC0, u: OGA + 'chase' },
  { d: 'savas', ad: 'Büyük Savaş', his: 'Film gibi, en güçlüsü', e: '🎺', r: '#3d4a63', on: 25, as: 'Volatile Reaction', kim: 'Kevin MacLeod (incompetech.com)', l: CC4, u: INC + 'USUAN1400039' },
  { d: 'col', ad: 'Çöl Rüzgârı', his: 'Doğu ezgili, davullu', e: '🏜️', r: '#a8661c', on: 0, as: 'The Eternal Sands', kim: 'HitCtrl', l: CC3, u: OGA + 'fantasy-music-the-eternal-sands' }];
const DUZ = [0.17, 0.3, 0.5], SESSIZ = 'data:audio/wav;base64,UklGRkQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
export function muzikKur({ $, SES, ac: sesAc, acilinca }) {
  const bul = (d) => PARCA.find(p => p.d === d), yer = (d) => new URL('m/' + d + '.mp3', import.meta.url).href;
  let liste = [], duz = 1, sira = 0, el = null, yol = null, izinli = false, dinle = null, yaris = false, calan = null, bek = 0, hata = 0, hizT = 0, ilk = true, sonV = -1, kalanSes = 1; const yerinde = {}, bozuk = new Set();
  try { const k = JSON.parse(localStorage.getItem('muzik') || '{}'); liste = (Array.isArray(k.l) ? k.l : []).filter((d, i, a) => bul(d) && a.indexOf(d) === i); if ([0, 1, 2].includes(k.v)) duz = k.v; } catch (e) {}
  const sakla = () => { try { localStorage.setItem('muzik', JSON.stringify({ l: liste, v: duz })); } catch (e) {} }, acik = () => !$('muz').hidden;
  const istenen = () => acik() && dinle ? dinle : yaris && liste.length ? liste[sira % liste.length] : null;
  function cal() { if (!el || !calan || document.hidden) return; const s = el.play(); if (s) s.then(() => { izinli = true; }).catch(() => {}); }
  function kurEl() { if (el) return; el = new Audio(); el.preload = 'auto'; el.preservesPitch = el.webkitPreservesPitch = false;   // hızlanınca sesi de hafif incelir, telefonu yormaz
    el.addEventListener('ended', () => { if (!calan) return; yerinde[calan] = 0; if (!dinle && liste.length > 1) { sira = (sira + 1) % liste.length; gec(true); } else { el.currentTime = 0; cal(); } });
    el.addEventListener('playing', () => { if (calan) { hata = 0; bozuk.delete(calan); } yaz(); }); el.addEventListener('pause', yaz); el.addEventListener('waiting', yaz);
    el.addEventListener('error', () => { if (!calan) return; bozuk.add(calan); const d = calan; calan = null; if (dinle === d) dinle = null; else if (++hata <= 6) { sira = (sira + 1) % Math.max(1, liste.length); bek = 2; } else bek = 20; yaz(); }); }
  // dokunuş: iPhone'da müziğe izin ve yarım kalan çalmayı sürdürme
  function dokun() { if (!liste.length && !acik()) return; kurEl(); if (!yol) { yol = SES.muzikYolu(el); } if (calan) { if (el.paused) cal(); } else if (!izinli) { el.src = SESSIZ; const s = el.play(); if (s) s.then(() => { izinli = true; }).catch(() => {}); } }
  for (const t of ['click', 'touchend', 'keydown']) window.addEventListener(t, () => dokun(), true);
  document.addEventListener('visibilitychange', () => { if (!el || !calan) return; if (document.hidden) el.pause(); else cal(); });
  // çalanı değiştirir; önceki parçanın yerini aklında tutar
  function gec(bas) { const y = istenen(); if (y === calan && !bas) return; kurEl(); if (!yol) yol = SES.muzikYolu(el); if (calan && !el.ended) yerinde[calan] = el.currentTime; calan = y; if (!y) { el.pause(); yaz(); return; } const p = bul(y), t = dinle === y ? p.on : yerinde[y] || 0; el.src = yer(y); el.playbackRate = el.defaultPlaybackRate = 1; if (t > 0.5) { const f = () => { el.removeEventListener('loadedmetadata', f); if (calan === y && t < el.duration - 3) el.currentTime = t; }; el.addEventListener('loadedmetadata', f); } if (yol) yol.simdi(0); sonV = -1; cal(); yaz(); }
  // her karede: o = { yaris, kis: 0-1 kısma, hiz: 0-1 heyecan }
  function guncelle(dt, o) { if ((o.yaris && !yaris) || o.yeni) { if (acik()) kapat(); if (o.yeni) { for (const k in yerinde) delete yerinde[k]; hata = 0; bozuk.clear(); if (liste.length) { sira = ilk ? 0 : (sira + 1) % liste.length; ilk = false; } } } yaris = o.yaris; if (!liste.length && !dinle && !calan) return; if (bek > 0) bek -= dt;
    const y = istenen(); if (y !== calan) { kalanSes = Math.max(0, kalanSes - dt * 3.3); if (kalanSes <= 0 || !calan) { if (bek <= 0 || !y) gec(); } } else kalanSes = Math.min(1, kalanSes + dt * 1.6);
    if (!yol || !calan) return; const v = DUZ[duz] * (dinle === calan ? 1 : 1 - 0.75 * Math.min(1, o.kis || 0)) * (y === calan ? 1 : 0) ; if (Math.abs(v - sonV) > 0.004) { yol.git(v, v < sonV ? 0.09 : 0.45); sonV = v; }
    if ((hizT -= dt) < 0) { hizT = 0.5; const h = dinle === calan ? 1 : Math.round((1 + 0.12 * Math.min(1, o.hiz || 0)) * 50) / 50; if (el.playbackRate !== h) el.playbackRate = h; } }
  // ---- pencere ----
  const kart = PARCA.map((p, i) => { if (!i || !p.k !== !PARCA[i - 1].k) { const h = document.createElement('h3'); h.textContent = p.k ? '👻 Korkutucu' : '🏃 Heyecanlı'; $('mlis').append(h); } const k = document.createElement('div'); k.className = 'mk'; k.style.setProperty('--r', p.r); const d = document.createElement('button'), y = document.createElement('div'), e = document.createElement('button'), b = document.createElement('b'), s = document.createElement('span'); d.className = 'mdin'; e.className = 'mekle'; b.textContent = p.ad; s.textContent = p.his; y.append(b, s); k.append(d, y, e); $('mlis').append(k);
    d.onclick = () => { sesAc(); dinle = dinle === p.d ? null : p.d; bozuk.delete(p.d); bek = 0; if (istenen() !== calan) gec(); yaz(); };
    e.onclick = () => { sesAc(); const i = liste.indexOf(p.d); if (i >= 0) { const simdi = liste[sira % liste.length]; liste.splice(i, 1); const n = liste.indexOf(simdi); sira = n >= 0 ? n : liste.length ? i % liste.length : 0; } else { liste.push(p.d); if (yaris && !dinle) sira = liste.length - 1; } bek = 0; hata = 0; sakla(); if (!dinle && istenen() !== calan) gec(); yaz(); }; return { p, k, d, s, e }; });
  function yaz() { const n = liste.length, t = n ? `🎵 ${n} müzik ekli` : '🎵 Müzik ekle'; for (const i of ['muzG', 'muzO']) if ($(i).textContent !== t) { $(i).textContent = t; $(i).classList.toggle('var', n > 0); }
    if (!acik()) return; for (const { p, k, d, s, e } of kart) { const v = liste.includes(p.d), c = calan === p.d && el && !el.paused; k.classList.toggle('ekli', v); k.classList.toggle('cal', !!c); d.textContent = dinle === p.d ? '⏸' : p.e; d.setAttribute('aria-label', dinle === p.d ? `${p.ad}, durdur` : `${p.ad}, dinle`); d.setAttribute('aria-pressed', dinle === p.d); e.textContent = v ? '✓ Eklendi' : 'Ekle'; e.setAttribute('aria-pressed', v); e.setAttribute('aria-label', v ? `${p.ad}, listeden çıkar` : `${p.ad}, ekle`); s.textContent = bozuk.has(p.d) ? 'Açılamadı, yeniden dene' : c && dinle !== p.d ? 'Şimdi çalıyor' : p.his; }
    $('myaz').textContent = !SES.ses.acik ? 'Oyunun sesi kapalı. Müziği duymak için önce sesi aç.' : n ? (n > 1 ? `${n} müzik ekli, yarışta sırayla çalar.` : yaris ? 'Arkada çalıyor. Başka müzik de ekleyebilirsin.' : 'Yarış başlayınca çalar.') : 'Resme dokun, dinle. Beğendiklerini ekle.'; $('mkap').hidden = !n; [...$('mduz').children].forEach((b, i) => b.setAttribute('aria-pressed', i === duz)); }
  function ac() { $('muz').hidden = false; if (acilinca) acilinca(); dokun(); yaz(); }
  function kapat() { dinle = null; $('muz').hidden = true; if (calan !== istenen()) kalanSes = Math.min(kalanSes, 0.6); yaz(); }
  for (const i of ['muzG', 'muzO', 'muzH', 'muzI']) $(i).onclick = () => { sesAc(); ac(); }; $('muzH').addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && !e.isPrimary && document.elementFromPoint(e.clientX, e.clientY) === $('muzH')) $('muzH').onclick(); });   // öbür parmak yürürken click gelmez
  $('mtam').onclick = $('mcar').onclick = kapat; $('mkap').onclick = () => { liste = []; dinle = null; sira = 0; sakla(); yaz(); };
  [...$('mduz').children].forEach((b, i) => { b.onclick = () => { duz = i; sonV = -1; sakla(); yaz(); }; }); window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik()) kapat(); });
  for (const p of PARCA) { const l = document.createElement('li'), a = document.createElement('a'); a.href = p.u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = `“${p.as}”`; l.append(a, ` ${p.kim}, `); const x = document.createElement('a'); x.href = p.l === CC0 ? 'https://creativecommons.org/publicdomain/zero/1.0/' : `https://creativecommons.org/licenses/by/${p.l.slice(-3)}/`; x.target = '_blank'; x.rel = 'noopener'; x.textContent = p.l; l.append(x); $('msah').append(l); }
  yaz();
  return { guncelle, kapat, get d() { return { liste: [...liste], duz, dinle, calan, sira, v: +sonV.toFixed(3), yaris, izinli, sure: el ? +el.currentTime.toFixed(1) : 0, dur: el ? el.paused : true, hiz: el ? el.playbackRate : 0, yol: !!yol }; } };
}

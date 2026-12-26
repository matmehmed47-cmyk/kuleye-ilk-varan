// Odanın kuralları (ekran bilmez). Sahip = odayı kuran; durumu o yönetir, kaybolursa sıradaki oyuncu devralır.
// Durum: { sahip, rev, faz: 'lobi'|'geri'|'yaris', el, no, sev, mek (seçilen mekân, 2 rastgele), gun (0 gece, 1 gündüz), mk (oynanan mekân), bas, son, oyn: [{ id, kk, gir, sure, kal, cik }] }   zamanlar sahibin saatiyle ms
// Durdurma: dur = durduğu an, sur = yeniden akacağı an (sahibin saati), kay = bugüne kadar durulan toplam ms. saat() oyun saatidir, durunca durur; bas ve son da oyun saatiyledir.
// UZUN süre kimse varamazsa son sayım kendiliğinden başlar. İlk kişi kuleye varınca son = o an + SURE; süre dolunca bitiremeyenler kuleye kalan yolu (kal, metre) bildirir.
import { agKur, kimlik } from './ag.js?v=1798273088';
export const EN_COK = 5, SURE = 90000, UZUN = 600000, SURDUR = 3000; export const mekCek = (m) => m === 2 ? (Math.random() < 0.5 ? 0 : 1) : m === 1 ? 1 : 0; const simdi = () => Date.now(), tam = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
// gelen durum bozuksa hiç alınmaz (yanlış tip döngüyü durdurabilir)
const duzgun = (d) => !!d && typeof d.sahip === 'string' && tam(d.rev, 0, 1e9) && tam(d.el, 0, 1e9) && tam(d.no, 0, 1e6) && tam(d.sev, 0, 2) && (d.mek == null || tam(d.mek, 0, 2)) && (d.mk == null || tam(d.mk, 0, 1)) && (d.gun == null || tam(d.gun, 0, 1)) && Number.isFinite(d.bas) && [d.son, d.dur, d.sur, d.kay].every(v => v == null || Number.isFinite(v)) && ['lobi', 'geri', 'yaris'].includes(d.faz) && (d.gecen == null || Array.isArray(d.gecen)) && [d.krt, d.sonK].every(k => k == null || Array.isArray(k) && k.length <= EN_COK && k.every(i => typeof i === 'string')) && Array.isArray(d.oyn) && d.oyn.length <= EN_COK && d.oyn.every(p => p && typeof p.id === 'string' && tam(p.kk, d.faz === 'lobi' ? -1 : 0, 4) && tam(p.gir, 0, 4) && (p.sure == null || Number.isFinite(p.sure)) && (p.kal == null || Number.isFinite(p.kal)));
export class Oda {
  constructor(o) { Object.assign(this, { ben: o.ben || kimlik(), olay: o.olay || (() => {}), aracilar: o.aracilar, yeniNo: o.yeniNo, sinir: o.sinir || SURE, uzun: o.uzun || UZUN, atil: new Set(), d: null, ag: null, gor: new Map(), sag: 0, fark: 0, enRtt: 1e9, istek: -1, kuruyor: false, bitti: false, sonHal: 0 }); }
  get sahipMi() { return !!this.d && this.d.sahip === this.ben; } get kendim() { return this.d && this.d.oyn.find(p => p.id === this.ben); } ham() { return simdi() + (this.sahipMi ? 0 : this.fark); }
  saat() { const h = this.ham(), d = this.d; if (!d) return h; const k = d.kay || 0; return d.dur == null ? h - k : d.sur != null && h >= d.sur ? h - k - (d.sur - d.dur) : d.dur - k; }
  get durak() { const d = this.d; return !!d && d.dur != null && !(d.sur != null && this.ham() >= d.sur); } get surer() { const d = this.d; return d && d.dur != null && d.sur != null ? (d.sur - this.ham()) / 1000 : null; }
  durdur() { const d = this.d; if (!this.sahipMi || d.faz === 'lobi' || d.dur != null) return; d.dur = simdi(); d.sur = null; this.yay(); }
  surdur() { const d = this.d; if (!this.sahipMi || d.dur == null || d.sur != null) return; d.sur = simdi() + SURDUR; this.yay(); }
  akit() { const d = this.d; if (d.dur != null) d.kay = (d.kay || 0) + (d.sur ?? simdi()) - d.dur; d.dur = d.sur = null; }
  acikMi(id) { return id === this.ben || simdi() - this.gordum(id) < 7000; }
  gordum(id) { return Math.max(this.gor.get(id) || 0, this.sag); }   // sag: bu telefonun kesintisiz dinlediği sürenin başı; uyurken duymadıkları yok sayılmaz
  async baglan(sifre) { this.sifre = sifre; this.ag = await agKur(sifre, this.ben, (m) => this.al(m), (n) => { this.olay('ag', n); if (n && this.d && !this.sahipMi) this.yolla({ t: 'gir' }); }, this.aracilar); if (this.bitti) { this.ag.kapat(); throw new Error('iptal'); } for (let i = 0; i < 120 && !this.ag.acik; i++) { await new Promise(r => setTimeout(r, 100)); if (this.bitti) throw new Error('iptal'); } if (!this.ag.acik) { this.kapat(); throw new Error('İnternete ulaşılamadı. Bağlantını kontrol et.'); } }
  yolla(m, h) { return this.ag ? this.ag.yolla(m, h) : 0; }
  // bu şifreyle açık oda var mı
  async ara(ms = 2600) { this.cevap = null; const s = simdi(); let n = 0; while (simdi() - s < ms) { if (n++ % 6 === 0) this.yolla({ t: 'var' }); await new Promise(r => setTimeout(r, 100)); if (this.bitti) throw new Error('iptal'); if (this.cevap) break; } return this.cevap; }
  async kur(sifre, sev, mek, gun) { await this.baglan(sifre); if (await this.ara()) { this.kapat(); throw new Error('Bu şifreyle açık bir oda var. Başka 4 rakam seç.'); } this.ilk(sev, mek, gun); }
  ilk(sev, mek = 0, gun = 0) { this.d = { sahip: this.ben, rev: 1, faz: 'lobi', el: 0, no: this.yeniNo([]), sev, mek, mk: mekCek(mek), gun: gun === 1 ? 1 : 0, bas: 0, oyn: [{ id: this.ben, kk: -1, gir: 0, sure: null }], gecen: [] }; this.dongu(); this.yay(); }
  async gir(sifre, donus, { bekle, haber, sev, mek, gun } = {}) { await this.baglan(sifre); let c = await this.ara(donus ? 14000 : 6000); if (!c && sev != null) { this.ilk(sev, mek, gun); return; } if (!c && bekle) { if (haber) haber(); c = await this.ara(bekle); } if (!c) { this.kapat(); throw new Error('Bu şifreyle açık oda bulunamadı.'); } this.kabul(c); this.dongu(); for (let i = 0; i < 50 && !this.kendim && !(i > 15 && this.d.faz !== 'lobi' && !this.red); i++) { if (i % 8 === 0) this.yolla({ t: 'gir' }); await new Promise(r => setTimeout(r, 100)); if (this.bitti) throw new Error('iptal'); if (this.red) break; } if (!this.kendim && (this.red || this.d.faz === 'lobi')) { const r = this.red; this.kapat(); throw new Error(r || 'Odaya girilemedi, tekrar dene.'); } }
  dongu() { this.zam = setInterval(() => this.tik(), 500); }
  tik() { if (this.bitti || !this.d) return; const n = simdi(), d = this.d; if (n - (this.sonTik || 0) > 3000 || !this.ag.canli) this.sag = n; this.sonTik = n;
    if (this.sahipMi) { let deg = false; if (d.faz === 'lobi') { const k = d.oyn.filter(p => p.id === this.ben || n - this.gordum(p.id) < 15000); if (k.length !== d.oyn.length) { d.oyn = k; deg = true; } } if (d.dur != null && d.sur != null && n >= d.sur) { this.akit(); deg = true; } if (d.faz === 'geri' && this.saat() >= d.bas) { d.faz = 'yaris'; deg = true; } if (d.faz === 'yaris' && !d.son && this.saat() - d.bas > this.uzun) { d.son = this.saat() + this.sinir; deg = true; } if (deg) this.yay(); else if (n - this.sonHal > 900) this.yay(true); }
    else { if (n - (this.sonSaat || 0) > (this.enRtt > 400 ? 700 : 3000)) { this.sonSaat = n; this.yolla({ t: 'saat', a: n }); } if (!this.kendim && !this.red) this.yolla({ t: 'gir' });
      if (n - this.gordum(d.sahip) > 9000) { const y = d.oyn.filter(p => p.id !== d.sahip && this.acikMi(p.id))[0]; if (y && y.id === this.ben) { const f = this.fark; this.kaydir(d, f); this.fark = 0; d.sahip = this.ben; d.rev += 100; this.olay('sahip'); this.yay(); } } }
    this.kedi(this.kediR); if (n - (this.sonVar || 0) > 2000) { this.sonVar = n; this.yolla({ t: 'nabiz' }); } }
  kaydir(d, f) { for (const k of ['bas', 'son', 'dur', 'sur']) if (d[k]) d[k] -= f; }
  yay(ayni) { if (!this.sahipMi) return; if (!ayni) { this.d.rev++; this.olay('durum'); } this.sonHal = simdi(); this.yolla({ t: 'oda', d: this.d, z: simdi() }); }
  kabul(d, z) { const e = this.d; if (e && (d.rev < e.rev || d.rev === e.rev && d.sahip > e.sahip)) return; const sahipti = this.sahipMi; if (e && e.sahip !== d.sahip) { this.enRtt = 1e9; this.sonSaat = 0; } if (z != null && this.enRtt > 1e8 && d.sahip !== this.ben) this.fark = z - simdi(); const yeni = !e || d.rev !== e.rev || d.sahip !== e.sahip; this.d = d; if (this.kendim || yeni && d.faz === 'lobi') this.red = null; if (sahipti && d.sahip !== this.ben) this.olay('durum'); else if (yeni) this.olay('durum'); }
  al(m) { if (this.bitti) return; this.gor.set(m.k, simdi()); const d = this.d;
    switch (m.t) {
      case 'oda': if (!duzgun(m.d) || !Number.isFinite(m.z)) return; if (!d) { this.cevap = m.d; if (this.enRtt > 1e8) this.fark = m.z - simdi(); return; } if (m.d.sahip === m.k) this.kabul(m.d, m.z); break;
      case 'var': if (this.sahipMi) this.yay(true); else if (d && d.sahip === m.k) this.yolla({ t: 'hatirla', h: m.k, d }); break;
      case 'hatirla': if (!d && m.h === this.ben && duzgun(m.d) && m.d.sahip === this.ben) this.cevap = m.d; break;
      case 'saat': if (this.sahipMi) this.yolla({ t: 'saatc', h: m.k, a: m.a, b: simdi() }); break;
      case 'saatc': if (m.h === this.ben && d && m.k === d.sahip) { const n = simdi(), r = n - m.a; if (r >= 0 && r < this.enRtt + 30 && Number.isFinite(m.b)) { this.enRtt = Math.min(this.enRtt, r); this.fark = m.b - (m.a + n) / 2; } } break;
      case 'gir': if (this.sahipMi) { if (this.atil.has(m.k)) { this.yolla({ t: 'red', h: m.k, at: 1, y: 'Odayı kuran seni odadan çıkardı.' }); return; } if (d.oyn.some(p => p.id === m.k)) { this.yay(true); return; } if (d.oyn.filter(p => !p.cik).length >= EN_COK) this.yolla({ t: 'red', h: m.k, y: 'Oda dolu, en çok 5 kişi oynanır.' }); else if (d.faz !== 'lobi') this.yay(true); /* yarış sürüyor: bekler, el bitince kendiliğinden girer */ else { d.oyn.push({ id: m.k, kk: -1, gir: 0, sure: null }); this.yay(); } } break;
      case 'red': if (m.h !== this.ben || d && m.k !== d.sahip) break; if (m.at) { this.red = m.y; this.olay('kapandi', m.y); } else if (!this.kendim) this.red = m.y; break;
      case 'kapandi': if (d && m.k === d.sahip) this.olay('kapandi', ''); break;
      case 'kukla': if (this.sahipMi) this.ver(m.k, m.i); break;
      case 'kedi': if (this.sahipMi) this.kediVer(m.k, m.r); break;
      case 'bitti': if (this.sahipMi) this.bitir(m.k, m.sure, m.el); break;
      case 'kal': if (this.sahipMi) this.kaldi(m.k, m.m, m.el); break;
      case 'cik': if (this.sahipMi) this.at(m.k); else if (d && m.k === d.sahip) this.gor.set(m.k, simdi() - 8500); break;
      case 'devir': if (d && m.k === d.sahip && m.y === this.ben && duzgun(m.d)) { const f = this.fark; this.d = m.d; this.kaydir(this.d, f); this.fark = 0; this.d.sahip = this.ben; this.d.rev = Math.max(d.rev, m.d.rev) + 100; this.olay('sahip'); this.yay(); } break;
      case 'konum': if (d && m.el === d.el) this.olay('konum', m); break;
      case 'tepki': case 'toplu': case 'tuzak': case 'tuzakc': case 'yerh': case 'yerk': case 'bomba': case 'pbomba': case 'pvur': this.olay(m.t, m); break;
      case 'izle': this.olay('izle', m); } }
  ver(id, i) { const d = this.d, p = d.oyn.find(q => q.id === id); if (!p || d.faz !== 'lobi' || !tam(i, -1, 4)) return; if (i >= 0 && d.oyn.some(q => q.id !== id && q.kk === i)) { this.yay(true); return; } if (p.kk !== i) { p.kk = i; this.yay(); } }
  kukla(i) { if (this.sahipMi) this.ver(this.ben, i); else this.yolla({ t: 'kukla', i }); }
  // Büşra'nın kuklasını alanın kedi rengi (0 tekir, 1 sarman, 2 beyaz); ileti kaybolursa tik yeniden söyler
  kediVer(id, r) { const p = this.d.oyn.find(q => q.id === id); if (p && tam(r, 0, 2) && (p.r || 0) !== r) { p.r = r; this.yay(); } }
  kedi(r) { this.kediR = r; const p = this.kendim; if (r == null || !p || (p.r || 0) === r) return; if (this.sahipMi) this.kediVer(this.ben, r); else this.yolla({ t: 'kedi', r }); }
  seviye(s) { if (this.sahipMi && this.d.faz === 'lobi') { this.d.sev = s; this.yay(); } }
  mekan(m) { if (this.sahipMi && this.d.faz === 'lobi' && tam(m, 0, 2) && m !== this.d.mek) { this.d.mek = m; this.d.mk = mekCek(m); this.yay(); } }
  zaman(g) { if (this.sahipMi && this.d.faz === 'lobi' && tam(g, 0, 1) && g !== (this.d.gun || 0)) { this.d.gun = g; this.yay(); } }
  get baslar() { const d = this.d; return this.sahipMi && d.faz === 'lobi' && d.oyn.length > 1 && d.oyn.every(p => p.kk >= 0); }
  basla() { if (!this.baslar) return false; const d = this.d, g = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; } d.oyn.forEach((p, i) => { p.gir = g[i]; p.sure = p.kal = null; p.cik = 0; }); { /* yer değiştirme kartı kurası: 4-5 kişide 2, 2-3 kişide 1; geçen yarışta çıkana çıkmaz (2 ve 4 kişide çıkabilir, yoksa kimde olduğu belli olur) */ const once = d.oyn.length === 3 || d.oyn.length > 4 ? d.sonK || [] : [], k = d.oyn.map(p => [p.id, Math.random() + (once.includes(p.id) ? 1 : 0)]).sort((a, b) => a[1] - b[1]); d.krt = d.sonK = k.slice(0, d.oyn.length > 3 ? 2 : 1).map(q => q[0]); } d.son = null; d.el++; d.faz = 'geri'; d.bas = this.saat() + 11000; /* kura ekranı + 3-2-1 */ this.yay(); return true; }
  bitir(id, sure, el) { const d = this.d, p = d.oyn.find(q => q.id === id); if (!p || d.faz !== 'yaris' && d.faz !== 'geri' || el !== d.el || p.sure != null || p.kal != null || !(sure > 0 && sure < 1e5) || d.son && d.bas + sure * 1000 > d.son + 600) { this.yay(true); return; } p.sure = Math.round(sure * 100) / 100; if (!d.son) d.son = this.saat() + this.sinir; this.yay(); }
  // süre doldu, kuleye m metre kala
  kaldi(id, m, el) { const d = this.d, p = d.oyn.find(q => q.id === id); if (!p || d.faz !== 'yaris' || el !== d.el || !d.son || this.saat() < d.son - 600 || p.sure != null || p.kal != null || !(m >= 0 && m < 1e4)) { this.yay(true); return; } p.kal = Math.max(1, Math.round(m)); this.yay(); }
  kaldim(m) { if (this.sahipMi) this.kaldi(this.ben, m, this.d.el); else this.yolla({ t: 'kal', m, el: this.d.el }); }
  get kalan() { return this.d && this.d.son && this.d.faz === 'yaris' ? (this.d.son - this.saat()) / 1000 : null; }
  bitirdim(sure) { if (this.sahipMi) this.bitir(this.ben, sure, this.d.el); else this.yolla({ t: 'bitti', sure, el: this.d.el }); }
  at(id) { const d = this.d; if (d.faz === 'lobi') d.oyn = d.oyn.filter(p => p.id !== id); else { const p = d.oyn.find(q => q.id === id); if (p) p.cik = 1; } this.yay(); }
  // bitenler süreye göre, sonra süresi dolanlar kalan yola göre, sonra yarışanlar
  siralama() { return this.d.oyn.slice().sort((a, b) => (a.sure ?? (a.kal != null ? 1e6 + a.kal : 1e9)) - (b.sure ?? (b.kal != null ? 1e6 + b.kal : 1e9)) || a.gir - b.gir); }
  get hepsiBitti() { return this.d.oyn.every(p => p.sure != null || p.kal != null || p.cik || !this.acikMi(p.id)); }
  // çıkarılan kişi aynı kimlikle geri giremez
  cikar(id) { const d = this.d; if (!this.sahipMi || d.faz !== 'lobi' || id === this.ben) return; this.atil.add(id); d.oyn = d.oyn.filter(p => p.id !== id); this.yolla({ t: 'red', h: id, at: 1, y: 'Odayı kuran seni odadan çıkardı.' }); this.yay(); }
  // yarışı bırakıp yeni labirentle hemen başlatır; bekleyen varsa kukla seçsin diye odaya döner
  yenidenBasla() { if (!this.sahipMi || this.d.faz === 'lobi') return; const bek = [...this.gor].some(([id, t]) => simdi() - t < 6000 && !this.d.oyn.some(p => p.id === id)); this.yeniEl(true); if (bek || !this.basla()) this.yay(); }
  yeniEl(sus) { if (!this.sahipMi) return; const d = this.d; this.akit(); d.gecen = [...(d.gecen || []), d.no].slice(-80); d.no = this.yeniNo(d.gecen); d.mk = mekCek(d.mek); d.faz = 'lobi'; d.oyn = d.oyn.filter(p => !p.cik && this.acikMi(p.id)); d.son = null; d.oyn.forEach(p => { p.sure = p.kal = null; }); if (!sus) this.yay(); }
  // hepsi: odayı kuran bilerek çıktı, oda herkes için kapanır; yoksa yöneticilik sıradakine geçer
  kapat(hepsi) { if (this.bitti) return; this.bitti = true; clearInterval(this.zam); const a = this.ag; if (a && hepsi && this.sahipMi) { for (const s of [0, 250, 700, 1400, 2400]) setTimeout(() => a.yolla({ t: 'kapandi' }), s); setTimeout(() => a.kapat(), 2900); return; } if (a) { if (this.d) { if (this.sahipMi) { const y = this.d.oyn.find(p => p.id !== this.ben && this.acikMi(p.id) && !p.cik); if (y) { const e = this.d, p = e.oyn.find(q => q.id === this.ben); if (e.faz === 'lobi') e.oyn = e.oyn.filter(q => q !== p); else if (p) p.cik = 1; a.yolla({ t: 'devir', y: y.id, d: e }); } } a.yolla({ t: 'cik' }); } setTimeout(() => a.kapat(), 400); } } }

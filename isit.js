// Isıtma: doku ve shader ilk görünüşte yüklenir, kare donar. Hepsi menüde ve geri sayımda azar azar bir kez çizdirilir; yarışta ilk kez görünen şey hazır olur.
import * as THREE from 'three';
const KAT = 7;
export function isitKur(R, S, kam) {
  const dk = new WeakSet(), k = new THREE.PerspectiveCamera(); let gor = new WeakMap(), sira = [], bekle = true;
  // aynı malzemenin aynı türden ikinci nesnesi beklemez: shader'ı ve dokusu ortaktır
  const yeni = (m, o) => { const g = (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + o.type + Object.keys(o.geometry.attributes).sort(); let s = gor.get(m); if (!s) gor.set(m, s = new Set()); if (s.has(g)) return false; s.add(g); return true; };
  function topla() { bekle = false; const doku = [], ciz = [];
    S.traverse(o => { if (o.isLight) { o.layers.enable(KAT); return; } if (!o.material || !o.geometry) return; const l = [].concat(o.material);
      for (const m of l) { if (m.transparent && m.side === THREE.DoubleSide && o.geometry.type !== 'CylinderGeometry') m.forceSinglePass = true;   // yoksa her karede iki kez program aranır
        for (const a in m) { const t = m[a]; if (t && t.isTexture && t.image && t.version > 0 && !dk.has(t)) { dk.add(t); doku.push(t); } } }
      if (l.map(m => yeni(m, o)).some(Boolean)) ciz.push(o); });
    sira = [...doku, ...sira.filter(q => q.isTexture || q.parent), ...ciz]; }
  function cizdir(o) { const y = []; let p = o; while (p.parent) { y.push([p, p.visible]); p = p.parent; } if (p !== S) return;   // eski labirentten kalmış
    const f = o.frustumCulled, m = o.layers.mask, g = R.shadowMap.needsUpdate; y.forEach(q => { q[0].visible = true; }); o.frustumCulled = false; o.layers.enable(KAT); R.shadowMap.needsUpdate = false;
    try { R.render(S, k); } finally { y.forEach(q => { q[0].visible = q[1]; }); o.frustumCulled = f; o.layers.mask = m; R.shadowMap.needsUpdate = g; } }
  return { get kalan() { return bekle ? -1 : sira.length; },
    // sahneye yeni şey girince; hepsi: gece/gündüz değişti, shader'lar baştan
    yenile(hepsi) { if (hepsi) { gor = new WeakMap(); sira = sira.filter(q => q.isTexture); } bekle = true; },
    // en çok ms kadar çalışır, ardından aynı karede asıl sahne çizilmeli (köşedeki 1 nokta silinir)
    adim(ms) { if (bekle) topla(); if (!sira.length) return false; const s = performance.now(); k.copy(kam, false); k.layers.set(KAT); R.setScissor(0, 0, 1, 1); R.setScissorTest(true);
      do { const q = sira.shift(); if (q.isTexture) R.initTexture(q); else cizdir(q); } while (sira.length && performance.now() - s < ms);
      R.setScissorTest(false); return true; } };
}

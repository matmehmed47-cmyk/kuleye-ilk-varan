// Görüntü netliğini telefonun hızına uydurur. Tuval boyutu değişince kare takılır; o yüzden yarış içinde en çok bir kez iner, yükseltme ve düzeltme yalnız yarış başında (geri sayımda) olur.
export const ENAZ = 0.8, PENCERE = 40; const orta = (l) => l.slice().sort((a, b) => a - b)[l.length >> 1];
export function kaliteKur(ust, ilk) {
  let k = Math.min(ust, Math.max(ENAZ, ilk || ust)), tavan = ust, l = [], olc = [], kotu = 0, hak = 1, bas = null, ciktan = 0, sabit = false, son = 0;
  return { get k() { return k; }, get ms() { return son; }, get sabit() { return sabit; },
    // her karede; netlik değişince yeni değeri, yoksa 0 döner
    kare(ms) { l.push(ms); if (l.length < PENCERE) return 0; const m = son = orta(l); l = []; olc.push(m); kotu = m > 26 ? kotu + 1 : 0;
      if (sabit || !hak || kotu < 2 || k <= ENAZ) return 0;
      hak = 0; kotu = 0; if (ciktan) { tavan = ciktan; ciktan = 0; } if (!bas) bas = { m, k }; olc = []; return k = Math.max(ENAZ, Math.min(k * 0.85, k * Math.sqrt(18 / m))); },
    // geri sayım başında: son yarışa bakıp netliği düzeltir
    yaris() { const e = k, m = olc.length > 2 ? orta(olc) : 0; l = []; olc = []; kotu = 0; hak = 1; if (!m) return 0;
      if (m > 26) { if (sabit) return 0; if (k > ENAZ) { if (!bas) bas = { m, k }; k = Math.max(ENAZ, k * 0.8); } else { if (bas && m > bas.m * 0.92) { k = bas.k; sabit = true; } bas = null; } }   // en alta inmek de işe yaramadıysa (pil tasarrufu, 30 kare sınırı) netliği geri ver
      else { bas = null; ciktan = 0; if (m < 20 && k < tavan) { ciktan = k; k = Math.min(tavan, k * 1.2); } }
      return k !== e ? k : 0; } };
}

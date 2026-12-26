// Görüntü netliğini telefonun hızına uydurur. Ortanca kare süresine bakar (tek tük takılma sayılmaz); yavaşsa indirir, rahatsa geri çıkarır.
export const ENAZ = 0.8, PENCERE = 80;
export function kaliteKur(ust, ilk) {
  let k = Math.min(ust, Math.max(ENAZ, ilk || ust)), tavan = ust, l = [], iyi = 0, bas = null, artti = false, sabit = false, son = 0;
  return { get k() { return k; }, get ms() { return son; }, get sabit() { return sabit; },
    // her karede çağrılır; netlik değişince yeni değeri, yoksa 0 döner
    kare(ms) { l.push(ms); if (l.length < PENCERE) return 0; const m = son = l.sort((a, b) => a - b)[PENCERE >> 1]; l = []; const e = k;
      if (m > 26) { iyi = 0; if (sabit) return 0;
        if (artti) { tavan = k / 1.12; artti = false; }                       // az önceki yükseltme ağır geldi, bu oturumda oraya çıkma
        if (k > ENAZ) { if (!bas) bas = { m, k }; k = Math.max(ENAZ, k * 0.85); }
        else if (bas && m > bas.m * 0.92) { k = bas.k; sabit = true; }          // indirmek işe yaramadı (pil tasarrufu, 30 kare sınırı): netliği geri ver
      } else { if (m < 20) { iyi++; if (iyi >= 3) { iyi = 0; artti = false; if (k < tavan) { k = Math.min(tavan, k * 1.12); artti = true; } } } else iyi = 0; if (!artti) bas = null; }
      return k !== e ? k : 0; } };
}

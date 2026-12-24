// Oyunun durdurulabilen saati. performance.now()'ı sarar: oyun donunca bütün süreler (tuzak, bomba, koruma, harita) olduğu yerde kalır.
// Her şeyden önce yüklenir. Ağ ve bağlantı Date.now() kullanır, onlar durmaz.
const ham = performance.now.bind(performance); let kay = 0, don = null;
performance.now = () => (don ?? ham()) - kay;
export const donuk = () => don != null, dondur = () => { don ??= ham(); }, coz = () => { if (don == null) return; kay += ham() - don; don = null; };

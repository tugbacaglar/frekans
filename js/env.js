/* Ortam: site mi, telefon uygulaması mı? Uygulamada sayfa telefonun içinden (capacitor://localhost) açılır;
   bu yüzden API istekleri sitenin tam adresine gider. Sitede API_BASE boştur, istekler aynı sunucuya gider. */
const IS_APP = location.protocol === "capacitor:" || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const API_BASE = IS_APP ? "https://frekans-sandy.vercel.app" : "";
if (IS_APP) document.documentElement.classList.add("app");

/* ============================================================
   APP.JS — Bootstrap
   (Tab switching dihapus — Status Gizi Dewasa & Gejala/Defisiensi
   kini tampil sebagai satu alur menerus: Modul A lalu Modul B.
   Modul Pertumbuhan Anak/Z-Score tidak lagi dipakai.)
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initIMTModule();
  initGejalaModule();
});

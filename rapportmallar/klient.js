/* Vilken klientfil som laddas (rapportmallarna, 2026-12-09).
   ?klient=<kod> laddar data-<kod>.js bredvid mallarna, utan parameter data-klient.js. Koden får bara innehålla a–z, 0–9 och
   bindestreck (högst 40 tecken) – annat ger standardfilen. Klientfilerna (data-*) är undantagna i git och publiceras aldrig.
   document.write används med flit: skriptet måste köras före mallarna och fungera även som file:// (ingen fetch, inga moduler). */
(function () {
  'use strict';
  let kod = 'klient';
  try { const q = new URLSearchParams(location.search).get('klient'); if (q && /^[a-z0-9-]{1,40}$/.test(q)) kod = q; } catch (e) { /* standardfilen */ }
  const fil = 'data-' + kod + '.js';
  window.UPRapportKalla = fil;
  document.write('<script src="' + fil + '?v=20261214c"><\/script>');
})();

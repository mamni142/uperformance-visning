/* Uperformance × Ridsport – Liquid Glass-beteendet (2026-12-04). Hör ihop med liquid.css; ändrar inga data och ingen vy.
   1. Spekulärt ljus: --mx/--my på glaset där fingret/pekaren är (.kort, .vt, .knapp-prim, .knapp-sek), data-lg-ljus medan man rör.
   2. Segmenten (.seg, .kr-avatar undantas – den har egen markör): en glastumme som glider till den valda knappen och töjs under flytten.
   3. Flikradens droppe töjs när den byter flik; body[data-sida] = vald flik (bakgrundens kant).
   4. Scroll edge: .lg-kant i .app tonas in när sidan är rullad.
   Allt via delegering och en MutationObserver – vyerna ritas om fritt utan att något behöver kopplas på nytt. */
(function () {
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GLAS = '.kort, .vt, .knapp-prim, .knapp-sek';
  let aktiv = null;
  const satLjus = (el, e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); };
  document.addEventListener('pointerdown', (e) => { const el = e.target.closest && e.target.closest(GLAS); if (!el) return; aktiv = el; satLjus(el, e); el.setAttribute('data-lg-ljus', ''); }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (aktiv) { satLjus(aktiv, e); return; }
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest && e.target.closest(GLAS); if (el) satLjus(el, e);
  }, { passive: true });
  const slapp = () => { if (aktiv) { const el = aktiv; setTimeout(() => el.removeAttribute('data-lg-ljus'), 120); aktiv = null; } };
  document.addEventListener('pointerup', slapp, { passive: true }); document.addEventListener('pointercancel', slapp, { passive: true });

  // segmentens glastumme
  function tumme(seg) {
    const val = seg.querySelector('button[aria-pressed="true"]'); let t = seg.querySelector(':scope > .lg-tumme');
    if (!val) { if (t) t.style.opacity = '0'; return; }
    if (!t) { t = document.createElement('i'); t.className = 'lg-tumme'; t.setAttribute('aria-hidden', 'true'); seg.prepend(t); seg.setAttribute('data-lg', ''); t.style.transition = 'none'; }
    const x = val.offsetLeft, w = val.offsetWidth, fore = t.dataset.x;
    t.style.opacity = '1'; t.style.width = w + 'px'; t.style.transform = `translateX(${x}px)`;
    if (t.style.transition === 'none') { void t.offsetWidth; t.style.transition = ''; }
    else if (fore !== String(x) && !lugn) { t.setAttribute('data-flyttar', ''); setTimeout(() => t.removeAttribute('data-flyttar'), 220); }
    t.dataset.x = String(x);
  }
  const allaSeg = (rot = document) => rot.querySelectorAll('.seg').forEach(tumme);

  // flikradens droppe och vald flik
  function flik() {
    const b = document.querySelector('.flikrad [aria-current="page"]'); if (b) document.body.dataset.sida = b.dataset.flik;
  }
  document.addEventListener('click', (e) => {
    const f = e.target.closest && e.target.closest('.flikrad [data-flik]');
    if (f && !lugn) { const d = document.querySelector('.flik-droppe'); if (d && f.getAttribute('aria-current') !== 'page') { d.setAttribute('data-flyttar', ''); setTimeout(() => d.removeAttribute('data-flyttar'), 200); } }
    if (e.target.closest && e.target.closest('.seg button')) requestAnimationFrame(() => allaSeg());
  }, true);

  // scroll edge
  function kant() {
    const app = document.querySelector('.app') || document.getElementById('app'); if (!app) return;
    if (!app.querySelector(':scope > .lg-kant')) { const k = document.createElement('i'); k.className = 'lg-kant'; k.setAttribute('aria-hidden', 'true'); app.appendChild(k); }
  }
  document.addEventListener('scroll', (e) => {
    const s = e.target; if (!(s instanceof Element) || !s.classList.contains('sida')) return;
    const app = s.closest('.app') || document.getElementById('app'); if (app) app.toggleAttribute('data-lg-rullad', s.scrollTop > 12);
  }, true);

  // rullningsentré: kortlistans barn får data-lg-syns när de kommer in i bild (en gång)
  let io = null, iosida = null;
  function avsloja() {
    const sida = document.querySelector('.sida'); if (!sida || lugn || !('IntersectionObserver' in window)) return;
    if (iosida !== sida) { io && io.disconnect(); iosida = sida; sida.setAttribute('data-lg-avsloja', '');
      io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.setAttribute('data-lg-syns', ''); io.unobserve(x.target); } }), { root: sida, rootMargin: '0px 0px -6% 0px', threshold: 0.08 }); }
    sida.querySelectorAll('.kort-lista > :not([data-lg-syns]):not([data-lg-obs])').forEach((el) => { el.setAttribute('data-lg-obs', ''); io.observe(el); });
  }
  let vantar = false;
  const mo = new MutationObserver(() => { if (vantar) return; vantar = true; requestAnimationFrame(() => { vantar = false; allaSeg(); flik(); kant(); avsloja(); }); });
  const start = () => { mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] }); allaSeg(); flik(); kant(); avsloja(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  addEventListener('resize', () => allaSeg());
  // 6. iOS-reglagen: --p = andelen, så att spåret fylls i verktygets färg fram till knoppen
  const satP = (el) => { const min = +el.min || 0, max = +el.max || 100; el.style.setProperty('--p', ((+el.value - min) / (max - min || 1)).toFixed(4)); };
  const allaReglage = () => document.querySelectorAll('input[type=range]').forEach(satP);
  document.addEventListener('input', (h) => { if (h.target.matches?.('input[type=range]')) satP(h.target); }, true);
  let rv = 0;
  new MutationObserver(() => { if (!rv) rv = requestAnimationFrame(() => { rv = 0; allaReglage(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  allaReglage();
})();

/* Kontrollskriptet (körs i sidan – av verktygsraden och av test/kor.mjs):
   1. Tal: varje tal i datan ska stå i den ritade texten (svenskt decimalkomma, tusental med mellanslag) OCH ha ett element med data-k="sökvägen".
   2. Texter: varje text i datan ska stå i ett synligt element med data-k="sökvägen" (K.s/K.sv/K.st). Texter på minst 12 tecken
      räcker att hitta i den ritade texten; enheter och segmentens bokstäver (ETIKETT) likaså. Rapportens förklaringstexter
      (FORKLARING) får i stället ligga i förklaringen vid hovring – de listas i text.baraHovring.
   3. Layout: inget utanför papperet, inget som spiller ur sitt kort, ingen klippt text, ingen text under 8 px,
      ingen text med för låg kontrast mot sin bakgrund (WCAG AA: 4,5:1, stor text 3:1).
   Allt med _ först (t.ex. _mall i den tomma mallen) hoppas över. opt.bara = lista med mönster: bara de sökvägarna räknas (förklaringsbladet). */
(function () {
  'use strict';
  // testernas namn får stå förkortade på sidan ("Fotled") med hela namnet vid hovring
  const FORKLARING = [/^up\.[a-zA-Z]+\.namn$/, /^inbody\.[a-zA-Z]+\.text$/, /^skala\.\d+\.original$/, /^up\.imtp\.norm\.text$/, /^up\.axelpress\.norm\.text$/, /^up\.axelpress\.lsi\.text$/];
  const ETIKETT = /(^|\.)(enh|enhTid|enhRorelse|kraftEnh|vinkel|hast|bokstav)$/;
  const ANON = ['klient.namn', 'klient.fodd', 'klient.foretag'];
  const norm = (s) => String(s).replace(/[   ]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  // tal i en text → lista med värden ("1 234" → 1234, "−2,5" → -2.5, "0,37/kg" → 0.37)
  function talen(text) {
    const t = String(text).replace(/−/g, '-').replace(/(\d)[    ](?=\d{3}(?!\d))/g, '$1');
    return (t.match(/-?\d+(?:,\d+)?/g) || []).map((x) => parseFloat(x.replace(',', '.')));
  }
  const lika = (a, b) => Math.abs(a - b) < 1e-9;
  function blad(d, vag = '', ut = []) {
    if (Array.isArray(d)) d.forEach((x, i) => blad(x, vag ? `${vag}.${i}` : String(i), ut));
    else if (d && typeof d === 'object') Object.keys(d).forEach((k) => { if (k[0] !== '_') blad(d[k], vag ? `${vag}.${k}` : k, ut); });
    else ut.push({ vag, v: d });
    return ut;
  }
  const synlig = (el) => !!(el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');

  // synliga textnoder var för sig (innerText klistrar ihop flexceller: "norm 3,0–3,6" + "1,9" blev "3,61,9")
  function textnoder(rot) {
    const ut = []; const w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const el = n.parentElement; if (n.nodeValue.trim() && el && synlig(el)) ut.push(n.nodeValue); }
    return ut;
  }
  function kontrollera(papper, data, opt = {}) {
    const noder = textnoder(papper); const ntext = norm(noder.join(' ') + ' ' + papper.innerText);
    const alla = noder.flatMap(talen);
    const baraHovring = [];
    const res = { tal: { antal: 0, saknas: [] }, text: { antal: 0, saknas: [], baraHovring, iForklaring: baraHovring }, layout: layout(papper) };
    // sökväg → synliga element med data-k (en gång, inte per värde)
    const idx = new Map(); const fkIdx = new Map();
    papper.querySelectorAll('[data-k]').forEach((x) => { if (!synlig(x)) return; x.dataset.k.split(' ').forEach((k) => { if (!idx.has(k)) idx.set(k, []); idx.get(k).push(x); }); });
    papper.querySelectorAll('[data-fk-k]').forEach((x) => x.dataset.fkK.split(' ').forEach((k) => { if (!fkIdx.has(k)) fkIdx.set(k, []); fkIdx.get(k).push(x); }));
    blad(data).forEach(({ vag, v }) => {
      if (opt.anon && ANON.includes(vag)) return;
      // ett blad som bara visar en del av datan (förklaringsbladet): bara de sökvägarna räknas
      if (opt.bara && !opt.bara.some((re) => re.test(vag))) return;
      // förra testet (jämförelsen) räknas bara på sidor som visar jämförelsen
      if (/^forra\./.test(vag) && !papper.querySelector('[data-jamfor]')) return;
      if (typeof v === 'number') {
        // bandets gränser (fast skala) till en del utan värde ritas inte
        const bnd = vag.match(/^(.*)\.skala\.\d+\.(fran|till)$/);
        if (bnd && window.UPRapport && window.UPRapport.harDel && !window.UPRapport.harDel(data, bnd[1])) return;
        res.tal.antal++;
        const el = idx.get(vag) || [];
        const iEl = el.some((x) => (x.dataset.rakna != null && lika(+x.dataset.rakna, v)) || talen(x.textContent).some((t) => lika(t, v)));
        const iText = alla.some((t) => lika(t, v)) || el.some((x) => x.dataset.rakna != null);
        if (!iEl || !iText) res.tal.saknas.push(vag);
      } else if (typeof v === 'string' && v.trim()) {
        // en etikett (namn, enhet, bandets text) till en del helt utan värden behöver inte stå på sidan (t.ex. en tom klientfil)
        const lbl = vag.match(/^(.*)\.skala\.\d+\.(text|original)$/) || vag.match(/^(.*)\.(namn|enh|enhTid|enhRorelse|kraftEnh|bokstav|titel|ovning|vinkel|hast)$/);
        if (lbl && lbl[1] && !/^skala$/.test(lbl[1]) && window.UPRapport && window.UPRapport.harDel && !window.UPRapport.harDel(data, lbl[1].replace(/\.enh$/, ''))) return;
        res.text.antal++;
        // anonymiserat: fritexten visas med initialer (R.anonText) – jämför med den texten
        const nv = norm(opt.anon && window.UPRapport && window.UPRapport.anonText ? window.UPRapport.anonText(data, v) : v);
        if ((idx.get(vag) || []).some((x) => norm(x.textContent).includes(nv))) return;
        if ((nv.length >= 12 || ETIKETT.test(vag)) && ntext.includes(nv)) return;
        // ett namn som står i början av ett syskonfält med data-k ("Wingspan" i wingspan.text)
        if (/\.namn$/.test(vag)) { const f = vag.replace(/namn$/, ''); for (const [k, els] of idx) if (k.startsWith(f) && els.some((x) => norm(x.textContent).startsWith(nv))) return; }
        if (FORKLARING.some((re) => re.test(vag)) && (fkIdx.get(vag) || []).some((x) => norm(x.dataset.fk).includes(nv))) { baraHovring.push(vag); return; }
        res.text.saknas.push(vag);
      }
    });
    return res;
  }

  function layout(papper) {
    const fel = [];
    const P = papper.getBoundingClientRect(); const s = P.width / papper.offsetWidth || 1; const tol = 0.6 * s;
    const namn = (el) => (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase()) + ' "' + (el.textContent || '').trim().slice(0, 30) + '"';
    const ramar = Array.from(papper.querySelectorAll('.k, [data-ram]'));
    papper.querySelectorAll('*').forEach((el) => {
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      if (r.left < P.left - tol || r.top < P.top - tol || r.right > P.right + tol || r.bottom > P.bottom + tol) fel.push('utanför papperet: ' + namn(el));
      const cs = getComputedStyle(el);
      if (cs.overflow !== 'visible' && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && !el.classList.contains('papper')) fel.push('klipps: ' + namn(el));
      const harText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.nodeValue.trim());
      if (harText && parseFloat(cs.fontSize) < 7.95) fel.push(`för liten text (${cs.fontSize}): ` + namn(el));
    });
    // textrader som går utanför sin förälders kant (t.ex. nowrap som tränger ut)
    ramar.forEach((k) => {
      const K = k.getBoundingClientRect();
      k.querySelectorAll('*').forEach((el) => {
        if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        if (r.left < K.left - tol || r.right > K.right + tol || r.top < K.top - tol || r.bottom > K.bottom + tol) fel.push('spiller ur kortet: ' + namn(el) + ' i ' + namn(k));
      });
    });
    // SVG-text under 8 px
    papper.querySelectorAll('svg text').forEach((t) => { const f = parseFloat(t.getAttribute('font-size') || getComputedStyle(t).fontSize); if (f < 7.95) fel.push('för liten SVG-text: ' + t.textContent); });
    return Array.from(new Set(fel.concat(textLayout(papper), kontrast(papper))));
  }

  /* Textnivån (mäter varje textrad med Range): text som går utanför en klippande förfader eller utanför sin ruta
     (närmaste förfader med bakgrund), text som överlappar annan text, prickar som ligger på varandra eller på text,
     och SVG-text som hamnar utanför sin SVG. Toleransen i höjdled räknar med att typsnittets innehållsyta är högre än raden. */
  function textLayout(papper) {
    const fel = [];
    const P = papper.getBoundingClientRect(); const s = P.width / papper.offsetWidth || 1;
    const kort = (t) => '"' + String(t).trim().replace(/\s+/g, ' ').slice(0, 34) + '"';
    const harYta = (cs) => cs.backgroundImage !== 'none' || (/rgba?\(/.test(cs.backgroundColor) && !/rgba\([^)]*,\s*0\)$/.test(cs.backgroundColor) && cs.backgroundColor !== 'transparent');
    const csCache = new Map(); const csAv = (el) => { let c = csCache.get(el); if (!c) { c = getComputedStyle(el); csCache.set(el, c); } return c; };
    const rader = []; const rng = document.createRange();
    const w = document.createTreeWalker(papper, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement; if (!n.nodeValue.trim() || !el || el.closest('svg, .sr')) continue;
      const cs = csAv(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      rng.selectNodeContents(n);
      const rr = Array.from(rng.getClientRects()).filter((r) => r.width > 0.5 * s && r.height > 0.5 * s); if (!rr.length) continue;
      const fs = parseFloat(cs.fontSize) * s; const tolY = Math.max(0.6 * s, fs * 0.24), tolX = 0.8 * s;
      for (let a = el; a && a !== papper; a = a.parentElement) {
        const acs = csAv(a);
        const klipper = acs.overflowX !== 'visible' || acs.overflowY !== 'visible';
        const ruta = harYta(acs);
        if (!klipper && !ruta) continue;
        const A = a.getBoundingClientRect(); if (!A.width || !A.height) continue;
        const ute = rr.find((r) => r.left < A.left - tolX || r.right > A.right + tolX || r.top < A.top - tolY || r.bottom > A.bottom + tolY);
        if (ute) { fel.push(`${klipper ? 'text klipps' : 'text utanför sin ruta'}: ${kort(n.nodeValue)} i .${(a.className && typeof a.className === 'string' ? a.className.split(' ')[0] : a.tagName.toLowerCase())}`); break; }
        if (ruta) break; // närmaste rutan räcker
      }
      rr.forEach((r) => rader.push({ r, n, el, fs }));
    }
    // SVG-text: inom sitt kort (närmaste ruta med bakgrund) och med i överlappskontrollen nedan
    papper.querySelectorAll('svg text').forEach((t) => {
      const r = t.getBoundingClientRect(); if (!r.width || !r.height) return;
      const cs = csAv(t); if (cs.visibility === 'hidden' || cs.display === 'none') return;
      for (let a = t.ownerSVGElement && t.ownerSVGElement.parentElement; a && a !== papper; a = a.parentElement) {
        if (!harYta(csAv(a))) continue; const A = a.getBoundingClientRect();
        if (r.left < A.left - s || r.right > A.right + s || r.top < A.top - s || r.bottom > A.bottom + s) fel.push(`SVG-text utanför sin ruta: ${kort(t.textContent)}`);
        break;
      }
      rader.push({ r, n: t, el: t, fs: parseFloat(cs.fontSize) * s });
    });
    // text som överlappar annan text (inte samma textnod och inte inne i varandra)
    rader.sort((a, b) => a.r.top - b.r.top);
    for (let i = 0; i < rader.length; i++) {
      const A = rader[i];
      for (let j = i + 1; j < rader.length; j++) {
        const B = rader[j]; if (B.r.top > A.r.bottom) break;
        if (A.n === B.n) continue;
        const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left);
        const oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
        if (ox > 1.2 * s && oy > 0.42 * Math.min(A.r.height, B.r.height)) fel.push(`text överlappar: ${kort(A.n.nodeValue ?? A.n.textContent)} × ${kort(B.n.nodeValue ?? B.n.textContent)}`);
      }
    }
    // prickar (markörer på staplar och band) får inte ligga på varandra eller på text som inte är deras egen
    const prickar = Array.from(papper.querySelectorAll('.m5-nb-prick, .nb-prick, .vh-prick')).map((p) => ({ p, r: p.getBoundingClientRect() })).filter((x) => x.r.width);
    prickar.forEach((A, i) => {
      prickar.slice(i + 1).forEach((B) => { const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top); if (ox > 0.8 * s && oy > 0.8 * s) fel.push('prickar överlappar: ' + kort(A.p.parentElement.parentElement.textContent)); });
      rader.forEach((T) => { if (A.p.contains(T.el)) return; const ox = Math.min(A.r.right, T.r.right) - Math.max(A.r.left, T.r.left), oy = Math.min(A.r.bottom, T.r.bottom) - Math.max(A.r.top, T.r.top); if (ox > 1 * s && oy > 0.3 * T.r.height) fel.push(`prick på text: ${kort(T.n.nodeValue ?? T.n.textContent)}`); });
    });
    // SVG-text inom sin SVG (SVG klipper allt utanför sin ruta)
    papper.querySelectorAll('svg text').forEach((t) => {
      const svg = t.ownerSVGElement; if (!svg || csAv(svg).overflow === 'visible') return;
      const r = t.getBoundingClientRect(), S = svg.getBoundingClientRect(); if (!r.width) return;
      if (r.left < S.left - s || r.right > S.right + s || r.top < S.top - s || r.bottom > S.bottom + s) fel.push('SVG-text klipps: ' + kort(t.textContent));
    });
    return fel;
  }
  /* Kontrast (WCAG AA): textens färg mot den sammansatta bakgrunden (närmaste förfäder med bakgrundsfärg, alfa läggs ihop
     mot papperet). En toning räknas mot vart och ett av sina färgstopp (den sämsta gäller); text med opacitet under 1 hoppas över. */
  const fargAv = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = (c) => { const l = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * l(c.r) + 0.7152 * l(c.g) + 0.0722 * l(c.b); };
  const kvot = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function kontrast(papper) {
    const fel = []; const sett = new Set(); const cache = new Map();
    // bakgrunden bakom texten: lagren av bakgrundsfärger uppåt. En toning (gradient) ger en bakgrund per färgstopp –
    // texten ska klara den sämsta (stoppen läggs över bakgrunden under toningen).
    const bygg = (L) => { let x = { r: 255, g: 255, b: 255, a: 1 }; for (let i = L.length - 1; i >= 0; i--) x = over(L[i], x); return x; };
    const bakgrund = (el) => {
      if (cache.has(el)) return cache.get(el);
      const lager = []; let stopp = null;
      for (let a = el; a; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (!stopp && cs.backgroundImage !== 'none' && !/^url/.test(cs.backgroundImage)) {
          const f = (cs.backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(fargAv).filter((x) => x && x.a > 0);
          if (f.length) stopp = { index: lager.length, farger: f };
        }
        const c = fargAv(cs.backgroundColor); if (c && c.a > 0) { lager.push(c); if (c.a >= 1) break; }
        if (a === papper) break;
      }
      let ut;
      if (!stopp) ut = [bygg(lager)];
      else {
        // toningar i flera lager: de täckande stoppen är botten, de genomskinliga (sken) läggs över varje täckande stopp
        const ovan = lager.slice(0, stopp.index); const tack = stopp.farger.filter((f) => f.a >= 0.99), sken = stopp.farger.filter((f) => f.a < 0.99);
        const botten = tack.length ? tack : [bygg(lager.slice(stopp.index))];
        const B = botten.concat(...botten.map((o) => sken.map((f) => over(f, o))));
        ut = B.map((x) => { for (let i = ovan.length - 1; i >= 0; i--) x = over(ovan[i], x); return x; });
      }
      cache.set(el, ut); return ut;
    };
    const w = document.createTreeWalker(papper, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement; if (!n.nodeValue.trim() || !el || el.closest('svg, .sr') || sett.has(el)) continue;
      sett.add(el);
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || !el.getClientRects().length) continue;
      let opak = true; for (let a = el; a && a !== papper.parentElement; a = a.parentElement) if (+getComputedStyle(a).opacity < 1) { opak = false; break; }
      if (!opak) continue;
      const fg = fargAv(cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color && fargAv(cs.webkitTextFillColor) && fargAv(cs.webkitTextFillColor).a > 0 ? cs.webkitTextFillColor : cs.color); const bgs = bakgrund(el);
      if (!fg || !bgs || fg.a === 0) continue;
      const k = Math.min(...bgs.map((bg) => kvot(over(fg, bg), bg)));
      const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400;
      const krav = fs >= 24 || (fs >= 18.66 && fw >= 700) ? 3 : 4.5;
      if (k < krav - 0.005) fel.push(`kontrast ${k.toFixed(2)}:1 (krav ${krav}): "${n.nodeValue.trim().slice(0, 30)}" .${(el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : el.tagName.toLowerCase())}`);
    }
    return fel;
  }
  window.UPRapportKontroll = { kontrollera, layout, kontrast, talen, blad, FORKLARING, ETIKETT };
})();

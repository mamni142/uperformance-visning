/* Bygg din PDF (2026-12-14, användaren: "fixa så man kan välja vad man vill ha med i pdf snyggt och enkelt och smart … animerat
   som att man bygger upp sin egna pdf … välja hur många sidor … mjuk fin känsla ios").
   Knappen "Bygg PDF" i verktygsraden (tangent B) öppnar ett ark: varje blad (den korta versionen, mallarna 1–5 och
   förklaringsbladet) är en rad med reglage – dra i greppet eller använd pilarna för ordningen. Till höger växer dokumentet fram
   som riktiga miniatyrer i vald ordning med sidnummer, och foten räknar sidorna. Den korta versionens delar väljs för sig.
   "Skapa PDF" ritar de valda bladen i full storlek i en egen utskriftsyta (#bp-utskrift) och öppnar webbläsarens utskrift.
   Roger Melin exempel (roger.html) använder samma ark: roger.js ger UPRapport-gränssnittet arket behöver (mallar med rubrik/ik/utanDelar,
   skal.ritaPapper, pdfTitel).
   Ingenting sparas i webbläsaren – valet gäller så länge fliken är öppen. Stil: bygg.css. API (testerna): window.UPBygg. */
(function () {
  'use strict';
  const R = window.UPRapport;
  const esc = R.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const ik = (id) => `<svg class="ik" aria-hidden="true"><use href="#${id}"/></svg>`;
  const svg = (d) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const PAPPER_B = 793.7;
  const MJUK = 'cubic-bezier(.32, .72, 0, 1)';
  const S = () => R.skal;
  const lugn = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!(S() && S().st.statisk);
  const IKON = { 1: 'i-matare', 2: 'i-kropp', 3: 'i-rutnat', 4: 'i-trend', 5: 'i-radar', 6: 'i-info', 7: 'i-gnista' };
  // den korta versionens delar (mallar/kort.js läser R.kortVal)
  const DELAR = [['hjalte', 'Bedömning och nyckeltal'], ['profil', 'Din profil'], ['listor', 'Starka sidor och fokus'], ['steg', 'Ditt nästa steg']];
  R.kortVal = R.kortVal || { hjalte: true, profil: true, listor: true, steg: true };

  const delarAv = (m) => (m && m.delar) || DELAR;
  // egen logga (2026-12-14, användaren: "du ska kunna bygga in … din loga själv"): bilden läses lokalt i webbläsaren (data-URL, lämnar
  // aldrig datorn, sparas inte) och ställs bredvid UPerformance i varje blads sidhuvud. R.passaBilagor körs efter varje ritning –
  // därför läggs loggan in där, så att huvudvyn, miniatyrerna och utskriften får samma sidhuvud.
  function sattLogga(rot) {
    $$('.p-logo', rot || document).forEach((l) => { const f = $('.p-egen', l); if (f) f.remove(); if (!R.egenLogga) return;
      const s = document.createElement('span'); s.className = 'p-egen'; s.innerHTML = '<i class="p-logo-del"></i><img alt="">'; s.lastChild.src = R.egenLogga; l.append(s); });
  }
  { const forr = R.passaBilagor; R.passaBilagor = (rot) => { sattLogga(rot); if (forr) forr(rot); }; }
  const LOGGA_MAX = 2 * 1024 * 1024; const LOGGA_TYP = /^image\/(png|jpeg|webp|svg\+xml)$/;
  function lasLogga(fil) {
    return new Promise((ok, fel) => {
      if (!fil) return fel(new Error('ingen fil'));
      if (!LOGGA_TYP.test(fil.type)) return fel(new Error('Välj en bild: PNG, JPG, WebP eller SVG.'));
      if (fil.size > LOGGA_MAX) return fel(new Error('Bilden är större än 2 MB.'));
      const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => fel(new Error('Bilden gick inte att läsa.')); r.readAsDataURL(fil);
    });
  }
  // Exempel: Dale Reese (index.html, UP Personal Best-mallarna) och Roger Melin (roger.html, Personlig hälsoprofil) är två sidor –
  // arket byter sida mjukt och öppnar sig igen där (?bygg=1). Den egna loggan följer med i flikens sessionStorage (bara loggan,
  // aldrig klientdata) och försvinner när fliken stängs.
  const EXEMPEL = [['dale', 'Dale Reese', 'index.html'], ['roger', 'Roger Melin', 'roger.html']];
  const exempelNu = R.exempel || 'dale';
  const LOGGA_NYCKEL = 'up-bygg-logga';
  try { const l = sessionStorage.getItem(LOGGA_NYCKEL); if (l && /^data:image\/(png|jpeg|webp|svg\+xml)[;,]/.test(l)) R.egenLogga = l; } catch { /* ingen lagring */ }
  const minnsLogga = () => { try { if (R.egenLogga) sessionStorage.setItem(LOGGA_NYCKEL, R.egenLogga); else sessionStorage.removeItem(LOGGA_NYCKEL); } catch { /* för stor eller ingen lagring – loggan gäller då bara den här sidan */ } };
  // mjukt sidbyte: sidan tonar ut innan nästa öppnas (inte vid reducerad rörelse)
  const VT = !!window.CSSViewTransitionRule; if (VT) document.documentElement.setAttribute('data-vt', '');
  function lamna(url) {
    if (lugn() || VT) { location.href = url; return; } // med View Transitions sköter webbläsaren övergången mellan sidorna
    document.body.setAttribute('data-lamnar', ''); setTimeout(() => { location.href = url; }, 110);
  }
  addEventListener('pageshow', () => document.body.removeAttribute('data-lamnar'));
  // en avbruten övergång mellan sidorna (t.ex. när nästa sida inte har övergången påslagen) är inget fel – löftet fångas
  ['pageswap', 'pagereveal'].forEach((h) => addEventListener(h, (e) => { const v = e.viewTransition; if (v) [v.ready, v.finished, v.updateCallbackDone].forEach((p) => { if (p && p.catch) p.catch(() => {}); }); }));
  // Snabbt byte (användaren: "det laggar när man byter och tar lång tid"): det andra exemplet förbereds i bakgrunden
  // (Speculation Rules – sidan är redan ritad när man trycker) och hämtas i förväg där det inte stöds.
  try {
    const andra = EXEMPEL.find((x) => x[0] !== exempelNu)[2];
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) { const sr = document.createElement('script'); sr.type = 'speculationrules'; sr.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: [andra], eagerness: 'moderate' }] }); document.head.append(sr); }
    else { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = andra; document.head.append(l); }
  } catch { /* utan förberedelse laddas sidan som vanligt */ }
  document.addEventListener('click', (e) => { const a = e.target.closest('.vk-ex a[href]'); if (!a || a.getAttribute('aria-current') || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); lamna(a.getAttribute('href')); });
  const blad = () => R.mallar.filter(Boolean);
  const bladet = (nr) => R.mallar[nr - 1];
  const rubrik = (m) => m.rubrik || (m.kortv ? 'Kort version' : m.valfri ? 'Förklaringar' : `Mall ${m.nr}`);
  const st = { ordning: [], valda: new Set(), rort: false, varnad: '' };
  const SNABB = { kort: () => blad().filter((m) => m.kortv).map((m) => m.nr), full: () => blad().filter((m) => !m.valfri).map((m) => m.nr), allt: () => blad().map((m) => m.nr) };
  const SNABB_NAMN = { kort: 'Kort', full: 'Fullständig', allt: 'Allt' };
  // grundordningen: den korta först (sammanfattningen), sedan mallarna och sist förklaringarna
  function grund() {
    st.ordning = blad().slice().sort((a, b) => (a.kortv ? 0 : a.valfri ? 99 : a.nr) - (b.kortv ? 0 : b.valfri ? 99 : b.nr)).map((m) => m.nr);
  }
  const lista = () => st.ordning.filter((n) => st.valda.has(n));
  const snabbNu = () => { const v = lista().slice().sort().join(); return Object.keys(SNABB).find((k) => SNABB[k]().slice().sort().join() === v) || ''; };

  const dlg = document.createElement('dialog'); dlg.className = 'bp'; dlg.setAttribute('aria-labelledby', 'bp-rubrik');

  /* ---------- arket ---------- */
  function radHtml(m) {
    const namn = esc(m.namn);
    const bilder = m.bilder ? `<div class="bp-bildval" role="radiogroup" aria-label="Bild i den korta versionen"><span class="bp-val-et">Bild</span>${m.bilder.map(([v, t]) => `<label class="bp-del bp-bild"><input type="radio" name="bp-bild-${m.nr}" data-bp-bild="${v}"${(R.kortBild || m.bilder[0][0]) === v ? ' checked' : ''}><span>${svg('M20 6 9 17l-5-5')}${t}</span></label>`).join('')}</div>` : '';
    const delar = m.kortv && !m.utanDelar ? `${bilder}<div class="bp-delar" role="group" aria-label="Innehåll i den korta versionen"><span class="bp-val-et">Delar</span>${delarAv(m).map(([id, t]) => `<label class="bp-del"><input type="checkbox" data-bp-del="${id}"${R.kortVal[id] !== false ? ' checked' : ''}><span>${svg('M20 6 9 17l-5-5')}${t}</span></label>`).join('')}</div>` : '';
    return `<li class="bp-rad" data-nr="${m.nr}">
      <button type="button" class="bp-grepp" data-bp-grepp aria-label="Flytta ${namn}: dra, eller pil upp och pil ned" title="Dra för att ändra ordningen"><svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg></button>
      <span class="bp-ik">${ik(m.ik || IKON[m.nr] || 'i-dokument')}</span>
      <div class="bp-text"><b>${namn}</b><span>${rubrik(m)} · ${esc(m.om)}</span></div>
      <span class="bp-sidnr" data-bp-sidnr aria-hidden="true"></span>
      <span class="bp-flytt"><button type="button" data-bp-flytt="-1" aria-label="Flytta ${namn} uppåt">${svg('m6 15 6-6 6 6')}</button><button type="button" data-bp-flytt="1" aria-label="Flytta ${namn} nedåt">${svg('m6 9 6 6 6-6')}</button></span>
      <label class="bp-brytare"><input type="checkbox" data-bp-val><i aria-hidden="true"></i><span class="sr">Ta med ${namn} i PDF:en</span></label>
      ${delar}</li>`;
  }
  const miniHtml = (m) => `<figure class="bp-blad" data-nr="${m.nr}" hidden><div class="bp-skal" title="Klicka för att förstora"></div><figcaption><i data-bp-sid></i><span>${esc(m.namn)}</span></figcaption></figure>`;

  function rita() {
    const rullat = $('.bp-lista', dlg) ? $('.bp-lista', dlg).scrollTop : 0;
    dlg.innerHTML = `<form method="dialog" class="bp-inne">
      <header class="bp-topp">
        <div class="bp-topp-text"><h2 id="bp-rubrik">Bygg din PDF</h2><p>Välj vad som ska med. Dra i greppet för att ändra ordningen.</p></div>
        <div class="bp-snabb bp-ex" role="group" aria-label="Exempel">${EXEMPEL.map(([id, t]) => `<button type="button" data-bp-ex="${id}" aria-pressed="${id === exempelNu}" title="${t} exempel">${t}</button>`).join('')}</div>
        <div class="bp-snabb" role="group" aria-label="Snabbval">${Object.keys(SNABB).map((k) => `<button type="button" data-bp-snabb="${k}" aria-pressed="false">${SNABB_NAMN[k]}</button>`).join('')}</div>
        <button class="bp-stang" value="avbryt" aria-label="Stäng">${svg('M6 6l12 12M18 6 6 18')}</button>
      </header>
      <div class="bp-alt" aria-label="Alternativ för hela PDF:en">
        <div class="bp-logga"><span class="bp-logga-bild" data-bp-logga-bild>${R.egenLogga ? '<img alt="">' : ik('i-uppladdning')}</span><div class="bp-text"><b>Egen logga</b><span data-bp-logga-text>${R.egenLogga ? 'Står bredvid UPerformance i varje sidhuvud' : 'PNG, JPG, WebP eller SVG – läggs i sidhuvudet'}</span></div>
          <label class="vk bp-logga-valj"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-bp-logga class="sr">${R.egenLogga ? 'Byt' : 'Välj bild'}</label>${R.egenLogga ? '<button type="button" class="vk" data-bp="logga-bort">Ta bort</button>' : ''}</div>
        <label class="bp-anon"><div class="bp-text"><b>Anonymisera</b><span>Initialer i stället för namn, företaget dolt</span></div><span class="bp-brytare"><input type="checkbox" data-bp-anon${S().st.anon ? ' checked' : ''}><i aria-hidden="true"></i></span></label>
      </div>
      <div class="bp-kropp">
        <ol class="bp-lista" aria-label="Blad att välja mellan">${st.ordning.map((n) => radHtml(bladet(n))).join('')}</ol>
        <section class="bp-forhand" aria-label="Förhandsvisning av PDF:en"><div class="bp-hog">${st.ordning.map((n) => miniHtml(bladet(n))).join('')}</div>
          <p class="bp-tomt" hidden>${ik('i-dokument')}<b>Inga sidor valda</b><span>Slå på minst ett blad i listan.</span></p></section>
      </div>
      <footer class="bp-fot">
        <div class="bp-summa" aria-live="polite"><b data-bp-antal>0</b><span data-bp-antal-text>sidor · A4</span></div>
        <span class="bp-not" data-bp-not></span>
        <button class="vk" value="avbryt">Avbryt</button>
        <button type="button" class="vk vk-primar" data-bp="skapa">${ik('i-skrivare')}<span>Skapa PDF</span></button>
      </footer></form>`;
    { const i = $('[data-bp-logga-bild] img', dlg); if (i) i.src = R.egenLogga; if (rullat) $('.bp-lista', dlg).scrollTop = rullat; }
  }
  // ett alternativ som gäller alla blad har ändrats: miniatyrerna ritas om och huvudvyn följer med när arket stängs
  function omAlla() { rita(); synka({ anim: false }); st.delAndrad = true; }

  // miniatyren: det riktiga bladet, förminskat (ritas först när bladet behövs)
  let ko = null;
  function tomKo() { const L = ko || []; ko = null; const steg = () => { const nr = L.shift(); if (nr == null || !dlg.open) return; fyllMini(nr, true); const f = $(`.bp-blad[data-nr="${nr}"] .bp-skal`, dlg); if (f && !lugn()) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' }); setTimeout(steg, 16); }; requestAnimationFrame(() => setTimeout(steg, 0)); }
  function fyllMini(nr, om) {
    const f = $(`.bp-blad[data-nr="${nr}"]`, dlg); if (!f) return;
    const skal = $('.bp-skal', f); if (skal.firstChild && !om) return;
    // arket öppnas direkt (användaren: "knappen startar segt"): miniatyrerna ritas en i taget efteråt, den första i nästa bild
    if (ko) { if (!ko.includes(nr)) ko.push(nr); return; }
    // passningen mäter bladet i full storlek – förminskningen läggs på efteråt (annars väljs fel täthet)
    skal.style.setProperty('--bs', 1);
    skal.innerHTML = S().ritaPapper(nr);
    R.passaBilagor(skal); R.jamnaSpalter(skal);
    if (skal.clientWidth) skal.style.setProperty('--bs', skal.clientWidth / PAPPER_B);
  }
  // förminskningen räknas ur miniatyrens bredd (när den syns)
  function skalaMinis() { $$('.bp-blad:not([hidden]) .bp-skal', dlg).forEach((s) => { if (s.firstChild && s.clientWidth) s.style.setProperty('--bs', s.clientWidth / PAPPER_B); }); }
  // kontrollen görs på de fullstora bladen (forbered): antal blad med anmärkningar visas i foten innan PDF:en skapas
  function visaNot(n) {
    const el = $('[data-bp-not]', dlg); if (!el) return;
    el.textContent = n ? `${n} ${n === 1 ? 'sida' : 'sidor'} har anmärkningar i kontrollen. Tryck Skapa PDF igen för att skriva ut ändå, eller öppna sidan och tryck C.` : '';
  }

  /* ---------- synka listan, högen och räknaren (med rörelse) ---------- */
  function lagen(els) { const m = new Map(); els.forEach((e) => m.set(e, e.hidden ? null : e.getBoundingClientRect())); return m; }
  function flip(els, forr) {
    if (lugn()) return;
    els.forEach((el) => {
      if (el.hidden) return; const a = forr.get(el); const b = el.getBoundingClientRect();
      if (!a) { el.animate([{ opacity: 0, transform: 'translateY(14px) scale(.88)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: MJUK }); return; }
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) > .5 || Math.abs(dy) > .5) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 460, easing: MJUK });
    });
  }
  function synka(o = {}) {
    const rader = $$('.bp-rad', dlg), minis = $$('.bp-blad', dlg); if (!rader.length) return;
    const forr = o.anim === false ? null : lagen(rader.concat(minis));
    const ol = $('.bp-lista', dlg), hog = $('.bp-hog', dlg);
    const L = lista();
    st.ordning.forEach((nr, i) => {
      const rad = rader.find((r) => +r.dataset.nr === nr), mini = minis.find((r) => +r.dataset.nr === nr); const med = st.valda.has(nr);
      if (ol.children[i] !== rad) ol.insertBefore(rad, ol.children[i] || null);
      if (hog.children[i] !== mini) hog.insertBefore(mini, hog.children[i] || null);
      rad.toggleAttribute('data-med', med); $('[data-bp-val]', rad).checked = med;
      const sid = med ? L.indexOf(nr) + 1 : 0;
      $('[data-bp-sidnr]', rad).textContent = med ? `s. ${sid}` : '';
      $('[data-bp-flytt="-1"]', rad).disabled = i === 0; $('[data-bp-flytt="1"]', rad).disabled = i === st.ordning.length - 1;
      $$('[data-bp-del]', rad).forEach((c) => { c.checked = R.kortVal[c.dataset.bpDel] !== false; c.disabled = !med; });
      $$('[data-bp-bild]', rad).forEach((c) => { c.disabled = !med; });
      mini.hidden = !med;
      if (med) fyllMini(nr); $('[data-bp-sid]', mini).textContent = sid || '';
    });
    const n = L.length; const antal = $('[data-bp-antal]', dlg);
    if (antal.textContent !== String(n)) { antal.textContent = n; if (!lugn() && forr) antal.animate([{ transform: 'translateY(55%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: MJUK }); }
    $('[data-bp-antal-text]', dlg).textContent = `${n === 1 ? 'sida' : 'sidor'} · A4`;
    $('.bp-tomt', dlg).hidden = n > 0;
    $('[data-bp="skapa"]', dlg).disabled = n === 0;
    const sn = snabbNu(); $$('[data-bp-snabb]', dlg).forEach((b) => b.setAttribute('aria-pressed', b.dataset.bpSnabb === sn));
    dlg.dataset.snabb = sn;
    skalaMinis();
    if (forr) flip(rader.concat(minis), forr);
    visaNot(0); st.varnad = '';
  }
  function flytta(nr, till) {
    const i = st.ordning.indexOf(nr); till = Math.max(0, Math.min(st.ordning.length - 1, till)); if (i < 0 || i === till) return false;
    st.ordning.splice(i, 1); st.ordning.splice(till, 0, nr); st.rort = true; synka(); return true;
  }

  /* ---------- skapa PDF:en: de valda bladen i full storlek i en egen utskriftsyta ---------- */
  let gammalTitel = null;
  function stada() {
    const c = $('#bp-utskrift'); if (c) c.remove();
    document.body.removeAttribute('data-bp-skriv');
    if (gammalTitel != null) { document.title = gammalTitel; gammalTitel = null; }
  }
  function forbered(L) {
    stada();
    L = (L || lista()).filter((n) => bladet(n)); if (!L.length || !S().st.data) return 0;
    const c = document.createElement('div'); c.id = 'bp-utskrift'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = L.map((n) => `<div class="papper-ram">${S().ritaPapper(n)}</div>`).join('');
    document.body.append(c);
    R.passaBilagor(c); R.jamnaSpalter(c);
    document.body.setAttribute('data-bp-skriv', '');
    // kontrollen på de fullstora bladen: layouten (inget utanför papperet) – antalet blad med fynd
    const K0 = window.UPRapportKontroll; forbered.anm = 0;
    if (K0) $$('.papper', c).forEach((p) => { try { if (K0.layout(p).length) forbered.anm++; } catch { /* kontrollen saknas */ } });
    // PDF:ens namn: anonymiserat bara initialerna
    const d = S().st.data; const n = String((d.klient && d.klient.namn) || '').trim(); const vem = S().st.anon ? R.initialer(n) : n;
    gammalTitel = document.title;
    document.title = `${R.pdfTitel || 'UP Personal Best™'}${vem ? ' – ' + vem : ''}${d.test && d.test.datum ? ' – ' + d.test.datum : ''}`;
    return L.length;
  }
  async function skapa() {
    const L = lista(); if (!L.length) return;
    if (!forbered(L)) return;
    // anmärkningar: säg det först – ett andra tryck med samma urval skriver ut ändå
    if (forbered.anm && st.varnad !== L.join()) { const n = forbered.anm; stada(); visaNot(n); st.varnad = L.join(); return; }
    stada(); dlg.close(); // arket ritar om huvudvyn när det stängs – utskriftsytan byggs efter det
    if (!forbered(L)) return;
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch { /* skriv ut ändå */ } }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.print();
  }
  addEventListener('afterprint', stada);

  /* ---------- händelser ---------- */
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) { dlg.close(); return; }
    const sn = e.target.closest('[data-bp-snabb]');
    if (sn) { st.valda = new Set(SNABB[sn.dataset.bpSnabb]()); st.rort = true; synka(); return; }
    const fl = e.target.closest('[data-bp-flytt]');
    if (fl) { const nr = +fl.closest('.bp-rad').dataset.nr; if (flytta(nr, st.ordning.indexOf(nr) + +fl.dataset.bpFlytt)) { const b = $(`.bp-rad[data-nr="${nr}"] [data-bp-flytt="${fl.dataset.bpFlytt}"]`, dlg); (b && !b.disabled ? b : $(`.bp-rad[data-nr="${nr}"] [data-bp-flytt]:not(:disabled)`, dlg)).focus(); } return; }
    if (e.target.closest('[data-bp-stor="stang"]') || e.target.classList.contains('bp-stor') || e.target.classList.contains('bp-stor-yta')) { stangStor(); return; }
    const sb = e.target.closest('[data-bp-stor-steg]'); if (sb) { stegaStor(+sb.dataset.bpStorSteg); return; }
    if (e.target.closest('.bp-stor')) return;
    const mini = e.target.closest('.bp-blad');
    if (mini) { visaStor(+mini.dataset.nr, mini); return; }
    if (e.target.closest('[data-bp="logga-bort"]')) { R.egenLogga = ''; minnsLogga(); omAlla(); return; }
    const ex = e.target.closest('[data-bp-ex]');
    if (ex) { const m = EXEMPEL.find((x) => x[0] === ex.dataset.bpEx); if (m && m[0] !== exempelNu) { minnsLogga(); ex.setAttribute('aria-pressed', 'true'); $$('[data-bp-ex]', dlg).forEach((b) => { if (b !== ex) b.setAttribute('aria-pressed', 'false'); }); lamna(m[2] + '?bygg=1'); } return; }
    if (e.target.closest('[data-bp="skapa"]')) skapa();
  });
  dlg.addEventListener('change', (e) => {
    const v = e.target.closest('[data-bp-val]');
    if (v) { const nr = +v.closest('.bp-rad').dataset.nr; if (v.checked) st.valda.add(nr); else st.valda.delete(nr); st.rort = true; synka(); return; }
    const lg = e.target.closest('[data-bp-logga]');
    if (lg) { lasLogga(lg.files && lg.files[0]).then((url) => { R.egenLogga = url; minnsLogga(); omAlla(); }, (fel) => { const t = $('[data-bp-logga-text]', dlg); if (t) { t.textContent = fel.message; t.dataset.fel = ''; } }); return; }
    if (e.target.closest('[data-bp-anon]')) { S().st.anon = e.target.checked; omAlla(); return; }
    const bi = e.target.closest('[data-bp-bild]');
    if (bi) { R.kortBild = bi.dataset.bpBild; const nr = +bi.closest('.bp-rad').dataset.nr; fyllMini(nr, true); skalaMinis(); visaNot(0); st.varnad = ''; st.delAndrad = true;
      if (!lugn()) { const p = $(`.bp-blad[data-nr="${nr}"] .bp-skal`, dlg); if (p) p.animate([{ opacity: .35, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: MJUK }); } return; }
    const d = e.target.closest('[data-bp-del]');
    if (d) {
      const id = d.dataset.bpDel; const pa = delarAv(bladet(+d.closest('.bp-rad').dataset.nr)).filter(([x]) => R.kortVal[x] !== false).length;
      if (!d.checked && pa <= 1) { d.checked = true; return; } // minst en del måste vara kvar
      R.kortVal[id] = d.checked;
      const nr = +d.closest('.bp-rad').dataset.nr; fyllMini(nr, true); skalaMinis(); visaNot(0); st.varnad = '';
      if (!lugn()) { const p = $(`.bp-blad[data-nr="${nr}"] .bp-skal`, dlg); if (p) p.animate([{ opacity: .35, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: MJUK }); }
      // den korta versionen i huvudvyn ritas om när arket stängs (se close)
      st.delAndrad = true;
    }
  });
  // dra i greppet: raden byter plats när pekaren passerar en annan rads mitt (lägena mäts utan pågående rörelse: offsetTop)
  let drag = null;
  dlg.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-bp-grepp]'); if (!g || e.button > 0) return;
    const rad = g.closest('.bp-rad'); drag = { nr: +rad.dataset.nr, id: e.pointerId, g };
    try { g.setPointerCapture(e.pointerId); } catch { /* äldre webbläsare */ }
    rad.setAttribute('data-dras', ''); e.preventDefault();
  });
  dlg.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // listan är position: relative (bygg.css), så radernas offsetTop räknas från listan
    const ol = $('.bp-lista', dlg); const y = e.clientY - ol.getBoundingClientRect().top + ol.scrollTop - ol.clientTop;
    const rader = $$('.bp-rad', ol); let till = rader.length - 1;
    for (let i = 0; i < rader.length; i++) { if (y < rader[i].offsetTop + rader[i].offsetHeight / 2) { till = i; break; } }
    const nu = st.ordning.indexOf(drag.nr);
    // först när pekaren är förbi grannens mitt (annars hoppar raden fram och tillbaka)
    if (till !== nu) flytta(drag.nr, till > nu ? Math.min(till, nu + 1) : Math.max(till, nu - 1));
  });
  const slapp = (e) => { if (!drag || (e && e.pointerId !== drag.id)) return; const rad = $(`.bp-rad[data-nr="${drag.nr}"]`, dlg); if (rad) rad.removeAttribute('data-dras'); drag = null; };
  dlg.addEventListener('pointerup', slapp); dlg.addEventListener('pointercancel', slapp);
  /* ---------- förstora ett blad (2026-12-14, användaren: "förstora pdf och se den i bygg pdf när man klickar på den"): bladet i läsbar
     storlek över arket – pilar/← → bläddrar bland de valda bladen, Esc eller klick utanför stänger (arket står kvar) ---------- */
  const PAPPER_H = 1122.5; let stor = null;
  function ritaStor(nr) {
    const m = bladet(nr); const L = lista(); const pos = L.indexOf(nr); const yta = $('.bp-stor-yta', stor); const ram = $('.bp-stor-ram', stor);
    $('.bp-stor-namn', stor).textContent = (pos >= 0 ? 'Sida ' + (pos + 1) + ' av ' + L.length + ' · ' : 'Inte med i PDF:en · ') + m.namn;
    $$('[data-bp-stor-steg]', stor).forEach((b) => { b.disabled = L.length < 2 || pos < 0; });
    ram.style.width = PAPPER_B + 'px'; ram.style.height = ''; ram.style.setProperty('--bs', 1); ram.innerHTML = S().ritaPapper(nr); R.passaBilagor(ram); R.jamnaSpalter(ram);
    const s = Math.min(1, (yta.clientWidth - 24) / PAPPER_B); ram.style.setProperty('--bs', s); ram.style.width = PAPPER_B * s + 'px'; ram.style.height = PAPPER_H * s + 'px';
    yta.scrollTop = 0; stor.dataset.nr = nr;
  }
  function visaStor(nr, fran) {
    if (!bladet(nr)) return;
    if (!stor) { stor = document.createElement('div'); stor.className = 'bp-stor'; stor.setAttribute('role', 'group'); stor.setAttribute('aria-label', 'Förstorat blad');
      stor.innerHTML = '<div class="bp-stor-topp"><button type="button" class="bp-stang" data-bp-stor-steg="-1" aria-label="Föregående blad">‹</button><b class="bp-stor-namn" aria-live="polite"></b><button type="button" class="bp-stang" data-bp-stor-steg="1" aria-label="Nästa blad">›</button><button type="button" class="vk" data-bp-stor="stang">Stäng</button></div><div class="bp-stor-yta"><div class="bp-stor-ram"></div></div>'; }
    dlg.append(stor); ritaStor(nr);
    const ram = $('.bp-stor-ram', stor);
    if (!lugn()) { stor.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease' });
      if (fran) { const a = $('.bp-skal', fran).getBoundingClientRect(), b = ram.getBoundingClientRect(); if (a.width && b.width) ram.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ')', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: MJUK }); } }
    $('[data-bp-stor="stang"]', stor).focus({ preventScroll: true });
  }
  function stegaStor(d) { if (!stor || !stor.isConnected) return; const L = lista(); if (L.length < 2) return; const i = L.indexOf(+stor.dataset.nr); const nr = L[(i + d + L.length) % L.length]; ritaStor(nr);
    if (!lugn()) $('.bp-stor-ram', stor).animate([{ opacity: 0, transform: 'translateX(' + d * 28 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: MJUK }); }
  function stangStor() { if (!stor || !stor.isConnected) return false; const el = stor; const nr = el.dataset.nr; const klar = () => { el.remove(); $('.bp-stor-ram', el).innerHTML = ''; const m = $('.bp-blad[data-nr="' + nr + '"]', dlg); if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); } };
    if (lugn()) klar(); else el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease' }).onfinish = klar; return true; }
  dlg.addEventListener('cancel', (e) => { if (stor && stor.isConnected) { e.preventDefault(); stangStor(); } });
  addEventListener('resize', () => { if (stor && stor.isConnected) ritaStor(+stor.dataset.nr); });
  dlg.addEventListener('keydown', (e) => {
    if (stor && stor.isConnected) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); stegaStor(e.key === 'ArrowLeft' ? -1 : 1); } return; }
    const g = e.target.closest('[data-bp-grepp]'); if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const nr = +g.closest('.bp-rad').dataset.nr; e.preventDefault();
    flytta(nr, st.ordning.indexOf(nr) + (e.key === 'ArrowUp' ? -1 : 1));
    const ny = $(`.bp-rad[data-nr="${nr}"] [data-bp-grepp]`, dlg); if (ny) ny.focus();
  });
  dlg.addEventListener('close', () => {
    slapp();
    dlg.innerHTML = ''; // miniatyrerna är riktiga blad – de ska inte ligga kvar i sidan
    if (st.delAndrad) { st.delAndrad = false; if (S().st.data) S().rendera({ anim: false }); }
  });
  addEventListener('resize', () => { if (dlg.open) skalaMinis(); });

  function oppna() {
    if (!S() || !S().st.data) return false;
    if (!dlg.isConnected) document.body.append(dlg);
    if (!st.ordning.length || st.ordning.length !== blad().length) grund();
    // första gången: det man tittar på – den korta versionen, annars den fullständiga rapporten
    if (!st.rort) { const m = bladet(S().st.mall); st.valda = new Set(SNABB[m && m.kortv && !S().st.alla ? 'kort' : 'full']()); }
    st.varnad = '';
    if (!lugn()) ko = [];
    rita();
    if (!dlg.open) dlg.showModal();
    synka({ anim: false });
    if (ko) tomKo();
    if (!lugn()) $$('.bp-rad, .bp-blad:not([hidden])', dlg).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 60 + i * 34, easing: MJUK, fill: 'backwards' }));
    const f = $('[data-bp="skapa"]', dlg); if (f) f.focus({ preventScroll: true });
    return true;
  }

  // rörelsen i skalet slås på här (inte i testläget ?statisk=1 och inte vid reducerad rörelse) – se bygg.css "mjuk känsla"
  if (!lugn()) document.documentElement.setAttribute('data-mjuk', '');
  // ?bygg=1: arket öppnas direkt (bytet mellan exemplen), och en logga från förra sidan ställs in i sidhuvudena
  // en förberedd sida lästes in före klicket: läs loggan igen när den visas
  document.addEventListener('prerenderingchange', () => { try { const l = sessionStorage.getItem(LOGGA_NYCKEL) || ''; if (l !== (R.egenLogga || '')) { R.egenLogga = /^data:image\/(png|jpeg|webp|svg\+xml)[;,]/.test(l) ? l : ''; sattLogga(document); if (dlg.open) omAlla(); } } catch { /* ingen lagring */ } });
  addEventListener('load', () => {
    if (R.egenLogga) sattLogga(document);
    const q = new URLSearchParams(location.search);
    if (q.get('bygg') === '1') { q.delete('bygg'); const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); setTimeout(oppna, lugn() ? 0 : 260); }
  });
  window.UPBygg = { sattLogga, omAlla, oppna, stang: () => { if (dlg.open) dlg.close(); }, forbered, stada, st, lista, flytta, synka, DELAR };
})();

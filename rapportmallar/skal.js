/* Rapportmallarnas skal: verktygsraden, papperet, översikten, förklaringarna och filvalet (2026-12-09).
   Bara skärmen – utskriften är papperet i slutläget. Ingen fetch, inga moduler (fungerar via python-servern och som file://).
   Läget i adressen: #m1–#m5, #alla eller #kort (den korta versionen, en sida – växeln Fullständig | Kort, tangent V), ?klient=<kod> (klient.js), ?zoom=100|bredd, ?anon=1, ?kallor=1, ?statisk=1 (ingen rörelse – för testerna).
   Klientdata som laddas med filvalet (eller dras in i fönstret) finns bara i minnet i den här fliken (sparas aldrig i webbläsaren).
   Varje fil kontrolleras mot strukturen (R.validera); fel som stoppar visas i en dialog med Ladda ändå / Avbryt.
   Skriv ut (knappen, P eller Ctrl/Cmd+P) går via checklistan när kontrollen hittar något. C = checklistan,
   B = Bygg din PDF (bygg.js: välj blad, ordning och den korta versionens delar),
   G = genomgång (en del av papperet i taget: → nästa, ← förra, Esc avslutar). */
(function () {
  'use strict';
  const R = window.UPRapport;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = R.esc;
  const PAPPER_B = 793.7, PAPPER_H = 1121.8; // 210 × 296,8 mm i CSS-pixlar
  const q = new URLSearchParams(location.search);
  const st = {
    data: window.UPRapportData || null, kalla: window.UPRapportData ? (window.UPRapportKalla || 'datafilen') : null, laddadFil: false, osparat: false,
    mall: 1, alla: false, anon: q.get('anon') === '1', kallor: q.get('kallor') === '1', zoom: ['100', 'bredd', 'anpassa', 'stor'].includes(q.get('zoom')) ? q.get('zoom') : 'bredd',
    validering: [], typfel: [], skriv: new Set([1, 2, 3, 4, 5]),
    statisk: q.get('statisk') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches,
  };

  /* ---------- verktygsraden ---------- */
  const ik = (id) => `<svg class="ik" aria-hidden="true"><use href="#${id}"/></svg>`;
  function byggVerktyg() {
    const v = $('#verktyg');
    v.innerHTML = `
      <a class="vk-logo" href="#m1" aria-label="UPerformance – rapportmallar">${R.logo()}<span><b>UP Personal Best™</b>Rapportmallar</span></a>
      <nav class="vk-ex" aria-label="Exempel"><span class="vk-ex-et">Exempel</span><a href="index.html" aria-current="page" title="Dale Reese exempel: UP Personal Best-mallarna">Dale Reese</a><a href="roger.html" title="Roger Melin exempel: Personlig hälsoprofil">Roger Melin</a></nav>
      <div class="vk-ver" role="group" aria-label="Version av rapporten">
        <button id="ver-full" data-ver="full" aria-pressed="true" title="Fullständig rapport: fem mallar med alla värden (V växlar)">${ik('i-dokument')}Fullständig</button>
        <button id="ver-kort" data-ver="kort" aria-pressed="false" title="Kort version: en sida med det viktigaste (V växlar)">${ik('i-gnista')}Kort <small>· 1 sida</small></button>
      </div>
      <div class="vk-ex vk-bild" role="group" aria-label="Bild i den korta versionen"><button data-bild="spindel" aria-pressed="true" title="Kort version med profilen som spindeldiagram">Diagram</button><button data-bild="avatar" aria-pressed="false" title="Kort version med avataren: höger och vänster vid lederna">Avatar</button></div>
      <div class="vk-seg"><div class="seg" role="tablist" aria-label="Välj mall">
        ${R.mallar.filter((m) => !m.valfri).map((m) => `<button role="tab" aria-controls="scen" id="flik-${m.nr}" data-mall="${m.nr}" aria-selected="false" title="Mall ${m.nr}: ${esc(m.namn)} (tangent ${m.nr})"><i>${m.nr}</i><span class="seg-namn">${esc(m.kort)}</span></button>`).join('')}
        <button role="tab" aria-controls="scen" id="flik-alla" data-mall="alla" aria-selected="false" title="Alla fem bredvid varandra (O)">${ik('i-rutnat')}<span class="seg-namn">Alla</span><span class="sr">Alla mallar</span></button>
        <span class="seg-platta" aria-hidden="true"></span></div></div>
      <span class="vk-klient" data-klient hidden></span>
      <span class="vk-flex"></span>
      <button class="vk vk-mer" data-g="mer" aria-haspopup="true" aria-expanded="false" aria-controls="vk-verktyg" aria-label="Fler verktyg" title="Fler verktyg"><svg class="ik" aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg></button>
      <div class="vk-grupp" id="vk-verktyg" role="group" aria-label="Verktyg">
        <span class="vk-kl" role="group" aria-label="Visning">
        <button class="vk" data-g="anon" aria-pressed="false" title="Anonymisera: initialer i stället för namn, döljer födelsedatum och företag (N)">${ik('i-oga-av')}<span class="vk-text">Anonymisera</span></button>
        <button class="vk" data-g="kallor" aria-pressed="false" title="Visa källan för varje del (K)">${ik('i-dokument')}<span class="vk-text">Källor</span></button>
        <button class="vk" data-g="zoom" aria-pressed="false" title="Zoom: bredden (högst 100 %), hela sidan eller förstorad (Z)">${ik('i-sok')}<span class="vk-text" data-zoom-text>Bredd</span></button>
        </span><span class="vk-kl" role="group" aria-label="Klientfiler">
        <button class="vk" data-g="ladda" title="Ladda annan klient (.json eller .js med samma form) – eller dra filen hit">${ik('i-uppladdning')}<span class="vk-text">Ladda klient</span></button>
        <button class="vk" data-g="tom" title="Ladda ner en tom klientfil (data-ny-klient.js) med samma struktur – fyll i och ladda med Ladda klient">${ik('i-ladda-ner')}<span class="vk-text">Tom mall</span></button>
        <button class="vk" data-g="gamla" title="Gör om gamla PDF-rapporter (UP-testet och Kinetikiq) till de nya mallarna – eller dra PDF:erna hit">${ik('i-loop')}<span class="vk-text">Gör om gamla</span></button>
        </span>
        <button class="vk vk-status" data-g="status" aria-haspopup="dialog" title="Kontrollen: finns varje värde ur datan med på sidan? Klicka för checklistan">${ik('i-bock')}<span data-status-text>Kontroll …</span></button>
        <button class="vk vk-bygg" data-g="bygg" aria-haspopup="dialog" title="Bygg din PDF: välj vilka blad som ska med, ordningen och den korta versionens delar (B)">${ik('i-rutnat')}<span class="vk-text">Bygg PDF</span></button>
        <button class="vk vk-primar" data-g="skriv" title="Skriv ut eller spara som PDF (A4, en sida per mall) – P eller Ctrl/Cmd+P">${ik('i-skrivare')}<span class="vk-text">Skriv ut / PDF</span></button>
      </div>
      <input type="file" id="filval" accept=".json,.js,application/json,text/javascript" hidden>`;
  }

  function synkaVerktyg() {
    $$('.seg button[data-mall]').forEach((b) => { const ja = st.alla ? b.dataset.mall === 'alla' : b.dataset.mall === String(st.mall); b.setAttribute('aria-selected', ja); b.tabIndex = ja ? 0 : -1; });
    const kv = arKort(); document.body.dataset.ver = kv ? 'kort' : 'full';
    $$('.vk-ver button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.ver === 'kort') === kv));
    $$('.vk-bild button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.bild === 'avatar') === (R.kortBild === 'avatar'))));
    $('[data-g="anon"]').setAttribute('aria-pressed', st.anon);
    const kl = $('[data-klient]');
    if (kl) { kl.hidden = !st.data; if (st.data) { const d = st.data; kl.innerHTML = `<span class="sr">Inläst klient:</span>Klient: <b>${esc(R.initialer(d.klient && d.klient.namn) || '–')}</b> · testdag ${esc((d.test && d.test.datum) || '–')} <span class="vk-klient-fil">· ${esc(st.kalla || '')}</span>`; kl.title = `Inläst klientfil: ${st.kalla || ''}${st.laddadFil ? ' (laddad med filvalet, bara i den här fliken)' : ''}`; } }
    $('[data-g="kallor"]').setAttribute('aria-pressed', st.kallor);
    $('[data-g="zoom"]').setAttribute('aria-pressed', st.zoom !== 'bredd');
    $('[data-zoom-text]').textContent = ZOOM_TEXT[st.zoom];
    // knappar som bara visar ikonen får sin text som aria-label
    $$('.vk').forEach((b) => { const t = b.querySelector('.vk-text'); if (t) b.setAttribute('aria-label', 'Zoom: '.repeat(b.dataset.g === 'zoom' ? 1 : 0) + t.textContent); });
    flyttaPlatta();
  }
  // segmentväljarens platta glider till det valda (bara transform)
  function flyttaPlatta() {
    const seg = $('.seg'); const vald = $('.seg button[aria-selected="true"]'); const pl = $('.seg-platta');
    if (!seg || !vald || !pl) return;
    pl.style.setProperty('--pw', vald.offsetWidth + 'px');
    pl.style.setProperty('--px', vald.offsetLeft + 'px');
  }

  /* ---------- rita ---------- */
  // förklaringsbladet (valfri: true) heter Blad 6 – mallarna 1–5 heter Mall
  const etikett = (m) => (m.kortv ? 'Kort version' : `${m.valfri ? 'Blad' : 'Mall'} ${m.nr}`);
  // den korta versionen (mallar/kort.js, kortv: true): ett eget blad utanför översikten – växeln Fullständig | Kort i verktygsraden
  const KORT = () => R.mallar.find((m) => m && m.kortv);
  const arKort = () => { const k = KORT(); return !!k && !st.alla && st.mall === k.nr; };
  // kontrollen: förklaringsbladet räknar bara förklaringstexterna och skalan (bladet visar inga mätvärden)
  const kopt = (nr) => { const m = R.mallar[nr - 1]; const K0 = window.UPRapportKontroll; return { anon: st.anon, bara: m && m.kortv ? [] : m && m.valfri && K0 ? K0.FORKLARING.concat([/^skala\./]) : null }; };
  function ritaPapper(nr, o = {}) {
    const m = R.mallar[nr - 1];
    const K = R.kontext(st.data, { anon: st.anon, kallor: st.kallor });
    let inre;
    try { inre = m.rita(K); } catch (e) { console.error(e); inre = `<p class="txt" style="padding:40px">Mallen kunde inte ritas: ${esc(e.message)}</p>`; }
    return `<article class="papper m${nr}${m.kortv ? ' kv' : m.valfri ? ' blad-valfri' : ''}" data-mall="${nr}"${st.kallor ? ' data-kallor' : ''}${o.anim ? ' data-anim' : ''} aria-label="${etikett(m)}: ${esc(m.namn)}">${inre}</article>`;
  }

  let animTimer = 0;
  function rendera(o = {}) {
    if (gen.pa) genomgang(false);
    const scen = $('#scen');
    clearTimeout(animTimer);
    if (!st.data) {
      scen.innerHTML = `<div class="tomt"><svg class="ik" style="width:36px;height:36px;color:var(--guld-djup)"><use href="#i-uppladdning"/></svg><h1>Ingen klient laddad</h1><p>Lägg en datafil (data-&lt;klient&gt;.js) bredvid mallarna eller ladda en .json/.js med samma form. Ladda ner en tom mall för att se strukturen.</p><div class="vk-grupp"><button class="vk vk-primar" data-g="ladda">${ik('i-uppladdning')}Ladda klient</button><button class="vk" data-g="tom">${ik('i-ladda-ner')}Tom mall</button></div></div>`;
      synkaVerktyg(); satStatus(null); return;
    }
    const anim = !st.statisk && o.anim !== false;
    if (st.alla) {
      scen.innerHTML = `<div class="scen-rubrik" style="--ram-b:min(1500px,100%)"><span><b>Alla fem mallarna</b> och förklaringsbladet · samma data, olika tyngdpunkt</span><span>Välj en mall för att öppna den · bocka i det som ska skrivas ut</span></div>
        <div class="oversikt">${R.mallar.filter((m) => !m.kortv).map((m) => `<div class="ov-cell"${st.skriv.has(m.nr) ? '' : ' data-ej-skriv'}><button class="ov-kort" data-oppna="${m.nr}" aria-label="Öppna ${etikett(m).toLowerCase()}: ${esc(m.namn)}"><div class="papper-ram">${ritaPapper(m.nr)}</div><div class="ov-text"><i>${etikett(m)}${m.valfri ? ' · valfritt' : ''} <span class="ov-marke" data-ov-marke="${m.nr}"></span></i><b>${esc(m.namn)}</b><span>${esc(m.om)}</span></div></button><label class="ov-skriv"><input type="checkbox" data-skriv="${m.nr}"${st.skriv.has(m.nr) ? ' checked' : ''}> Skriv ut</label></div>`).join('')}</div>`;
      skalaOversikt();
      R.passaBilagor(scen); R.jamnaSpalter(scen);
    } else {
      const m = R.mallar[st.mall - 1];
      scen.innerHTML = `<div class="scen-rubrik"><span><b>${etikett(m)} · ${esc(m.namn)}</b> — ${esc(m.om)}</span><span data-skala-text></span></div><div class="papper-ram" id="ram">${ritaPapper(st.mall, { anim })}</div>`;
      scen.setAttribute('aria-labelledby', m.kortv ? 'ver-kort' : 'flik-' + m.nr);
      skala();
      R.passaBilagor(scen); R.jamnaSpalter(scen);
      gorFokuserbara($('#ram'));
      if (anim) { raknaUpp($('#ram')); animTimer = setTimeout(() => slutlage(), 2800); }
    }
    if (st.alla) { scen.setAttribute('aria-labelledby', 'flik-alla'); sistaSkriv(); }
    // fliktiteln blir PDF:ens namn – anonymiserat bara initialerna, aldrig företag eller födelsedatum
    if (st.data) { const n = String((st.data.klient && st.data.klient.namn) || '').trim(); const vem = st.anon ? R.initialer(n) : n; const m0 = R.mallar.find((x) => x.nr === st.mall); document.title = `UP Personal Best™${vem ? ' – ' + vem : ''} – ${st.alla ? 'alla mallar' : `${m0 ? etikett(m0).toLowerCase() + ' ' + m0.namn : 'mall ' + st.mall}`}${st.data.test && st.data.test.datum ? ' – ' + st.data.test.datum : ''}`; }
    synkaVerktyg();
    // kontrollen när sidan är lugn (efter rörelsen), i en ledig stund – den mäter varje textrad
    clearTimeout(rendera.k); if (rendera.idle && window.cancelIdleCallback) cancelIdleCallback(rendera.idle);
    rendera.k = setTimeout(() => { const f = () => (st.alla ? markeOversikt() : kontrollera()); if (window.requestIdleCallback) rendera.idle = requestIdleCallback(f, { timeout: 1500 }); else f(); }, anim ? 2900 : 60);
  }
  /* ---------- genomgången (G): en del av papperet i taget, resten tonas ned – för samtalet med klienten ---------- */
  const gen = { pa: false, i: 0, delar: [] };
  function genomgang(pa) {
    gen.pa = pa; document.body.toggleAttribute('data-genomgang', pa);
    $$('#ram [data-gen-aktiv]').forEach((x) => x.removeAttribute('data-gen-aktiv'));
    if (!pa) { visaBesked('Genomgången avslutad.'); return; }
    gen.delar = $$('#ram .p-sidhuvud, #ram .p-yta > *').filter((x) => x.getBoundingClientRect().height > 8); gen.i = -1; genSteg(1);
  }
  function genSteg(d) {
    if (!gen.delar.length) return;
    gen.i = Math.max(0, Math.min(gen.delar.length - 1, gen.i + d));
    gen.delar.forEach((x, i) => x.toggleAttribute('data-gen-aktiv', i === gen.i));
    gen.delar[gen.i].scrollIntoView({ block: 'center', behavior: st.statisk || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    visaBesked(`Genomgång ${gen.i + 1} av ${gen.delar.length} · → nästa · ← förra · Esc avslutar`);
  }
  // översikten: den sista mallen som skrivs ut får ingen sidbrytning efter sig (annars blir det en tom sida)
  function sistaSkriv() { const c = $$('.ov-cell'); c.forEach((x) => x.removeAttribute('data-sist')); const s = c.filter((x) => !x.hasAttribute('data-ej-skriv')).pop(); if (s) s.setAttribute('data-sist', ''); }
  // översikten: varje mall får sitt märke (✓ eller antal problem)
  function markeOversikt() {
    if (!st.alla || !window.UPRapportKontroll) return;
    $$('.ov-kort .papper').forEach((p) => { const r = window.UPRapportKontroll.kontrollera(p, st.data, kopt(+p.dataset.mall)); const n = r.tal.saknas.length + r.text.saknas.length + r.layout.length; const el = $(`[data-ov-marke="${p.dataset.mall}"]`); if (el) { el.dataset.ok = n ? 'nej' : 'ja'; el.textContent = n ? `${n} att se över` : '✓ kontrollerad'; } });
  }

  /* ---------- skalning: hela sidan i fönstret · fönstrets bredd · 100 % ---------- */
  // Bredd (standard): fönstrets bredd men aldrig över 100 % – 8 px text står alltid som minst 8 px på en dator.
  // Hela sidan: hela papperet i fönstret. Förstorad: fönstrets bredd upp till 160 %. 100 (?zoom=100, testerna) står utanför växlingen.
  const ZOOM = ['bredd', 'anpassa', 'stor']; const ZOOM_TEXT = { bredd: 'Bredd', anpassa: 'Hela sidan', stor: 'Förstorad', 100: '100 %' };
  function skala() {
    const ram = $('#ram'); if (!ram) return;
    const scen = $('#scen'); const vb = scen.clientWidth - (innerWidth <= 900 ? 24 : 40);
    const vh = innerHeight - $('#verktyg').offsetHeight - (innerWidth <= 900 ? 70 : 92);
    let s = st.zoom === '100' ? 1 : st.zoom === 'bredd' ? Math.min(1, vb / PAPPER_B) : st.zoom === 'stor' ? vb / PAPPER_B : Math.min(vb / PAPPER_B, Math.max(vh, 300) / PAPPER_H);
    s = Math.max(0.2, Math.min(s, 1.6));
    // skärpa: papperets bredd hamnar på hela skärmpixlar (annars blir text och hårlinjer mjuka vid ojämn skala)
    { const dpr = window.devicePixelRatio || 1; const px = Math.round(PAPPER_B * s * dpr); if (px > 0) s = px / (PAPPER_B * dpr); }
    document.documentElement.style.setProperty('--skala', s.toFixed(4));
    ram.style.setProperty('--ram-b', (PAPPER_B * s).toFixed(1) + 'px');
    ram.style.setProperty('--ram-h', (PAPPER_H * s).toFixed(1) + 'px');
    const rub = $('.scen-rubrik'); if (rub) rub.style.setProperty('--ram-b', Math.max(PAPPER_B * s, Math.min(560, vb)).toFixed(1) + 'px');
    const t = $('[data-skala-text]'); if (t) t.textContent = `${Math.round(s * 100)} %`;
  }
  function skalaOversikt() {
    $$('.ov-kort .papper-ram').forEach((ram) => { const s = ram.clientWidth / PAPPER_B; ram.style.setProperty('--skala', s.toFixed(4)); ram.querySelector('.papper').style.transform = `scale(${s.toFixed(4)})`; });
  }

  /* ---------- rörelse: tal räknas upp, sedan slutläget ---------- */
  function raknaUpp(rot) {
    $$('[data-rakna]', rot).forEach((el, i) => {
      const nod = el.firstChild; if (!nod || nod.nodeType !== 3) return;
      const slut = nod.nodeValue, v = +el.dataset.rakna, dec = +el.dataset.dec;
      el._slut = slut; el._klar = false;
      const t0 = performance.now() + 260 + i * 70, T = 1100;
      nod.nodeValue = R.tal(0, dec);
      const steg = (t) => {
        if (el._klar || !el.isConnected) return;
        const f = Math.min(1, Math.max(0, (t - t0) / T)); const e = 1 - Math.pow(1 - f, 3);
        nod.nodeValue = f >= 1 ? slut : R.tal(v * e, dec);
        if (f < 1) requestAnimationFrame(steg); else el._klar = true;
      };
      requestAnimationFrame(steg);
    });
  }
  function slutlage() {
    $$('[data-rakna]').forEach((el) => { if (el._slut != null && el.firstChild) { el.firstChild.nodeValue = el._slut; el._klar = true; } });
    $$('.papper[data-anim]').forEach((p) => p.removeAttribute('data-anim'));
  }

  /* ---------- förklaringar vid hovring och fokus ---------- */
  function gorFokuserbara(rot) { $$('[data-fk]', rot).forEach((el) => { el.tabIndex = 0; if (!el.getAttribute('aria-label')) el.setAttribute('aria-description', el.dataset.fk); }); }
  const tips = document.createElement('div'); tips.className = 'tips'; tips.setAttribute('role', 'tooltip'); tips.id = 'tips';
  let tipsEl = null;
  function visaTips(el) {
    if (!el || !el.dataset.fk || el.closest('.ov-kort')) return;
    tipsEl = el;
    tips.innerHTML = `${el.dataset.fkT ? `<b>${esc(el.dataset.fkT)}</b>` : ''}${esc(el.dataset.fk)}`;
    tips.style.setProperty('--tx', '0px'); tips.style.setProperty('--ty', '0px');
    tips.setAttribute('data-syns', '');
    const r = el.getBoundingClientRect(); const t = tips.getBoundingClientRect();
    let x = r.left + r.width / 2 - t.width / 2; x = Math.max(10, Math.min(x, innerWidth - t.width - 10));
    let y = r.top - t.height - 8; if (y < 60) y = r.bottom + 8;
    tips.style.setProperty('--tx', x.toFixed(0) + 'px'); tips.style.setProperty('--ty', y.toFixed(0) + 'px');
  }
  function doljTips() { tipsEl = null; tips.removeAttribute('data-syns'); }

  /* ---------- besked ---------- */
  const besked = document.createElement('div'); besked.className = 'besked'; besked.setAttribute('role', 'status'); besked.setAttribute('aria-live', 'polite');
  let beskedTimer = 0;
  function visaBesked(text, ton, ms = 4200) { besked.innerHTML = text; besked.dataset.ton = ton || ''; besked.setAttribute('data-syns', ''); clearTimeout(beskedTimer); beskedTimer = setTimeout(() => besked.removeAttribute('data-syns'), ms); }

  /* ---------- kontrollen i verktygsraden ---------- */
  let senast = null;
  function satStatus(r) {
    const b = $('[data-g="status"]'); if (!b) return; const t = $('[data-status-text]');
    if (!r) { b.dataset.ok = ''; t.textContent = 'Kontroll'; return; }
    const saknas = r.tal.saknas.length + r.text.saknas.length; const ej = st.validering.filter((f) => f.typ === 'ej-ifyllt').length;
    b.dataset.ok = saknas || r.layout.length || st.typfel.length ? 'nej' : ej ? 'gul' : 'ja'; // ej ifyllda = aldrig ✓ (gul)
    t.textContent = saknas ? `${saknas} saknas` : r.layout.length ? `${r.layout.length} layoutfel` : (ej ? `${r.tal.antal} tal · ${ej} ej ifyllda` : `${r.tal.antal} tal ✓`);
    b.title = saknas ? 'Värden som inte syns på sidan – klicka för checklistan' : `Alla ${r.tal.antal} tal och ${r.text.antal} texter ur datan finns på sidan${r.text.baraHovring.length ? ` (${r.text.baraHovring.length} förklaringstexter vid hovring)` : ''}${ej ? ` · ${ej} fält är inte ifyllda i filen` : ''}. Klicka för checklistan.`;
  }
  function kontrollera() {
    if (!st.data || st.alla || !window.UPRapportKontroll) { satStatus(null); return null; }
    const p = $('#ram .papper'); if (!p) return null;
    senast = window.UPRapportKontroll.kontrollera(p, st.data, kopt(st.mall));
    satStatus(senast); return senast;
  }

  /* ---------- dialogen: checklistan, utskriftsspärren och filens kontroll ---------- */
  // o: { rubrik, ingress, grupper: [{ namn, ton, rader: [{ text, vag }] }], knappar: [{ text, varde, primar }] } → Promise med knappens värde
  const dlg = document.createElement('dialog'); dlg.className = 'kp'; dlg.setAttribute('aria-labelledby', 'kp-rubrik');
  let dlgSvar = null;
  function dialog(o) {
    const visa = (v) => (v && $(`#ram [data-k~="${CSS.escape(v)}"]`) ? `<button class="kp-visa" data-visa="${esc(v)}">Visa</button>` : '');
    dlg.innerHTML = `<form method="dialog" class="kp-inne"><h2 id="kp-rubrik">${esc(o.rubrik)}</h2>${o.ingress ? `<p class="kp-ingress">${o.ingress}</p>` : ''}
      <div class="kp-grupper">${o.grupper.filter((g) => g.rader.length).map((g) => `<section class="kp-grupp" data-ton="${g.ton || ''}"><h3>${esc(g.namn)} <span>${g.rader.length}</span></h3><ul>${g.rader.slice(0, 40).map((r) => `<li><span>${r.vag ? `<code>${esc(r.vag)}</code> ` : ''}${esc(r.text || '')}</span>${visa(r.vag)}</li>`).join('')}${g.rader.length > 40 ? `<li class="kp-fler">… och ${g.rader.length - 40} till</li>` : ''}</ul></section>`).join('') || '<p class="kp-ingress">Inget att anmärka.</p>'}</div>
      <div class="kp-knappar">${o.knappar.map((k) => `<button class="vk${k.primar ? ' vk-primar' : ''}" value="${esc(k.varde)}">${esc(k.text)}</button>`).join('')}</div></form>`;
    if (!dlg.isConnected) document.body.append(dlg);
    return new Promise((res) => { dlgSvar = res; dlg.returnValue = ''; dlg.showModal(); const f = dlg.querySelector('.vk-primar') || dlg.querySelector('button'); if (f) f.focus(); });
  }
  dlg.addEventListener('close', () => { if (dlgSvar) { const r = dlgSvar; dlgSvar = null; r(dlg.returnValue || 'avbryt'); } });
  dlg.addEventListener('click', (e) => {
    const v = e.target.closest('[data-visa]'); if (v) { e.preventDefault(); const el = $(`#ram [data-k~="${CSS.escape(v.dataset.visa)}"]`); dlg.close('avbryt'); if (el) { el.scrollIntoView({ block: 'center', behavior: st.statisk ? 'auto' : 'smooth' }); el.setAttribute('data-visas', ''); setTimeout(() => el.removeAttribute('data-visas'), 2400); } return; }
    if (e.target === dlg) dlg.close('avbryt'); // klick utanför
  });
  const TYP_NAMN = { 'fel-typ': 'Fel typ – stoppar', betyg: 'Betyg utanför 1–4 – stoppar', 'ej-ifyllt': 'Inte ifyllt i filen', rimlighet: 'Rimlighet – stämmer värdet?', normgrupp: 'Normgrupp', lage: 'Läget i texten', 'okänd nyckel': 'Okända nycklar' };
  const valGrupper = (F) => Object.keys(TYP_NAMN).map((t) => ({ namn: TYP_NAMN[t], ton: F.some((f) => f.typ === t && f.stoppar) ? 'fel' : t === 'ej-ifyllt' ? '' : 'obs', rader: F.filter((f) => f.typ === t) }));
  // checklistan: sidans kontroll (alla mallar i översikten) + filens kontroll
  function checklista() {
    const R0 = st.alla ? $$('.ov-kort .papper').map((p) => [p.dataset.mall, window.UPRapportKontroll.kontrollera(p, st.data, kopt(+p.dataset.mall))]) : [[String(st.mall), kontrollera()]].filter((x) => x[1]);
    const pre = (n, t) => (st.alla ? `${etikett(R.mallar[n - 1] || { nr: n })}: ${t}` : t);
    const saknas = [], layout = [], kontrast = [], hovring = new Set();
    R0.forEach(([n, r]) => { r.tal.saknas.concat(r.text.saknas).forEach((v) => saknas.push({ vag: v, text: pre(n, 'syns inte på sidan') })); r.layout.forEach((t) => (/^kontrast/.test(t) ? kontrast : layout).push({ text: pre(n, t) })); (r.text.baraHovring || []).forEach((v) => hovring.add(v)); });
    const typfel = st.typfel.map((v) => ({ vag: v, text: 'hade fel typ – visas som tomt' }));
    return { grupper: [{ namn: 'Saknas på sidan', ton: 'fel', rader: saknas }, { namn: 'Layout', ton: 'fel', rader: layout }, { namn: 'Kontrast', ton: 'fel', rader: kontrast }, { namn: 'Ersatta värden (fel typ i filen)', ton: 'fel', rader: typfel }, { namn: 'Bara vid hovring – bocka i Förklaringsbladet i översikten (O) för att få med dem på papper', ton: 'obs', rader: st.skriv.has(6) && st.alla ? [] : [...hovring].map((v) => ({ vag: v, text: 'förklaringen syns vid hovring och på förklaringsbladet (blad 6)' })) }].concat(valGrupper(st.validering.filter((f) => !f.stoppar))), hinder: saknas.length + layout.length + kontrast.length + typfel.length };
  }
  function visaChecklista() {
    if (!st.data) return; const c = checklista();
    dialog({ rubrik: 'Checklistan', ingress: c.hinder ? `<b>${c.hinder}</b> sak${c.hinder === 1 ? '' : 'er'} att se över före utskrift.` : 'Alla värden ur datan finns på sidan och inget spiller över.', grupper: c.grupper, knappar: [{ text: 'Stäng', varde: 'stang', primar: true }] });
  }
  // utskriftsspärren: skriver direkt när allt är grönt, annars checklistan med Skriv ut ändå
  async function skrivUt() {
    if (!st.data) return;
    slutlage();
    const c = checklista();
    if (c.hinder) { const v = await dialog({ rubrik: 'Kontrollera före utskrift', ingress: `Kontrollen hittade <b>${c.hinder}</b> sak${c.hinder === 1 ? '' : 'er'}. Skriv ut ändå eller rätta först.`, grupper: c.grupper, knappar: [{ text: 'Avbryt', varde: 'avbryt' }, { text: 'Skriv ut ändå', varde: 'skriv', primar: true }] }); if (v !== 'skriv') return; }
    window.print();
  }

  /* ---------- ladda annan klient ---------- */
  // läser JSON eller en .js som datafilen (window.UPRapportData = { … }) utan att köra någon kod
  function lasLiteral(text) {
    let s = String(text).replace(/^﻿/, ''); let i = 0;
    const m = s.match(/UPRapportData\s*=\s*/); if (m) i = m.index + m[0].length; else { const j = s.search(/[{[]/); if (j < 0) throw new Error('hittar inget objekt i filen'); i = j; }
    const fel = (t) => { throw new Error(`${t} (tecken ${i})`); };
    const blank = () => { for (;;) { if (/\s/.test(s[i])) i++; else if (s.startsWith('//', i)) { const n = s.indexOf('\n', i); i = n < 0 ? s.length : n + 1; } else if (s.startsWith('/*', i)) { const n = s.indexOf('*/', i + 2); if (n < 0) fel('kommentaren slutar aldrig'); i = n + 2; } else break; } };
    const strang = () => { const c = s[i++]; let ut = ''; while (i < s.length && s[i] !== c) { if (s[i] === '\\') { const n = s[i + 1]; i += 2; if (n === 'n') ut += '\n'; else if (n === 't') ut += '\t'; else if (n === 'u') { ut += String.fromCharCode(parseInt(s.substr(i, 4), 16)); i += 4; } else ut += n; } else ut += s[i++]; } if (s[i] !== c) fel('texten slutar aldrig'); i++; return ut; };
    const varde = () => {
      blank(); const c = s[i];
      if (c === '{') { i++; const o = {}; for (;;) { blank(); if (s[i] === '}') { i++; return o; } let k; if (s[i] === '"' || s[i] === "'") k = strang(); else { const mm = s.slice(i).match(/^[A-Za-z_$åäöÅÄÖ][\w$åäöÅÄÖ]*/); if (!mm) fel('väntade en nyckel'); k = mm[0]; i += k.length; } blank(); if (s[i] !== ':') fel('väntade :'); i++; if (k === '__proto__' || k === 'constructor' || k === 'prototype') fel('otillåten nyckel'); o[k] = varde(); blank(); if (s[i] === ',') { i++; continue; } if (s[i] === '}') { i++; return o; } fel('väntade , eller }'); } }
      if (c === '[') { i++; const a = []; for (;;) { blank(); if (s[i] === ']') { i++; return a; } a.push(varde()); blank(); if (s[i] === ',') { i++; continue; } if (s[i] === ']') { i++; return a; } fel('väntade , eller ]'); } }
      if (c === '"' || c === "'") return strang();
      const mm = s.slice(i, i + 40).match(/^(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|true|false|null)/); if (!mm) fel('okänt värde');
      i += mm[0].length; return mm[0] === 'true' ? true : mm[0] === 'false' ? false : mm[0] === 'null' ? null : parseFloat(mm[0]);
    };
    return varde();
  }
  // en inläst fil: kontrollen mot strukturen, dialogen om något stoppar, sedan rensad data (fel typ → tomt)
  async function anvand(d, namn, o = {}) {
    const F = R.validera(d); const stopp = F.filter((f) => f.stoppar);
    if (stopp.length && !o.tyst) {
      const v = await dialog({ rubrik: `${namn} har fel`, ingress: `<b>${stopp.length}</b> värde${stopp.length === 1 ? '' : 'n'} har fel typ eller betyg utanför skalan. Laddar du ändå visas de som tomma (–).`, grupper: valGrupper(F), knappar: [{ text: 'Avbryt', varde: 'avbryt' }, { text: 'Ladda ändå', varde: 'ladda', primar: true }] });
      if (v !== 'ladda') { visaBesked(`${esc(namn)} laddades inte.`); return false; }
    }
    const { data, andrade } = R.rensa(d, F);
    st.data = data; st.validering = F; st.typfel = andrade;
    return true;
  }
  function laddaFil(fil) {
    if (!fil) return;
    if (fil.size > 2e6) { visaBesked(`${esc(fil.name)} är för stor för en klientfil.`, 'fel'); return; }
    const r = new FileReader();
    r.onload = async () => {
      try {
        const txt = String(r.result); let d;
        try { d = JSON.parse(txt); } catch { d = lasLiteral(txt); }
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('filen innehåller inget objekt');
        if (!await anvand(d, fil.name)) return;
        st.kalla = fil.name; st.laddadFil = true; st.osparat = false;
        rendera();
        const ej = st.validering.filter((f) => f.typ === 'ej-ifyllt').length;
        visaBesked(`<b>${esc(R.initialer((d.klient && d.klient.namn) || '') || fil.name)}</b> laddad från ${esc(fil.name)}${ej ? ` · ${ej} fält ej ifyllda` : ''}. Bara i den här fliken – ingenting sparas i webbläsaren.`);
      } catch (e) { visaBesked(`Kunde inte läsa ${esc(fil.name)}: ${esc(e.message)}`, 'fel', 6500); }
    };
    r.onerror = () => visaBesked(`Kunde inte läsa ${esc(fil.name)}.`, 'fel');
    r.readAsText(fil);
  }

  /* ---------- tom mall: en klientfil (data-ny-klient.js) utan värden ---------- */
  const BEHALL = new Set(['namn', 'enh', 'enhTid', 'enhRorelse', 'kraftEnh', 'bokstav', 'titel', 'ovning', 'original', 'vinkel', 'hast']);
  function tomMall(v, nyckel, vag) {
    // programmets listor: ett tomt element (övningarna är klientens egna)
    if (Array.isArray(v)) return /^program/.test(vag) ? (v.length ? [tomMall(v[0], null, vag + '.0')] : []) : v.map((x, i) => tomMall(x, null, vag + '.' + i));
    if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach((k) => { if (k[0] !== '_' && k !== 'forra') o[k] = tomMall(v[k], k, vag ? vag + '.' + k : k); }); return o; }
    const fast = /^skala\b|\.skala\./.test(vag) && !/^klient|^program/.test(vag);
    if (fast || (BEHALL.has(nyckel) && !/^klient|^program|^kinetikiq\.kontraktioner/.test(vag))) return v;
    return typeof v === 'number' ? null : typeof v === 'string' ? '' : v;
  }
  function laddaNerTom() {
    const bas = st.data || window.UPRapportStruktur || {};
    const d = tomMall(bas, null, '');
    const text = `/* Ny klientfil för UPerformance rapportmallar (UP Personal Best™).\n   Fyll i värdena (tal som tal med decimalpunkt, texter inom citattecken) och behåll strukturen. Skalan 1–4 och InBody-bandet är fasta.\n   betyg sätts bara där testrapporten färgmarkerar värdet. Spara som data-<kod>.js bredvid mallarna (öppna med ?klient=<kod>)\n   eller ladda filen med "Ladda klient". Filen innehåller hälsodata när den är ifylld – den ska aldrig i git eller publiceras. */\nwindow.UPRapportData = ${JSON.stringify(d, null, 2)};\n`;
    const blob = new Blob([text], { type: 'text/javascript' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'data-ny-klient.js';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    visaBesked('Tom klientfil nedladdad: <b>data-ny-klient.js</b> – samma struktur, inga värden.');
  }

  /* ---------- navigering ---------- */
  function lasHash() {
    const h = location.hash.replace('#', '');
    if (h === 'alla') { st.alla = true; return; }
    // utan hash startar sidan i Kort + Avatar (2026-12-14, användaren: "roger och dale ska alltid starta i denna setup")
    if (!h && KORT()) { st.alla = false; st.mall = KORT().nr; R.kortBild = 'avatar'; return; }
    if ((h === 'kort' || h === 'kort-avatar') && KORT()) { st.alla = false; st.mall = KORT().nr; R.kortBild = h === 'kort-avatar' ? 'avatar' : 'spindel'; return; }
    const n = parseInt(h.replace('m', ''), 10);
    st.alla = false; st.mall = n >= 1 && n <= R.mallar.length ? n : 1;
    if (!arKort()) st.fullMall = st.mall;
  }
  // Fullständig | Kort: den korta är ett eget blad, den fullständiga går tillbaka till mallen man var på
  function bytVersion(v) {
    const k = KORT(); if (!k) return;
    if (v === 'kort') { if (!arKort()) ga('kort'); } else if (arKort()) ga(st.fullMall || 1);
    if (st.data) visaBesked(arKort() ? '<b>Kort version</b> – en sida med det viktigaste. Skriv ut ger en A4.' : '<b>Fullständig rapport</b> – fem mallar med alla värden.', '', 2600);
  }
  function ga(till) {
    const kn = KORT() && String(till) === String(KORT().nr) ? 'kort' : till;
    const ny = kn === 'alla' ? '#alla' : kn === 'kort' ? (R.kortBild === 'avatar' ? '#kort-avatar' : '#kort') : `#m${kn}`;
    if (location.hash !== ny) history.replaceState(null, '', ny);
    lasHash(); rendera();
  }

  /* ---------- händelser ---------- */
  function koppla() {
    document.addEventListener('click', (e) => {
      const fl = e.target.closest('.seg button[data-mall]'); if (fl) { ga(fl.dataset.mall); return; }
      const bb = e.target.closest('.vk-bild button[data-bild]'); if (bb) { R.kortBild = bb.dataset.bild; history.replaceState(null, '', location.pathname + location.search + (R.kortBild === 'avatar' ? '#kort-avatar' : '#kort')); rendera({ anim: false }); { const sc = document.querySelector('#scen'); sc.removeAttribute('data-byt'); void sc.offsetWidth; sc.setAttribute('data-byt', ''); } return; }
      const vb = e.target.closest('.vk-ver button[data-ver]'); if (vb) { const iMeny = document.body.hasAttribute('data-mer'); bytVersion(vb.dataset.ver); if (iMeny) mer(false, true); if (!vb.offsetParent) $('[data-g="mer"]').focus(); return; } // telefon: växeln ligger i ⋯-panelen i fullständigt läge – panelen stängs efter valet och fokus går till ⋯ när knappen inte längre syns
      const ov = e.target.closest('[data-oppna]'); if (ov) { ga(ov.dataset.oppna); return; }
      const g = e.target.closest('[data-g]');
      // ⋯-menyn stängs vid klick utanför och efter ett val i den (zoom står kvar – den trycker man ofta flera gånger)
      if (document.body.hasAttribute('data-mer') && !e.target.closest('[data-g="mer"]')) { const iMeny = e.target.closest('#vk-verktyg'); if (!iMeny || (g && g.dataset.g !== 'zoom')) mer(false, true); }
      if (!g) return;
      const t = g.dataset.g;
      if (t === 'anon') { st.anon = !st.anon; rendera({ anim: false }); visaBesked(st.anon ? 'Anonymiserad: initialer i stället för namn, födelsedatum och företag dolda.' : 'Namn, födelsedatum och företag visas igen.'); }
      else if (t === 'kallor') { st.kallor = !st.kallor; $$('.papper').forEach((p) => p.toggleAttribute('data-kallor', st.kallor)); R.passaBilagor($('#scen')); R.jamnaSpalter($('#scen')); synkaVerktyg(); } // källorna tar plats – tätheten räknas om (annars kunde bilagan gå utanför sidan)
      else if (t === 'zoom') { st.zoom = ZOOM[(ZOOM.indexOf(st.zoom) + 1) % ZOOM.length]; skala(); synkaVerktyg(); }
      else if (t === 'mer') { mer(!document.body.hasAttribute('data-mer')); return; }
      else if (t === 'ladda') $('#filval').click();
      else if (t === 'tom') laddaNerTom();
      else if (t === 'gamla') { if (window.UPGamla) window.UPGamla.oppna(); }
      else if (t === 'skriv') skrivUt();
      else if (t === 'bygg') { if (window.UPBygg && st.data) { slutlage(); window.UPBygg.oppna(); } }
      else if (t === 'status') visaChecklista();
    });
    $('#filval').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) laddaFil(f); e.target.value = ''; });
    // översikten: vilka mallar som skrivs ut
    document.addEventListener('change', (e) => { const c = e.target.closest('[data-skriv]'); if (!c) return; const n = +c.dataset.skriv; if (c.checked) st.skriv.add(n); else st.skriv.delete(n); c.closest('.ov-cell').toggleAttribute('data-ej-skriv', !c.checked); sistaSkriv(); });
    // dra in en klientfil i fönstret
    let dragDjup = 0;
    addEventListener('dragenter', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { dragDjup++; document.body.setAttribute('data-slapp', ''); } });
    addEventListener('dragleave', () => { if (--dragDjup <= 0) { dragDjup = 0; document.body.removeAttribute('data-slapp'); } });
    addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
    addEventListener('drop', (e) => { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); dragDjup = 0; document.body.removeAttribute('data-slapp');
      // gamla rapporter (PDF) går till generatorn, klientfiler laddas som förut
      const pdf = [...e.dataTransfer.files].filter((f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
      if (pdf.length && window.UPGamla) { window.UPGamla.oppna(pdf); return; }
      laddaFil(e.dataTransfer.files[0]); });
    // en klient som laddats i fliken försvinner när fliken stängs – fråga först
    addEventListener('beforeunload', (e) => { if (st.laddadFil || st.osparat) { e.preventDefault(); e.returnValue = ''; } });
    // förklaringar
    document.addEventListener('pointerover', (e) => { const el = e.target.closest('[data-fk]'); if (el && el !== tipsEl) visaTips(el); else if (!el && tipsEl) doljTips(); });
    document.addEventListener('focusin', (e) => { const el = e.target.closest('[data-fk]'); if (el) visaTips(el); else doljTips(); });
    document.addEventListener('focusout', () => doljTips());
    addEventListener('scroll', doljTips, { passive: true });
    // tangentbordet
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'p') { e.preventDefault(); skrivUt(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || dlg.open) return;
      if (e.target.closest('input, textarea, select')) return;
      const k = e.key;
      // genomgången: G startar, → / mellanslag nästa del, ← förra, Esc avslutar
      if (gen.pa) { if (k === 'Escape' || k.toLowerCase() === 'g') { genomgang(false); e.preventDefault(); return; } if (k === 'ArrowRight' || k === ' ' || k === 'ArrowDown') { genSteg(1); e.preventDefault(); return; } if (k === 'ArrowLeft' || k === 'ArrowUp') { genSteg(-1); e.preventDefault(); return; } }
      if (k.toLowerCase() === 'g' && !st.alla && st.data) { genomgang(true); e.preventDefault(); return; }
      if (k === 'Escape') { if (document.body.hasAttribute('data-mer')) { mer(false); $('[data-g="mer"]').focus(); } doljTips(); return; }
      if (/^[1-5]$/.test(k) && R.mallar[+k - 1]) { ga(+k); fokusFlik(); e.preventDefault(); return; }
      if (k.toLowerCase() === 'v' && KORT()) { bytVersion(arKort() ? 'full' : 'kort'); e.preventDefault(); return; }
      if ((k === 'ArrowRight' || k === 'ArrowLeft') && arKort()) return;
      if (k === 'ArrowRight' || k === 'ArrowLeft') {
        if (!e.target.closest('.seg') && e.target.closest('#scen')) return; // pilar inne i papperet byter inte mall
        const ordning = R.mallar.filter((m) => !m.valfri).map((m) => String(m.nr)).concat('alla'); const nu = st.alla ? 'alla' : String(st.mall);
        const i = (ordning.indexOf(nu) + (k === 'ArrowRight' ? 1 : -1) + ordning.length) % ordning.length;
        ga(ordning[i]); if (e.target.closest('.seg')) fokusFlik(); e.preventDefault(); return;
      }
      if (k === 'Home' && e.target.closest('.seg')) { ga(1); fokusFlik(); e.preventDefault(); return; }
      if (k === 'End' && e.target.closest('.seg')) { ga('alla'); fokusFlik(); e.preventDefault(); return; }
      if (k.toLowerCase() === 'p') { skrivUt(); return; }
      if (k.toLowerCase() === 'c') { visaChecklista(); return; }
      const g = { o: 'alla', n: 'anon', k: 'kallor', z: 'zoom', l: 'ladda', b: 'bygg' }[k.toLowerCase()];
      if (g === 'alla') { ga('alla'); return; }
      if (g) { $(`[data-g="${g}"]`).click(); }
    });
    addEventListener('hashchange', () => { lasHash(); rendera(); });
    let rt = 0; addEventListener('resize', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { st.alla ? skalaOversikt() : skala(); flyttaPlatta(); }); });
    addEventListener('beforeprint', slutlage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { flyttaPlatta(); R.passaBilagor($('#scen')); R.jamnaSpalter($('#scen')); });
  }
  // ⋯-menyn (telefon): verktygen i en panel under raden – samma knappar, bara en annan plats
  function mer(pa, tyst) {
    document.body.toggleAttribute('data-mer', pa);
    const b = $('[data-g="mer"]'); if (b) b.setAttribute('aria-expanded', pa);
    if (pa) { const f = $('#vk-verktyg .vk'); if (f) f.focus(); } else if (!tyst && document.activeElement && document.activeElement.closest('#vk-verktyg')) b.focus();
  }
  function fokusFlik() { const b = $('.seg button[aria-selected="true"]'); if (b && document.activeElement && document.activeElement.closest('.seg, body')) b.focus({ preventScroll: true }); }

  /* ---------- start ---------- */
  function start() {
    document.body.append(tips, besked);
    // klientfilen från klient.js kontrolleras på samma sätt (utan dialog – den ligger redan bredvid mallarna)
    if (st.data) { anvand(st.data, st.kalla, { tyst: true }); if (st.typfel.length) setTimeout(() => visaBesked(`${st.typfel.length} värden i ${esc(st.kalla)} har fel typ och visas som tomma – se checklistan.`, 'fel', 6500), 400); }
    byggVerktyg(); koppla(); lasHash(); rendera();
    try { const q = new URLSearchParams(location.search); if (q.get('gamla') === '1') { q.delete('gamla'); const t = q.toString(); history.replaceState(null, '', location.pathname + (t ? '?' + t : '') + location.hash); setTimeout(() => { if (window.UPGamla) window.UPGamla.oppna(); }, 500); } } catch { /* ingen fråga */ }
  }
  R.skal = { rendera, slutlage, kontrollera, checklista, skrivUt, bytVersion, ritaPapper, kopt, lasLiteral, tomMall: (d) => tomMall(d, null, ''), st, ga, anvand };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

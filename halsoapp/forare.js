/* Förarappen – Scania (koncept, ?tema=scania, 2026-12-03).
   Användaren: "appen ska vara för chaufförerna … tona ner saker som inte passar chaufförer … ett koncept i appen för just chaufförerna",
   "i stället för Vasaloppet … skapa ett för Scania där föraren samlar poäng i varje rastplats och övningar han gör på rastplatsen",
   "ta en rutt som de brukar ta eller som är inbokad för deras tävlingar", "mer Scania-känsla och chaufför".
   Rutten är en EXEMPELRUTT från Scania i Södertälje till Lugnet i Falun (VM i längdskidor 2027) med orter längs vägen som rastplatser –
   ungefärliga avstånd, inte en bokad körning. Poängen och kör-/vilotidsexemplet är påhittade exempel och märkta så.
   Reglerna för kör- och vilotider är EU:s förordning 561/2006 (rast 45 min efter 4,5 h körning, högst 9 h per dag – 10 h två gånger i
   veckan, högst 56 h per vecka och 90 h på två veckor, dygnsvila minst 11 h).
   window.UPForare = { init({ st, spara, toast, konfetti }), korKort(i), ruttKort(i), tipsKort(i), ruttArk(), efterRutt(el), lage() } */
(() => {
  'use strict';
  const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let A = null; // app.js: { st(), spara(), toast(t), konfetti(x, y) }

  // ---------- Rutten ----------
  const POANG = { rast: 50, ovning: 10, alla: 20 };
  const RUTT = {
    namn: 'Södertälje → Falun', mal: 'Lugnet, Falun · VM 2027', km: 265,
    stopp: [
      { id: 'sodertalje', ort: 'Södertälje', typ: 'start', km: 0, text: 'Start vid Scania. Ställ in sätet och speglarna innan du rullar.' },
      { id: 'strangnas', ort: 'Strängnäs', typ: 'kort', km: 50, text: 'Kort stopp – benen och höften efter första timmen.' },
      { id: 'vasteras', ort: 'Västerås', typ: 'kort', km: 110, text: 'Fyll vatten och gå ett varv runt ekipaget.' },
      { id: 'sala', ort: 'Sala', typ: 'rast', km: 150, text: 'Halvvägs. Ta den längre rasten här – ät, drick och gör alla sex övningarna.' },
      { id: 'avesta', ort: 'Avesta', typ: 'kort', km: 200, text: 'Nacke och axlar – blicken har varit framåt länge.' },
      { id: 'falun', ort: 'Falun', typ: 'mal', km: 265, text: 'Framme vid Lugnet. Sträck ut höften och vaderna innan du lastar av.' }
    ]
  };
  const ovningar = () => (window.UPScania?.OVNINGAR || []);
  const lagret = () => { const st = A.st(); st.rutt ||= exempel(); return st.rutt; };
  // exempel: Strängnäs och Västerås är redan avklarade
  function exempel() { return { exempel: true, stopp: { strangnas: { rast: true, ov: ['hoft', 'vad', 'ga'] }, vasteras: { rast: true, ov: ['ga', 'axel'] } } }; }
  const stoppPoang = (s) => !s ? 0 : (s.rast ? POANG.rast : 0) + (s.ov?.length || 0) * POANG.ovning + (s.ov?.length >= ovningar().length && ovningar().length ? POANG.alla : 0);
  function lage() {
    const r = lagret(); const poang = RUTT.stopp.reduce((a, x) => a + stoppPoang(r.stopp[x.id]), 0);
    const max = RUTT.stopp.filter((x) => x.typ !== 'start').length * (POANG.rast + ovningar().length * POANG.ovning + POANG.alla);
    const nasta = RUTT.stopp.find((x) => x.typ !== 'start' && !r.stopp[x.id]?.rast) || null;
    const klara = RUTT.stopp.filter((x) => r.stopp[x.id]?.rast).length;
    return { poang, max, nasta, klara, antal: RUTT.stopp.length - 1, niva: poang >= 300 ? 'Rastmästare' : poang >= 150 ? 'På rätt väg' : 'Ny på vägen' };
  }

  // Ruttkartan: vägen som en böljande linje med orterna som nålar, lastbilen vid nästa rastplats.
  const PUNKT = [[18, 92], [70, 70], [128, 80], [178, 52], [232, 62], [282, 26]];
  function karta(stor) {
    const r = lagret(), l = lage(); const ix = l.nasta ? RUTT.stopp.indexOf(l.nasta) : RUTT.stopp.length - 1;
    const d = PUNKT.map(([x, y], i) => (i ? (() => { const [px, py] = PUNKT[i - 1]; const mx = (px + x) / 2; return `C${mx} ${py} ${mx} ${y} ${x} ${y}`; })() : `M${x} ${y}`)).join(' ');
    // lastbilen kör in längs sträckan mot nästa stopp och stannar halvvägs (SMIL, en gång), lutar med vägen och gungar lätt
    const [px, py] = PUNKT[Math.max(0, ix - 1)], [nx, ny] = PUNKT[ix], mx = (px + nx) / 2, del = ix > 0 ? `M${px} ${py} C${mx} ${py} ${mx} ${ny} ${nx} ${ny}` : `M${px} ${py} L${px + .1} ${py}`;
    const etikett = (ort, i) => { const b = ort.length * 4.7 + 10, sista = i === PUNKT.length - 1, forsta = i === 0; const x = forsta ? -8 : -b / 2, y = sista ? -24 : 10;
      return `<g class="fs-etikett" transform="translate(${x} ${y})"><rect width="${b}" height="13" rx="6.5"/><text x="${b / 2}" y="9.2" text-anchor="middle">${e(ort)}</text></g>`; };
    return `<svg class="fs-karta${stor ? ' fs-karta-stor' : ''}" viewBox="0 0 300 112" role="img" aria-label="Rutten ${e(RUTT.namn)} med ${RUTT.stopp.length} stopp">
      <path class="fs-vag-kant" d="${d}"/><path class="fs-vag" d="${d}"/><path class="fs-vag-mitt" d="${d}"/>
      <path class="fs-vag-klar" d="${d}" pathLength="100" style="stroke-dasharray:${Math.round((ix > 0 ? ix - .5 : 0) / (PUNKT.length - 1) * 100)} 100"/>
      ${RUTT.stopp.map((s, i) => { const [x, y] = PUNKT[i]; const k = r.stopp[s.id]?.rast || s.typ === 'start'; const nu = l.nasta?.id === s.id;
        return `<g class="fs-nal" data-typ="${s.typ}"${k ? ' data-klar' : ''}${nu ? ' data-nu' : ''} transform="translate(${x} ${y})">${nu ? '<circle class="fs-nal-puls" r="9"/>' : ''}<circle r="${s.typ === 'rast' || s.typ === 'mal' ? 6 : 4.6}"/>${k && s.typ !== 'start' ? '<path d="M-2.2 0l1.5 1.5 3-3.2"/>' : ''}
          ${etikett(s.ort, i)}</g>`; }).join('')}
      <g class="fs-bil"><animateMotion dur="2.4s" begin="0s" fill="freeze" rotate="auto" keyPoints="0;.5" keyTimes="0;1" calcMode="spline" keySplines=".3 0 .2 1" path="${del}"/>
        <g class="fs-bil-gung"><ellipse class="fs-bil-ljus" cx="14" cy="-5" rx="7" ry="2.6"/><g transform="translate(0 -7.5)"><rect class="fs-bil-slap" x="-11" y="-4.5" width="14" height="7.5" rx="1.2"/><rect class="fs-bil-rand" x="-11" y="1.4" width="14" height="1.1"/><path class="fs-bil-hytt" d="M3.8 -3.6h3.6l2.8 3.1v3.5H3.8z"/><path class="fs-bil-ruta" d="M5.6 -2.6h1.6l1.9 2.1H5.6z"/><circle cx="-7.5" cy="3.6" r="1.7"/><circle cx="-3.8" cy="3.6" r="1.7"/><circle cx="7" cy="3.6" r="1.7"/></g></g></g>
    </svg>`;
  }

  function ruttKort(i) {
    const l = lage();
    return `<button type="button" class="kort tryck fs-rutt-kort in" style="--i:${i}" data-g="fs-rutt">
      <div class="fs-kort-topp"><span class="fs-ogon">Rutten · exempel</span><span class="fs-poang"><b class="tal">${l.poang}</b><small>poäng</small></span></div>
      <h3>${e(RUTT.namn)}</h3><div class="fs-partner"><img class="fs-partner-logga" src="partner/skiteam/ski-team-sweden-xc.png" alt=""><small>Till VM i Falun med<b>Längdlandslaget</b></small></div><p class="fs-under">${e(RUTT.mal)} · ca ${RUTT.km} km · ${l.klara} av ${l.antal} stopp klara</p>
      ${karta(false)}
      <div class="fs-nasta">${l.nasta ? `<span class="fs-skylt">P</span><div><b>Nästa: ${e(l.nasta.ort)}</b><small>${e(l.nasta.typ === 'rast' ? 'Längre rast · alla sex övningarna ger bonus' : l.nasta.typ === 'mal' ? 'Målet – sträck ut innan du lastar av' : 'Kort stopp · rör på dig ett par minuter')}</small></div>` : '<span class="fs-skylt fs-skylt-klar">✓</span><div><b>Hela rutten är klar</b><small>Snyggt kört – kroppen tackar dig</small></div>'}<span class="fs-pil" aria-hidden="true">›</span></div>
    </button>`;
  }

  function ruttArk() {
    const r = lagret(), l = lage(), ov = ovningar();
    return `<div class="fs-ark">
      <div class="fs-ark-hjalte"><div class="fs-ark-logga"><img src="partner/scania/scania-symbol.svg" alt=""><img src="partner/scania/scania-ord-vit.svg" alt="Scania"></div>
        <span class="fs-ogon">Rutten · exempelrutt</span><h2>${e(RUTT.namn)}</h2><p>${e(RUTT.mal)}. Checka in på varje rastplats och gör övningarna vid bilen – varje stopp ger poäng.</p>
        ${karta(true)}
        <div class="fs-tal fs-tal2"><div><small>Poäng</small><b class="tal" data-fs-poang>${l.poang}</b></div><div><small>Stopp</small><b class="tal">${l.klara}<i>/${l.antal}</i></b></div><div><small>Nivå</small><b class="fs-tal-ord">${e(l.niva)}</b></div></div>
        ${(() => { const mal = l.poang < 150 ? ['På rätt väg', 150] : l.poang < 300 ? ['Rastmästare', 300] : null; return `<div class="fs-niva-rad"><div><span>${mal ? `Mot ${mal[0]}` : 'Högsta nivån nådd'}</span><span class="tal">${mal ? `${l.poang} / ${mal[1]} p` : `${l.poang} p`}</span></div><div class="fs-matare" aria-hidden="true"><i style="--v:${mal ? Math.min(100, l.poang / mal[1] * 100) : 100}%"></i></div></div>`; })()}</div>
      <div class="fs-regler"><span><b class="tal">${POANG.rast}</b> rast</span><span><b class="tal">${POANG.ovning}</b> per övning</span><span><b class="tal">+${POANG.alla}</b> alla sex</span></div>
      <ol class="fs-stopp">${RUTT.stopp.map((s) => { const x = r.stopp[s.id] || {}; const start = s.typ === 'start'; const p = stoppPoang(x);
        return `<li class="fs-stopp-rad" data-typ="${s.typ}"${x.rast || start ? ' data-klar' : ''}${l.nasta?.id === s.id ? ' data-nu' : ''}>
          <div class="fs-stopp-huvud"><span class="fs-skylt">${start ? 'S' : s.typ === 'mal' ? '★' : 'P'}</span><div><b>${e(s.ort)}</b><small>${s.km ? `${s.km} km · ` : ''}${e(s.text)}</small></div>${start ? '' : `<span class="fs-stopp-p tal">${p} p</span>`}</div>
          ${start ? '' : `<div class="fs-stopp-handling">${x.rast ? '<span class="fs-incheckad"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Incheckad</span>' : `<button type="button" class="fs-checka" data-fs-checka="${s.id}">Checka in här · +${POANG.rast}</button>`}
            <div class="fs-ov-rad" role="group" aria-label="Övningar i ${e(s.ort)}">${ov.map((o) => `<button type="button" class="fs-ov" data-fs-ov="${s.id}:${o.id}" aria-pressed="${!!x.ov?.includes(o.id)}"${x.rast ? '' : ' disabled'}>${e(o.namn)}</button>`).join('')}</div></div>`}
        </li>`; }).join('')}</ol>
      <button type="button" class="knapp knapp-bred fs-ovningar-knapp" data-g="scania">Visa övningarna med figur och timer</button>
      ${r.exempel ? '<button type="button" class="fs-nollstall" data-fs-nollstall>Börja om rutten</button>' : ''}
      <p class="fs-fot">Exempelrutt med ungefärliga avstånd – ingen bokad körning. Kör- och vilotider enligt EU 561/2006. Poängen är ett koncept av Uperformance för Scanias förare.</p>
    </div>`;
  }
  function efterRutt(el) {
    const ritaOm = () => { const ny = document.createElement('div'); ny.innerHTML = ruttArk(); el.querySelector('.fs-ark').replaceWith(ny.firstElementChild); };
    el.addEventListener('click', (ev) => {
      const r = lagret();
      const c = ev.target.closest('[data-fs-checka]');
      if (c) { const id = c.dataset.fsChecka; (r.stopp[id] ||= { ov: [] }).rast = true; A.spara(); const b = c.getBoundingClientRect(); A.konfetti?.(`${b.left + b.width / 2}px`, `${b.top}px`);
        A.toast(`Incheckad i ${RUTT.stopp.find((x) => x.id === id).ort} · +${POANG.rast} poäng`); ritaOm(); return; }
      const o = ev.target.closest('[data-fs-ov]');
      if (o && !o.disabled) { const [id, ov] = o.dataset.fsOv.split(':'); const s = (r.stopp[id] ||= { ov: [] }); s.ov ||= [];
        const fore = s.ov.length; if (s.ov.includes(ov)) s.ov = s.ov.filter((x) => x !== ov); else s.ov.push(ov); A.spara();
        if (s.ov.length === ovningar().length && fore < s.ov.length) A.toast(`Alla sex övningarna · +${POANG.ovning} och bonus +${POANG.alla}`); else if (s.ov.length > fore) A.toast(`+${POANG.ovning} poäng`);
        ritaOm(); return; }
      if (ev.target.closest('[data-fs-nollstall]')) { A.st().rutt = { exempel: false, stopp: {} }; A.spara(); A.toast('Rutten börjar om från Södertälje'); ritaOm(); }
    });
  }

  // ---------- Kör- och vilotider (exempel) ----------
  function korKort(i) {
    const kort = 170, block = 270, dag = 9 * 60, vecka = 31; // minuter körda i blocket och idag (EXEMPEL)
    const kvar = block - kort; const t = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
    return `<section class="kort fs-kor in" style="--i:${i}">
      <div class="fs-kort-topp"><span class="fs-ogon">Kör- och vilotider · exempel</span><span class="fs-chip">EU 561/2006</span></div>
      <div class="fs-kor-rad">
        <div class="fs-ratt" aria-label="Rast om ${t(kvar)}"><svg viewBox="0 0 120 120" aria-hidden="true">
          <defs><linearGradient id="fs-lader" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8a99"/><stop offset=".45" stop-color="#2c3540"/><stop offset="1" stop-color="#151b22"/></linearGradient>
            <linearGradient id="fs-eker" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7888"/><stop offset="1" stop-color="#262e38"/></linearGradient>
            <radialGradient id="fs-nav" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e3e8ee"/><stop offset="1" stop-color="#aeb8c4"/></radialGradient><radialGradient id="fs-navring" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="#1b222b"/><stop offset="1" stop-color="#3a4552"/></radialGradient>
            <linearGradient id="fs-krom" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".5" stop-color="#8d99a6"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient></defs>
          <circle class="fs-ratt-bas" cx="60" cy="60" r="56"/><circle class="fs-ratt-bage" cx="60" cy="60" r="56" pathLength="100" transform="rotate(-90 60 60)" style="--kvar:${(100 * (1 - kort / block)).toFixed(1)}"/>
          <g class="fs-ratt-hjul">
            <circle cx="60" cy="61.5" r="43" fill="none" stroke="rgba(0,8,24,.28)" stroke-width="10"/>
            <path class="fs-ratt-eker" d="M40 55 L19 51 Q16 60 19 67 L41 66 Z"/><path class="fs-ratt-eker" d="M80 55 L101 51 Q104 60 101 67 L79 66 Z"/>
            <path class="fs-ratt-eker" d="M50 70 L46 100 Q60 105 74 100 L70 70 Z"/>
            <rect x="26" y="56" width="9" height="6" rx="2" class="fs-ratt-knapp"/><rect x="85" y="56" width="9" height="6" rx="2" class="fs-ratt-knapp"/>
            <circle cx="60" cy="60" r="43" fill="none" stroke="url(#fs-lader)" stroke-width="9"/>
            <circle cx="60" cy="60" r="43" fill="none" stroke="rgba(255,255,255,.38)" stroke-width=".6" stroke-dasharray="1.6 2.4"/>
            <circle cx="60" cy="60" r="47.6" fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".7"/><circle cx="60" cy="60" r="38.4" fill="none" stroke="rgba(255,255,255,.18)" stroke-width=".6"/>
            <path d="M28 33 A43 43 0 0 1 92 33" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2" stroke-linecap="round"/>
            <circle cx="60" cy="60" r="23" fill="url(#fs-navring)"/><circle cx="60" cy="60" r="18.5" fill="url(#fs-nav)"/><circle cx="60" cy="60" r="18.5" fill="none" stroke="url(#fs-krom)" stroke-width="1.4"/>
            <image href="partner/scania/scania-symbol.svg" x="46.5" y="44.5" width="27" height="31"/>
            <path d="M46 52 A16 16 0 0 1 70 46" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.2" stroke-linecap="round"/>
          </g></svg></div>
        <div class="fs-kor-text"><small>Rast senast om</small><b class="tal">${t(kvar)}</b><span>${t(kort)} körd sedan senaste rasten · 45 min rast efter 4 h 30</span></div>
      </div>
      <div class="fs-kor-staplar">
        <div><span>Idag</span><div class="fs-stapel"><i style="--v:${kort / dag * 100}%"></i></div><b class="tal">${t(kort)} / 9 h</b></div>
        <div><span>Veckan</span><div class="fs-stapel"><i style="--v:${vecka / 56 * 100}%"></i></div><b class="tal">${vecka} / 56 h</b></div>
      </div>
      <p class="fs-not">Dygnsvila minst 11 timmar. Färdskrivaren gäller – appen påminner bara om rasten och vad du kan göra med den.</p>
    </section>`;
  }

  // ---------- Tips för föraren ----------
  function tipsKort(i) {
    const T = [['Trött? Stanna.', 'Skjut inte på det – en kort paus och en promenad runt bilen är bättre än att kämpa emot.', 'mane'],
      ['Drick vatten', 'Ha flaskan inom räckhåll. Lite och ofta under hela passet.', 'droppe'],
      ['Sitt rätt', 'Sätet så att knäna är lätt böjda och ryggen har stöd – justera när du byter bil.', 'rorlighet']];
    return `<section class="kort fs-tips in" style="--i:${i}"><div class="fs-kort-topp"><span class="fs-ogon">I hytten idag</span></div><h3>Tre saker för passet</h3>
      <ul>${T.map(([t, x, ik]) => `<li><span class="fs-tips-ik"><svg aria-hidden="true"><use href="#i-${ik}"/></svg></span><div><b>${t}</b><small>${x}</small></div></li>`).join('')}</ul></section>`;
  }

  window.UPForare = { init(a) { A = a; }, korKort, ruttKort, tipsKort, ruttArk, efterRutt, lage, RUTT };
})();

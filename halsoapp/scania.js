/* Scania × Längdlandslaget i hälsoappen (bara ?tema=landslaget, 2026-12-03).
   Användaren: "hälsa för förare men det ska synas att det är ett samarbete med animeringar och logor … ett spel i appen som får dem att
   stanna sin Scania-bil för att göra övningar som är bra för kroppen efter man kört Scania-trucken med skidlandslaget".
   Fakta (skidor.com 2023-08-30, "Ny topputrustad lastbil del i Scanias samarbete med svenska längdlandslaget"): Scania är sedan många år
   Team Partner till längdlandslaget, har tagit fram vallabilar och en specialbyggd teambuss, och 2023 kom en ny Scania Super-dragbil med
   fokus på bättre arbetsmiljö för vallateamet. Förarhälsan och spelet är ett KONCEPT av Uperformance – märkt så i appen.
   window.UPScania = { kort(i), arkHtml(), efterArk(el), spelHtml(), spel(el) } – app.js kopplar in kortet på Idag och arken (G-handlarna). */
(() => {
  'use strict';
  const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // FS: förarversionen (?tema=scania, 2026-12-03, användaren: "appen ska vara för chaufförerna") – bara Scania, inga skidor.
  const FS = new URLSearchParams(location.search).get('tema') === 'scania';
  const LOGGA = { ssf: 'partner/ssf/ssf-vit.svg', scania: 'partner/scania/scania-ord-vit.svg', symbol: 'partner/scania/scania-symbol.svg' };

  // Övningar efter körning – allmänna råd (inget från landslaget, ingen diagnos). typ styr figurens rörelse i spelet och arket.
  const OVNINGAR = [
    { id: 'hoft', namn: 'Höftböjarsträck', tid: 30, rad: '2 × 30 s per sida', text: 'Långt utfallssteg vid hytten, skjut höften framåt och håll. Höften har varit böjd hela körpasset.', typ: 'utfall' },
    { id: 'rygg', namn: 'Bröstryggsrotation', tid: 30, rad: '10 per sida', text: 'Händerna mot bröstet, vrid långsamt överkroppen åt höger och vänster. Löser upp en stel rygg efter ratten.', typ: 'vrid' },
    { id: 'vad', namn: 'Vadpump', tid: 25, rad: '20 tåhävningar', text: 'Upp på tå och ned igen. Sätter fart på blodet i benen efter långt stillasittande.', typ: 'ta' },
    { id: 'axel', namn: 'Axlar och bröst', tid: 25, rad: '10 axelrullningar + öppna bröstet', text: 'Rulla axlarna bakåt och dra sedan armarna bakåt och ut. Motverkar framåtlutade axlar.', typ: 'armar' },
    { id: 'nacke', namn: 'Nackrörlighet', tid: 20, rad: '5 åt varje håll', text: 'Långsamma nickar och vridningar – ingen ryckig rörelse. Bra efter många timmar med blicken framåt.', typ: 'nacke' },
    { id: 'ga', namn: 'Gå ett varv', tid: 30, rad: '2–3 minuter', text: 'Gå runt bilen och släpet i lugn takt. Enkelt och det bästa för cirkulationen.', typ: 'ga' }
  ];

  // Lastbilen (iOS-omgången 2026-12-03, användaren: "snyggare, bättre animerad och grafik, iOS-känsla"): en Scania S-hytt i profil med
  // vindruta, solskydd, grill, backspegel och strålkastarljus, och landslagets blågula släp med glans. Hjulen snurrar (CSS).
  const lastbil = (cls = '') => `<svg class="sc-bil ${cls}" viewBox="0 0 390 112" aria-hidden="true">
      <defs>
        <linearGradient id="scSlap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a5fb4"/><stop offset=".55" stop-color="#0b3a75"/><stop offset="1" stop-color="#072a58"/></linearGradient>
        <linearGradient id="scGul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#f5bf00"/></linearGradient>
        <linearGradient id="scHytt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e4eaf1"/><stop offset="1" stop-color="#c7d1dc"/></linearGradient>
        <linearGradient id="scRuta" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5571"/><stop offset=".5" stop-color="#1b2a3b"/><stop offset="1" stop-color="#0d1722"/></linearGradient>
        <linearGradient id="scStrale" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
        <radialGradient id="scFalg"><stop offset="0" stop-color="#eef2f6"/><stop offset="1" stop-color="#8d99a6"/></radialGradient>
      </defs>
      <ellipse cx="180" cy="104" rx="170" ry="5" fill="#000" opacity=".35"/>
      <path class="sc-strale" d="M332 72 L390 58 L390 92 Z" fill="url(#scStrale)"/>
      <g><rect x="8" y="12" width="200" height="70" rx="7" fill="url(#scSlap)"/><rect x="8" y="12" width="200" height="6" rx="3" fill="#fff" opacity=".18"/>
        <rect x="8" y="64" width="200" height="9" fill="url(#scGul)"/><rect x="8" y="73" width="200" height="3" fill="#06224a"/>
        <text x="108" y="43" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" letter-spacing="2.4" font-family="Inter, system-ui, sans-serif">SKI TEAM SWEDEN</text>
        <text x="108" y="56" text-anchor="middle" fill="#ffffff" opacity=".7" font-size="7.5" font-weight="600" letter-spacing="1.4" font-family="Inter, system-ui, sans-serif">LÄNGDLANDSLAGET · VALLAEKIPAGE</text>
        <rect x="9" y="30" width="3" height="10" rx="1.5" fill="#ff4d4d"/><rect x="14" y="82" width="186" height="5" rx="2" fill="#0d1520"/></g>
      <rect x="208" y="70" width="10" height="8" fill="#1b232c"/>
      <g><path d="M218 24 Q218 14 228 14 H290 Q304 14 310 24 L322 46 Q336 52 336 64 V90 H218 Z" fill="url(#scHytt)"/>
        <rect x="222" y="10" width="80" height="6" rx="3" fill="#041e42"/>
        <path d="M290 22 H300 Q307 24 312 34 L318 46 H290 Z" fill="url(#scRuta)"/><path d="M294 24 L300 24 L306 36 L300 36 Z" fill="#fff" opacity=".18"/>
        <path d="M228 22 H284 V46 H228 Z" fill="url(#scRuta)" opacity=".9"/><path d="M232 24 H244 L238 44 H232 Z" fill="#fff" opacity=".12"/>
        <line x1="286" y1="20" x2="286" y2="86" stroke="#aab6c3" stroke-width="1"/><rect x="314" y="26" width="5" height="12" rx="2" fill="#1b232c"/>
        <rect x="222" y="64" width="82" height="11" rx="2" fill="#041e42"/><image href="${LOGGA.scania}" x="232" y="66.5" width="62" height="6"/>
        <rect x="328" y="56" width="8" height="22" rx="2" fill="#141c25"/><rect x="329.5" y="58" width="5" height="1.6" fill="#9aa6b2"/><rect x="329.5" y="62" width="5" height="1.6" fill="#9aa6b2"/><rect x="329.5" y="66" width="5" height="1.6" fill="#9aa6b2"/>
        <rect class="sc-lykta" x="326" y="70" width="10" height="5" rx="2.5" fill="#fff6c8"/><rect x="218" y="84" width="118" height="6" rx="2" fill="#0d1520"/></g>
      <g>${[42, 72, 178, 244, 306].map((x) => `<g transform="translate(${x} 92)"><circle r="14" fill="#0e1319"/><circle r="12.5" fill="#1c242d"/><circle r="7.5" fill="url(#scFalg)"/><g class="sc-eker">${[0, 60, 120].map((v) => `<rect x="-.9" y="-7" width="1.8" height="14" rx=".9" fill="#5b6876" transform="rotate(${v})"/>`).join('')}</g><circle r="2.2" fill="#3a4652"/></g>`).join('')}</g>
    </svg>`;

  // Scenen i lager som glider i olika takt (parallax): himmel med stjärnor, norrsken, fjärran och nära fjäll med snötoppar,
  // granar, väg med glidande linjer och snödrev i förgrunden, och snö på två djup. Bara transform/opacity.
  const scen = (cls = '') => `<div class="sc-scen ${cls}" aria-hidden="true"><div class="sc-stjarnor"></div><div class="sc-norr"><i></i><i></i></div>
      <div class="sc-lager sc-fjarran"></div><div class="sc-lager sc-fjall"></div><div class="sc-lager sc-granar"></div>
      <div class="sc-vag"><div class="sc-lager sc-linjer"></div></div>${lastbil('sc-bil-kor sc-bil-reserv')}<canvas class="sc-buss" data-sc-buss="${cls.includes('stor') ? 'visa' : 'kor'}" aria-label="Längdlandslagets teambuss från Scania i 3D"></canvas><div class="sc-lager sc-drev"></div><div class="sc-sno sc-sno-1"></div><div class="sc-sno sc-sno-2"></div></div>`;

  // förarversionen: Scania stort, samarbetet med Ski Team Sweden som en rad under (SkiStar borttagen 2026-12-03, användaren: "det finns inget samarbete mellan dem")
  const partnerRad = () => FS ? '<div class="sc-partner"><img class="sc-stsx" src="partner/skiteam/ski-team-sweden-xc.png" alt=""><small>I samarbete med<b>Längdlandslaget</b></small></div>' : '';
  const loggaRad = (stor) => `<div class="sc-logor${stor ? ' sc-logor-stor' : ''}">${FS ? '' : `<img src="${LOGGA.ssf}" alt="Svenska Skidförbundet"><i aria-hidden="true">×</i>`}<span class="sc-scania"><img class="sc-sym" src="${LOGGA.symbol}" alt=""><img src="${LOGGA.scania}" alt="Scania"></span></div>`;
  const sym = {
    spela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>',
    figur: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4" r="2" fill="currentColor"/><path d="M7 21l3-6 3 2v4M13 17l3-5-4-3-4 3M16 12l3 1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tid: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    spel: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 10.5v4M5 12.5h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="11.5" r="1.2" fill="currentColor"/><circle cx="18" cy="14" r="1.2" fill="currentColor"/></svg>'
  };

  function kort(i) {
    return `<section class="kort sc-kort in" style="--i:${i}">
      <div class="sc-topp">${loggaRad(false)}<span class="sc-bricka">${FS ? 'Förarhälsa' : 'Team Partner'}</span></div>${partnerRad()}
      ${scen()}
      <div class="sc-chips"><span>${sym.figur}6 övningar</span><span>${sym.tid}5 minuter</span><span>${sym.spel}Spel</span></div>
      <span class="sc-ogon">${FS ? 'Scania · Rasten' : 'Scania × Längdlandslaget · Förarhälsa'}</span>
      <h3>Stanna. Rör på dig.<br>Kör vidare.</h3>
      <p class="sc-text">${FS ? 'Efter timmar bakom ratten behöver kroppen röra sig.' : 'Efter timmar bakom ratten på väg till nästa världscup behöver kroppen röra sig.'} Sex enkla övningar vid bilen – och ett spel som tränar vanan att stanna.</p>
      <div class="sc-knappar"><button type="button" class="sc-knapp sc-knapp-gul" data-g="scania-spel">${sym.spela}Spela</button><button type="button" class="sc-knapp sc-knapp-glas" data-g="scania">${sym.figur}Förarhälsa</button></div>
      <p class="sc-fot">${FS ? 'Scania sponsrar Ski Team Sweden längd och utbildar lagets lastbilsförare i säker och bränslesnål körning – lastbilen rullar tusentals kilometer i Europa varje säsong (scania.com). Förarhälsan och spelet är ett koncept av Uperformance för Scanias förare.' : 'Scania är Team Partner till längdlandslaget (skidor.com, 2023). Förarhälsan och spelet är ett koncept av Uperformance.'}</p>
    </section>`;
  }

  // ---------- Arket: Förarhälsa ----------
  function arkHtml() {
    return `<div class="sc-ark">
      <div class="sc-ark-hjalte">${loggaRad(true)}${partnerRad()}${scen('sc-scen-stor')}
        <span class="ogon utan">Förarhälsa · koncept</span><h2>Kroppen efter körpasset</h2>
        <p>${FS ? 'Du kör långa pass i hytten.' : 'Landslagets vallaekipage rullar mellan världscuperna i en Scania Super-dragbil.'} Den som kör sitter still i timmar – höften är böjd, axlarna framåt och benen stilla. Ett par minuter vid bilen gör stor skillnad.</p></div>
      <div class="sc-regel"><b>Kör- och vilotider</b><span>Rast i minst 45 minuter efter 4,5 timmars körning (EU 561/2006). Använd rasten till rörelserna nedan.</span></div>
      <h3 class="sc-under">Sex rörelser vid bilen</h3>
      <div class="sc-ovningar">${OVNINGAR.map((o, n) => `<article class="sc-ov" data-sc-ov="${o.id}" style="--n:${n}">
        <div class="sc-figur" data-typ="${o.typ}">${figur()}</div>
        <div class="sc-ov-text"><b>${e(o.namn)}</b><small>${e(o.rad)}</small><p>${e(o.text)}</p></div>
        <button type="button" class="sc-ov-start" data-sc-start="${o.id}" aria-label="Starta ${e(o.namn)}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="sc-ring-bas" cx="18" cy="18" r="15"/><circle class="sc-ring" cx="18" cy="18" r="15" pathLength="100"/></svg><span>${o.tid}s</span></button>
      </article>`).join('')}</div>
      <button type="button" class="knapp knapp-primar knapp-bred sc-spela" data-g="scania-spel">Spela: Stanna &amp; rör på dig</button>
      <p class="sc-fot">Allmänna råd, inte en behandling. Har du ont eller en skada – prata med vården. ${FS ? 'Förarhälsan är ett koncept av Uperformance för Scanias förare.' : 'Scania är Team Partner till längdlandslaget enligt skidor.com (2023-08-30); förarhälsan är ett koncept av Uperformance.'}</p>
    </div>`;
  }
  // En enkel figur som rör sig efter övningens typ (CSS i scania.css)
  const figur = () => `<svg viewBox="0 0 60 80" aria-hidden="true"><circle class="f-huvud" cx="30" cy="12" r="7"/><g class="f-kropp"><line x1="30" y1="19" x2="30" y2="46"/>
      <g class="f-arm f-arm-v"><line x1="30" y1="24" x2="18" y2="38"/></g><g class="f-arm f-arm-h"><line x1="30" y1="24" x2="42" y2="38"/></g></g>
      <g class="f-ben f-ben-v"><line x1="30" y1="46" x2="21" y2="72"/></g><g class="f-ben f-ben-h"><line x1="30" y1="46" x2="39" y2="72"/></g><line class="f-mark" x1="6" y1="76" x2="54" y2="76"/></svg>`;

  function efterArk(el) {
    el.querySelectorAll('[data-sc-start]').forEach((b) => b.addEventListener('click', () => {
      const o = OVNINGAR.find((x) => x.id === b.dataset.scStart); const kort = b.closest('.sc-ov');
      if (kort.hasAttribute('data-gar')) return;
      kort.setAttribute('data-gar', ''); const ring = b.querySelector('.sc-ring'); const txt = b.querySelector('span'); const t0 = performance.now();
      const steg = (nu) => {
        if (!kort.isConnected) return;
        const p = Math.min(1, (nu - t0) / (o.tid * 1000)); ring.style.strokeDashoffset = String(100 - p * 100); txt.textContent = Math.ceil(o.tid * (1 - p)) + 's';
        if (p < 1) requestAnimationFrame(steg); else { kort.removeAttribute('data-gar'); kort.setAttribute('data-klar', ''); txt.textContent = '✓'; if (navigator.vibrate) navigator.vibrate(40); }
      };
      requestAnimationFrame(steg);
    }));
  }

  // ---------- Spelet: Stanna & rör på dig ----------
  // Omgjort 2026-12-03 (användaren: "fixa spelet så det är den riktiga 3D-bussen istället och fixa spelet och animeringarna snyggare"):
  // teambussen i 3D (buss3d.js) i vinterlandskapet (vagscen.js), kameran 26 m ut så att vägen framför syns. Farten är spelets
  // (fart: () => st.v, m/s) – hjulen, vägen och snöröken följer gasen och bromsen. Två 2D-lager i samma projektion som vägscenen:
  // under bussen P-fältet, skyltarna och lyktorna; över allt bromsljuset och poängen som stiger. Kartan under bilden visar
  // avståndet till nästa rastplats. Världen är i meter; bussens mitt = st.x.
  function spelHtml() {
    return `<div class="sc-spel">
      <div class="sc-spel-topp">${loggaRad(false)}<span class="sc-bricka">Spel · koncept</span></div>
      <h2>Stanna &amp; rör på dig</h2>
      <p class="sc-spel-ingress">${FS ? 'Du kör din Scania på en lång etapp.' : 'Du kör landslagets Scania mot nästa världscup.'} Kroppen blir stelare för varje mil – stanna på rastplatserna och gör övningen innan mätaren blir röd.</p>
      <div class="sc-spel-ram">
        <div class="sc-scen sc-spel-scen"><canvas class="sc-spel-under" aria-hidden="true"></canvas><canvas class="sc-buss sc-spel-buss" aria-label="Spelet: teambussen på vägen"></canvas><canvas class="sc-spel-over" aria-hidden="true"></canvas></div>
        <div class="sc-hud">
          <div class="sc-matare"><small>Stelhet <em data-sc-stelp>8 %</em></small><div class="sc-matare-spar"><i data-sc-stel></i></div></div>
          <div class="sc-tal"><small>Fart</small><b><span data-sc-fart>0</span><em>km/h</em></b></div>
          <div class="sc-tal"><small>Pauser</small><b data-sc-paus>0</b></div>
          <div class="sc-tal"><small>Poäng</small><b data-sc-poang>0</b></div></div>
        <div class="sc-meddelande" data-sc-medd hidden></div>
        <div class="sc-paus" data-sc-pausvy hidden><div class="sc-paus-kort"><div class="sc-figur sc-figur-stor" data-typ="utfall">${figur()}</div><b data-sc-ovnamn></b><small data-sc-ovrad></small>
          <div class="sc-paus-ring"><svg viewBox="0 0 36 36"><circle class="sc-ring-bas" cx="18" cy="18" r="15"/><circle class="sc-ring" cx="18" cy="18" r="15" pathLength="100" data-sc-pausring/></svg><span data-sc-pausnr></span></div>
          <button type="button" class="knapp knapp-primar" data-sc-vidare>Kör vidare</button></div></div>
        <div class="sc-start" data-sc-startvy><div class="sc-paus-kort"><span class="sc-start-p" aria-hidden="true">P</span><b>Håll in Bromsa för att stanna på rastplatsen</b><small>Hela bussen ska stå inom P-fältet. Missar du en rastplats växer stelheten fortare.</small><button type="button" class="knapp knapp-primar" data-sc-kor>Starta motorn</button></div></div>
      </div>
      <div class="sc-radar" aria-hidden="true"><div class="sc-radar-spar"><i class="sc-radar-p" data-sc-radarp hidden>P</i><i class="sc-radar-bil"></i></div><small data-sc-radartext>Kör för att hitta nästa rastplats</small></div>
      <button type="button" class="sc-broms" data-sc-broms><span class="sc-broms-ljus" aria-hidden="true"></span>Bromsa</button>
      <p class="sc-fot">${FS ? 'Spelet är ett koncept av Uperformance för Scanias förare.' : 'Spelet är ett koncept av Uperformance i samarbetet mellan Scania och längdlandslaget.'} Övningarna är allmänna råd.</p>
    </div>`;
  }

  function spel(el) {
    const $ = (s) => el.querySelector(s);
    const scenEl = $('.sc-spel-scen'), bussDuk = $('.sc-spel-buss'), under = $('.sc-spel-under'), over = $('.sc-spel-over');
    const gu = under.getContext('2d'), go = over.getContext('2d');
    const KAM = 26, KH = 3.3, FOV = .5;              // samma kamera som buss3d/vagscen (kam: 26)
    const VMAX = 12.5, GAS = 2.6, BROMS = 9;           // m/s, m/s² – visas som km/h × 6,7 (spelfart)
    const HALV = 6.05, FALT = 26;                      // bussens halva längd och P-fältets längd i meter
    const st = { igang: false, paus: false, v: 0, x: 0, mil: 0, stel: 8, pauser: 0, poang: 0, broms: false, nasta: 70, rast: null, slut: false, missad: false, texter: [] };
    let raf = 0, forra = 0, ovIdx = 0, W = 0, H = 0, dpr = 1, f = 1, bil = null;
    bussDuk._st = st; // för felsökning och test
    const utan3d = !window.UPBuss || !document.createElement('canvas').getContext('webgl');
    if (!utan3d) bil = window.UPBuss.montera(bussDuk, { lage: 'kor', fart: () => (st.paus ? 0 : st.v), kam: KAM });
    else scenEl.dataset.utan3d = '';
    // under-lagret ska ligga mellan vägscenens bakre duk och bussen (buss3d lägger sina dukar runt bussen)
    const ordna = () => { if (bussDuk.previousElementSibling !== under) bussDuk.before(under); };

    const satMedd = (t, ton) => { const m = $('[data-sc-medd]'); m.textContent = t; m.dataset.ton = ton || ''; m.hidden = false; m.style.animation = 'none'; void m.offsetWidth; m.style.animation = ''; clearTimeout(satMedd.t); satMedd.t = setTimeout(() => { m.hidden = true; }, 2400); };
    const hud = () => {
      const p = Math.min(100, st.stel); $('[data-sc-stel]').style.transform = `scaleX(${Math.max(.04, p / 100)})`;
      $('[data-sc-stel]').dataset.niva = p > 75 ? 'rod' : p > 45 ? 'gul' : 'gron'; $('[data-sc-stelp]').textContent = `${Math.round(p)} %`;
      $('[data-sc-fart]').textContent = Math.round(st.v * 6.7);
      $('[data-sc-paus]').textContent = st.pauser; $('[data-sc-poang]').textContent = Math.round(st.poang);
      // kartan: bussen står still till vänster, rastplatsen närmar sig från höger (200 m syns)
      const rp = $('[data-sc-radarp]'), txt = $('[data-sc-radartext]');
      if (st.rast) { const d = st.rast.a - (st.x + HALV); rp.hidden = false; rp.style.transform = `translate3d(calc(${Math.max(0, Math.min(1, (d + FALT / 2) / 200)).toFixed(3)} * (100cqw - 62px)), 0, 0)`;
        txt.textContent = d > 0 ? `Rastplats om ${Math.round(d)} m` : 'Du är vid rastplatsen – bromsa!'; }
      else { rp.hidden = true; txt.textContent = st.igang ? 'Nästa rastplats kommer snart' : 'Kör för att hitta nästa rastplats'; }
    };

    const storlek = () => { const r = scenEl.getBoundingClientRect(); if (r.width < 2) return false; dpr = Math.min(3, Math.max(2, devicePixelRatio || 1));
      if (W !== r.width || H !== r.height) { W = r.width; H = r.height; f = (H / 2) / Math.tan(FOV / 2); for (const c of [under, over]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } } return true; };
    // samma projektion som vägscenen: x = ut från kameran (+ bortom bussen), y upp, z framåt (fronten åt höger)
    const P = (x, y, z) => { const D = KAM + x; return [W / 2 + f * (z - .4) / D, H / 2 + f * (KH - y) / D - f * .2 / KAM]; };
    const fyrkant = (g, pts) => { g.beginPath(); pts.forEach(([x, y, z], i) => { const [px, py] = P(x, y, z); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); };
    const glod = (g, x, y, z, r, farg) => { const [px, py] = P(x, y, z), R = f * r / (KAM + x); const l = g.createRadialGradient(px, py, 0, px, py, R); l.addColorStop(0, farg); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(px - R, py - R, R * 2, R * 2); };

    const ritaUnder = (t) => {
      const g = gu; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (utan3d) { g.fillStyle = '#0b2348'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b3440'; fyrkant(g, [[-3, 0, -40], [-3, 0, 40], [3, 0, 40], [3, 0, -40]]); g.fill(); }
      if (!st.rast) return;
      const a = st.rast.a - st.x, b = a + FALT; // fältet relativt bussens mitt
      // förvarningsskylten 60 m före och P-skylten vid infarten (bortre vägkanten, bakom bussen)
      const skylt = (z, h, bredd, rita) => { const [px, py] = P(3.4, h, z), [, py0] = P(3.4, 0, z), s = f / (KAM + 3.4); if (px < -80 || px > W + 80) return;
        g.fillStyle = '#5b6673'; g.fillRect(px - .06 * s, py, .12 * s, py0 - py); rita(px, py, s); };
      skylt(a - 60, 3.4, 2.6, (px, py, s) => { g.fillStyle = '#1f62c4'; g.beginPath(); g.roundRect(px - 1.5 * s, py - 1.1 * s, 3 * s, 1.1 * s, .12 * s); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .06 * s; g.stroke();
        g.fillStyle = '#fff'; g.font = `700 ${.62 * s}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P  500 m', px, py - .55 * s); });
      skylt(a - 2, 3.2, 1.2, (px, py, s) => { g.fillStyle = '#1f62c4'; g.beginPath(); g.roundRect(px - .6 * s, py - 1.2 * s, 1.2 * s, 1.2 * s, .14 * s); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .07 * s; g.stroke();
        g.fillStyle = '#fff'; g.font = `800 ${.9 * s}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', px, py - .58 * s); });
      // lyktor längs rastplatsen
      for (let z = a; z <= b; z += 9) { const [px, py] = P(4.2, 4, z), [, py0] = P(4.2, 0, z), s = f / (KAM + 4.2); g.fillStyle = '#3a4552'; g.fillRect(px - .05 * s, py, .1 * s, py0 - py);
        g.save(); g.globalCompositeOperation = 'lighter'; glod(g, 4.2, 4, z, 2.2, 'rgba(255, 214, 150, .55)'); glod(g, 0, .02, z, 3.4, 'rgba(255, 214, 150, .16)'); g.restore(); }
      // P-fältet: mint glas på vägen, streckad kant och ett stort P, pulserar när bussen är inne
      const inne = st.rast.inne ? 1 : 0, puls = .5 + .5 * Math.sin(t * 6);
      fyrkant(g, [[-1.8, .01, a], [-1.8, .01, b], [1.8, .01, b], [1.8, .01, a]]);
      g.fillStyle = inne ? `rgba(52, 199, 89, ${.28 + puls * .14})` : 'rgba(126, 224, 195, .2)'; g.fill();
      g.setLineDash([f * .7 / KAM, f * .5 / KAM]); g.lineWidth = Math.max(1.2, f * .1 / KAM); g.strokeStyle = inne ? '#34c759' : '#7ee0c3'; g.stroke(); g.setLineDash([]);
      const [mx, my] = P(-.2, 0, (a + b) / 2), s = f / KAM; g.save(); g.translate(mx, my); g.scale(1, .32); g.fillStyle = inne ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.45)';
      g.font = `800 ${3.2 * s}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', 0, 0); g.restore();
    };
    const ritaOver = (dt) => {
      const g = go; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter';
      if (st.broms && st.igang) { glod(g, -1.3, .9, -HALV + .1, 1.4, 'rgba(255, 40, 30, .85)'); glod(g, -1.3, .9, -HALV + .1, 4, 'rgba(255, 40, 30, .25)'); }
      g.restore();
      // poäng och besked som stiger och tonar
      st.texter = st.texter.filter((x) => (x.liv += dt) < 1.6);
      for (const x of st.texter) { const k = x.liv / 1.6; g.globalAlpha = k < .15 ? k / .15 : 1 - Math.max(0, (k - .5) / .5); g.fillStyle = x.farg; g.font = '800 20px Inter, system-ui, sans-serif'; g.textAlign = 'center';
        g.shadowColor = 'rgba(0, 8, 24, .6)'; g.shadowBlur = 8; g.fillText(x.text, W / 2, H * .42 - k * 34); g.shadowBlur = 0; }
      g.globalAlpha = 1;
    };
    const flyt = (text, farg = '#fff') => st.texter.push({ text, farg, liv: 0 });

    // spelets logik per bildruta
    const tick = (nu) => {
      raf = 0; if (!el.isConnected) { bil && bil.stoppa(); return; } if (document.hidden) { forra = 0; raf = requestAnimationFrame(tick); return; }
      const dt = Math.min(.05, (nu - (forra || nu)) / 1000); forra = nu; const t = nu / 1000;
      ordna(); if (!storlek()) { raf = requestAnimationFrame(tick); return; }
      if (st.igang && !st.paus && !st.slut) {
        if (st.broms) st.v = Math.max(0, st.v - BROMS * dt); else st.v = Math.min(VMAX, st.v + GAS * dt * (1 - st.v / (VMAX * 1.15)) * 1.6);
        st.x += st.v * dt; st.mil += st.v * dt * .5; st.poang += st.v * dt * .34;
        st.stel = Math.min(100, st.stel + (st.v > .5 ? dt * (st.missad ? 5.2 : 3.4) : 0));
        if (!st.rast && st.x > st.nasta) { st.rast = { a: st.x + 110 }; satMedd('Rastplats om 500 m – börja bromsa i tid', 'info'); }
        if (st.rast) {
          const fram = st.x + HALV, bak = st.x - HALV;
          st.rast.inne = bak >= st.rast.a - 1 && fram <= st.rast.a + FALT + 1; // hela bussen på fältet (en meters marginal)
          if (!st.rast.sagt && fram >= st.rast.a - 14) { st.rast.sagt = true; satMedd('Bromsa nu – in på P-fältet!', 'bra'); }
          if (st.v === 0 && st.rast.inne) startaPaus();
          else if (st.v === 0 && !st.broms && fram < st.rast.a && !st.rast.tips) { st.rast.tips = true; satMedd('Lite längre fram – släpp bromsen en kort stund', 'info'); }
          else if (bak > st.rast.a + FALT) { st.rast = null; st.missad = true; st.nasta = st.x + 60 + Math.random() * 50; st.poang = Math.max(0, st.poang - 50); flyt('−50', '#ff6b61'); satMedd('Rastplatsen missad – stelheten växer fortare', 'varn'); }
        }
        if (st.stel >= 100) slut();
      }
      hud(); ritaUnder(t); ritaOver(dt);
      raf = requestAnimationFrame(tick);
    };
    const startaPaus = () => {
      st.paus = true; st.missad = false; flyt('Parkerad!', '#7ee0c3'); const o = OVNINGAR[ovIdx++ % OVNINGAR.length]; const tid = Math.min(12, o.tid / 2.5) | 0 || 8;
      const vy = $('[data-sc-pausvy]'); setTimeout(() => { if (!st.paus) return; vy.hidden = false; }, 450); vy.querySelector('.sc-figur').dataset.typ = o.typ;
      $('[data-sc-ovnamn]').textContent = o.namn; $('[data-sc-ovrad]').textContent = o.rad;
      const ring = $('[data-sc-pausring]'), nr = $('[data-sc-pausnr]'), knapp = $('[data-sc-vidare]'); knapp.disabled = true; const t0 = performance.now() + 450;
      const steg = (n) => { if (!vy.isConnected || !st.paus) return; const p = Math.max(0, Math.min(1, (n - t0) / (tid * 1000))); ring.style.strokeDashoffset = String(100 - p * 100); nr.textContent = p < 1 ? Math.ceil(tid * (1 - p)) : '✓';
        if (p < 1) requestAnimationFrame(steg); else { knapp.disabled = false; knapp.focus({ preventScroll: true }); } };
      requestAnimationFrame(steg);
    };
    const vidare = () => {
      $('[data-sc-pausvy]').hidden = true; st.paus = false; st.rast = null; st.pauser++; st.poang += 150; st.stel = Math.max(0, st.stel - 70);
      st.nasta = st.x + 70 + Math.random() * 60; flyt('+150', '#ffd84d'); satMedd('Bra! Kroppen är redo för nästa mil', 'bra'); hud();
    };
    const slut = () => {
      st.slut = true; st.v = 0; const v = $('[data-sc-startvy]'); v.hidden = false;
      v.innerHTML = `<div class="sc-paus-kort"><b>Kroppen blev för stel</b><small>Du körde ${(st.mil / 100).toFixed(1).replace('.', ',')} mil och tog ${st.pauser} ${st.pauser === 1 ? 'paus' : 'pauser'} · ${Math.round(st.poang)} poäng. Stanna oftare – rörelsen vid bilen är det som håller i längden.</small><button type="button" class="knapp knapp-primar" data-sc-kor>Kör igen</button></div>`;
      v.querySelector('[data-sc-kor]').addEventListener('click', starta);
    };
    const starta = () => {
      Object.assign(st, { igang: true, paus: false, slut: false, v: 0, x: 0, mil: 0, stel: 8, pauser: 0, poang: 0, rast: null, nasta: 70, missad: false, texter: [] });
      $('[data-sc-startvy]').hidden = true; $('[data-sc-pausvy]').hidden = true; hud(); satMedd(FS ? 'Motorn igång – god resa' : 'Motorn igång – mot nästa världscup', 'info');
    };
    $('[data-sc-kor]').addEventListener('click', starta);
    $('[data-sc-vidare]').addEventListener('click', vidare);
    const broms = $('[data-sc-broms]');
    const ned = (ev) => { if (ev.target.closest && ev.target.closest('button:not([data-sc-broms])')) return; ev.preventDefault(); st.broms = true; broms.setAttribute('data-nere', ''); };
    const upp = () => { st.broms = false; broms.removeAttribute('data-nere'); };
    broms.addEventListener('pointerdown', ned); addEventListener('pointerup', upp); addEventListener('pointercancel', upp);
    $('.sc-spel-ram').addEventListener('pointerdown', (ev) => { if (st.igang && !st.paus && !st.slut) ned(ev); });
    const tangent = (ev) => { if (!el.isConnected) { removeEventListener('keydown', tangent); removeEventListener('keyup', tangUpp); return; } if (ev.code === 'Space' || ev.key === 'ArrowDown') { if (ev.target.closest && ev.target.closest('button')) return; ev.preventDefault(); st.broms = true; broms.setAttribute('data-nere', ''); } };
    const tangUpp = (ev) => { if (ev.code === 'Space' || ev.key === 'ArrowDown') upp(); };
    addEventListener('keydown', tangent); addEventListener('keyup', tangUpp);
    hud(); raf = requestAnimationFrame(tick);
  }

  // En scen bakom ett öppet ark vilar – tre 3D-scener samtidigt (hjälten, kortet och spelet) gav 3 bilder/s på Intel-grafik
  const bakomArk = (c) => { const lag = document.getElementById('ark'); return !!lag && !lag.hidden && !lag.contains(c); };
  // 3D-bussen (buss3d.js) monteras där en plats dyker upp – kortet på Idag och arket ritas med innerHTML i app.js
  const montera = () => document.querySelectorAll('canvas[data-sc-buss]:not([data-monterad])').forEach((c) => { c.dataset.monterad = ''; if (window.UPBuss) window.UPBuss.montera(c, { lage: c.dataset.scBuss, vilar: () => bakomArk(c) }); });
  new MutationObserver(montera).observe(document.documentElement, { childList: true, subtree: true });

  window.UPScania = { kort, arkHtml, efterArk, spelHtml, spel, OVNINGAR, scen };
})();

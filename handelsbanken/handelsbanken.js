/* Handelsbanken × Uperformance – friskvård för bankens medarbetare (koncept, 2026-12-13).
   Användaren: "gör en hälsoapps prototyp … som passar med handelsbanken … med deras logga och intro och allt", "använd deras färger och stil".
   Koncept av Uperformance – inte en officiell app från Handelsbanken. Inga påståenden om banken: inga förmåner, belopp eller siffror om banken.
   Kontoren i utmaningen är PÅHITTADE ("Kontoret City" …) och värdena är EXEMPEL – bara summor per kontor, aldrig namn.
   Övningarna och råden är allmänna – ingen diagnos; vid besvär hänvisas till företagshälsovården eller 1177.
   window.UPHB = { slut(), init(A), pausKort(i), aterhamtKort(i), utmaningKort(i), kroppKort(i), pauser(), paminn(), G } – G läggs in i appens G. */
(() => {
  'use strict';
  let A = null; // från app.js: st(), spara(), toast(t), ark(html, opt), stangArk(), ik(n), e(s), rita(), verktyg(v), veckoMin(), konfetti(x, y), lugn()
  const MAL = 6; // mikropauser per arbetsdag (en i timmen ungefär – en tumregel, inget krav)
  const dag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const hb = () => { const st = A.st(); st.hb ||= { pauser: {}, paminn: true, kontor: 'city', ovn: {} }; return st.hb; };
  const pauserIdag = () => (A ? (hb().pauser[dag()] || []) : []);
  const klock = (t) => new Date(t).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });

  // ---------- Mikropauser ----------
  const OVN = [
    ['upp', 'Res dig upp', 'Stå upp, lyft armarna och sträck på hela kroppen i tio sekunder.', 'rorlighet'],
    ['axlar', 'Axelrullningar', 'Rulla axlarna bakåt tio gånger, långsamt. Låt dem sjunka ned från öronen.', 'kropp'],
    ['nacke', 'Nacken', 'Sänk hakan mot bröstet och för örat mot axeln – några lugna andetag åt varje håll.', 'balans'],
    ['handled', 'Handlederna', 'Sträck ut armen med handflatan upp och dra försiktigt i fingrarna. Byt hand.', 'hantel'],
    ['blick', 'Blicken', 'Titta ut genom fönstret, på något långt bort, i tjugo sekunder.', 'sol']];

  function pausKort(i) {
    const p = pauserIdag(), n = p.length, sist = p[p.length - 1], ik = A.ik;
    const sedan = sist ? Math.round((Date.now() - sist) / 6e4) : null;
    const text = !sist ? 'Ingen paus än idag. En minut i timmen räcker långt för nacke, axlar och ögon.'
      : sedan < 60 ? `Senaste pausen kl ${klock(sist)}. Bra – nästa om ungefär en timme.` : `Senaste pausen kl ${klock(sist)} – det är dags att resa sig en stund.`;
    return `<section class="kort hb-paus in" style="--i:${i}">
      <div class="kort-rubrik"><div><span class="ogon utan">Skärmarbete</span><h3>Mikropauser</h3></div><span class="chip chip-tal tal" data-ton="${n >= MAL ? 'ok' : 'is'}">${Math.min(n, MAL)}/${MAL}</span></div>
      <div class="hb-paus-rad" role="img" aria-label="${n} av ${MAL} mikropauser idag">${Array.from({ length: MAL }, (_, k) => `<i ${k < n ? 'data-pa' : ''} style="--n:${k}">${k < n ? ik('bock') : ''}</i>`).join('')}</div>
      <p class="hb-text">${A.e(text)}</p>
      <div class="hb-knappar"><button class="knapp knapp-primar hb-knapp" data-g="hb-paus">${ik('klocka')}Ta en mikropaus</button>
        <button class="hb-pamin" data-g="hb-pamin" role="switch" aria-checked="${hb().paminn}"><span>${ik('info')}Påminn mig varje timme</span><span class="vaxel" aria-checked="${hb().paminn}" aria-hidden="true"></span></button></div></section>`;
  }
  function pausArk() {
    const ik = A.ik, gjort = hb().ovn[dag()] || [];
    A.ark(`<div class="ark-rubrik jg-ark-rubrik"><span class="ikonruta" data-ton="is">${ik('klocka')}</span><div><span class="ogon utan">En minut vid skrivbordet</span><h2>Mikropaus</h2></div><button class="ikonknapp" data-stang-ark aria-label="Stäng">${ik('stang')}</button></div>
      <div class="hb-tid" aria-live="polite"><div class="hb-tid-spar"><i data-hb-tid></i></div><span class="tal" data-hb-tid-text>1:00</span></div>
      <ul class="lista hb-ovn">${OVN.map(([k, t, x, ic], n) => `<li style="--n:${n}"><button type="button" class="hb-ovn-rad" data-g="hb-ovn" data-k="${k}" aria-pressed="${gjort.includes(k)}"><span class="ikonruta" data-ton="is">${ik(ic)}</span><div><b>${t}</b><small>${x}</small></div><span class="hb-bock">${ik('bock')}</span></button></li>`).join('')}</ul>
      <div class="ark-knappar"><button class="knapp knapp-primar knapp-bred" data-g="hb-paus-start">Starta en minut ${ik('pil')}</button>
        <button class="knapp knapp-text" data-g="hb-paus-klar">Jag har redan tagit en paus</button></div>
      <p class="hb-fot">${ik('info')}<span>Allmänna övningar – ingen diagnos. Gör ont i nacke, axlar eller handled länge: kontakta företagshälsovården eller 1177.</span></p>`);
  }
  let pausTimer = 0;
  function startaPaus(b) {
    const a = b.closest('.ark'); if (!a || pausTimer) return;
    const bar = a.querySelector('[data-hb-tid]'), txt = a.querySelector('[data-hb-tid-text]'), t0 = performance.now(), L = A.lugn() ? 3000 : 60000;
    b.disabled = true; b.textContent = 'Pågår …'; bar.style.transition = `transform ${L}ms linear`; requestAnimationFrame(() => { bar.style.transform = 'scaleX(1)'; });
    pausTimer = setInterval(() => {
      if (!a.isConnected || a.closest('[hidden]')) { clearInterval(pausTimer); pausTimer = 0; return; }
      const kvar = Math.max(0, Math.ceil((L - (performance.now() - t0)) / 1000)); txt.textContent = `0:${String(kvar).padStart(2, '0')}`.replace('0:60', '1:00');
      if (kvar <= 0) { clearInterval(pausTimer); pausTimer = 0; registrera(); }
    }, 250);
  }
  function registrera() {
    const h = hb(), d = dag(); (h.pauser[d] ||= []).push(Date.now());
    // äldre dagar än två veckor behövs inte
    Object.keys(h.pauser).filter((k) => k < new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10)).forEach((k) => delete h.pauser[k]);
    A.spara(); A.stangArk(); const n = h.pauser[d].length;
    A.toast(n >= MAL ? `Sex mikropauser idag – snyggt jobbat.` : `Mikropaus registrerad · ${n} av ${MAL} idag`);
    if (n === MAL) A.konfetti('50%', '35%');
    setTimeout(() => A.rita(), 360);
  }
  // Påminnelsen: bara medan appen är öppen (prototyp) – under arbetstid på vardagar, en gång i timmen utan paus.
  let senastPamind = 0;
  setInterval(() => {
    if (!A || !A.st().profil || !hb().paminn || document.hidden) return;
    const nu = new Date(), h = nu.getHours(); if (nu.getDay() % 6 === 0 || h < 8 || h >= 17) return;
    const p = pauserIdag(), sist = Math.max(p[p.length - 1] || 0, senastPamind);
    if (Date.now() - sist > 60 * 6e4 && Date.now() - senastPamind > 60 * 6e4) { senastPamind = Date.now(); A.toast('Dags att resa sig – en mikropaus tar en minut.'); }
  }, 60000);

  // ---------- Stress och återhämtning ----------
  const SOMN = [['mane', 'Samma tider', 'Lägg dig och gå upp ungefär samma tid varje dag – även på helgen.'],
    ['screen', 'Skärmen ned', 'Lägg undan mobilen och datorn en halvtimme före läggdags.'],
    ['sol', 'Dagsljus', 'Gå ut en stund på förmiddagen – ljuset hjälper dygnsrytmen.'],
    ['droppe', 'Kaffe tidigt', 'Ta sista koppen kaffe före lunch om du har svårt att somna.'],
    ['sko', 'Kvällspromenad', 'En lugn promenad efter jobbet hjälper dig att varva ned.']];
  function aterhamtKort(i) {
    const st = A.st(), c = st.checkin[st.checkin.length - 1], ik = A.ik;
    const stress = c ? c.stress : null, somn = c ? c.somn : null;
    const lage = stress === null ? ['is', 'Gör en check-in så ser du läget'] : stress >= 7 ? ['gul', 'Hög stress idag'] : stress >= 4 ? ['is', 'Måttlig stress'] : ['ok', 'Lugnt läge'];
    const text = stress === null ? 'Stress och sömn hänger ihop. Två minuter lugn andning sänker tempot mitt i en full dag.'
      : stress >= 7 ? 'Två minuter lugn andning sänker tempot. Känns stressen ihållande – prata med din chef eller företagshälsovården.'
        : somn !== null && somn <= 5 ? 'Sömnen var kort i natt. Ta en promenad i dagsljus och gå och lägg dig i tid ikväll.' : 'Bra balans. Andningen är ett snabbt sätt att landa mellan två möten.';
    return `<section class="kort hb-ater in" style="--i:${i}">
      <div class="kort-rubrik"><div><span class="ogon utan">Stress och återhämtning</span><h3>Landa en stund</h3></div><span class="chip" data-ton="${lage[0]}">${lage[1]}</span></div>
      <div class="hb-ater-tal"><div><span class="ikonruta" data-ton="is">${ik('vag')}</span><span><b class="tal">${stress ?? '–'}<small>/10</small></b><small>Stress</small></span></div>
        <div><span class="ikonruta" data-ton="gul">${ik('mane')}</span><span><b class="tal">${somn ?? '–'}<small>/10</small></b><small>Sömn i natt</small></span></div></div>
      <p class="hb-text">${A.e(text)}</p>
      <div class="hb-knappar hb-knappar-tva"><button class="knapp knapp-sek hb-knapp" data-g="hb-andas">${ik('lunga')}Andas 2 min</button><button class="knapp knapp-sek hb-knapp" data-g="hb-somn">${ik('mane')}Sömnråd</button></div></section>`;
  }
  function somnArk() {
    const ik = A.ik;
    A.ark(`<div class="ark-rubrik jg-ark-rubrik"><span class="ikonruta" data-ton="gul">${ik('mane')}</span><div><span class="ogon utan">Återhämtning</span><h2>Fem råd för sömnen</h2></div><button class="ikonknapp" data-stang-ark aria-label="Stäng">${ik('stang')}</button></div>
      <ul class="lista hb-ovn">${SOMN.map(([ic, t, x], n) => `<li style="--n:${n}"><div class="hb-ovn-rad"><span class="ikonruta" data-ton="gul">${ik(ic)}</span><div><b>${t}</b><small>${x}</small></div></div></li>`).join('')}</ul>
      <p class="hb-fot">${ik('info')}<span>Allmänna råd – ingen diagnos. Sover du dåligt under en längre tid: kontakta företagshälsovården eller 1177.</span></p>`);
  }

  // ---------- Kontorens utmaning (EXEMPEL) ----------
  // Påhittade kontor och exempelvärden: snitt minuter rörelse per medarbetare den här veckan (rättvist mellan stora och små kontor).
  const KONTOR = [['city', 'Kontoret City', 168, 12], ['hamnen', 'Kontoret Hamnen', 214, 9], ['torget', 'Kontoret Torget', 191, 15], ['parken', 'Kontoret Parken', 176, 7], ['stationen', 'Kontoret Stationen', 143, 11]];
  // Poäng: 1 per rörelseminut (senaste 7 dagarna), 5 per mikropaus idag, 10 per check-in senaste 7 dagarna. Kontoren tävlar på
  // snittpoäng per medarbetare; kontorens egna värden är EXEMPEL.
  const POANG = [['rorelse', 'sko', 'Rörelse', '1 p per minut'], ['paus', 'klocka', 'Mikropaus', '5 p styck'], ['checkin', 'leende', 'Check-in', '10 p per dag']];
  function dinaPoang() {
    const st = A.st(), d = new Date(), dagar = new Set(Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - i); return x.toISOString().slice(0, 10); }));
    const ci = (st.checkin || []).filter((c) => dagar.has(String(c.datum).slice(0, 10))).length;
    const delar = { rorelse: A.veckoMin(), paus: pauserIdag().length * 5, checkin: ci * 10 };
    return { ...delar, summa: delar.rorelse + delar.paus + delar.checkin };
  }
  function tabell() {
    const mitt = hb().kontor, du = dinaPoang().summa;
    // ditt eget bidrag räknas in i ditt kontors snitt (de andra medarbetarnas minuter är exempel)
    return KONTOR.map(([k, namn, snitt, antal]) => ({ k, namn, antal, snitt: k === mitt ? Math.round((snitt * (antal - 1) + du) / antal) : snitt, mitt: k === mitt }))
      .sort((a, b) => b.snitt - a.snitt);
  }
  const dagarKvar = () => { const d = new Date().getDay(); return d === 0 ? 0 : 7 - d; };
  // ---------- Topplistan i Kontorsrundan (EXEMPEL) ----------
  // Bara ditt eget resultat är riktigt (localStorage up-hb-spel-v1). Kollegorna (förnamn) och kontoren är PÅHITTADE exempel, med fasta
  // poäng per kontor (samma varje gång). I en skarp version väljer var och en själv om den syns, och bara förnamn + kontor visas.
  const SPEL_NAMN = ['Anna', 'Erik', 'Sara', 'Johan', 'Maria', 'Karl', 'Lina', 'Oskar', 'Emma', 'Nils', 'Ida', 'Viktor', 'Elin', 'Adam', 'Julia', 'Gustav', 'Hanna', 'Leo', 'Moa', 'Filip'];
  const spelRek = () => { try { return JSON.parse(localStorage.getItem('up-hb-spel-v1')) || { rekord: 0 }; } catch (e) { return { rekord: 0 }; } };
  const kollegor = (k) => { const i = KONTOR.findIndex((x) => x[0] === k), fro = (n) => { const x = Math.sin((i + 1) * 91.7 + n * 12.9) * 43758.5; return x - Math.floor(x); };
    return Array.from({ length: 6 }, (_, n) => ({ namn: SPEL_NAMN[(i * 4 + n * 3) % SPEL_NAMN.length], p: Math.round((4200 + fro(n) * 14800) / 10) * 10, k })); };
  const kontorsNamn = (k) => (KONTOR.find((x) => x[0] === k) || [, ''])[1];
  let tlFlik = 'kontor', tlNy = 0;
  function topplista() {
    const e = A.e, ik = A.ik, P = window.UPHBSpel, R = spelRek(), mitt = hb().kontor, jag = (A.st().profil?.namn || 'Du').trim();
    const px = (t, f = '#ffffff', s2 = 2) => P ? `<img class="hbt-px" alt="${t}" src="${P.pixel(t, { farg: f, s: s2 })}">` : `<b>${t}</b>`;
    const plats = (n) => n < 3 ? `<span class="hbt-medalj" data-m="${n}">${n + 1}</span>` : `<span class="hbt-nr">${n + 1}</span>`;
    const poang = (p) => String(p).padStart(6, '0');
    let rader = '', fot = '';
    if (tlFlik === 'kontor') {
      const L = [...kollegor(mitt), ...(R.rekord ? [{ namn: jag, p: R.rekord, du: true }] : [])].sort((a, b) => b.p - a.p);
      rader = L.map((x, n) => `<li class="hbt-rad"${x.du ? ' data-du' : ''}${x.du && tlNy ? ' data-ny' : ''} style="--n:${n}">${plats(n)}<span class="hbt-av" aria-hidden="true">${e(x.namn[0] || '?')}</span>
        <span class="hbt-namn">${e(x.du ? `${x.namn} (du)` : x.namn)}</span><b class="hbt-p">${poang(x.p)}</b></li>`).join('');
      if (!R.rekord) fot = `<p class="hbt-tom">${ik('stjarna')}Spela en runda så hamnar du på listan.</p>`;
      else { const n = L.findIndex((x) => x.du); fot = `<p class="hbt-lage">${n === 0 ? `Du leder på ${e(kontorsNamn(mitt))}!` : `${L[n - 1].p - R.rekord + 10} poäng till plats ${n} – slå ${e(L[n - 1].namn)}.`}</p>`; }
    } else if (tlFlik === 'alla') {
      const K = KONTOR.map(([k, namn]) => { const L = [...kollegor(k), ...(k === mitt && R.rekord ? [{ p: R.rekord }] : [])].sort((a, b) => b.p - a.p).slice(0, 5);
        return { k, namn, snitt: Math.round(L.reduce((a, x) => a + x.p, 0) / L.length), bast: L[0].p, mitt: k === mitt }; }).sort((a, b) => b.snitt - a.snitt);
      rader = K.map((x, n) => `<li class="hbt-rad"${x.mitt ? ' data-du' : ''} style="--n:${n}">${plats(n)}<span class="hbt-av hbt-av-k" aria-hidden="true">${ik('hem')}</span>
        <span class="hbt-namn">${e(x.namn.replace('Kontoret ', ''))}${x.mitt ? '<small>Ditt kontor</small>' : ''}</span><b class="hbt-p">${poang(x.snitt)}</b></li>`).join('');
      fot = `<p class="hbt-lage">Kontoren jämförs på snittet av sina fem bästa – lika rättvist för små och stora kontor.</p>`;
    } else {
      const L = R.rundor || [];
      rader = L.length ? L.map((x, n) => `<li class="hbt-rad"${n === 0 ? ' data-du' : ''} style="--n:${n}">${plats(n)}<span class="hbt-datum">${new Date(x.dag + 'T12:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</span>
        <span class="hbt-namn">${x.kombo ? `Bästa kombo ${x.kombo}` : 'Runda'}</span><b class="hbt-p">${poang(x.p)}</b></li>`).join('') : '';
      fot = L.length ? '' : `<p class="hbt-tom">${ik('stjarna')}Dina tio bästa rundor sparas här.</p>`;
    }
    const flik = (v, t) => `<button type="button" class="hbt-flik" data-g="hb-topp" data-v="${v}" aria-pressed="${tlFlik === v}">${t}</button>`;
    return `<div class="hbt-huvud">${px('TOPPLISTA', '#ffd75e', 2)}<span class="hbt-vecka">Veckans tävling</span></div>
      <div class="hbt-flikar" role="group" aria-label="Topplista">${flik('kontor', e(kontorsNamn(mitt).replace('Kontoret ', '')))}${flik('alla', 'Alla kontor')}${flik('mina', 'Mina rundor')}</div>
      <ol class="hbt-lista">${rader}</ol>${fot}
      <div class="hbt-knappar"><button type="button" class="hbt-knapp" data-g="hb-utmana">${ik('team')}Utmana en kollega</button><button type="button" class="hbt-knapp hbt-knapp-sek" data-g="hb-utmaning">Byt kontor</button></div>
      <p class="hbt-exempel">Exempel: kollegorna och kontoren är påhittade – bara ditt eget resultat är riktigt. I en skarp version väljer du själv om du syns.</p>`;
  }
  const ritaTopp = () => { const el = document.querySelector('[data-hbg-topp]'); if (el) el.innerHTML = topplista(); };
  // placering på ditt kontor (kortet på Idag och efter en runda)
  const kontorsPlats = () => { const R = spelRek(); if (!R.rekord) return 0; return [...kollegor(hb().kontor).map((x) => x.p), R.rekord].sort((a, b) => b - a).indexOf(R.rekord) + 1; };
  // Kontorsrundan – arkadspelet (spel.js). Kortet på Idag och arket med spelet.
  function spelKort(i) {
    const P = window.UPHBSpel, r = (() => { try { return JSON.parse(localStorage.getItem('up-hb-spel-v1')) || { rekord: 0 }; } catch (e) { return { rekord: 0 }; } })();
    const t = (x, f, s) => P ? `<img class="hbg-px" alt="${x}" src="${P.pixel(x, { farg: f, s })}">` : `<b>${x}</b>`;
    return `<button type="button" class="hbk hbg-kort in" style="--i:${i}" data-g="hb-spel" aria-label="Spela Kontorsrundan">
      <span class="hbg-scen" aria-hidden="true" data-hb-spel-mini></span>
      <span class="hbg-text"><span class="hbg-ogon">Arkad · 1 minut</span>${t('KONTORSRUNDAN', '#ffffff', 2)}<small>Ta pauserna i takt genom en hel arbetsdag.</small>
        <span class="hbg-rad"><span class="hbg-spela">Spela</span><span class="hbg-rek">Rekord ${String(r.rekord || 0).padStart(6, '0')}${kontorsPlats() ? ` · #${kontorsPlats()} på kontoret` : ''}</span></span></span></button>`;
  }
  function spelArk() {
    A.ark(`<div class="ark-rubrik jg-ark-rubrik"><span class="ikonruta" data-ton="is">${A.ik('stjarna')}</span><div><span class="ogon utan">Arkad · koncept</span><h2>Kontorsrundan</h2></div><button class="ikonknapp" data-stang-ark aria-label="Stäng">${A.ik('stang')}</button></div>
      <div class="hbg-spel" data-hb-spel></div>
      <section class="hbt" data-hbg-topp aria-label="Topplista">${topplista()}</section>
      <p class="hbg-hjalp">Tryck när pausen når ringen – <b>Res dig</b>, <b>Axlar</b> eller <b>Titta bort</b>. Missar gör dig stel. Pilarna fungerar också.</p>
      <p class="hbg-koncept">Koncept av Uperformance – inte ett spel från Handelsbanken.</p>`, { efter: (a) => { const rot = a.querySelector('[data-hb-spel]'); if (rot && window.UPHBSpel) { UPHBSpel.montera(rot);
        rot.addEventListener('hb-spel-slut', (ev) => { tlNy = 1; if (tlFlik === 'alla') tlFlik = 'kontor'; ritaTopp(); tlNy = 0; const n = kontorsPlats();
          A.toast(ev.detail.nyttRek ? `Nytt rekord! Du är nu #${n} på ${kontorsNamn(hb().kontor)}.` : `${ev.detail.poang} poäng – ditt rekord ger plats ${n} på kontoret.`); }); } } });
  }
  function utmaningKort(i) {
    // Kortet på Idag: veckans pris och vem som leder, ditt kontors plats med vad som krävs för att klättra, topp tre med medaljer.
    const T = tabell(), e = A.e, ik = A.ik, pi = T.findIndex((x) => x.mitt), mitt = T[pi], fore = pi > 0 ? T[pi - 1] : null, du = dinaPoang().summa, kvar = dagarKvar();
    const behov = fore ? (fore.snitt - mitt.snitt) * mitt.antal + 1 : 0, kort = (n) => n.replace('Kontoret ', '');
    return `<section class="kort hb-utm hbu-kort in" style="--i:${i}">
      <button class="hbu-k-pris" data-g="hb-utmaning"><span class="hbu-pokalplats" aria-hidden="true"><i class="hbu-glod"></i><svg class="hbu-pokal" viewBox="0 0 64 72"><use href="#hbu-pokal"/></svg><i class="hbu-gnista" style="--g:0"></i><i class="hbu-gnista" style="--g:1"></i><i class="hbu-gnista" style="--g:2"></i><i class="hbu-gnista" style="--g:3"></i></span>
        <span><span class="ogon utan">Veckans pris · exempel</span><b>Vandringspokalen</b><small>Leder nu: ${e(T[0].namn)}</small></span><span class="hbu-kvar">${ik('klocka')}<span class="tal">${kvar ? `${kvar} d kvar` : 'Sista dagen'}</span></span></button>
      <div class="hbu-k-du"><span class="hbu-du-plats tal">${pi + 1}<small>av ${T.length}</small></span>
        <div><b>${e(mitt.namn)}</b><small>${fore ? `<b class="tal">${behov} p</b> till går ni om ${e(kort(fore.namn))}` : 'Ni leder veckan – håll i det!'} · dina <span class="tal">${du} p</span> räknas</small>
        ${fore ? `<div class="hbu-jakt hbu-jakt-liten" aria-hidden="true"><i style="--p:${(mitt.snitt / fore.snitt).toFixed(3)}"></i></div>` : ''}</div></div>
      <ol class="hbu-k-topp">${T.slice(0, 3).map((x, n) => `<li ${x.mitt ? 'data-mitt' : ''}><span class="hbu-medalj tal" data-plats="${n + 1}">${n + 1}</span><b>${e(kort(x.namn))}</b><span class="tal">${x.snitt} p</span></li>`).join('')}</ol>
      <button class="knapp-text hb-lank" data-g="hb-utmaning">Topplistan, poängen och priset ${ik('hoger')}</button>
      <p class="hb-fot">${ik('skold')}<span>Bara summor per kontor – inga namn. Påhittade kontor och exempelvärden.</span></p></section>`;
  }
  function utmaningArk() {
    // Prispall för de tre bästa, ditt kontor med vad som krävs för att gå om kontoret framför (räknat ur exempelvärdena),
    // hela listan med staplar som växer fram och kontorsvalet. Allt är EXEMPEL med påhittade kontor – bara summor per kontor.
    const T = tabell(), max = T[0].snitt, ik = A.ik, e = A.e, P = dinaPoang(), du = P.summa, kvar = dagarKvar();
    const pi = T.findIndex((x) => x.mitt), mitt = T[pi], fore = pi > 0 ? T[pi - 1] : null;
    const behov = fore ? (fore.snitt - mitt.snitt) * mitt.antal + 1 : 0; // så många minuter till behövs för att snittet ska gå förbi
    const pall = [T[1], T[0], T[2]].map((x, n) => { const pl = [2, 1, 3][n];
      return `<div class="hbu-pall" data-plats="${pl}" ${x.mitt ? 'data-mitt' : ''} style="--n:${n}"><span class="hbu-medalj tal">${pl}</span><b>${e(x.namn.replace('Kontoret ', ''))}</b><small class="tal">${x.snitt} p</small><i class="hbu-block"><span class="tal">${pl}</span></i></div>`; }).join('');
    A.ark(`<div class="ark-rubrik jg-ark-rubrik"><span class="ikonruta" data-ton="is">${ik('team')}</span><div><span class="ogon utan">Exempel · påhittade kontor</span><h2>Kontorens utmaning</h2></div><button class="ikonknapp" data-stang-ark aria-label="Stäng">${ik('stang')}</button></div>
      <div class="hbu-pallen" aria-label="Topp tre den här veckan"><i class="hbu-strale" aria-hidden="true"></i><span class="hbu-konfetti" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i * 0.37) % 3};--f:${i % 4}"></i>`).join('')}</span>${pall}</div>
      <section class="hbu-pris"><span class="hbu-pokalplats hbu-pokalplats-stor" aria-hidden="true"><i class="hbu-glod"></i><svg class="hbu-pokal" viewBox="0 0 64 72"><use href="#hbu-pokal"/></svg><i class="hbu-gnista" style="--g:0"></i><i class="hbu-gnista" style="--g:1"></i><i class="hbu-gnista" style="--g:2"></i><i class="hbu-gnista" style="--g:3"></i></span>
        <div><span class="ogon utan">Veckans pris · exempel</span><b>Vandringspokalen + frukost för kontoret</b><small>Kontoret med högst snittpoäng på söndag kväll vinner och har pokalen tills ett annat kontor tar den. Priset bestäms av arbetsgivaren – detta är ett exempel.</small>
          <span class="hbu-leder">${ik('stjarna')}<span>Leder nu: <b>${e(T[0].namn)}</b></span></span></div></section>
      <section class="hbu-poang"><span class="ogon utan">Så samlar du poäng</span><div class="hbu-poang-rad">${POANG.map(([k, ic, t, x]) => `<div><span class="ikonruta" data-ton="${k === 'rorelse' ? 'ok' : k === 'paus' ? 'is' : ''}">${ik(ic)}</span><b>${t}</b><small>${x}</small><em class="tal">${P[k]} p</em></div>`).join('')}</div></section>
      <section class="hbu-du">
        <div class="hbu-du-topp"><span class="hbu-du-plats tal">${pi + 1}<small>av ${T.length}</small></span><div><span class="ogon utan">Ditt kontor</span><b>${e(mitt.namn)}</b><small><span class="tal">${mitt.snitt}</span> p i snitt · dina <span class="tal">${du}</span> p räknas</small></div>
          <span class="hbu-kvar">${ik('klocka')}<span class="tal">${kvar ? `${kvar} ${kvar === 1 ? 'dag' : 'dagar'}` : 'Sista dagen'}</span></span></div>
        ${fore ? `<p class="hbu-mal">${ik('trend')}<span><b class="tal">${behov} p</b> till på kontoret så går ni om ${e(fore.namn)}. En promenad på lunchen ger poäng.</span></p>
        <div class="hbu-jakt" aria-hidden="true"><i style="--p:${(mitt.snitt / fore.snitt).toFixed(3)}"></i><span>${e(mitt.namn.replace('Kontoret ', ''))}</span><span>${e(fore.namn.replace('Kontoret ', ''))}</span></div>`
          : `<p class="hbu-mal hbu-etta">${ik('stjarna')}<span>Ni leder veckan! Håll i det till söndag.</span></p>`}
      </section>
      <ol class="hb-topp hb-topp-hel hbu-lista">${T.map((x, n) => `<li ${x.mitt ? 'data-mitt' : ''} style="--n:${n}"><span class="hb-plats tal">${n + 1}</span><span class="hb-namn">${e(x.namn)}<small>${x.antal} medarbetare${x.mitt ? ' · ditt kontor' : ''}</small></span>
        <span class="hb-stapel" aria-hidden="true"><i style="--s:${(x.snitt / max).toFixed(3)}"></i></span><b class="tal">${x.snitt}<small> p</small></b></li>`).join('')}</ol>
      <div class="ark-falt"><span class="etikett">Byt kontor</span><div class="hb-kontor-val">${KONTOR.map(([k, namn], n) => `<button class="chip chip-val" style="--n:${n}" data-g="hb-kontor" data-v="${k}" aria-pressed="${k === hb().kontor}">${e(namn)}</button>`).join('')}</div></div>
      <p class="hb-fot">${ik('skold')}<span>Snittpoäng per medarbetare – rättvist mellan stora och små kontor, börjar om på måndag. Bara summor per kontor, aldrig vem som rört sig hur mycket. Kontoren och värdena är exempel.</span></p>`);
  }

  // ---------- Kroppen vid skrivbordet ----------
  const KROPP = [['nacke', 'nacke', 'Nacken', 'Huvudet framåt mot skärmen i långa stunder'], ['axel-h', 'axel', 'Axlarna', 'Armarna lyfta mot tangentbordet, axlarna upp mot öronen'],
    ['landrygg', 'landrygg', 'Ländryggen', 'Samma sittställning hela förmiddagen'], ['handled-h', 'handled', 'Handleden', 'Musen och tangentbordet hela dagen']];
  function kroppKort(i) {
    const ik = A.ik;
    return `<section class="kort fs-kropp hb-kropp in" style="--i:${i}"><div class="kort-rubrik"><div><span class="ogon utan">Vid skrivbordet</span><h3>Där det brukar kännas</h3></div><span class="chip">Allmän bild</span></div>
      <ul class="lista">${KROPP.map(([, k, t, x]) => `<li><button type="button" class="fs-kropp-rad" data-g="snabbval" data-k="${k}"><span class="ikonruta" data-ton="rod">${ik('plaster')}</span><div><b>${t}</b><small>${x}</small></div>${ik('hoger')}</button></li>`).join('')}</ul>
      <p class="liten">Vanliga besvär vid skärmarbete – markerade på kroppen som exempel. Ändra dem i check-in eller tryck på kroppen. Mikropauserna finns på Idag. Ingen diagnos – håller besvären i sig: kontakta företagshälsovården eller 1177.</p></section>`;
  }

  const G0 = {};
  const G = {
    'hb-paus': () => pausArk(),
    'hb-paus-start': (b) => startaPaus(b),
    'hb-paus-klar': () => registrera(),
    'hb-ovn': (b) => { const h = hb(), d = dag(), l = (h.ovn[d] ||= []), k = b.dataset.k, i = l.indexOf(k); if (i < 0) l.push(k); else l.splice(i, 1);
      Object.keys(h.ovn).filter((x) => x !== d).forEach((x) => delete h.ovn[x]); A.spara(); b.setAttribute('aria-pressed', i < 0); },
    'hb-pamin': (b) => { const h = hb(); h.paminn = !h.paminn; A.spara(); b.setAttribute('aria-checked', h.paminn); b.querySelectorAll('.vaxel').forEach((v) => v.setAttribute('aria-checked', h.paminn));
      A.toast(h.paminn ? 'Påminnelsen är på – i prototypen kommer den bara medan appen är öppen' : 'Påminnelsen är av'); },
    'hb-andas': () => A.verktyg('andning'),
    'hb-somn': () => somnArk(),
    'hb-spel': () => { A.stangArk(); setTimeout(spelArk, document.querySelector('#ark')?.hidden ? 0 : 360); },
    'hb-utmaning': () => { A.stangArk(); setTimeout(utmaningArk, document.querySelector('#ark')?.hidden ? 0 : 360); },
    'hb-topp': (b) => { tlFlik = b.dataset.v; ritaTopp(); },
    'hb-utmana': () => A.toast('Utmana en kollega kommer i nästa version – i prototypen är kollegorna exempel.'),
    'hb-kontor': (b) => { hb().kontor = b.dataset.v; A.spara(); utmaningArk(); A.rita(); },
  };


  // ---------- Idag i bankens form (2026-12-13) ----------
  // Marin hjälte med staden överst, sedan vita kort med hårfin kant på benvit botten: Din dag (Dagens balans), Mina pauser, Översikt
  // som rader (rubrik vänster, värde höger, chevron), verktygen för arbetsdagen i två lika kolumner och kontorets utmaning.
  const sedanSist = () => { const p = pauserIdag(), s = p[p.length - 1]; return s ? Math.round((Date.now() - s) / 6e4) : null; };
  function balans() {
    const st = A.st(), c = st.checkin[st.checkin.length - 1], n = pauserIdag().length, vecka = A.veckoMin();
    const somn = c ? c.somn : null, stress = c ? c.stress : null;
    const delar = [Math.min(1, n / MAL), Math.min(1, vecka / 150), somn === null ? .5 : somn / 10, stress === null ? .5 : (10 - stress) / 10];
    return { n, vecka, somn, stress, c, v: Math.round(delar.reduce((a, x) => a + x, 0) / delar.length * 100) };
  }
  // Aktiv: veckans träning (schemat i appen), bara i läget Aktiv
  const DAGKORT = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör'], AKTIV_MAL = 300;
  function passIdag() { const p = (A.st().schema || [])[new Date().getDay()]; return p ? `Dagens pass: ${p.typ} ${p.tid || ''}`.trim() : 'Vilodag idag'; }
  function traningKort(B) {
    const e = A.e, sc = A.st().schema || [], idagN = new Date().getDay(), ordning = [1, 2, 3, 4, 5, 6, 0];
    const planerat = ordning.reduce((a, d) => a + (sc[d] ? sc[d].min || 0 : 0), 0), andel = Math.min(1, B.vecka / AKTIV_MAL);
    const dagar = ordning.map((d) => { const p = sc[d];
      return `<li ${d === idagN ? 'data-idag' : ''} ${p ? '' : 'data-vila'} title="${p ? `${e(p.typ)}, ${p.min} min` : 'Vila'}" aria-label="${DAGKORT[d]}: ${p ? `${e(p.typ)}, ${p.min} minuter` : 'vila'}"><span>${DAGKORT[d]}</span><i class="hbt-stav" style="--h:${p ? Math.min(1, (p.min || 0) / 60).toFixed(2) : 0}"></i><small>${p ? `${p.min}` : 'Vila'}</small></li>`; }).join('');
    return `<div class="hbs-rad in" style="--i:2"><h2 class="hbs">Veckans träning</h2><span class="hbs-chip">Aktiv</span></div>
      <section class="hbk hbk-traning in" style="--i:2"><div class="hbk-rubrik"><h3>${B.vecka >= AKTIV_MAL ? `${B.vecka} min – målet nått` : `${B.vecka} av ${AKTIV_MAL} min`}</h3><span class="hbk-varde tal">${planerat} min planerat</span></div>
        <div class="hbt-mat" role="img" aria-label="${B.vecka} av ${AKTIV_MAL} minuter i veckan"><i style="transform:scaleX(${andel.toFixed(3)})"></i></div>
        <ol class="hbt-dagar">${dagar}</ol>
        <p class="hbk-text">Rekommendationen för vuxna är 150–300 minuter i veckan. Vilodagarna räknas också.</p>
        <button class="hb-knapp-primar" data-g="pass-ny">${A.ik('plus')}Logga ett pass</button></section>`;
  }
  /* Första skärmen på Idag, Hälsokoll och Jag (användaren: "samma clean regel på alla sidor som tennis"): sidhuvudet, staden, bågen med ETT tal,
     en rubrik, en rad och en knapp. Resten ligger under skärmkanten; knappen gf-ner (app.js) glider ner till [data-gf-ner]. */
  const fokusTopp = (k = '') => { const ik = A.ik; return `<div class="hbo-topp${k}"><button type="button" class="hbo-rund" data-g="verktyg" data-v="" aria-label="Verktyg för arbetsdagen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></button><img class="hbo-logga" src="partner/handelsbanken/handelsbanken-vit.svg" alt="Handelsbanken"><button type="button" class="hbo-rund" data-g="flik" data-v="jag" aria-label="Jag">${ik('jag')}</button></div>`; };
  function fokus({ ringar = '', p, ikon, skala = ['', ''], tal, namn, rubrik, text, knapp, g = 'gf-ner', not = '' }) {
    const ik = A.ik, e = A.e, BAGE = 'M 16 84 A 210 210 0 0 1 304 84';
    return `<section class="hbo">
        <div class="hbo-bak" aria-hidden="true">${A.stadHtml()}<i class="hbo-ton"></i></div>
        ${fokusTopp()}
        ${ringar || '<div class="hbo-luft"></div>'}
        <div class="hbo-fokus">
          <div class="hbo-bage"><svg viewBox="0 0 320 96" aria-hidden="true"><defs><linearGradient id="hbo-g" gradientUnits="userSpaceOnUse" x1="16" y1="0" x2="304" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#9fd6ff"/></linearGradient></defs><g class="hbo-prick"><circle cx="62.7" cy="37.3" r="1.6"/><circle cx="125.3" cy="17.6" r="1.6"/><circle cx="194.7" cy="17.6" r="1.6"/><circle cx="257.3" cy="37.3" r="1.6"/></g><path class="hbo-spar" d="${BAGE}" pathLength="100"/><path class="hbo-v" d="${BAGE}" pathLength="100" style="stroke-dasharray:${Math.max(0, Math.min(100, p))} 100"/></svg><i>${skala[0]}</i><i>${skala[1]}</i><span class="hbo-bricka">${ik(ikon)}</span></div>
          <b class="hbo-tal tal" role="img" aria-label="${e(namn)}: ${tal}">${tal}</b><span class="hbo-etikett">${e(namn)}</span>
          <h1 class="hbo-rubrik">${e(rubrik)}</h1>
          <p class="hbo-text">${e(text)}</p>
          <button type="button" class="hbo-knapp" data-g="${g}">${e(knapp)}</button>
          ${not ? `<small class="hbo-not">${e(not)}</small>` : ''}
        </div></section>`;
  }
  function idag() {
    const ik = A.ik, e = A.e, B = balans(), h = new Date().getHours(), sedan = sedanSist();
    const fq = new URLSearchParams(location.search).get('fas'); // ?fas= (test) styr även hälsningen
    const hej = fq === 'morgon' ? 'God morgon' : fq === 'dag' ? 'Hej' : fq ? 'God kväll' : h >= 5 && h < 10 ? 'God morgon' : h >= 10 && h < 17 ? 'Hej' : 'God kväll';
    const nasta = sedan === null ? 'Ta gärna en mikropaus nu' : sedan >= 60 ? 'Dags för en mikropaus' : `Nästa paus om ${60 - sedan} min`;
    const ord = B.v >= 75 ? 'God balans' : B.v >= 55 ? 'På god väg' : 'Ta det lugnt idag';
    const R = 52, L = 2 * Math.PI * R;
    const stressOrd = B.stress === null ? 'Gör en check-in' : B.stress >= 7 ? 'Hög stress' : B.stress >= 4 ? 'Måttlig stress' : 'Låg stress';
    const ont = (A.st().profil.ont || []).length, ml = (A.st().vatska || {})[dag()] || 0;
    const rad = ([g, v, ic, t, u, varde]) => `<li><button type="button" class="hbr" data-g="${g}"${v ? ` data-v="${v}"` : ''}><span class="hb-ik">${ik(ic)}</span><span class="hbr-text"><b>${t}</b><small>${e(u)}</small></span><span class="hbr-varde">${e(varde)}</span>${ik('hoger')}</button></li>`;
    const ruta = ([g, v, ic, t, u], n) => `<button type="button" class="hbv" data-g="${g}"${v ? ` data-v="${v}"` : ''} style="--n:${n}" aria-label="${t} – ${e(u)}"><span class="hb-ik">${ik(ic)}</span><b>${t}</b></button>`;
    const ci = B.c && B.c.datum === new Date().toISOString().slice(0, 10);
    const aktiv = A.st().profil.niva === 'elit';
    // Idag som en skärm med EN sak i fokus (2026-12-15, användaren: "fixa samma oura grej på denna med"): staden fyller skärmen, fyra små ringar,
    // dagens balans som båge och stort tal, en rubrik, en rad och en knapp. Resten kommer när man rullar.
    const chip = ([g, ic, t, tal, p]) => `<button type="button" class="hbo-chip" data-g="${g}" aria-label="${t}: ${tal}"><span class="hbo-skiva" style="--p:${Math.max(4, Math.round(p * 100))}">${ik(ic)}<b class="tal">${tal}</b></span><small>${t}</small></button>`;
    return `${fokus({ ringar: `<div class="hbo-chips">${[['hb-paus', 'klocka', 'Pauser', `${B.n}`, Math.min(1, B.n / MAL)], ['pass-ny', 'sko', 'Rörelse', `${B.vecka}`, Math.min(1, B.vecka / 150)], ['checkin', 'mane', 'Sömn', `${B.somn ?? '–'}`, B.somn === null ? 0 : B.somn / 10], ['hb-andas', 'vag', 'Stress', `${B.stress ?? '–'}`, B.stress === null ? 0 : (10 - B.stress) / 10]].map(chip).join('')}</div>`, p: B.v, ikon: 'hjarta', skala: [0, 100], tal: B.v, namn: 'Dagens balans', rubrik: ord, text: `${hej}, ${A.namn()}. ${nasta}.`, knapp: 'Ta en mikropaus', g: 'hb-paus', not: 'En vägledning, ingen mätning.' })}
      ${aktiv ? traningKort(B) : ''}
      <section class="hbk hbk-paus in" style="--i:2"><div class="hbk-rubrik"><h3>Mina pauser</h3><span class="hbk-varde tal">${Math.min(B.n, MAL)} av ${MAL}</span></div>
        <div class="hbp-rad" role="img" aria-label="${B.n} av ${MAL} mikropauser idag">${Array.from({ length: MAL }, (_, k) => `<i ${k < B.n ? 'data-pa' : ''}>${k < B.n ? ik('bock') : ''}</i>`).join('')}</div>
        <p class="hbk-text">${e(nasta)}. En minut i timmen räcker långt för nacke, axlar och ögon.</p>
        <button class="hb-knapp-primar" data-g="hb-paus">${ik('klocka')}Ta en mikropaus</button>
        <button class="hbr hbr-vaxel" data-g="hb-pamin" role="switch" aria-checked="${hb().paminn}"><span class="hbr-text"><b>Påminn mig varje timme</b><small>Vardagar 08–17</small></span><span class="vaxel" aria-checked="${hb().paminn}" aria-hidden="true"></span></button></section>
      <div class="hbs-rad in" style="--i:3"><h2 class="hbs">Översikt</h2></div>
      <section class="hbk hbk-lista in" style="--i:3"><ul>${[
        ['checkin', '', 'leende', 'Check-in', 'Sömn, energi och stress', ci ? 'Gjord idag' : 'Kom igång'],
        ['hb-andas', '', 'vag', 'Återhämtning', stressOrd, B.stress === null ? '–' : `${B.stress}/10`],
        ['flik', 'kropp', 'kropp', 'Kroppen', 'Vid skrivbordet', ont ? `${ont} ${ont === 1 ? 'område' : 'områden'}` : 'Inga besvär'],
        ['flik', 'screening', 'dokument', 'Hälsokollen', 'Inför din hälsokartläggning', 'Se mer']].map(rad).join('')}</ul></section>
      <div class="hbs-rad in" style="--i:4"><h2 class="hbs">Verktyg för arbetsdagen</h2><button class="hbs-lank" data-g="verktyg" data-v="">Se alla</button></div>
      <div class="hbv-rutnat in" style="--i:4">${[['hb-paus', '', 'klocka', 'Mikropaus', '1 minut'], ['verktyg', 'andning', 'lunga', 'Andning', '2 minuter'], ['hb-skarm', '', 'oga', 'Skärmpaus', '20-20-20'],
        ['hb-ergo', '', 'skarm', 'Ergonomi', `${(hb().ergo || []).length} av ${ERGO.length} klara`], ['hb-ga', '', 'sko', 'Gå-möte', 'Prata och gå'], ['hb-somn', '', 'mane', 'Sömnråd', 'Fem råd'],
        ['verktyg', 'vatska', 'droppe', 'Vätska', `${(ml / 1000).toLocaleString('sv-SE', { maximumFractionDigits: 2 })} l idag`], ['hb-utmaning', '', 'team', 'Utmaningen', 'Ditt kontor']].map(ruta).join('')}</div>
      <div class="hbs-rad in" style="--i:5"><h2 class="hbs">Kontorets utmaning</h2><span class="hbs-chip">Exempel</span></div>
      ${utmaningKort(5)}
      ${spelKort(6)}
`;
  }

  // ---------- Skärmpaus, ergonomi och gå-möte ----------
  const ERGO = [['skarm', 'Skärmens överkant i ögonhöjd', 'Eller strax under – då slipper nacken böja sig.'], ['oga', 'En armlängd till skärmen', 'Ungefär 50–70 cm, så att du läser utan att luta dig fram.'],
    ['kropp', 'Fötterna i golvet', 'Knäna i ungefär rät vinkel, ryggen mot ryggstödet.'], ['rorlighet', 'Axlarna sänkta', 'Underarmarna vilar mot bordet när du skriver.'],
    ['hantel', 'Musen nära tangentbordet', 'Så att armen inte sträcks ut åt sidan hela dagen.'], ['sol', 'Ljuset från sidan', 'Inget bländande fönster rakt bakom eller framför skärmen.']];
  const arkRubrik = (ic, ogon, titel) => `<div class="ark-rubrik jg-ark-rubrik"><span class="ikonruta" data-ton="is">${A.ik(ic)}</span><div><span class="ogon utan">${ogon}</span><h2>${titel}</h2></div><button class="ikonknapp" data-stang-ark aria-label="Stäng">${A.ik('stang')}</button></div>`;
  function skarmArk() {
    const ik = A.ik;
    A.ark(`${arkRubrik('oga', 'För ögonen', 'Skärmpaus 20-20-20')}
      <p class="hb-text">En vanlig tumregel vid skärmarbete: var 20:e minut, titta på något cirka sex meter bort i 20 sekunder. Blinka några gånger.</p>
      <div class="hb-tid" aria-live="polite"><div class="hb-tid-spar"><i data-hb-tid></i></div><span class="tal" data-hb-tid-text>0:20</span></div>
      <div class="ark-knappar"><button class="knapp knapp-primar knapp-bred" data-g="hb-skarm-start">Starta 20 sekunder ${ik('pil')}</button></div>
      <p class="hb-fot">${ik('info')}<span>En allmän tumregel – ingen diagnos. Besvär med ögonen: kontakta företagshälsovården eller en optiker.</span></p>`);
  }
  function skarmStart(b) {
    const a = b.closest('.ark'); if (!a) return; const bar = a.querySelector('[data-hb-tid]'), txt = a.querySelector('[data-hb-tid-text]'), L = A.lugn() ? 2000 : 20000, t0 = performance.now();
    b.disabled = true; b.textContent = 'Titta långt bort …'; bar.style.transition = `transform ${L}ms linear`; requestAnimationFrame(() => { bar.style.transform = 'scaleX(1)'; });
    const id = setInterval(() => { if (!a.isConnected) return clearInterval(id); const kvar = Math.max(0, Math.ceil((L - (performance.now() - t0)) / 1000)); txt.textContent = `0:${String(kvar).padStart(2, '0')}`;
      if (kvar <= 0) { clearInterval(id); A.stangArk(); A.toast('Skärmpaus klar – bra för ögonen'); } }, 250);
  }
  function ergoArk() {
    const ik = A.ik, klar = hb().ergo || [];
    A.ark(`${arkRubrik('skarm', 'Vid skrivbordet', 'Ergonomikoll')}
      <p class="hb-text">Gå igenom din arbetsplats en gång. Bocka av det som stämmer – <b class="tal" data-hb-ergo-n>${klar.length} av ${ERGO.length}</b> klara.</p>
      <ul class="lista hb-ovn">${ERGO.map(([ic, t, x], n) => `<li style="--n:${n}"><button type="button" class="hb-ovn-rad" data-g="hb-ergo-val" data-k="${n}" aria-pressed="${klar.includes(n)}"><span class="ikonruta" data-ton="is">${ik(ic)}</span><div><b>${t}</b><small>${x}</small></div><span class="hb-bock">${ik('bock')}</span></button></li>`).join('')}</ul>
      <p class="hb-fot">${ik('info')}<span>Allmänna råd – ingen diagnos. Har du besvär: be om en arbetsplatsgenomgång hos företagshälsovården.</span></p>`);
  }
  function gaArk() {
    const ik = A.ik;
    A.ark(`${arkRubrik('sko', 'Rörelse i vardagen', 'Gå-möte')}
      <ul class="lista hb-ovn">${[['team', 'Gå och prata', 'Ta nästa avstämning med en kollega på en promenad runt kvarteret.'], ['klocka', 'Stående telefonmöte', 'Res dig när du ringer – eller gå medan du pratar.'], ['sko', 'Trapporna', 'Välj trappan i stället för hissen en våning eller två.']]
        .map(([ic, t, x], n) => `<li style="--n:${n}"><div class="hb-ovn-rad"><span class="ikonruta" data-ton="is">${ik(ic)}</span><div><b>${t}</b><small>${x}</small></div></div></li>`).join('')}</ul>
      <div class="ark-knappar"><button class="knapp knapp-primar knapp-bred" data-g="pass-ny">Logga en promenad ${ik('pil')}</button></div>
      <p class="hb-fot">${ik('info')}<span>Promenaderna räknas i veckans rörelse och för ditt kontor i utmaningen.</span></p>`);
  }
  Object.assign(G0, {
    'hb-skarm': () => skarmArk(), 'hb-skarm-start': (b) => skarmStart(b), 'hb-ergo': () => ergoArk(), 'hb-ga': () => gaArk(),
    'hb-ergo-val': (b) => { const h = hb(), l = (h.ergo ||= []), k = +b.dataset.k, i = l.indexOf(k); if (i < 0) l.push(k); else l.splice(i, 1); A.spara(); b.setAttribute('aria-pressed', i < 0);
      const n = b.closest('.ark')?.querySelector('[data-hb-ergo-n]'); if (n) n.textContent = `${l.length} av ${ERGO.length}`; },
  });
  Object.assign(G, G0);

  // Sidfoten sist på varje flik – som bankens sidfot: marin botten och ett stort vitt ordmärke.
  const slut = () => `<footer class="hb-slut in" style="--i:9"><img src="partner/handelsbanken/handelsbanken-vit.svg" alt="Handelsbanken">
    <span class="hb-slut-rad"><span class="hb-slut-x" aria-hidden="true">×</span><svg viewBox="0 0 1274.2 395" aria-label="Uperformance"><use href="#logo" width="1274.2" height="395"/></svg></span><span class="hb-slut-titel">Friskvård för medarbetare</span></footer>`; // märkningen står på välkommen, i Jag och på visningssidan (användaren tog bort den här 2026-12-13)
  window.UPHB = {
    slut, fokus, fokusTopp,
    init: (a) => { A = a; },
    pausKort, aterhamtKort, utmaningKort, kroppKort, idag,
    pauser: () => pauserIdag().length,
    paminn: () => (A ? hb().paminn : true),
    G,
  };
})();

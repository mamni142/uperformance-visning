/* Golf: tävlingar, lagkampen (poäng och topplista), partners, golfkroppen i Screening, självtester, skador, svingräknare och vägen tillbaka.
   Laddas före app.js; app.js anropar window.UPGolfTavling(A) och får tillbaka { vy, G, KORT … }. All data i st.tv (samma localStorage som appen).
   FAKTA: mästerskapen från ega-golf.ch och partnerlistan från golf.se, lästa 2026-12-15. Lagkamraterna, lagen och belöningarna är PÅHITTADE EXEMPEL.
   Poäng ges för vanor, aldrig för resultat, smärta eller mer träning än planerat. Partners kopplas aldrig till belöningarna. */
window.UPGolfTavling = (A) => {
  'use strict';
  const { $, $$, e, ik, st, spara, ark, stangArk, toast, konfetti, dagStr, fmt, klamp, BASLINJE } = A;
  const S = () => { const s = st(); s.tv = s.tv || {}; const t = s.tv;
    for (const [k, v] of [['folj', [s.profil?.kon === 'kvinna' ? 'lagem-d' : 'lagem-h']], ['egna', []], ['forb', {}], ['res', []], ['varm', {}], ['test', []], ['form', {}], ['svingar', {}], ['spel', 0]]) if (t[k] === undefined) t[k] = v;
    return t; };
  const mitt = (ds) => new Date(ds + 'T12:00'), nuDag = () => dagStr(new Date());
  const plus = (ds, n) => { const d = mitt(ds); d.setDate(d.getDate() + n); return dagStr(d); };
  const kvar = (ds) => Math.round((mitt(ds) - mitt(nuDag())) / 864e5);
  const man = (ds) => mitt(ds).toLocaleDateString('sv-SE', { month: 'short' }).replace('.', '');
  const spann = (a, b) => {
    const m = (x) => mitt(x).toLocaleDateString('sv-SE', { month: 'long' }), ar = mitt(b || a).getFullYear(), d = (x) => mitt(x).getDate();
    if (!b || a === b) return `${d(a)} ${m(a)} ${ar}`;
    return m(a) === m(b) ? `${d(a)}–${d(b)} ${m(b)} ${ar}` : `${d(a)} ${m(a)} – ${d(b)} ${m(b)} ${ar}`; };
  const huvud = (ogon, rubrik, ikon, ton = '') => `<div class="kort-rubrik"><div><span class="ogon utan">${ogon}</span><h3 class="tv-h3">${rubrik}</h3></div><span class="ikonruta" aria-hidden="true"${ton ? ` data-ton="${ton}"` : ''}>${ik(ikon)}</span></div>`;
  const arkTopp = (ogon, rubrik, ikon, ton = 'is') => `<div class="ark-rubrik jg-ark-rubrik"><span class="ikonruta" data-ton="${ton}">${ik(ikon)}</span><div><span class="ogon utan">${ogon}</span><h2>${rubrik}</h2></div><button class="ikonknapp" data-stang-ark aria-label="Stäng">${ik('stang')}</button></div>`;
  const fot = (t, i = 'info') => `<p class="tv-fot">${ik(i)}<span>${t}</span></p>`;
  const sista = (a) => a[a.length - 1], tal = (v) => fmt(v, v % 1 ? 1 : 0), enhet = (u) => (u === '°' ? '°' : ` ${u}`);

  /* ---- 01 tävlingarna ---- */
  const MASTERSKAP = [
    { id: 'em-h', namn: 'Individuella EM', klass: 'Herrar', grupp: 'herrar', fran: '2027-06-23', till: '2027-06-26', plats: 'Ganton Golf Club, England' },
    { id: 'lagem-h', namn: 'Lag-EM herrar', klass: 'Herrar', grupp: 'herrar', fran: '2027-07-06', till: '2027-07-10', plats: 'Royal Bled, Slovenien' },
    { id: 'lagem-d', namn: 'Lag-EM damer', klass: 'Damer', grupp: 'damer', fran: '2027-07-06', till: '2027-07-10', plats: 'Hilversumsche GC, Nederländerna' },
    { id: 'lagem-p', namn: 'Lag-EM pojkar', klass: 'Pojkar · på hemmaplan', grupp: 'junior', fran: '2027-07-06', till: '2027-07-10', plats: 'Skövde Golfklubb, Sverige' },
    { id: 'lagem-f', namn: 'Lag-EM flickor', klass: 'Flickor', grupp: 'junior', fran: '2027-07-06', till: '2027-07-10', plats: 'Rungsted Golf Klub, Danmark' }];
  const FORBERED = [['bana', 'Gå igenom banguiden', 'plats'], ['bag', 'Räkna klubborna – högst 14', 'boll'], ['mat', 'Planera mat och dryck för rundan', 'droppe'], ['klader', 'Packa regnkläder och extra handske', 'sko'], ['varm', 'Öva din uppvärmning', 'rorlighet'], ['somn', 'Sov ut två nätter innan', 'mane']];
  const alla = () => [...MASTERSKAP, ...S().egna.map((x) => ({ ...x, egen: true, klass: 'Egen tävling', grupp: 'mina', till: x.till || x.fran }))].sort((a, b) => a.fran.localeCompare(b.fran) || a.namn.localeCompare(b.namn, 'sv'));
  const foljer = (t) => t.egen || S().folj.includes(t.id);
  const forbKlara = (id) => Object.keys(S().forb[id] || {}).length;
  const nasta = () => { const k = alla().filter((t) => t.till >= nuDag()); return k.find(foljer) || k[0]; };
  let flik = 'tavlingar', filter = 'alla', topp = 'veckan';

  const datumBricka = (ds) => `<span class="tv-datum"><b class="tal">${mitt(ds).getDate()}</b><small>${man(ds)}</small></span>`;
  const motPar = (r) => { const d = r.slag.reduce((a, b) => a + b, 0) - r.par * r.slag.length; return d === 0 ? 'Par' : d > 0 ? `+${d}` : `−${-d}`; };
  function tavlingar() {
    const n = nasta(), idag = nuDag(), FIL = [['alla', 'Alla'], ['mina', 'Mina'], ['damer', 'Damer'], ['herrar', 'Herrar'], ['junior', 'Juniorer']];
    const lista = alla().filter((t) => t.till >= idag && (filter === 'alla' || (filter === 'mina' ? foljer(t) : t.grupp === filter)));
    const attLagga = alla().filter((t) => foljer(t) && t.till < idag && !S().res.some((r) => r.tid === t.id)), res = S().res.slice().sort((a, b) => b.datum.localeCompare(a.datum));
    const d = n ? kvar(n.fran) : 0, fk = n ? forbKlara(n.id) : 0;
    return `${n ? `<section class="kort tv-nasta in" style="--i:1"><div class="tv-nasta-topp"><div><span class="ogon utan">Din nästa tävling</span><h3 class="tv-h3">${e(n.namn)}</h3><small>${spann(n.fran, n.till)}<br>${e(n.plats || 'Plats ej ifylld')}</small></div>
        <div class="tv-ned"><b class="tal">${Math.max(0, d)}</b><small>${d > 0 ? (d === 1 ? 'dag kvar' : 'dagar kvar') : 'pågår nu'}</small></div></div>
        <div class="tv-matrad"><span>Förberedelser</span><span class="tal">${fk} av ${FORBERED.length}</span></div><div class="tv-matare"><i style="--v:${fk / FORBERED.length}"></i></div>
        <button class="knapp knapp-primar knapp-bred" data-g="tv-oppna" data-id="${n.id}">${ik('kalender')}Förbered dig</button></section>` : ''}
      ${attLagga.map((t) => `<button class="kort tryck tv-rad tv-ensam in" data-g="tv-resultat" data-id="${t.id}">${datumBricka(t.fran)}<span class="tv-radtext"><b>${e(t.namn)}</b><small>Klar – lägg in resultatet</small></span>${ik('hoger')}</button>`).join('')}
      <section class="kort in" style="--i:2">${huvud('Säsongen 2027', 'Tävlingskalender', 'kalender', 'is')}
        <div class="tv-chips tv-jamn" role="group" aria-label="Visa tävlingar">${FIL.map(([v, t]) => `<button type="button" data-g="tv-filter" data-v="${v}" aria-pressed="${filter === v}">${t}</button>`).join('')}</div>
        <div class="tv-lista">${lista.map((t) => `<button type="button" class="tv-rad" data-g="tv-oppna" data-id="${t.id}">${datumBricka(t.fran)}<span class="tv-radtext"><b>${e(t.namn)}</b><small>${e(t.plats || 'Plats ej ifylld')}</small></span>${foljer(t) ? `<span class="tv-marke">${t.egen ? 'Egen' : 'Följer'}</span>` : `<span class="tv-om tal">${kvar(t.fran)} d</span>`}</button>`).join('') || '<p class="tv-tom">Inga tävlingar här än. Lägg till din egen nedan.</p>'}</div>
        <button class="knapp knapp-sek knapp-bred" data-g="tv-ny">${ik('plus')}Lägg till egen tävling</button>
        ${fot('Mästerskapen kommer från ega-golf.ch, läst 15 december 2026. Landslaget bestämmer uttagningen – att följa en tävling betyder inte att du är uttagen.')}</section>
      ${res.length ? `<section class="kort in" style="--i:3">${huvud('Dina resultat', 'Så har det gått', 'trend', 'ok')}<div class="tv-lista">${res.slice(0, 6).map((r) => `<div class="tv-rad">${datumBricka(r.datum)}<span class="tv-radtext"><b>${e(r.namn)}</b><small>${r.slag.length} ${r.slag.length === 1 ? 'runda' : 'rundor'} · ${r.slag.join(' + ')} slag</small></span><b class="tv-motpar tal">${motPar(r)}</b></div>`).join('')}</div></section>` : ''}`;
  }
  function tavlingArk(id) {
    const t = alla().find((x) => x.id === id); if (!t) return; const d = kvar(t.fran), f = S().forb[id] || {};
    ark(`${arkTopp(e(t.klass), e(t.namn), 'mal', 'gul')}
      <div class="tv-fakta"><div><small>Datum</small><b>${spann(t.fran, t.till)}</b></div><div><small>Plats</small><b>${e(t.plats || 'Ej ifylld')}</b></div><div><small>Tid kvar</small><b>${d > 0 ? `${d} ${d === 1 ? 'dag' : 'dagar'}` : t.till >= nuDag() ? 'Pågår nu' : 'Avslutad'}</b></div></div>
      <div class="tv-matrad"><b>Förbered dig</b><span class="tal" data-tv-fk>${forbKlara(id)} av ${FORBERED.length}</span></div>
      <div class="tv-bockar">${FORBERED.map(([k, x, i]) => `<button class="bock-rad" data-g="tv-forb" data-id="${id}" data-k="${k}" aria-pressed="${!!f[k]}"><span class="bock-ruta">${ik('bock')}</span>${ik(i)}<span>${x}</span></button>`).join('')}</div>
      <div class="ark-knappar tv-knappar"><button class="knapp knapp-primar" data-g="tv-ics" data-id="${id}">${ik('kalender')}Till kalendern</button>
        ${t.fran <= nuDag() ? `<button class="knapp knapp-sek" data-g="tv-resultat" data-id="${id}">${ik('trend')}Resultat</button>` : t.egen ? `<button class="knapp knapp-sek" data-g="tv-bort" data-id="${id}">Ta bort</button>` : `<button class="knapp knapp-sek" data-g="tv-folj" data-id="${id}">${foljer(t) ? 'Sluta följa' : 'Följ tävlingen'}</button>`}</div>
      ${t.egen ? '' : fot('Datum och plats från ega-golf.ch, läst 15 december 2026. Kontrollera alltid med arrangören.')}`);
  }
  function nyArk() {
    ark(`${arkTopp('Tävling', 'Lägg till egen tävling', 'kalender')}
      <label class="tv-falt"><span>Namn</span><input class="falt" data-tv-namn maxlength="60" placeholder="T.ex. Klubbmästerskapet"></label>
      <div class="tv-tva"><label class="tv-falt"><span>Första dagen</span><input class="falt" type="date" data-tv-fran value="${plus(nuDag(), 7)}" min="${plus(nuDag(), -365)}" max="2030-12-31"></label>
        <label class="tv-falt"><span>Sista dagen (valfri)</span><input class="falt" type="date" data-tv-till min="${plus(nuDag(), -365)}" max="2030-12-31"></label></div>
      <label class="tv-falt"><span>Plats</span><input class="falt" data-tv-plats maxlength="60" placeholder="Golfklubb, ort"></label>
      <div class="ark-knappar"><button class="knapp knapp-primar knapp-bred" data-g="tv-ny-spara">Spara tävlingen ${ik('bock')}</button></div>`);
  }
  function resultatArk(id) {
    const t = alla().find((x) => x.id === id); if (!t) return;
    ark(`${arkTopp('Resultat', e(t.namn), 'trend', 'ok')}
      <label class="tv-falt"><span>Banans par</span><input class="falt" type="number" inputmode="numeric" min="27" max="80" value="72" data-tv-par></label>
      <div class="tv-tva">${[1, 2, 3, 4].map((n) => `<label class="tv-falt"><span>Runda ${n}</span><input class="falt" type="number" inputmode="numeric" min="27" max="150" placeholder="slag" data-tv-slag></label>`).join('')}</div>
      ${fot('Fyll i de rundor du spelade. Resultatet ger inga poäng – poängen i lagkampen kommer bara från vanor.')}
      <div class="ark-knappar"><button class="knapp knapp-primar knapp-bred" data-g="tv-res-spara" data-id="${id}">Spara resultatet ${ik('bock')}</button></div>`);
  }

  /* ---- 02 poängen ---- */
  const POANG = { checkin: 10, pass: 20, vila: 10, varm: 15, test: 25, forb: 5, form: 40, utm: 50 };
  const mandag = (ds) => plus(ds, -((mitt(ds).getDay() + 6) % 7));
  const veckan = (m) => Array.from({ length: 7 }, (_, i) => plus(m, i));
  const VARM = [['hoft', 'Höftsvingar', '10 per ben, håll i klubban'], ['brost', 'Bröstrygg med klubban över axlarna', '8 lugna vridningar per sida'], ['utfall', 'Utfall med rotation', '6 per sida'], ['axel', 'Axelcirklar med klubban', '8 åt varje håll'], ['hand', 'Handledscirklar', '10 åt varje håll'], ['halv', 'Halva svingar, öka lugnt', '10 svingar utan boll']];
  const varmKlar = (ds) => (S().varm[ds] || []).length >= VARM.length;
  const varmVecka = (m) => veckan(m).filter(varmKlar).length;
  function poangDag(ds) {
    const s = st(), t = S(), ci = s.checkin.some((x) => x.datum === ds), pa = s.pass.some((x) => x.datum === ds), m = mandag(ds); let p = 0;
    if (ci) p += POANG.checkin;
    if (pa) p += POANG.pass; else if (ci && !A.schema()[mitt(ds).getDay()]) p += POANG.vila; // vila enligt schemat ger också poäng
    if (varmKlar(ds)) { p += POANG.varm; if (veckan(m).filter(varmKlar)[4] === ds) p += POANG.utm; }
    // ett självtest räknas en gång per vecka (första dagen)
    p += new Set(t.test.filter((x) => x.ds === ds && !t.test.some((y) => y.k === x.k && y.ds < ds && y.ds >= m)).map((x) => x.k)).size * POANG.test;
    for (const f of Object.values(t.forb)) for (const d of Object.values(f)) if (d === ds) p += POANG.forb;
    if (t.formDs === ds) p += POANG.form;
    return p;
  }
  const poangVecka = (m) => veckan(m).reduce((a, d) => a + (d <= nuDag() ? poangDag(d) : 0), 0);
  const poangAlla = () => { const s = st(), t = S(), dgr = new Set([...s.checkin, ...s.pass].map((x) => x.datum));
    Object.keys(t.varm).forEach((d) => dgr.add(d)); t.test.forEach((x) => dgr.add(x.ds)); Object.values(t.forb).forEach((f) => Object.values(f).forEach((d) => dgr.add(d))); if (t.formDs) dgr.add(t.formDs);
    return [...dgr].reduce((a, d) => a + poangDag(d), 0); };
  const NIVA = [['Par', 0, 'Du är med i lagkampen', 'bock'], ['Birdie', 300, 'Välj veckans tävling på rangen', 'boll'], ['Eagle', 800, 'Extra genomgång med din tränare', 'team'], ['Albatross', 1600, 'Lagets vandringspris i en månad', 'stjarna']];
  const nivaNu = (p) => NIVA.reduce((a, n, i) => (p >= n[1] ? i : a), 0);

  /* ---- 03 lagkampen – påhittade lagkamrater, poängen växer dag för dag i veckan ---- */
  const KAMRATER = [['Alva', 'Eken', 36], ['Elias', 'Björken', 33], ['Tilde', 'Björken', 30], ['Hugo', 'Eken', 27], ['Nora', 'Björken', 23], ['Viggo', 'Björken', 19], ['Signe', 'Eken', 16]];
  function kamratP(i, m) { const n = klamp(Math.round((mitt(nuDag()) - mitt(m)) / 864e5) + 1, 1, 7); let p = 0;
    for (let d = 0; d < n; d++) p += Math.round((KAMRATER[i][2] + ((i * 7 + d * 11) % 13) - 6) / 5) * 5;
    return p; }
  const listan = (m) => [...KAMRATER.map(([namn, lag], i) => ({ namn, lag, p: kamratP(i, m) })), { namn: A.namn(), lag: 'Eken', p: poangVecka(m), du: true }].sort((a, b) => b.p - a.p || (a.du ? -1 : b.du ? 1 : 0));
  function toppHtml() {
    const m = mandag(nuDag()), L = listan(topp === 'forra' ? plus(m, -7) : m), n = L.findIndex((x) => x.du), dolj = S().dold;
    if (topp === 'lagen') {
      const [a, b] = ['Eken', 'Björken'].map((l) => { const x = L.filter((y) => y.lag === l); return { namn: `Lag ${l}`, p: Math.round(x.reduce((q, y) => q + y.p, 0) / x.length) }; });
      return `<div class="tv-match"><div data-du><small>Ditt lag</small><b>${a.namn}</b><span class="tal">${a.p}</span></div><em>mot</em><div><small>Motståndare</small><b>${b.namn}</b><span class="tal">${b.p}</span></div></div>
        <div class="tv-dragkamp" role="img" aria-label="${a.namn} ${a.p}, ${b.namn} ${b.p}"><i style="--v:${a.p / (a.p + b.p || 1)}"></i></div>
        <p class="tv-lage">${a.p === b.p ? 'Det är helt jämnt.' : a.p > b.p ? `Ditt lag leder med ${a.p - b.p} poäng per spelare.` : `Ditt lag behöver ${b.p - a.p + 1} poäng till per spelare för att gå om.`}</p>
        <p class="tv-liten">Lagen jämförs på snittet per spelare, så det spelar ingen roll hur många man är.</p>`;
    }
    const rader = L.map((x, i) => `<li ${x.du ? 'data-du' : ''}><span class="tv-plats" ${i < 3 ? `data-m="${i}"` : ''}>${i + 1}</span><span class="tv-av" aria-hidden="true">${e((x.namn[0] || '?').toUpperCase())}</span><span class="tv-namn"><b>${e(x.namn)}${x.du ? ' (du)' : ''}</b><small>${x.du && dolj ? 'Dold för de andra' : `Lag ${x.lag}`}</small></span><b class="tal tv-p">${x.p}</b></li>`).join('');
    const under = topp === 'forra' ? `Du slutade på plats ${n + 1} förra veckan.` : n === 0 ? `Du leder, ${L[0].p - L[1].p} poäng före ${e(L[1].namn)}.` : `${L[n - 1].p - L[n].p + 1} poäng till plats ${n}. ${e(L[n - 1].namn)} ligger före.`;
    return `<p class="tv-lage">${under}</p><ol class="tv-topp">${rader}</ol>`;
  }
  function lagkamp() {
    const p = poangAlla(), ni = nivaNu(p), nx = NIVA[ni + 1], andel = nx ? (p - NIVA[ni][1]) / (nx[1] - NIVA[ni][1]) : 1, ds = nuDag(), s = st(), m = mandag(ds), uv = varmVecka(m), t = S();
    const ci = s.checkin.some((x) => x.datum === ds), pa = s.pass.some((x) => x.datum === ds), plan = A.schema()[mitt(ds).getDay()], testV = new Set(t.test.filter((x) => x.ds >= m).map((x) => x.k)).size;
    const gor = [['checkin', '', 'puls', 'Check-in', 'Sömn, energi och ömhet', POANG.checkin, ci],
      plan ? ['pass-ny', '', 'boll', 'Dagens pass', `${plan.typ} · ${plan.min} min`, POANG.pass, pa] : ['checkin', '', 'mane', 'Vilodag enligt schemat', 'Vila ger också poäng – gör en check-in', POANG.vila, ci && !pa],
      ['tv-varm', '', 'rorlighet', 'Golfuppvärmning', `${(t.varm[ds] || []).length} av ${VARM.length} övningar · ca 5 min`, POANG.varm, varmKlar(ds)],
      ['tv-test', (TEST.find((x) => !t.test.some((y) => y.k === x[0] && y.ds >= m)) || TEST[0])[0], 'balans', 'Självtest', `${testV} av ${TEST.length} gjorda i veckan`, POANG.test, testV >= TEST.length],
      ...(t.formDs ? [] : [['tv-form', '', 'dokument', 'Golfformuläret', 'En gång per säsong', POANG.form, false]])];
    const riv = t.rival != null ? KAMRATER[t.rival] : null, rp = riv ? kamratP(t.rival, m) : 0, dp = poangVecka(m), mx = Math.max(rp, dp, 1);
    return `<section class="kort in" style="--i:1"><div class="tv-nivakort"><div class="tv-ring" style="--v:${Math.round(andel * 100)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53"/><circle class="pa" cx="60" cy="60" r="53" pathLength="100"/></svg><div><b class="tal">${p}</b><small>poäng</small></div></div>
        <div class="tv-nivatext"><span class="ogon utan">Din nivå</span><h3 class="tv-h3">${NIVA[ni][0]}</h3><p>${nx ? `${nx[1] - p} poäng kvar till ${nx[0]}` : 'Högsta nivån är nådd'}</p><p class="tv-vecka">${ik('flamma')}${dp} den här veckan</p></div></div></section>
      <section class="kort in" style="--i:2">${huvud('Samla poäng', 'Idag', 'mal', 'ok')}<div class="tv-lista">${gor.map(([g, v, i, n, u, po, k]) => `<button type="button" class="tv-rad" data-g="${g}"${v ? ` data-v="${v}"` : ''}${k ? ' data-klar' : ''}><span class="tv-ik">${ik(k ? 'bock' : i)}</span><span class="tv-radtext"><b>${n}</b><small>${e(u)}</small></span><span class="tv-plus tal">${k ? 'Klart' : `+${po}`}</span></button>`).join('')}</div>
        ${fot('Poängen kommer från vanor. Smärta, score och fler pass än ett om dagen påverkar dem inte.')}</section>
      <section class="kort in" style="--i:3">${huvud('Veckans tävling', 'Topplistan', 'team', 'gul')}
        <div class="tv-chips tv-tre" role="group" aria-label="Topplista">${[['veckan', 'Veckan'], ['forra', 'Förra veckan'], ['lagen', 'Lag mot lag']].map(([v, x]) => `<button type="button" data-g="tv-topp" data-v="${v}" aria-pressed="${topp === v}">${x}</button>`).join('')}</div>
        <div data-tv-topp>${toppHtml()}</div>
        <button type="button" class="tv-rad tv-vaxelrad" data-g="tv-dold" role="switch" aria-checked="${!t.dold}"><span class="tv-radtext"><b>Visa mig på listan</b><small>Du väljer själv om laget ser dig</small></span><span class="vaxel" aria-hidden="true" aria-checked="${!t.dold}"></span></button>
        ${fot('Lagkamraterna och lagen är påhittade exempel. Dina poäng räknas ur appen, men de första fyra veckorna är exempeldata.')}</section>
      <section class="kort in" style="--i:4">${huvud('En mot en', riv ? `Duellen mot ${e(riv[0])}` : 'Utmana en lagkamrat', 'blixt', 'rod')}
        ${riv ? `<div class="tv-duell"><div data-du><span>Du</span><i style="--v:${dp / mx}"></i><b class="tal">${dp}</b></div><div><span>${e(riv[0])}</span><i style="--v:${rp / mx}"></i><b class="tal">${rp}</b></div></div><p class="tv-lage">${dp > rp ? 'Du leder duellen.' : dp === rp ? 'Duellen är helt jämn.' : `${rp - dp + 1} poäng till så går du om.`} Den avgörs på söndag.</p><button class="knapp knapp-sek knapp-bred" data-g="tv-utmana">Byt motståndare</button>`
          : `<p class="tv-liten">Välj en lagkamrat och jämför veckans poäng sida vid sida fram till söndag.</p><button class="knapp knapp-primar knapp-bred" data-g="tv-utmana">${ik('team')}Välj motståndare</button>`}</section>
      <section class="kort in" style="--i:5">${huvud('Veckans utmaning', 'Uppvärmning fem dagar', 'rorlighet', 'is')}<div class="tv-prickar" role="img" aria-label="${uv} av 5 dagar">${Array.from({ length: 5 }, (_, i) => `<i ${i < uv ? 'data-klar' : ''}>${i < uv ? ik('bock') : i + 1}</i>`).join('')}</div>
        <p class="tv-liten">${uv >= 5 ? 'Klar! Bonusen är din.' : `${5 - uv} ${uv === 4 ? 'dag' : 'dagar'} kvar till bonusen på ${POANG.utm} poäng.`}</p></section>
      <section class="kort in" style="--i:6">${huvud('Belöningar', 'Det här låser du upp', 'stjarna', 'gul')}<ol class="tv-belon">${NIVA.map(([n, g, b, i], k) => `<li ${k <= ni ? 'data-klar' : ''}><span class="tv-ik">${ik(k <= ni ? i : 'las')}</span><span class="tv-radtext"><b>${n}</b><small>${b}</small></span><span class="tal">${k <= ni ? 'Upplåst' : `${g} p`}</span></li>`).join('')}</ol>
        ${fot('Exempel på belöningar – ert lag bestämmer vilka som gäller. De kommer inte från förbundets partners.')}</section>`;
  }
  function utmanaArk() { const m = mandag(nuDag());
    ark(`${arkTopp('En mot en', 'Vem vill du möta?', 'blixt', 'rod')}<div class="tv-lista">${KAMRATER.map(([n, l], i) => `<button type="button" class="tv-rad" data-g="tv-rival" data-v="${i}" ${S().rival === i ? 'data-vald' : ''}><span class="tv-av" aria-hidden="true">${n[0]}</span><span class="tv-radtext"><b>${n}</b><small>Lag ${l}</small></span><span class="tal">${kamratP(i, m)} p</span></button>`).join('')}</div>
      ${fot('Påhittade exempelspelare. I en skarp version får din lagkamrat en inbjudan och tackar ja eller nej.')}`); }
  function varmArk() { const k = S().varm[nuDag()] || [];
    ark(`${arkTopp('Före rundan · ca 5 minuter', 'Golfuppvärmning', 'rorlighet', 'ok')}<div class="tv-matare"><i data-tv-vm style="--v:${k.length / VARM.length}"></i></div>
      <div class="tv-bockar">${VARM.map(([id, t, u]) => `<button class="bock-rad tv-ovn" data-g="tv-varm-bock" data-k="${id}" aria-pressed="${k.includes(id)}"><span class="bock-ruta">${ik('bock')}</span><span><b>${t}</b><small>${u}</small></span></button>`).join('')}</div>
      ${fot('Allmänna rörlighetsövningar. Hoppa över det som gör ont.')}`); }

  /* ---- 04 partners (golf.se, läst 2026-12-15) – aldrig kopplade till poäng eller belöningar ----
     [namn, fil i partner/partners/, bredd/höjd]. Loggorna är förbundets egna filer från golf.se (användaren bad om dem 2026-12-15), oförändrade i färg.
     Storleken räknas ur ytan, så att breda ordmärken och runda märken ser lika stora ut. */
  const PARTNERS = {
    huvud: [['Dormy', 'dormy.svg', 2.4], ['Folksam', 'folksam.svg', 4.19], ['MoreGolf Mastercard', 'moregolf-mastercard.svg', 4.75]],
    off: [['Ahlsell', 'ahlsell.svg', 3.77], ['Big Green Egg', 'big-green-egg.svg', 1.21], ['Bilia', 'bilia.svg', 0.86], ['Callaway', 'callaway.svg', 1.73], ['Crona', 'crona.svg', 2.2], ['Cutter & Buck', 'cutter-buck.svg', 1.45], ['Enkla Elbolaget', 'enkla-elbolaget.svg', 2.76], ['FootJoy', 'footjoy.svg', 3.93], ['Golfamore', 'golfamore.svg', 5.37], ['Mariestads Alkoholfri', 'mariestads-alkoholfri.svg', 2.06], ['Rewell', 'rewell.svg', 4.25], ['RS Sports', 'rs-sports.svg', 0.35], ['Scandic', 'scandic.svg', 4.38], ['Stihl', 'stihl.svg', 2.27], ['Swedbank', 'swedbank.svg', 0.59], ['Titleist', 'titleist.svg', 3.42], ['Viaplay', 'viaplay.svg', 3.89]],
    kat: [['Astronnut', 'astronnut.svg', 6.5], ['Concept X', 'concept-x.svg', 6.74], ['Destination Gotland', 'destination-gotland.svg', 3.51], ['Easton Golf', 'easton-golf.svg', 1.37], ['Evy Technology', 'evy-technology.svg', 2.53], ['Garmin', 'garmin.svg', 6.96], ['Golf GameBook', 'golf-gamebook.svg', 1.02], ['Golf entertainment', 'golf-entertainment.svg', 0.93], ['Golfstore', 'golfstore.svg', 1.04], ['Hemfrid', 'hemfrid.svg', 0.98], ['Indoor Golf Group', 'indoor-golf-group.svg', 1.02], ['Kärcher', 'karcher.svg', 3.86], ['Lyreco', 'lyreco.svg', 2.21], ['Malm', 'malm.svg', 4.56], ['NeH', 'neh.svg', 1], ['OnTee', 'ontee.svg', 2.78], ['Ping', 'ping.svg', 3.65], ['Puma', 'puma.svg', 1.98], ['Reduca', 'reduca.svg', 2.72], ['Svenska Golfkrögare', 'svenska-golfkrogare.svg', 2.41], ['Tour Wind Golf', 'tour-wind-golf.avif', 1.9], ['Trackman', 'trackman.svg', 11.8], ['Upfront', 'upfront.avif', 3.7], ['Verisure', 'verisure.svg', 2.3], ['Westpay', 'westpay.png', 7.46]],
    dest: [['Destination Jönköping', 'destination-jonkoping.svg', 3.46], ['Destination Halmstad', 'destination-halmstad.svg', 2.36], ['Hammarö', 'hammaro.svg', 6.16], ['Helsingborg', 'helsingborg.svg', 4.27], ['Visit Linköping', 'visit-linkoping.svg', 3.49], ['Skövde', 'skovde.svg', 3.69], ['Destination Uppsala', 'destination-uppsala.svg', 4.65], ['Visit Eskilstuna', 'visit-eskilstuna.svg', 11.8], ['Visit Kristianstad', 'visit-kristianstad.svg', 1.55], ['Visit Skåne', 'visit-skane.svg', 5.54], ['Visit Västerås', 'visit-vasteras.svg', 2.79], ['Växjö', 'vaxjo.svg', 4.27]] };
  const logga = ([n, f, q], yta, hog, bred) => { const h = Math.min(hog, Math.sqrt(yta / q), bred / q); return `<img src="partner/partners/${f}" alt="${e(n)}" title="${e(n)}" width="${Math.round(h * q)}" height="${Math.round(h)}" loading="lazy" decoding="async">`; };
  const rutnat = (l, k, ...m) => `<ul class="tv-lg ${k}">${l.map((x) => `<li>${logga(x, ...m)}</li>`).join('')}</ul>`;
  const huvudRad = () => `<button type="button" class="kort tryck tv-lgrad in" data-g="tv-flik" data-v="partners" aria-label="Förbundets huvudpartners: ${PARTNERS.huvud.map((x) => e(x[0])).join(', ')}. Visa alla partners"><span>Svenska Golfförbundets huvudpartners</span><span class="tv-lgrad-inne">${PARTNERS.huvud.map((x) => logga(x, 1500, 30, 84)).join('')}</span></button>`;
  function partners() {
    return `<section class="kort in" style="--i:1">${huvud('Svenska Golfförbundet', 'Huvudpartners', 'stjarna', 'gul')}${rutnat(PARTNERS.huvud, 'tv-lg-huvud', 7000, 52, 200)}</section>
      <section class="kort in" style="--i:2">${huvud(`${PARTNERS.off.length} företag`, 'Officiella partners', 'team', 'is')}${rutnat(PARTNERS.off, '', 2700, 52, 108)}</section>
      <section class="kort in" style="--i:3">${huvud(`${PARTNERS.kat.length} företag`, 'Kategoripartners', 'boll', 'ok')}${rutnat(PARTNERS.kat, 'tv-lg-liten', 1900, 42, 100)}</section>
      <section class="kort in" style="--i:4">${huvud(`${PARTNERS.dest.length} resmål`, 'Destinationspartners', 'plats', 'gul')}${rutnat(PARTNERS.dest, 'tv-lg-liten', 1900, 42, 100)}</section>
      ${fot('Förbundets partners och loggor enligt golf.se, läst 15 december 2026. De är inte partners till den här appen, som är ett koncept av Uperformance.')}`;
  }

  /* ---- 05 vyn Tävling på Idag ---- */
  const DELAR = [['tavlingar', 'Tävlingar'], ['lag', 'Lagkampen'], ['partners', 'Partners']];
  const inne = () => ({ tavlingar, lag: lagkamp, partners }[flik]()) + (flik === 'partners' ? '' : huvudRad());
  const vy = () => `<div class="tv-chips tv-tre tv-delar in" style="--i:1" role="group" aria-label="Del av Tävling">${DELAR.map(([v, t]) => `<button type="button" data-g="tv-flik" data-v="${v}" aria-pressed="${flik === v}">${t}</button>`).join('')}</div><div class="tv-inne" data-tv-inne>${inne()}</div>`;
  // Ritar om det som syns: Tävling på Idag eller korten på Kropp/Screening. Utan entréanimation (bara ett byte av del får den).
  function rita(entre) {
    const el = $('[data-tv-inne]');
    if (el) { el.innerHTML = inne(); if (!entre) $$('.in', el).forEach((x) => x.classList.remove('in')); return; }
    $$('[data-tv-kort]').forEach((k) => { const oppen = $$('details', k).map((d) => d.open), n = document.createElement('div'); n.innerHTML = KORT[k.dataset.tvKort](); const ny = n.firstElementChild; ny.classList.remove('in');
      const nd = $$('details', ny); if (nd.length === oppen.length) nd.forEach((d, i) => { d.open = oppen[i]; }); k.replaceWith(ny); });
  }
  const jagKort = () => { const p = poangAlla(), L = listan(mandag(nuDag())); return `<button class="kort tryck tv-rad tv-ensam in" data-g="tv-till" data-v="lag" style="--i:2"><span class="tv-ik">${ik('stjarna')}</span><span class="tv-radtext"><b>${NIVA[nivaNu(p)][0]} · ${p} poäng</b><small>Plats ${L.findIndex((x) => x.du) + 1} av ${L.length} i veckans lagkamp</small></span>${ik('hoger')}</button>`; };

  /* ---- 06 Screening: golfkroppen (ur samma testvärden som Kropp), självtester och formuläret ---- */
  const I_SVINGEN = {
    brost: ['Baksvingen', 'Låter axlarna vrida utan att ländryggen får göra jobbet.', 'Ländrygg, främre axel, nacke', 'Vridningar på alla fyra, 2 × 8 per sida'],
    hoft: ['Nedsvingen och genomsvingen', 'Den främre höften vrids inåt med vikten på.', 'Ländrygg, främre höft', 'Höftrotation sittande, 2 × 10 per sida'],
    axlar: ['Baksvingen och avslutet', 'Den främre axeln går in framför kroppen och bromsar sedan klubban.', 'Främre axel', 'Utåtrotation med band, 2 × 12 per sida'],
    bal: ['Hela svingen', 'Bålen för över kraften från benen till klubban.', 'Ländrygg', 'Sidoplanka, 3 × 30 sekunder per sida'],
    grepp: ['Träffen', 'Greppet och underarmen tar emot stöten när klubban möter bollen.', 'Handled, golfarmbåge', 'Handledscurl med lätt vikt, 2 × 15 per sida'],
    balans: ['Genomsvingen', 'Vikten ska landa stilla på det främre benet.', 'Främre knä, fotled', 'Stå på ett ben, 3 × 30 sekunder per sida'] };
  const IKON = { brost: 'rorlighet', hoft: 'balans', axlar: 'rorlighet', bal: 'kropp', grepp: 'hantel', balans: 'balans' };
  const TON = { ok: 'Inom', gul: 'Strax under', rod: 'Följ upp' };
  const varst = (g) => (g.ton.v === 'rod' || g.ton.h === 'rod' ? 'rod' : g.ton.v === 'gul' || g.ton.h === 'gul' ? 'gul' : 'ok');
  function golfkropp() {
    const r = { rod: 0, gul: 1, ok: 2 }, x = BASLINJE.map((g) => { const [t, enh, v, h, b] = g.test[0], a = sista(v), c = sista(h); return { g, t, enh, a, c, b, sk: Math.round(Math.abs(a - c) / Math.max(a, c) * 100), ton: varst(g) }; }).sort((p, q) => r[p.ton] - r[q.ton] || q.sk - p.sk);
    const ok = x.filter((y) => y.ton === 'ok').length, f = x[0];
    return `<section class="kort tv-gk in" data-tv-kort="golfkropp" style="--i:5">${huvud('Förra testet · exempel', 'Din golfkropp', 'screen', 'ok')}
      <div class="tv-gk-summa"><div class="tv-segment" role="img" aria-label="${ok} av ${x.length} områden inom baslinjen">${x.map((y) => `<i data-ton="${y.ton}"></i>`).join('')}</div><p><b>${ok} av ${x.length}</b> områden ligger inom din baslinje.${f.ton === 'ok' ? '' : ` Börja med området <b>${f.g.namn.toLowerCase()}</b>, där det skiljer ${f.sk} % mellan sidorna.`}</p></div>
      <div class="tn-sk-lista">${x.map((y) => { const s = I_SVINGEN[y.g.k], mx = Math.max(y.a, y.c, y.b);
        return `<details class="tn-sk tv-gkrad" name="tv-gk"><summary><span class="tv-gkh"><span class="tv-ik">${ik(IKON[y.g.k])}</span><span class="tn-sk-namn"><b>${y.g.namn}</b><small>${e(y.t)}</small></span><span class="tv-status" data-ton="${y.ton}">${TON[y.ton]}</span></span>${ik('ner')}
          <span class="tv-hv">${[['V', y.a], ['H', y.c]].map(([k, v]) => `<span><em>${k}</em><i style="--v:${v / mx};--b:${y.b / mx}"></i><b class="tal">${tal(v)}${enhet(y.enh)}</b></span>`).join('')}</span></summary>
          <div class="tn-sk-inne"><dl><dt>I svingen</dt><dd><b>${s[0]}.</b> ${s[1]}</dd><dt>Skonar</dt><dd>${s[2]}</dd><dt>Träna</dt><dd>${s[3]}</dd><dt>Skillnad</dt><dd>${y.sk} % mellan vänster och höger</dd></dl><button class="knapp knapp-sek tn-sk-visa" data-g="grupp" data-k="${y.g.k}">${ik('trend')}Se utvecklingen</button></div></details>`; }).join('')}</div>
      ${fot('Det gula strecket är din egen baslinje. Golfare är ofta olika på sidorna, så en skillnad är något att följa – ingen diagnos.')}</section>`;
  }
  const TEST = [['balans', 'Balans på ett ben', 'balans', 'tid', 'Stå på ett ben med händerna på höfterna. Stoppa tiden när den andra foten rör golvet.', 60], ['planka', 'Sidoplanka', 'kropp', 'tid', 'Stöd på underarmen med rak kropp. Stoppa tiden när höften sjunker.', 90],
    ['rotation', 'Bröstryggens vridning', 'rorlighet', 'val', 'Sitt på en stol med klubban över axlarna. Vrid lugnt åt ena hållet och sedan åt det andra, med fötterna kvar i golvet.'], ['hoft', 'Höftens vridning', 'sko', 'val', 'Sitt på en stol med knäna ihop. För ut foten åt sidan, ett ben i taget, och jämför hur långt du når.']];
  const VAL = [['lika', 'Lika på båda'], ['v', 'Stelare vänster'], ['h', 'Stelare höger']];
  const senaste = (k) => S().test.filter((x) => x.k === k).sort((a, b) => b.ds.localeCompare(a.ds))[0];
  const testText = (k) => { const x = senaste(k); return !x ? 'Inte gjort än' : x.val ? VAL.find((v) => v[0] === x.val)[1] : `V ${x.v} s · H ${x.h} s`; };
  const sjalvtest = () => `<section class="kort in" data-tv-kort="sjalvtest" style="--i:6">${huvud('Hemma, utan utrustning', 'Testa dig själv', 'klocka', 'is')}<div class="tv-testrutor">${TEST.map(([k, n, i]) => `<button type="button" data-g="tv-test" data-v="${k}" ${senaste(k) ? 'data-klar' : ''}><span class="tv-ik">${ik(i)}</span><b>${n}</b><small>${testText(k)}</small></button>`).join('')}</div>${fot(`Dina egna värden. Varje test ger ${POANG.test} poäng en gång i veckan, oavsett resultat.`)}</section>`;
  let ur = null;
  function testArk(k) {
    const t = TEST.find((x) => x[0] === k) || TEST[0]; ur = { k: t[0], sida: 'v', v: null, h: null, gar: 0 };
    ark(`${arkTopp('Självtest', t[1], t[2])}<p class="tv-ingress">${t[4]}</p>
      ${t[3] === 'val' ? `<div class="tv-valrad">${VAL.map(([v, x]) => `<button type="button" class="knapp knapp-sek" data-g="tv-test-val" data-v="${v}">${x}</button>`).join('')}</div>`
        : `<div class="tv-chips tv-tva-chips" role="group" aria-label="Sida">${[['v', 'Vänster'], ['h', 'Höger']].map(([v, x]) => `<button type="button" data-g="tv-sida" data-v="${v}" aria-pressed="${v === 'v'}">${x} <b class="tal" data-tv-s="${v}"></b></button>`).join('')}</div>
        <div class="tv-ur"><b class="tal" data-tv-ur>0,0</b><small>sekunder · högst ${t[5]}</small></div><button class="knapp knapp-primar knapp-bred" data-g="tv-ur">Starta vänster</button>`}
      ${fot('Sluta om det gör ont. Ha något att hålla i nära dig när du testar balansen.')}`);
  }
  function sparaTest(x) { const t = S(); t.test = t.test.filter((y) => !(y.k === x.k && y.ds === nuDag())); t.test.push({ ...x, ds: nuDag() }); spara(); stangArk(); rita(); toast('Testet är sparat'); konfetti('50%', '30%'); }
  function urTick() { const u = ur; if (!u?.gar) return; const el = $('[data-tv-ur]'); if (!el?.isConnected || el.closest('[hidden]')) { u.gar = 0; return; }
    const s = (performance.now() - u.gar) / 1000, max = TEST.find((x) => x[0] === u.k)[5]; el.textContent = fmt(Math.min(s, max), 1); if (s >= max) return urStopp(max); requestAnimationFrame(urTick); }
  function urStopp(s) { const u = ur; u.gar = 0; u[u.sida] = Math.max(1, Math.round(s)); $(`[data-tv-s="${u.sida}"]`).textContent = `${u[u.sida]} s`;
    if (u.v && u.h) return sparaTest({ k: u.k, v: u.v, h: u.h });
    valjSida(u.v ? 'h' : 'v'); $('[data-tv-ur]').textContent = '0,0'; }
  function valjSida(s) { ur.sida = s; $$('[data-g="tv-sida"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === s)); $('[data-g="tv-ur"]').textContent = `Starta ${s === 'h' ? 'höger' : 'vänster'}`; }
  const FORM = [['hand', 'Vilket håll spelar du åt?', ['Höger', 'Vänster']], ['rundor', 'Hur många rundor spelar du i veckan?', ['0–1', '2–3', '4 eller fler']], ['bollar', 'Hur många bollar slår du i veckan?', ['Under 100', '100–300', 'Över 300']], ['transport', 'Hur tar du dig runt banan?', ['Bär bagen', 'Vagn', 'Golfbil']],
    ['varmer', 'Värmer du upp före första slaget?', ['Alltid', 'Ibland', 'Sällan']], ['ont', 'Får du ont av golfen?', ['Nej', 'Under rundan', 'Dagen efter']], ['skada', 'Har du missat spel på grund av besvär det senaste året?', ['Nej', 'Någon vecka', 'Längre']], ['gym', 'Hur ofta tränar du styrka?', ['Aldrig', '1 gång i veckan', '2 eller fler']]];
  const formN = () => FORM.filter(([k]) => S().form[k] != null).length;
  const formKort = () => { const n = formN(); return `<button class="kort tryck tv-rad tv-ensam in" data-tv-kort="formKort" style="--i:3" data-g="tv-form"><span class="tv-ik">${ik(n === FORM.length ? 'bock' : 'dokument')}</span><span class="tv-radtext"><b>Golfformuläret</b><small>${n === FORM.length ? 'Klart – tryck för att ändra' : `${n} av ${FORM.length} frågor besvarade`}</small><span class="tv-matare"><i style="--v:${n / FORM.length}"></i></span></span>${ik('hoger')}</button>`; };
  function formArk() { const f = S().form;
    ark(`${arkTopp('Inför screeningen', 'Golfformuläret', 'dokument')}<div class="tv-matrad"><span>Sparas när du trycker</span><span class="tal" data-tv-fn>${formN()} av ${FORM.length}</span></div>
      <div class="tv-form">${FORM.map(([k, q, o], i) => `<fieldset><legend>${i + 1}. ${q}</legend><div>${o.map((x, n) => `<button type="button" data-g="tv-svar" data-k="${k}" data-v="${n}" aria-pressed="${f[k] === n}">${x}</button>`).join('')}</div></fieldset>`).join('')}</div>
      ${fot('Prototyp: svaren stannar i den här webbläsaren och skickas ingenstans.', 'las')}<div class="ark-knappar"><button class="knapp knapp-primar knapp-bred" data-stang-ark>Klar</button></div>`); }

  /* ---- 07 skadorna, svingräknaren och vägen tillbaka ---- */
  const SKADA_MER = { // [grupp, del av svingen, testvärde i BASLINJE, övningar]
    landrygg: ['rygg', ['Baksving', 'Nedsving', 'Genomsving'], 'brost', [['Katt och ko', '10 lugna gånger'], ['Sidoplanka', '3 × 30 sekunder per sida'], ['Höftlyft', '2 × 12']]],
    'handled-v': ['arm', ['Träff'], 'grepp', [['Handledscurl, lätt vikt', '2 × 15'], ['Underarmsstretch', '30 sekunder per sida'], ['Krama en mjuk boll', '15 gånger per hand']]],
    'armbage-h': ['arm', ['Träff'], 'grepp', [['Långsam sänkning av handleden', '3 × 12, lätt vikt'], ['Underarmsvridning med klubba', '2 × 10'], ['Underarmsstretch', '30 sekunder per sida']]],
    'axel-v': ['arm', ['Baksving', 'Genomsving'], 'axlar', [['Utåtrotation med band', '2 × 12 per sida'], ['Väggänglar', '10 gånger'], ['Rodd med band', '2 × 12']]],
    'hoft-v': ['ben', ['Nedsving', 'Genomsving'], 'hoft', [['Höftböjarstretch', '30 sekunder per sida'], ['Musslan', '2 × 12 per sida'], ['Höftrotation sittande', '10 per sida']]],
    'kna-v': ['ben', ['Genomsving'], 'balans', [['Knäböj till stol', '2 × 10'], ['Balans på ett ben', '3 × 30 sekunder'], ['Steg upp på låda', '2 × 8 per sida']]],
    nacke: ['rygg', ['Baksving', 'Putt'], 'brost', [['Nackrotation', '5 lugna åt varje håll'], ['Haka in', '10 gånger'], ['Bröstryggsvridning', '8 per sida']]],
    'fotled-v': ['ben', ['Genomsving', 'Gång'], 'balans', [['Tåhävningar', '2 × 12'], ['Balans på ett ben', '3 × 30 sekunder'], ['Vadstretch mot vägg', '30 sekunder per sida']]] };
  let skadeF = 'alla';
  function skador(lage) {
    const s = st(), bas = (id) => id.replace(/-[vh]$/, ''), ont = (id) => (s.profil.ont || []).find((z) => bas(z.id) === bas(id)), ds = nuDag();
    const lista = A.SKADOR.filter(([id]) => skadeF === 'alla' || SKADA_MER[id][0] === skadeF).sort((a, b) => (ont(b[0])?.niva || 0) - (ont(a[0])?.niva || 0));
    return `<section class="kort tn-skador in" data-tv-kort="${lage === 'test' ? 'skadorTest' : 'skador'}" style="--i:8">${huvud(lage === 'test' ? 'Det här tittar testerna efter' : 'Förebygg och känn igen', 'Vanliga skador i golf', 'plaster', 'gul')}
      <div class="tv-chips tv-fyra-chips" role="group" aria-label="Kroppsdel">${[['alla', 'Alla'], ['rygg', 'Rygg'], ['arm', 'Arm'], ['ben', 'Ben']].map(([v, t]) => `<button type="button" data-g="tv-skadef" data-v="${v}" aria-pressed="${skadeF === v}">${t}</button>`).join('')}</div>
      <div class="tn-sk-lista">${lista.map(([id, namn, var_, vad, varfor, skydd, test]) => { const o = ont(id), [, fas, bk, ov] = SKADA_MER[id], [tn, enh, v, h] = BASLINJE.find((x) => x.k === bk).test[0];
        return `<details class="tn-sk" name="tv-sk"><summary><span class="tn-sk-namn"><b>${e(namn)}</b><small>${o ? `<em data-ton="${o.niva >= 7 ? 'rod' : 'gul'}">Du har ont här · ${o.niva}/10</em>` : e(lage === 'test' ? `Test: ${test}` : var_)}</small></span>${ik('ner')}</summary><div class="tn-sk-inne"><p>${e(vad)}</p>
          <div class="tv-faser">${fas.map((f) => `<span>${f}</span>`).join('')}</div><dl><dt>Vanlig orsak</dt><dd>${e(varfor)}</dd><dt>Förebygg</dt><dd>${e(skydd)}</dd><dt>Ditt test</dt><dd>${e(tn)}: V ${tal(sista(v))}${enhet(enh)}, H ${tal(sista(h))}${enhet(enh)} (exempel)</dd></dl>
          <b class="tv-mini">Förebyggande övningar</b><ul class="pl-gor tv-ovl">${ov.map(([t, x]) => `<li><button class="pl-bock" data-g="pl-bock" data-k="${e(t)}" aria-pressed="${!!(s.planKlar || {})[ds + t]}" aria-label="${e(t)} klar idag">${ik('bock')}</button><span><b>${e(t)}</b><small>${e(x)}</small></span></li>`).join('')}</ul>
          ${lage === 'test' ? '' : `<div class="tv-knappar"><button class="knapp knapp-sek" data-g="ls-visa" data-id="${o ? o.id : id}">${ik('kropp')}Visa</button><button class="knapp knapp-sek" data-g="zon" data-id="${o ? o.id : id}">${o ? 'Uppdatera' : 'Jag har ont här'}</button></div>`}</div></details>`; }).join('')}</div>
      <details class="tv-mer tv-vard"><summary>${ik('varning')}När ska du söka vård?${ik('ner')}</summary><ul><li>Domningar, stickningar eller svaghet i arm eller ben</li><li>Svullnad, rodnad eller värme i en led</li><li>Smärta som väcker dig på natten</li><li>Besvär som inte är bättre efter två veckor</li></ul><p><b>Ring 112</b> om ryggsmärtan kommer ihop med att du inte kan kissa, tappar känseln i underlivet eller plötsligt blir svag i benen.</p></details>
      ${fot('Allmän bild för en högerhänt spelare – ingen diagnos. Fråga landslagets medicinska team eller ring 1177. Vid akut fara: 112.')}</section>`;
  }
  const SVEX = [0, 0, 80, 60, 110, 0, 90]; // exempel per veckodag (sön–lör) för dagar utan egen räkning
  const svDag = (ds) => S().svingar[ds] ?? (ds === nuDag() ? 0 : SVEX[mitt(ds).getDay()]);
  function svingar() {
    const ds = nuDag(), sju = Array.from({ length: 7 }, (_, i) => plus(ds, i - 6)), v = sju.map(svDag), nu = v.reduce((a, b) => a + b, 0), f = Array.from({ length: 7 }, (_, i) => svDag(plus(ds, i - 13))).reduce((a, b) => a + b, 0), mx = Math.max(...v, 40), okn = f ? Math.round((nu / f - 1) * 100) : 0;
    return `<section class="kort in" data-tv-kort="svingar" style="--i:8">${huvud('Belastning på rygg och händer', 'Svingräknaren', 'boll', 'ok')}<div class="tv-sv-rad"><div><b class="tal">${svDag(ds)}</b><small>fulla svingar idag</small></div><div><b class="tal">${nu}</b><small>senaste 7 dagarna</small></div></div>
      <div class="tv-staplar" role="img" aria-label="Svingar per dag: ${v.join(', ')}">${v.map((x, i) => `<span ${i === 6 ? 'data-idag' : ''}><i style="--h:${x / mx}"></i><small>${mitt(sju[i]).toLocaleDateString('sv-SE', { weekday: 'short' }).slice(0, 2)}</small></span>`).join('')}</div>
      <p class="tv-lage" data-ton="${okn > 30 ? 'gul' : 'ok'}">${okn > 30 ? `${okn} % fler än veckan före. Byt en hink mot närspel eller putt.` : okn > 0 ? `${okn} % fler än veckan före – en lugn ökning.` : okn === 0 ? 'Lika många som veckan före.' : `${-okn} % färre än veckan före.`}</p>
      <div class="tv-svknappar">${[['-10', '−10'], ['10', '+10'], ['25', '+25'], ['50', '+50']].map(([n, t]) => `<button type="button" class="knapp knapp-sek" data-g="tv-sving" data-v="${n}">${t}</button>`).join('')}</div>
      ${fot('Dagar du inte räknat visar exempelvärden. Gränsen på 30 % är appens tumregel. Svingar ger inga poäng.')}</section>`;
  }
  const VAGEN = [['Putt', 'Puttning 15 minuter, böj i knä och höft'], ['Närspel', 'Korta chippar och pitchar, högst 30 bollar'], ['Halva svingar', 'Korta järn på halv fart, högst 30 bollar'], ['Fulla järn', 'Öka till full sving med järn, vila mellan bollarna'], ['Träklubbor och driver', 'Några få fulla slag i taget'], ['9 hål', 'Spela med vagn eller golfbil'], ['18 hål', 'Tillbaka i fullt spel']];
  function tillbaka() {
    const n = klamp(S().spel, 0, 6), ont = (st().profil.ont || []).some((z) => z.niva >= 4);
    return `<section class="kort in" data-tv-kort="tillbaka" style="--i:9">${huvud(ont ? 'Du har markerat ont' : 'Efter ett uppehåll', 'Tillbaka till spel', 'uppdatera', 'is')}<div class="tv-vag" role="img" aria-label="Steg ${n + 1} av 7">${VAGEN.map((_, i) => `<i ${i < n ? 'data-klar' : i === n ? 'data-nu' : ''}>${i < n ? ik('bock') : i + 1}</i>`).join('')}</div>
      <div class="tv-vagnu"><small>Steg ${n + 1} av 7</small><b>${VAGEN[n][0]}</b><p>${VAGEN[n][1]}</p></div><div class="tv-knappar"><button class="knapp knapp-sek" data-g="tv-steg" data-v="-1" ${n ? '' : 'disabled'}>Ett steg bakåt</button><button class="knapp knapp-primar" data-g="tv-steg" data-v="1" ${n < 6 ? '' : 'disabled'}>Det kändes bra</button></div>
      ${fot('Gå vidare först när steget känns bra även dagen efter. Allmän trappa – har du en skada är det din fysioterapeut som bestämmer takten.')}</section>`;
  }
  const varmKort = () => { const n = (S().varm[nuDag()] || []).length, k = n >= VARM.length; return `<button class="kort tryck tv-rad tv-ensam in" data-tv-kort="varmKort" data-g="tv-varm" ${k ? 'data-klar' : ''} style="--i:7"><span class="tv-ik">${ik(k ? 'bock' : 'rorlighet')}</span><span class="tv-radtext"><b>Golfuppvärmning</b><small>${k ? 'Klar idag' : `${VARM.length} övningar före rundan · ${n} klara`}</small></span><span class="tv-plus tal">${k ? 'Klart' : `+${POANG.varm}`}</span></button>`; };
  const KORT = { golfkropp, sjalvtest, formKort, skador: () => skador('kropp'), skadorTest: () => skador('test'), svingar, tillbaka, varmKort };

  /* ---- 08 händelser ---- */
  const valj = (b) => $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', x === b));
  const ritaFokus = (g, v) => { rita(); $(`[data-g="${g}"][data-v="${v}"]`)?.focus({ preventScroll: true }); };
  const G = {
    'tv-flik': (b) => { const rad = b.matches('.tv-lgrad'); flik = b.dataset.v; $$('.tv-delar button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === flik)); rita(true);
      if (rad) { $('.tv-delar').scrollIntoView({ block: 'center' }); $('.tv-delar [aria-pressed="true"]').focus({ preventScroll: true }); } },
    'tv-filter': (b) => { filter = b.dataset.v; ritaFokus('tv-filter', filter); },
    'tv-topp': (b) => { topp = b.dataset.v; valj(b); $('[data-tv-topp]').innerHTML = toppHtml(); },
    'tv-till': (b) => { flik = b.dataset.v || 'tavlingar'; stangArk(); A.tillTavling(); },
    'tv-oppna': (b) => tavlingArk(b.dataset.id), 'tv-ny': () => nyArk(), 'tv-resultat': (b) => resultatArk(b.dataset.id),
    'tv-forb': (b) => { const f = (S().forb[b.dataset.id] ||= {}), k = b.dataset.k; if (f[k]) delete f[k]; else f[k] = nuDag(); spara(); b.setAttribute('aria-pressed', !!f[k]);
      const n = forbKlara(b.dataset.id); $('[data-tv-fk]').textContent = `${n} av ${FORBERED.length}`; if (f[k]) toast(n === FORBERED.length ? 'Du är redo för tävlingen' : `+${POANG.forb} poäng`); rita(); },
    'tv-folj': (b) => { const t = S(), id = b.dataset.id, i = t.folj.indexOf(id); if (i >= 0) t.folj.splice(i, 1); else t.folj.push(id); spara(); b.textContent = i < 0 ? 'Sluta följa' : 'Följ tävlingen'; toast(i < 0 ? 'Du följer tävlingen' : 'Du följer den inte längre'); rita(); },
    'tv-bort': (b) => { if (b.dataset.saker !== '1') { b.dataset.saker = '1'; b.textContent = 'Ta bort på riktigt?'; return; }
      const t = S(); t.egna = t.egna.filter((y) => y.id !== b.dataset.id); delete t.forb[b.dataset.id]; spara(); stangArk(); rita(); toast('Tävlingen är borttagen'); },
    'tv-ny-spara': () => { const namn = $('[data-tv-namn]').value.trim(), fran = $('[data-tv-fran]').value, till = $('[data-tv-till]').value || fran, ok = /^20\d\d-\d\d-\d\d$/;
      if (!namn) { $('[data-tv-namn]').focus(); return toast('Skriv tävlingens namn'); }
      if (!ok.test(fran) || !ok.test(till) || till < fran) return toast('Kontrollera datumen');
      S().egna.push({ id: `egen-${Date.now()}`, namn, fran, till, plats: $('[data-tv-plats]').value.trim() }); spara(); stangArk(); rita(); toast('Tävlingen ligger i kalendern'); },
    'tv-res-spara': (b) => { const t = alla().find((x) => x.id === b.dataset.id), par = +$('[data-tv-par]').value, slag = $$('[data-tv-slag]').map((x) => x.value).filter(Boolean).map(Number), ok = (x, a, z) => Number.isInteger(x) && x >= a && x <= z;
      if (!ok(par, 27, 80)) return toast('Kontrollera banans par');
      if (!slag.length || slag.some((x) => !ok(x, 27, 150))) return toast('Fyll i minst en runda, 27–150 slag');
      const s = S(); s.res = s.res.filter((r) => r.tid !== t.id); s.res.push({ tid: t.id, namn: t.namn, datum: t.fran, par, slag }); spara(); stangArk(); rita(); toast('Resultatet är sparat'); konfetti('50%', '30%'); },
    'tv-ics': (b) => { const t = alla().find((x) => x.id === b.dataset.id), r = (x) => String(x).replace(/([\\;,])/g, '\\$1'), d = (x) => x.replace(/-/g, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Uperformance//Golf//SV', 'BEGIN:VEVENT', `UID:${t.id}@uperformance`, `DTSTAMP:${d(nuDag())}T000000Z`, `DTSTART;VALUE=DATE:${d(t.fran)}`, `DTEND;VALUE=DATE:${d(plus(t.till, 1))}`, `SUMMARY:${r(t.namn)}`, `LOCATION:${r(t.plats || '')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'golftavling.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Kalenderfilen är skapad'); },
    'tv-dold': (b) => { const t = S(); t.dold = !t.dold; spara(); b.setAttribute('aria-checked', !t.dold); $('.vaxel', b).setAttribute('aria-checked', !t.dold); $('[data-tv-topp]').innerHTML = toppHtml(); toast(t.dold ? 'Du är dold för laget' : 'Laget ser dig på listan'); },
    'tv-utmana': () => utmanaArk(),
    'tv-rival': (b) => { S().rival = +b.dataset.v; spara(); stangArk(); rita(); toast(`Duellen mot ${KAMRATER[+b.dataset.v][0]} är igång`); },
    'tv-varm': () => varmArk(),
    'tv-varm-bock': (b) => { const ds = nuDag(), t = S(), k = b.dataset.k, v = (t.varm[ds] ||= []), i = v.indexOf(k); if (i >= 0) v.splice(i, 1); else v.push(k); spara(); b.setAttribute('aria-pressed', i < 0); $('[data-tv-vm]').style.setProperty('--v', v.length / VARM.length);
      if (i < 0 && v.length === VARM.length) { toast(`Uppvärmd · +${POANG.varm} poäng`); konfetti('50%', '30%'); } rita(); },
    'tv-test': (b) => testArk(b.dataset.v), 'tv-test-val': (b) => sparaTest({ k: ur.k, val: b.dataset.v }),
    'tv-sida': (b) => { if (!ur.gar) valjSida(b.dataset.v); },
    'tv-ur': (b) => { if (ur.gar) { const s = (performance.now() - ur.gar) / 1000; return s < .5 ? undefined : urStopp(s); } ur.gar = performance.now(); b.textContent = 'Stoppa'; requestAnimationFrame(urTick); },
    'tv-form': () => formArk(),
    'tv-svar': (b) => { const t = S(); t.form[b.dataset.k] = +b.dataset.v; valj(b); const n = formN(); $('[data-tv-fn]').textContent = `${n} av ${FORM.length}`;
      if (n === FORM.length && !t.formDs) { t.formDs = nuDag(); toast(`Formuläret är klart · +${POANG.form} poäng`); konfetti('50%', '30%'); } spara(); rita(); },
    'tv-skadef': (b) => { skadeF = b.dataset.v; ritaFokus('tv-skadef', skadeF); },
    'tv-sving': (b) => { const t = S(), ds = nuDag(); t.svingar[ds] = klamp((t.svingar[ds] || 0) + +b.dataset.v, 0, 999); spara(); ritaFokus('tv-sving', b.dataset.v); },
    'tv-steg': (b) => { S().spel = klamp(S().spel + +b.dataset.v, 0, 6); spara(); ritaFokus('tv-steg', b.dataset.v); toast(`Steg ${S().spel + 1}: ${VAGEN[S().spel][0]}`); },
  };
  return { vy, G, KORT, jagKort, nasta, kvar };
};

/* Mall 2 · Kroppskartan.
   En egen kroppssiluett i linjestil (sedd framifrån: personens höger till vänster i bild, som InBody-rapporten). Höger- och
   vänstervärdena står i kort på var sin sida och pekar ut sin led med en linje: axel, arm, höft, hand, ben, knä, underben och fotled.
   Tydliga sidoskillnader markeras (teal) på mittlinjen och i korten; hållningens axel- och höftfall ritas som lutande linjer.
   Det som inte har en sida står i raden under kartan och i spalterna längst ned. */
(function () {
  'use strict';
  const R = window.UPRapport;
  const B = R.block;

  // kartans mått (papperets pixlar): kolumnerna, kroppen och korten i fasta fack så att linjerna alltid träffar
  const G = { b: 746, sida: 232, gap: 20, fackGap: 5 };
  G.mitt = G.b - 2 * G.sida - 2 * G.gap; // 242

  function rader(rows) { return rows.filter(Boolean).map((r) => `<div class="m2-r"><span>${r[0]}</span><span>${r[1]}</span></div>`).join(''); }

  function karta(K) {
    const h = K.h; const a = K.a;
    const reps = Array.isArray(h('kinetikiq.reps')) ? h('kinetikiq.reps') : [];
    const anSida = (p) => (p ? p : '');
    const asymFor = (re) => a.asym.filter((x) => re.test(x.namn));
    const tydlig = (re) => asymFor(re).some((x) => x.tydlig);
    const svag = (pH, pV) => { const vh = h(pH), vv = h(pV); return R.arTal(vh) && R.arTal(vv) && vh !== vv ? (vh < vv ? 'H' : 'V') : ''; };
    const T = (p, o = {}) => K.t(p, o);
    const g = (p, ar, o = {}) => (ar ? K.t(p, Object.assign({ kl: 'markerad-tal' }, o)) : K.t(p, o));
    const ant = (i) => `vald.antropometri.sidor.${i}`;
    const antIdx = (namn) => (h('vald.antropometri.sidor') || []).findIndex((r) => r.namn === namn);
    // två antropometrimått på samma rad (t.ex. över- och underarm)
    const antPar = (namn, n1, n2, sida, V) => { const i = antIdx(n1), j = antIdx(n2); if (i < 0 || j < 0) return null; const v = (k) => `${K.t(`${ant(k)}.${sida}`, { dec: 1, enh: 'cm' })}${V ? ` <span class="m2-d">Δ ${K.t(`${ant(k)}.asym`, { enh: '%' })}</span>` : ''}`; return [`${K.sv(`${ant(i)}.namn`) || R.esc(n1)} · ${K.sv(`${ant(j)}.namn`, { lower: true }) || R.esc(n2)}`, `${v(i)} · ${v(j)}`]; };
    const antRad = (namn, sida, o = {}) => { const i = antIdx(namn); if (i < 0) return null; return [K.sv(`${ant(i)}.namn`), `${K.t(`${ant(i)}.${sida}`, { dec: 1, enh: 'cm' })}${o.asym ? ` <span class="m2-d">Δ ${K.t(`${ant(i)}.asym`, { enh: '%' })}</span>` : ''}`]; };
    const sq = (namn) => (h('vald.squat.sidor') || []).findIndex((r) => r.namn === namn);
    const iHoft = sq('Höftflexion i botten'), iFot = sq('Fotledens dorsalflexion i botten'), iKna = sq('Knäflexion (snitt)');
    const sv = { fot: svag('up.fotDorsiflex.hoger.v', 'up.fotDorsiflex.vanster.v'), vfot: iFot >= 0 ? svag(`vald.squat.sidor.${iFot}.hoger`, `vald.squat.sidor.${iFot}.vanster`) : '', hoft: iHoft >= 0 ? svag(`vald.squat.sidor.${iHoft}.hoger`, `vald.squat.sidor.${iHoft}.vanster`) : '' };
    const fotT = tydlig(/fotled/i), hoftT = tydlig(/höft/i);
    // axel- och höftfallet står i kortet på den sida som källan anger ("vänster"/"höger"); utan sida på vänster sida
    const fallSida = (p) => { const t = String(h(p) || '').trim().toLowerCase(); return /^h/.test(t) ? 'H' : 'V'; };
    const visaFall = (k, S) => R.arTal(h(`vald.hallning.${k}.v`)) && fallSida(`vald.hallning.${k}.sida`) === S;
    const fallRad = (k) => [`${K.sv(`vald.hallning.${k}.namn`)}`, `${K.t(`vald.hallning.${k}.v`, { dec: 1, enh: 'cm' })}${h(`vald.hallning.${k}.sida`) ? ` <span class="dim">${K.s(`vald.hallning.${k}.sida`)}</span>` : ''}`];

    // korten per sida och fack (axel, arm, höft, hand, ben, knä, underben, fot)
    const sidaKort = (S) => {
      const s = S === 'H' ? 'hoger' : 'vanster'; const V = S === 'V';
      const seg = V ? 'vArm' : 'hArm', segB = V ? 'vBen' : 'hBen';
      return [
        { led: 'axel', titel: 'Axel', kalla: 'UP-test · VALD', rows: [
          ['Axelpress', `${T(`up.axelpress.${s}.kg`, { enh: 'kg' })} · ${T(`up.axelpress.${s}.perKg`, { dec: 2 })}<span class="dim">/kg</span>${K.b(`up.axelpress.${s}.betyg`)}`],
          ['Golv till axelhöjd', T(`up.hallning.golvTillAxel.${s}`, { enh: 'cm' })],
          visaFall('axelfall', S) ? fallRad('axelfall') : null] },
        { led: 'armbage', titel: 'Arm', kalla: 'InBody · VALD', rows: [
          [`InBody ${K.s(`inbody.segment.${seg}.bokstav`, { kl: 'm2-bokstav' })} ${K.sv(`inbody.segment.${seg}.namn`, { lower: true })}`, T(`inbody.segment.${seg}.v`, { enh: 'kg' })],
          antRad('Armlängd', s, { asym: V }), antPar('Överarm · underarm', 'Överarm', 'Underarm', s, V)] },
        { led: 'hoft', titel: 'Höft', kalla: 'UP · VALD · Kinetikiq', guld: hoftT, rows: [
          [`${K.sv('up.squat.hoftflexion.namn') || 'Höftflexion'} squat`, `${T(`up.squat.hoftflexion.${s}.v`, { enh: '°' })}${K.b(`up.squat.hoftflexion.${s}.betyg`)}`],
          iHoft >= 0 ? [K.sv(`vald.squat.sidor.${iHoft}.namn`), g(`vald.squat.sidor.${iHoft}.${s}`, sv.hoft === S, { enh: '°' })] : null,
          reps.length ? [`Kinetikiq ROM rep ${reps.map((_, i) => i + 1).join(' · ')}`, reps.map((_, i) => T(`kinetikiq.reps.${i}.rom${S}`, { enh: i === reps.length - 1 ? '°' : '' })).join(' · ')] : null,
          ['Golv till höfthöjd', T(`up.hallning.golvTillHoft.${s}`, { enh: 'cm' })],
          visaFall('hoftfall', S) ? fallRad('hoftfall') : null] },
        { led: 'hand', titel: 'Hand', kalla: 'UP-test · VALD', rows: [
          ['Handstyrka', T(`up.handstyrka.${s}`, { dec: 1, enh: 'kg' })], antRad('Hand', s, { asym: V })] },
        { led: 'ben', titel: 'Ben', kalla: 'InBody · VALD', rows: [
          [`InBody ${K.s(`inbody.segment.${segB}.bokstav`, { kl: 'm2-bokstav' })} ${K.sv(`inbody.segment.${segB}.namn`, { lower: true })}`, T(`inbody.segment.${segB}.v`, { enh: 'kg' })],
          antPar('Benlängd · lår', 'Benlängd', 'Lår', s, V)] },
        { led: 'kna', titel: 'Knä och underben', kalla: 'UP-test · VALD', rows: [
          [`${K.sv('up.squat.knaflexion.namn') || 'Knäflexion'} squat`, `${T(`up.squat.knaflexion.${s}.v`, { enh: '°' })}${K.b(`up.squat.knaflexion.${s}.betyg`)}`],
          [`${iKna >= 0 ? K.sv(`vald.squat.sidor.${iKna}.namn`) : 'Knäflexion (snitt)'} · max`, `${iKna >= 0 ? T(`vald.squat.sidor.${iKna}.${s}`, { enh: '°' }) : '–'} · ${T(`vald.squat.knaflexionMax.${s}`, { enh: '°' })}`],
          antRad('Underben', s, { asym: V })] },
        { led: 'fot', titel: 'Fotled och fot', kalla: 'UP-test · VALD', guld: fotT, rows: [
          [K.sv('up.fotDorsiflex.namn'), `${g(`up.fotDorsiflex.${s}.v`, sv.fot === S, { enh: '°' })}${K.b(`up.fotDorsiflex.${s}.betyg`)}`],
          iFot >= 0 ? [K.sv(`vald.squat.sidor.${iFot}.namn`), g(`vald.squat.sidor.${iFot}.${s}`, sv.vfot === S, { enh: '°' })] : null,
          antRad('Fot', s, { asym: V })] },
      ];
    };
    // ledernas punkter på kroppen (personens höger = x < 100)
    // benens punkter sitter på benets ytterkant (mätt mot konturen) – linjen når dem utan att gå in över kroppen (2026-12-14)
    // 2026-12-14 (användaren: "lägg in våran avatar från appen istället, den är snyggare"): hälsoappens 3D-kropp som bild
    // (grafik/kropp-avatar.png, byggd av generator/avatar.mjs). Ramen är samma 440 enheter hög som den ritade figuren, bredden
    // följer bildens proportioner (armarna står lite ut) och mitten ligger på x = 100. Lederna kommer ur avatarens egna punkter.
    const A = window.UPAvatar && window.UPAvatar.punkter ? window.UPAvatar : null;
    const AB = A ? (440 * A.b) / A.h : 200, AX0 = 100 - AB / 2;
    const avPkt = (id) => { const p = A.punkter[id]; return [AX0 + (p[0] / A.h) * 440, (p[1] / A.h) * 440]; };
    // benens punkter på benets utsida (konturen på ledens höjd), en bit in – linjen slutar vid kanten i stället för att korsa benet
    const avKant = (id, yPx) => {
      const p = A.punkter[id]; const y = yPx != null ? yPx : p[1];
      const rad = Object.keys(A.kant).map(Number).reduce((b, r) => (Math.abs(r - y) < Math.abs(b - y) ? r : b), 0);
      const par = (A.kant[rad] || []).find((q) => q[0] <= p[0] && p[0] <= q[1]);
      const x = par ? par[1] - 7 : p[0];
      return [AX0 + (x / A.h) * 440, (y / A.h) * 440];
    };
    const LED = A ? {
      axel: avPkt('axel-v'), armbage: avPkt('armbage-v'), hand: avPkt('handled-v'), hoft: avPkt('hoft-v'),
      ben: avKant('lar-v'), kna: avKant('kna-v'), underben: avKant('vad-v', (A.punkter['kna-v'][1] + A.punkter['fotled-v'][1]) / 2), fot: avKant('fotled-v'),
    } : { axel: R.LEDER.axel, armbage: R.LEDER.armbage, hoft: [131, 214], hand: R.LEDER.hand, ben: [128, 268], kna: [124, 316], underben: [126, 362], fot: [118, 400] };
    const kort = (lista, S) => lista.map((k, i) => `<div class="m2-kort ${K.an()}" data-sida="${S}"${k.guld ? ' data-markerad' : ''} style="grid-row:${i + 1}"><div class="m2-kort-topp"><b>${k.titel}</b>${K.kalla(k.kalla)}</div>${rader(k.rows)}</div>`).join('');
    const H = sidaKort('H'), V = sidaKort('V');
    // facken: lika höga på båda sidor, höjden efter antalet rader – kartans höjd och kroppens skala följer
    const fack = H.map((k, i) => 15 + Math.max(k.rows.filter(Boolean).length, V[i].rows.filter(Boolean).length) * 10.4 + 6);
    const mitt = []; fack.reduce((y, f) => { mitt.push(y + f / 2); return y + f + G.fackGap; }, 0);
    const hojd = fack.reduce((s, f) => s + f, 0) + (fack.length - 1) * G.fackGap;
    const s = (hojd - 6) / 440, kb = 200 * s, kx = G.sida + G.gap + (G.mitt - kb) / 2, ky = 3;
    const px = (x, y) => [kx + x * s, ky + y * s];
    const rader2 = fack.map((f) => f.toFixed(2) + 'px').join(' ');
    // linjer från kortens kant till leden
    let linjer = '', leder = '';
    const linje = (i, S, ledNamn, guld) => {
      const [lx, ly] = LED[ledNamn]; const x = S === 'H' ? 200 - lx : lx; const [jx, jy] = px(x, ly);
      const yk = mitt[i]; const xk = S === 'H' ? G.sida : G.b - G.sida;
      const xs = S === 'H' ? xk + 7 : xk - 7;
      // linjen: kort bit ut från kortet, snett i den tomma ytan till en ränna utanför armarna, sedan vågrätt in på ledens höjd
      // rännan: med avataren strax utanför händerna (armarna står ut), annars som förut
      const [gx] = px(A ? (S === 'H' ? AX0 - 3 : 200 - AX0 + 3) : S === 'H' ? 12 : 188, ly);
      const l = `<path d="M${xk.toFixed(1)},${yk.toFixed(1)} H${xs.toFixed(1)} L${gx.toFixed(1)},${jy.toFixed(1)} H${jx.toFixed(1)}" class="m2-linje"${guld ? ' data-markerad' : ''}/>`;
      const c = `<circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="3.6" class="m2-led"${guld ? ' data-markerad' : ''}/>`;
      // med avataren går linjerna bakom kroppen (de slutar vid konturen) och prickarna ligger ovanpå
      if (A) { linjer += l; leder += c; } else linjer += l + c;
    };
    H.forEach((k, i) => linje(i, 'H', k.led, k.guld)); V.forEach((k, i) => linje(i, 'V', k.led, k.guld));

    // hållningen: axel- och höftfallet som lutande linjer (fallet förstärkt för att synas, värdet står i kortet)
    // sidan som är lägre ritas lägre: personens vänster = till höger i bilden. Utan angiven sida ritas bara referenslinjen.
    const fall = (k, y, bredd) => {
      const cm = h(`vald.hallning.${k}.v`); if (!R.arTal(cm)) return '';
      const t = String(h(`vald.hallning.${k}.sida`) || '').trim().toLowerCase(); const ner = /^v/.test(t) ? 1 : /^h/.test(t) ? -1 : 0;
      const d = Math.min(7, 1.6 + Math.abs(cm) * 2.2) * ner; const [x0, y0] = px(100 - bredd, y); const [x1] = px(100 + bredd, y);
      return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y0.toFixed(1)}" class="m2-ref"/>${ner ? `<line x1="${x0.toFixed(1)}" y1="${(y0 - d / 2).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(y0 + d / 2).toFixed(1)}" class="m2-fall"/>` : ''}`;
    };
    // 2026-12-14: strecken över axlarna och bäckenet ritas inte längre (användaren: såg ut som fel och skar genom kroppen) – axel- och höftfallet står i korten
    const fallSvg = ''; void fall;

    // asymmetrierna på mittlinjen
    const chip = (y, html, guld) => { const [, py] = px(100, y); return `<div class="m2-chip${guld ? ' m2-chip-markerad' : ''}" style="top:${py.toFixed(1)}px">${html}</div>`; };
    const lsi = a.asym.find((x) => x.lsi);
    const chips = [
      chip(64, `${K.sv('vald.hallning.nackflexion.namn')} ${K.t('vald.hallning.nackflexion.v', { enh: '°' })}`),
      R.arTal(K.h('up.axelpress.lsi.v')) ? chip(104, `LSI ${K.t('up.axelpress.lsi.v', { enh: '%', fkk: 'up.axelpress.lsi.text', fkt: 'LSI' })}`, lsi && lsi.tydlig) : '',
      chip(146, `${K.s('inbody.segment.bal.bokstav', { kl: 'm2-bokstav' })} ${K.s('inbody.segment.bal.namn')} ${K.t('inbody.segment.bal.v', { enh: 'kg' })}`),
      chip(184, `Bäcken ${K.t('up.hallning.backenlutning.v', { enh: '°' })} · ${K.t('vald.hallning.backenFram.v', { enh: '°' })}`),
      // höften och knät: bara de delar som finns (VALD:s asymmetri, Kinetikiqs repetitioner, knäflexionens max)
      (() => { const d = [iHoft >= 0 && R.arTal(h(`vald.squat.sidor.${iHoft}.asym`)) ? K.t(`vald.squat.sidor.${iHoft}.asym`, { enh: '%' }) : ''].concat(reps.map((_, i) => (h(`kinetikiq.reps.${i}.asym`) ? K.s(`kinetikiq.reps.${i}.asym`) : ''))).filter(Boolean); return d.length ? chip(231, `Δ ${d.join(' · ')}`, hoftT) : ''; })(),
      (() => { const maxP = R.talIText(h('vald.squat.knaflexionMax.text'))[0]; const d = [iKna >= 0 && R.arTal(h(`vald.squat.sidor.${iKna}.asym`)) ? K.t(`vald.squat.sidor.${iKna}.asym`, { enh: '%' }) : '', R.arTal(maxP) ? `max ${R.tal(maxP)} %` : ''].filter(Boolean); return d.length ? chip(292, `Δ ${d.join(' · ')}`) : ''; })(),
      // fotleden: VALD:s asymmetri och UP-testets skillnad i grader (bara när båda sidorna är mätta – a.diff ur asymmetrilistan)
      (() => { const up = a.asym.find((x) => x.diff != null && /fotled/i.test(x.namn)); const vald = iFot >= 0 && R.arTal(h(`vald.squat.sidor.${iFot}.asym`)); if (!up && !vald) return ''; return chip(382, [vald ? `Δ ${K.t(`vald.squat.sidor.${iFot}.asym`, { enh: '%' })} VALD` : '', up ? `${R.tal(Math.round(up.diff * 10) / 10)}° UP` : ''].filter(Boolean).join(' · '), fotT); })(),
    ].join('');

    return `<section class="m2-karta">
      <div class="m2-rubrik"><span><b>Höger sida</b> · personens höger</span><span class="m2-rubrik-m">Sedd framifrån · markerat = sidoskillnad från ${R.ASYM_TYDLIG} %</span><span><b>Vänster sida</b> · personens vänster</span></div>
      <div class="m2-yta" style="height:${hojd.toFixed(1)}px">
        <div class="m2-kol" data-sida="H" style="width:${G.sida}px;grid-template-rows:${rader2};row-gap:${G.fackGap}px">${kort(H, 'H')}</div>
        ${A ? `<svg class="m2-over m2-under" width="${G.b}" height="${hojd.toFixed(1)}" viewBox="0 0 ${G.b} ${hojd.toFixed(1)}" aria-hidden="true">${linjer}</svg>
        <img class="m2-avatar" src="${R.esc(A.src)}" alt="" style="left:${(kx + AX0 * s).toFixed(1)}px;top:${ky}px;width:${(AB * s).toFixed(1)}px;height:${(440 * s).toFixed(1)}px">
        <svg class="m2-over" width="${G.b}" height="${hojd.toFixed(1)}" viewBox="0 0 ${G.b} ${hojd.toFixed(1)}" aria-hidden="true">${fallSvg}${leder}</svg>`
    : `<div class="m2-kropp" style="left:${kx.toFixed(1)}px;top:${ky}px">${R.kropp({ b: kb.toFixed(1), h: (440 * s).toFixed(1), zoner: { hArm: 'rgba(225,219,210,.85)', vArm: 'rgba(225,219,210,.85)', bal: 'rgba(109,145,155,.13)', hBen: 'rgba(225,219,210,.6)', vBen: 'rgba(225,219,210,.6)' }, tjock: 1.4 })}</div>
        <svg class="m2-over" width="${G.b}" height="${hojd.toFixed(1)}" viewBox="0 0 ${G.b} ${hojd.toFixed(1)}" aria-hidden="true">${fallSvg}${linjer}</svg>`}
        ${chips}
        <div class="m2-kol" data-sida="V" style="width:${G.sida}px;right:0;grid-template-rows:${rader2};row-gap:${G.fackGap}px">${kort(V, 'V')}</div>
      </div>
    </section>`;
  }

  // raden under kartan: kroppens mitt och proportionerna (det som inte har en sida)
  function mittRad(K) {
    const p = 'vald.antropometri';
    return `<section class="m2-mittrad ${K.an()}">
      <div><span class="et">Proportioner · VALD</span><p>${K.sv(`${p}.langd.namn`)} ${K.t(`${p}.langd.v`, { enh: 'cm' })} · ${K.sv(`${p}.wingspan.namn`)} ${K.t(`${p}.wingspan.v`, { enh: 'cm' })} · ${K.sv(`${p}.wingspanMinusLangd.namn`)} ${K.t(`${p}.wingspanMinusLangd.v`, { enh: 'cm' })} · ${K.sv(`${p}.wingspanKvot.namn`)} ${K.t(`${p}.wingspanKvot.v`, { dec: 2 })} · ${K.sv(`${p}.bal.namn`)} ${K.t(`${p}.bal.v`, { enh: 'cm' })}</p></div>
      <div><span class="et">UP-test · kroppens mitt</span><p>${K.sv('up.hallning.wingspan.namn')} ${K.t('up.hallning.wingspan.v', { enh: 'cm' })}, kvot ${K.t('up.hallning.wingspan.kvot', { dec: 2 })} (${K.s('up.hallning.wingspan.text')}) · ${K.sv('up.hallning.backenlutning.namn')} och ${K.sv('vald.hallning.backenFram.namn', { lower: true })} på kroppen · Δ = asymmetri enligt källan</p></div>
      <div><span class="et">Skalan · UP-test</span>${R.skala(K)}</div>
    </section>`;
  }

  function nere(K) {
    const rad = R.rad;
    const egna = [
      R.del(K, 'Testledarens bedömning', 'UP-test', `<p class="txt">${K.s('bedomning')}</p>`),
      R.del(K, 'Syftet med testet', 'UP-test', `<p class="txt">${K.s('syfte')}</p>`),
      R.del(K, 'Mått', 'UP-test', R.rad('Vikt · längd', `${K.t('matt.vikt.v', { enh: K.h('matt.vikt.enh') })} <span class="dim">·</span> ${K.t('matt.langd.v', { dec: 1, enh: K.h('matt.langd.enh') })}`) + R.rad(`BMI <span class="dim">· ${K.s('matt.bmi.lage')}</span>`, K.t('matt.bmi.v')) + `<p class="txt">${K.s('matt.bmi.norm')}</p>` + rad(K.sv('up.balflexion.namn'), `${K.t('up.balflexion.v', { enh: '°' })}${K.b('up.balflexion.betyg')}`) + rad(K.sv('up.squat.ryggflexion.namn'), K.t('up.squat.ryggflexion.v', { enh: '°' }))),
      R.del(K, K.sv('up.imtp.namn'), 'UP-test', B.imtp(K)),
      R.del(K, `${K.sv('up.axelpress.namn')} · ${K.sv('up.handstyrka.namn')}`, 'UP-test', rad('Norm per kg', `${K.t('up.axelpress.norm.min', { dec: 2, fkk: 'up.axelpress.norm.text', fkt: 'Normen' })}–${K.t('up.axelpress.norm.max', { dec: 2 })}`) + B.handNorm(K)),
      R.del(K, K.sv('up.balans.namn'), 'UP-test', B.balans(K) + `<p class="txt">${K.s('up.balans.norm')}</p>` + B.sittUp(K)),
      R.del(K, K.sv('up.cmj.namn'), 'UP-test', B.cmj(K) + rad('Referens', K.s('up.cmj.mal'))),
      R.del(K, `${R.ibModell(K)} · ${K.sv('inbody.datum')}`, R.ibModell(K), `<div class="hall-ihop">${rad('Testvärde', K.t('inbody.testvarde.v'))}${R.inbodyBand(K, { smal: true })}</div>` + B.inbodyRader(K)),
      R.del(K, 'Bålflexion och squat', 'VALD', B.valdBal(K) + rad(`Knäflexion (max) <span class="dim">· normalt</span> ${K.t('vald.squat.knaflexionMax.normalMin', { kl: 'dim' })}–${K.t('vald.squat.knaflexionMax.normalMax', { enh: '°', kl: 'dim' })}`, K.s('vald.squat.knaflexionMax.lage', { kl: 'chip' }), { kl: 'rad-lang' })
        + `<p class="txt">${K.s('vald.squat.knaflexionMax.text')}</p>` + B.valdOvrigt(K) + B.valdSitt(K)),
      R.del(K, `Kinetikiq · ${K.sv('kinetikiq.ovning')}`, 'Kinetikiq', `<p class="txt">${B.kinetikiqMeta(K)} · ROM och asymmetri står vid höften</p>${B.kinetikiq(K, { bara: 'tab', rom: 'snitt' })}<div class="del-under">Nyckelbenet · förflyttning och hastighet</div>${B.kinetikiq(K, { bara: 'kon' })}`),
    ];
    const prog = R.delar(K, { utan: ['matt', 'hallning', 'rorlighet', 'imtp', 'axelpress', 'hand', 'balans', 'cmj', 'inbody', 'valdHallning', 'antro', 'valdRorelse', 'kinetikiq'] });
    return `<section class="bilaga m2-bilaga">${egna.join('')}${prog.join('')}</section>`;
  }

  R.registrera({
    nr: 2, namn: 'Kroppskartan', kort: 'Kroppen',
    om: 'höger och vänster på kroppen – leder, segment, hållning och asymmetrier',
    rita: (K) => `${R.sidhuvud(K, { etikett: 'Kroppskartan' })}<div class="p-yta">${karta(K)}${mittRad(K)}${nere(K)}</div>${R.sidfot(K)}`,
  });
})();

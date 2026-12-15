/* Mall 3 · Widgets – en instrumentpanel i iOS-stil (Apple Hälsa/Fitness).
   Mörk hjälte i graphite teal med tre ringar som i Fitness (InBody-testvärdet, CMJ-placeringen och andelen betyg 3–4),
   bedömningen och måtten. Under den widgets i spalter: en widget per testområde och källa, och programmet.
   Smart: varje widget får en statuspill (Stark = betyg 4 eller över normen, Fokus = betyg ≤ 2 eller under normen) och
   programmets widgets säger vilket steg i Ditt nästa steg de hör till och varför. */
(function () {
  'use strict';
  const R = window.UPRapport;
  const B = R.block;
  const rad = (...a) => R.rad(...a);

  // statuspillen ur analysens grupper
  function status(K, grupper) {
    const G = K.a.grupper.filter((g) => grupper.includes(g.grupp));
    const f = G.filter((g) => g.fokus), s = G.filter((g) => g.starkt && !g.fokus);
    if (f.length) return `<span class="w-status" data-ton="fokus" data-fk="${R.esc('Fokus (betyg ≤ 2 eller under normen): ' + f.map((g) => g.kort.toLowerCase()).join(', '))}">Fokus</span>`;
    // Stark bara när ALLA grupper i widgeten är starka – annars skulle pillret gälla även värden med betyg 3
    if (s.length && s.length === G.length) return `<span class="w-status" data-fk="${R.esc('Stark (alla betyg 4 eller bättre än normen, ingen tydlig sidoskillnad): ' + s.map((g) => g.kort.toLowerCase()).join(', '))}">Stark</span>`;
    return '';
  }
  // en widget: ikonruta, rubrik, status eller källa, ett stort tal och detaljerna
  const W = (K, o) => `<section class="w ${K.an()}"><div class="w-topp">${K.ik(o.ik, o.ikTon)}<b>${o.titel}</b>${o.status || ''}${o.kalla ? K.kalla(o.kalla) : ''}</div>${o.stor ? `<div class="w-stor">${o.stor}</div>` : ''}${o.html || ''}</section>`;
  const stor = (tal, under, extra = '') => `<div class="w-tal">${tal}${extra}</div>${under ? `<div class="w-under">${under}</div>` : ''}`;
  // Ditt nästa steg i programmets widgets: vilket steg pekar hit och varför (de två första skälen)
  const stegFor = (K, f) => R.stegAlla(K).filter((s) => s.id !== 'ovrigt' && f(s)).map((s) => { const v = R.stegVarfor(K, s).slice(0, 1); return `<div class="w-steg"><b>Ditt nästa steg · ${R.esc(s.rubrik)}</b>${v.length ? v.join(' · ') : ''}</div>`; }).join('');

  function hjalte(K) {
    const ib = K.a.reg.find((m) => m.id === 'inbody'); const sk0 = K.h('inbody.testvarde.skala'); const sk = Array.isArray(sk0) ? sk0 : [];
    const iN = sk.findIndex((b) => b && /^normal/i.test(String(b.text || ''))); const normal = iN >= 0 ? sk[iN] : null;
    // CMJ: referensen för atleter (inget mål, ingen målzon)
    const cmjRef = R.talIText(K.h('up.cmj.mal'))[0];
    const betyg = K.a.reg.filter((m) => R.arTal(m.betyg)); const bra = betyg.filter((m) => m.betyg >= 3).length;
    const ring = (s, o) => `<div class="m3-ring" style="--s:${s}px">${R.ring(Object.assign({ storlek: s, tjock: 10, sparFarg: 'rgba(255,255,255,.12)' }, o))}</div>`;
    const ringar = `<div class="m3-ringar">${ring(106, { v: K.h('inbody.testvarde.v'), max: 100, farg: '#dbb590', sparFarg: 'rgba(219,181,144,.22)', mal: normal && R.arTal(normal.fran) ? normal.fran : null })}${ring(82, { v: K.h('up.cmj.placering.v'), max: 100, farg: '#9fc2ca', sparFarg: 'rgba(159,194,202,.22)', fordrojning: 150 })}${ring(58, { v: bra, max: betyg.length || 1, farg: '#f2f1f1', sparFarg: 'rgba(242,241,241,.16)', fordrojning: 300 })}</div>`;
    const leg = (farg, namn, varde, under) => `<div class="m3-leg"><i style="background:${farg}"></i><div><span>${namn}</span><b>${varde}</b>${under ? `<small>${under}</small>` : ''}</div></div>`;
    return `<section class="m3-hjalte ${K.an()}">
      ${ringar}
      <div class="m3-legender">
        ${leg('#dbb590', 'InBody-testvärde', `${K.t('inbody.testvarde.v', { rakna: true })}<small> / 100</small>`, ib && ib.lage ? K.sv(`inbody.testvarde.skala.${ib.lage.band}.text`) + (normal && R.arTal(normal.fran) ? ` · ${K.sv(`inbody.testvarde.skala.${iN}.text`, { lower: true })} från ${K.t(`inbody.testvarde.skala.${iN}.fran`, { kl: '' })}` : '') : '')}
        ${leg('#9fc2ca', 'CMJ-placering', `${K.t('up.cmj.placering.v', { rakna: true, enh: '%' })}`, `${R.arTal(cmjRef) ? `referens atleter &gt; ${R.tal(cmjRef)} % · ` : ''}${K.sv('up.cmj.placering.text')}`)}
        ${leg('#f2f1f1', 'Betyg 3–4 (Bra)', `${bra}<small> av ${betyg.length}</small>`, 'betygen i UP-testet')}
      </div>
      <div class="m3-h-text"><div class="et">Testledarens bedömning</div><p>${K.s('bedomning')}</p>
        <div class="m3-matt"><span>Vikt <b>${K.t('matt.vikt.v', { enh: K.h('matt.vikt.enh') })}</b></span><span>Längd <b>${K.t('matt.langd.v', { dec: 1, enh: K.h('matt.langd.enh') })}</b></span><span>BMI <b>${K.t('matt.bmi.v')}</b> · ${K.s('matt.bmi.lage')}</span></div>
        <p class="m3-norm">BMI-norm: ${K.s('matt.bmi.norm')}</p></div>
    </section>`;
  }

  function widgets(K) {
    const h = K.h; const L = [];
    const ref = R.talIText(h('up.cmj.mal'))[0];
    // styrka
    L.push(W(K, { ik: 'i-styrka', titel: 'Styrka', kalla: 'UP-test', status: status(K, ['imtp', 'ap', 'hand']),
      stor: stor(`${K.t('up.imtp.perKg.v', { dec: 1, fkk: 'up.imtp.norm.text', fkt: 'Normen' })}<small class="enh">per kg</small>`, `${K.sv('up.imtp.namn')} · normalt ${K.t('up.imtp.norm.min', { dec: 1 })}–${K.t('up.imtp.norm.max', { dec: 1 })}`, K.b('up.imtp.perKg.betyg')),
      html: R.normband(K, { p: 'up.imtp.perKg.v', fran: 0, till: 4, min: h('up.imtp.norm.min'), max: h('up.imtp.norm.max'), ton: K.a.fokus.some((g) => g.grupp === 'imtp') ? 'markerad' : '' })
        + rad('Kraft', `${K.t('up.imtp.kraft', { enh: h('up.imtp.kraftEnh') })} · ${K.t('up.imtp.kg', { enh: 'kg' })}`)
        + R.under(K.sv('up.axelpress.namn')) + B.axelpress(K) + R.under(K.sv('up.handstyrka.namn')) + B.hand(K) }));
    // rörlighet och squat (UP-testet)
    L.push(W(K, { ik: 'i-rorlighet', titel: 'Rörlighet och squat', kalla: 'UP-test', status: status(K, ['fot', 'bal', 'kna', 'hoft']),
      html: `<div class="w-par"><span>${K.sv('up.fotDorsiflex.namn')}</span>${R.vh(K, { pH: 'up.fotDorsiflex.hoger.v', pV: 'up.fotDorsiflex.vanster.v', bH: 'up.fotDorsiflex.hoger.betyg', bV: 'up.fotDorsiflex.vanster.betyg', enh: '°', max: 45, markeraSvag: true })}</div>`
        + rad(K.sv('up.balflexion.namn'), `${K.t('up.balflexion.v', { enh: '°' })}${K.b('up.balflexion.betyg')}`)
        + rad(K.sv('up.squat.knaflexion.namn'), K.hv('up.squat.knaflexion.hoger.v', 'up.squat.knaflexion.vanster.v', { enh: '°', bH: 'up.squat.knaflexion.hoger.betyg', bV: 'up.squat.knaflexion.vanster.betyg' }))
        + rad(K.sv('up.squat.hoftflexion.namn'), K.hv('up.squat.hoftflexion.hoger.v', 'up.squat.hoftflexion.vanster.v', { enh: '°', bH: 'up.squat.hoftflexion.hoger.betyg', bV: 'up.squat.hoftflexion.vanster.betyg' }))
        + rad(K.sv('up.squat.ryggflexion.namn'), K.t('up.squat.ryggflexion.v', { enh: '°' })) }));
    // balans: svajytorna som två ytor i skala
    const oa = R.arTal(h('up.balans.ogonOppna.v')) ? h('up.balans.ogonOppna.v') : 0, os = R.arTal(h('up.balans.ogonStangda.v')) ? h('up.balans.ogonStangda.v') : 0; const rMax = 19; // ytorna i skala: den större ytan får full storlek (ögon stängda kan vara större än ögon öppna)
    const st = Math.max(oa, os); const r1 = st ? rMax * Math.sqrt(oa / st) : 0, r2 = st ? rMax * Math.sqrt(os / st) : 0;
    const yta = (r, kl) => `<svg class="m3-svaj" width="52" height="42" viewBox="0 0 52 42" aria-hidden="true"><line x1="26" y1="2" x2="26" y2="40" class="m3-svaj-kors"/><line x1="4" y1="21" x2="48" y2="21" class="m3-svaj-kors"/><ellipse cx="26" cy="21" rx="${(r * 1.15).toFixed(1)}" ry="${(r * .87).toFixed(1)}" class="${kl}"/><circle cx="26" cy="21" r="1.3" class="m3-svaj-mitt"/></svg>`;
    // varje yta med sin etikett och sitt värde rakt under – och en rad som säger vad bilden visar
    const ytor = (a, b) => `<div class="m3-svaj-fig"><figure>${yta(r1, 'm3-svaj-a')}<figcaption>${a}</figcaption></figure><figure>${yta(r2, 'm3-svaj-b')}<figcaption>${b}</figcaption></figure></div>`;
    // balans på ett ben: höger och vänster som rader (svajytorna ritas bara för stående balans)
    if (R.ettBen(K)) L.push(W(K, { ik: 'i-svaj', titel: K.sv('up.balans.namn'), kalla: 'UP-test', status: status(K, ['svaj']),
      stor: stor(K.hv('up.balans.ettBen.hoger.svajindex', 'up.balans.ettBen.vanster.svajindex', { dec: 1, bH: 'up.balans.ettBen.hoger.betyg', bV: 'up.balans.ettBen.vanster.betyg' }), 'svajindex'),
      html: B.balansEttBen(K, { utanSvaj: true }) + `<p class="txt txt-liten">${K.s('up.balans.norm')}</p>` + B.sittUp(K) }));
    else L.push(W(K, { ik: 'i-svaj', titel: K.sv('up.balans.namn'), kalla: 'UP-test', status: status(K, ['svaj']),
      stor: stor(`${K.t('up.balans.svajindex.v', { dec: 1, fkk: 'up.balans.norm', fkt: 'Svajindex' })}`, 'svajindex', K.b('up.balans.svajindex.betyg')),
      html: `${ytor(`Ögon öppna<b>${K.t('up.balans.ogonOppna.v', { enh: h('up.balans.ogonOppna.enh') })}</b>`, `Ögon stängda<b>${K.t('up.balans.ogonStangda.v', { enh: h('up.balans.ogonStangda.enh') })}</b>`)}<p class="m3-svaj-las">Ytan visar hur mycket kroppen svajade under testet, ritad i skala – mindre yta = mindre svaj.</p><p class="txt txt-liten">${K.s('up.balans.norm')}</p>` + B.sittUp(K) }));
    // explosivitet – och uppvärmningen som hör till steget
    L.push(W(K, { ik: 'i-hopp', titel: K.sv('up.cmj.namn'), kalla: 'UP-test', status: status(K, ['cmj']),
      stor: stor(`${K.t('up.cmj.placering.v', { enh: '%' })}`, `placering ${K.s('up.cmj.placering.text')}`),
      html: R.normband(K, { p: 'up.cmj.placering.v', fran: 0, till: 100, min: ref, max: 100, etiketter: R.arTal(ref) ? [{ v: ref, html: 'atleter' }] : [] })
        + `<p class="txt txt-liten">${K.s('up.cmj.mal')}</p>` + rad('Effekt · hopphöjd', `${K.t('up.cmj.effekt.v', { enh: h('up.cmj.effekt.enh') })} · ${K.t('up.cmj.hopphojd.v', { enh: h('up.cmj.hopphojd.enh') })}`)
        + (R.harDel(K.d, 'program.uppvarmning') ? `<div class="w-steg w-steg-uppv"><b>${(R.stegAlla(K).find((s) => s.uppv) || {}).id === 'spanst' ? 'Ditt nästa steg' : 'I programmet'} · ${K.sv('program.uppvarmning.namn')}</b>${K.sv('program.uppvarmning.dos')}: ${(h('program.uppvarmning.ovningar') || []).map((_, i) => K.s(`program.uppvarmning.ovningar.${i}`)).join(' · ')}</div>` : '') }));
    // InBody
    L.push(W(K, { ik: 'i-droppe', titel: `${R.ibModell(K)} <span class="w-datum">${K.sv('inbody.datum')}</span>`, kalla: R.ibModell(K), status: status(K, ['inbody', 'visceral', 'bmi']),
      stor: stor(`${K.t('inbody.testvarde.v')}<small class="enh">av 100</small>`, 'testvärde'),
      html: R.inbodyBand(K, { smal: true }) + B.inbodyRader(K) + B.segment(K) }));
    // hållning och proportioner
    const ap = 'vald.antropometri';
    L.push(W(K, { ik: 'i-lod', titel: 'Hållning', kalla: 'UP-test · VALD', html: B.hallningUp(K) + R.under('VALD') + B.valdHallning(K) }));
    L.push(W(K, { ik: 'i-linjal', titel: 'Antropometri', kalla: 'VALD',
      html: `<p class="txt txt-liten w-ingress">${['langd', 'wingspan', 'wingspanMinusLangd', 'wingspanKvot', 'bal'].map((k) => `${K.sv(`${ap}.${k}.namn`)} <b class="tal">${K.t(`${ap}.${k}.v`, { dec: k === 'wingspanKvot' ? 2 : undefined, enh: K.h(`${ap}.${k}.enh`) })}</b>`).join(' · ')}</p>` + B.antropometri(K, { bara: 'tab' }) }));
    // squat och bålflexion (VALD)
    L.push(W(K, { ik: 'i-kropp', titel: 'Bålflexion och squat', kalla: 'VALD', status: status(K, ['vbal', 'vkna']), html: B.valdBal(K) + B.valdKnaMax(K) + B.valdSquatTab(K) + B.valdOvrigt(K) + B.valdSitt(K) }));
    // Kinetikiq
    L.push(W(K, { ik: 'i-puls', titel: `Kinetikiq · ${K.sv('kinetikiq.ovning')}`, kalla: 'Kinetikiq', html: `<p class="txt txt-liten">${B.kinetikiqMeta(K)}</p>${B.kinetikiq(K, { bara: 'tab' })}${R.under('Nyckelbenet · förflyttning och hastighet')}${B.kinetikiq(K, { bara: 'kon' })}` }));
    // programmet: passen och övningarna (styrka för sig, rörlighet och funktion tillsammans)
    if (R.harDel(K.d, 'program.kondition')) L.push(W(K, { ik: 'i-cykel', titel: K.sv('program.kondition.namn'), kalla: 'Program', html: stegFor(K, (s) => s.pass) + `<p class="txt txt-liten w-ingress">${K.s('program.kondition.syfte')}</p><div class="pass-rad pass-rad-smal">${(h('program.kondition.pass') || []).map((_, i) => B.pass(K, i, { kompakt: true })).join('')}</div><p class="txt txt-liten"><b class="tal">Stretch:</b> ${K.s('program.kondition.stretch')}</p>` }));
    const ov = h('program.ovningar') || [];
    const grupp = [{ namn: 'Styrka', ik: 'i-styrka', i: [] }, { namn: 'Rörlighet och funktion', ik: 'i-kompass', i: [] }];
    ov.forEach((o, i) => (o && /styrka/i.test(o.omrade) ? grupp[0] : grupp[1]).i.push(i));
    // gruppens rubrik bär övningarnas område när det heter exakt så ("Styrka"), annars står området vid övningen
    const exakt = (g) => g.i.filter((i) => g.namn === 'Styrka' && String((ov[i] || {}).omrade || '').trim().toLowerCase() === 'styrka');
    grupp.filter((g) => g.i.length).forEach((g) => { const ex = exakt(g); L.push(W(K, { ik: g.ik, titel: `${ex.length ? `<span data-k="${ex.map((i) => `program.ovningar.${i}.omrade`).join(' ')}">${g.namn}</span>` : g.namn} <span class="dim nowrap w-antal">${g.i.length} ${g.i.length === 1 ? 'övning' : 'övningar'}</span>`, kalla: 'Program',
      html: stegFor(K, (s) => (s.ovningar || []).some((i) => g.i.includes(i))) + `<ul class="ovn-lista">${g.i.map((i) => B.ovning(K, i, { inline: true, omrade: !ex.includes(i) })).join('')}</ul>` })); });
    L.push(W(K, { ik: 'i-info', titel: 'Syftet och skalan', kalla: 'UP-test', html: `<p class="txt txt-liten">${K.s('syfte')}</p><div class="w-skala">${R.skala(K)}</div>` }));
    // ordningen avgör hur spalterna packas: Styrka, Balans, CMJ, Hållning | InBody, VALD-squat, Syftet | Antropometri, Kinetikiq, passen | Rörlighet och övningarna
    const ORDNING = ['Styrka', 'Stående balans', 'Counter', 'Hållning', 'InBody', 'Bålflexion och squat', 'Syftet', 'Antropometri', 'Kinetikiq', 'Cykel', 'Rörlighet och squat', 'Styrka ·', 'Rörlighet och funktion'];
    const rubrik = (w) => (w.match(/<div class="w-topp">.*?<b>(.*?)<\/b>/) || [])[1] || '';
    const plats = (w) => { const r = rubrik(w).replace(/<[^>]+>/g, ''); const i = ORDNING.findIndex((o) => (o === 'Styrka' ? r === 'Styrka' : o === 'Styrka ·' ? /^Styrka ·/.test(r) : r.startsWith(o))); return i < 0 ? 99 : i; };
    L.sort((x, y) => plats(x) - plats(y));
    return `<section class="m3-widgets" data-spalter>${L.join('')}</section>`;
  }

  R.registrera({
    nr: 3, namn: 'Widgets', kort: 'Widgets',
    om: 'instrumentpanel i iOS-stil: mörk hjälte med ringar som i Fitness och en widget per område',
    rita: (K) => `${R.sidhuvud(K, { etikett: 'Instrumentpanelen' })}<div class="p-yta">${hjalte(K)}${widgets(K)}</div>${R.sidfot(K)}`,
  });
})();

/* Mall 1 · Know your numbers – översikten.
   Ringarna (InBody-testvärdet och CMJ-placeringen), ett rutnät över alla testområden färgat efter skalan 1–4, bedömningen och
   asymmetrierna, Ditt nästa steg med hela programmet – och resten av värdena i spalter längst ned. */
(function () {
  'use strict';
  const R = window.UPRapport;
  const B = R.block;

  function hjalte(K) {
    const ib = K.a.reg.find((m) => m.id === 'inbody'); const sk = K.h('inbody.testvarde.skala') || [];
    const normal = Array.isArray(sk) ? sk.find((b) => b && /^normal/i.test(String(b.text || ''))) : null;
    // CMJ: "Atleter ska ha över 75 %" är en referens för atleter, inget mål – ingen målzon i ringen
    const cmjRef = R.talIText(K.h('up.cmj.mal'))[0];
    const ring = (rubrik, ringHtml, mitt, under) => `<div class="m1-ring"><div class="m1-ring-yta">${ringHtml}<div class="m1-ring-mitt">${mitt}</div></div><div class="m1-ring-text"><b>${rubrik}</b>${under}</div></div>`;
    return `<section class="k m1-hjalte ${K.an()}">
      <div class="m1-hjalte-text"><div class="et">Know your numbers · Testledarens bedömning</div><p class="m1-citat">${K.s('bedomning')} <span class="dim">— ${K.s('test.testledare')}</span></p></div>
      ${ring('InBody-testvärde', R.ring({ v: K.h('inbody.testvarde.v'), max: 100, storlek: 64, tjock: 7, mal: normal && R.arTal(normal.fran) ? normal.fran : null }),
        `${K.t('inbody.testvarde.v', { rakna: true })}`, `<small>av 100</small>${ib && ib.lage ? `<span class="chip chip-guld">${K.s('inbody.testvarde.skala.' + ib.lage.band + '.text')}</span>` : ''}`)}
      ${ring('CMJ-placering', R.ring({ v: K.h('up.cmj.placering.v'), max: 100, storlek: 64, tjock: 7, fordrojning: 120 }),
        `${K.t('up.cmj.placering.v', { rakna: true, enh: '%' })}`, `<small>${K.sv('up.cmj.placering.text') || 'placering'}</small>${R.arTal(cmjRef) ? `<span class="chip" ${K.fkAttr('up.cmj.mal', null, 'Referens')}>atleter &gt; ${R.tal(cmjRef)} %</span>` : ''}`)}
    </section>`;
  }

  // en ruta i rutnätet: färgen följer betyget (4 teal, 3 kontur, 2 sand, 1 risk), utan betyg ljus – tealkant när värdet är under normen
  function ruta(K, o) {
    const m = K.a.reg.find((x) => x.p === o.p);
    const b = o.bp ? K.h(o.bp) : null;
    const fokus = m && m.lage && m.lage.bra != null && m.lage.bra < 0 && !R.arTal(b);
    return `<div class="ruta ${K.an()}" data-b="${R.arTal(b) ? b : 0}"${fokus ? ' data-fokus' : ''}><span${o.nk ? ' ' + K.fkAttr(o.nk, null, 'Testet') : ''}>${o.namn}${o.not ? `<em>${o.not}</em>` : ''}</span>${K.t(o.p, { dec: o.dec, enh: o.enh, fkk: o.fkk, fkt: o.fkt })}${o.bp ? K.b(o.bp) : ''}</div>`;
  }
  // två rutor i samma rad (höger | vänster, eller två mått som hör ihop)
  const par = (K, a, b, kl) => `<div class="ruta-par"${kl ? ` data-par="${kl}"` : ''}>${ruta(K, a)}${ruta(K, b)}</div>`;
  function rutnat(K) {
    const ib = K.a.reg.find((m) => m.id === 'inbody');
    const cmjRef = R.talIText(K.h('up.cmj.mal'))[0];
    // "5 repetitioner" ur testets namn (inget antal skrivs om namnet inte säger det)
    const sittRep = R.talIText(K.h('up.sittTillStaende.namn'))[0];
    const T = {
      rorlighet: [
        [{ namn: 'Fotled', nk: 'up.fotDorsiflex.namn', not: 'H', p: 'up.fotDorsiflex.hoger.v', bp: 'up.fotDorsiflex.hoger.betyg', enh: '°' }, { namn: '', not: 'V', p: 'up.fotDorsiflex.vanster.v', bp: 'up.fotDorsiflex.vanster.betyg', enh: '°' }],
        { namn: 'Bålflexion', not: 'UP', p: 'up.balflexion.v', bp: 'up.balflexion.betyg', enh: '°' },
        { namn: 'Bålflexion', not: 'VALD', p: 'vald.balflexion.topp', enh: '°' },
      ],
      funktion: [
        [{ namn: K.sv('up.squat.knaflexion.namn') || 'Knäflexion', not: 'H', p: 'up.squat.knaflexion.hoger.v', bp: 'up.squat.knaflexion.hoger.betyg', enh: '°' }, { namn: '', not: 'V', p: 'up.squat.knaflexion.vanster.v', bp: 'up.squat.knaflexion.vanster.betyg', enh: '°' }],
        [{ namn: K.sv('up.squat.hoftflexion.namn') || 'Höftflexion', not: 'H', p: 'up.squat.hoftflexion.hoger.v', bp: 'up.squat.hoftflexion.hoger.betyg', enh: '°' }, { namn: '', not: 'V', p: 'up.squat.hoftflexion.vanster.v', bp: 'up.squat.hoftflexion.vanster.betyg', enh: '°' }],
        { namn: `${K.sv('up.squat.ryggflexion.namn') || 'Ryggflexion'} i squat`, p: 'up.squat.ryggflexion.v', enh: '°' },
      ],
      styrka: [
        { namn: 'Lårdrag', nk: 'up.imtp.namn', not: 'per kg', p: 'up.imtp.perKg.v', bp: 'up.imtp.perKg.betyg', dec: 1, fkk: 'up.imtp.norm.text', fkt: 'Normen' },
        [{ namn: 'Axelpress', nk: 'up.axelpress.namn', not: 'H', p: 'up.axelpress.hoger.perKg', bp: 'up.axelpress.hoger.betyg', dec: 2 }, { namn: 'per kg', not: 'V', p: 'up.axelpress.vanster.perKg', bp: 'up.axelpress.vanster.betyg', dec: 2 }],
        [{ namn: 'Hand', nk: 'up.handstyrka.namn', not: 'H', p: 'up.handstyrka.hoger', dec: 1, enh: 'kg' }, { namn: '', not: 'V', p: 'up.handstyrka.vanster', dec: 1, enh: 'kg' }],
      ],
      balans: R.ettBen(K) ? [
        [{ namn: 'Svajindex', nk: 'up.balans.namn', not: 'H', p: 'up.balans.ettBen.hoger.svajindex', bp: 'up.balans.ettBen.hoger.betyg', dec: 1, fkk: 'up.balans.norm', fkt: 'Svajindex' }, { namn: '', not: 'V', p: 'up.balans.ettBen.vanster.svajindex', bp: 'up.balans.ettBen.vanster.betyg', dec: 1 }],
        [{ namn: 'Ögon öppna', not: 'H', p: 'up.balans.ettBen.hoger.ogonOppna', enh: K.h('up.balans.ogonOppna.enh') }, { namn: '', not: 'V', p: 'up.balans.ettBen.vanster.ogonOppna', enh: K.h('up.balans.ogonOppna.enh') }],
        { namn: 'Sitt till stå', nk: 'up.sittTillStaende.namn', not: R.arTal(sittRep) ? `${R.tal(sittRep)} rep` : '', p: 'up.sittTillStaende.tid.v', enh: K.h('up.sittTillStaende.tid.enh') },
      ] : [
        { namn: 'Svajindex', nk: 'up.balans.namn', p: 'up.balans.svajindex.v', bp: 'up.balans.svajindex.betyg', dec: 1, fkk: 'up.balans.norm', fkt: 'Svajindex' },
        [{ namn: 'Ögon öppna', p: 'up.balans.ogonOppna.v', enh: K.h('up.balans.ogonOppna.enh') }, { namn: 'stängda', p: 'up.balans.ogonStangda.v', enh: K.h('up.balans.ogonStangda.enh') }],
        { namn: 'Sitt till stå', nk: 'up.sittTillStaende.namn', not: R.arTal(sittRep) ? `${R.tal(sittRep)} rep` : '', p: 'up.sittTillStaende.tid.v', enh: K.h('up.sittTillStaende.tid.enh') },
      ],
      kropp: [
        { namn: 'InBody', not: ib && ib.lage ? K.sv('inbody.testvarde.skala.' + ib.lage.band + '.text') : '', p: 'inbody.testvarde.v' },
        { namn: 'BMI', not: K.sv('matt.bmi.lage'), p: 'matt.bmi.v', fkk: 'matt.bmi.norm', fkt: 'BMI' },
        [{ namn: 'Fett', p: 'inbody.fettProcent.v', dec: 1, enh: '%', fkk: 'inbody.fettProcent.text', fkt: 'Kroppsfett' }, { namn: 'Visceralt', not: R.arTal(K.h('inbody.visceralFett.mal')) ? '≤ ' + K.t('inbody.visceralFett.mal', { kl: '' }) : '', p: 'inbody.visceralFett.v', fkk: 'inbody.visceralFett.text', fkt: 'Visceralt fett' }, 'smal-bred'],
      ],
      explosivitet: [
        { namn: 'CMJ-placering', not: R.arTal(cmjRef) ? `ref. &gt; ${R.tal(cmjRef)} %` : '', p: 'up.cmj.placering.v', enh: '%', fkk: 'up.cmj.mal', fkt: 'Referens' },
        { namn: 'Effekt', p: 'up.cmj.effekt.v', enh: K.h('up.cmj.effekt.enh') },
        { namn: 'Hopphöjd', p: 'up.cmj.hopphojd.v', enh: K.h('up.cmj.hopphojd.enh') },
      ],
    };
    const kol = R.OMRADEN.map((o) => `<div class="m1-kol"><div class="m1-kol-topp">${K.ik(o.ik)}${R.esc(o.kort || o.namn)}</div>${(T[o.id] || []).map((x) => (Array.isArray(x) ? par(K, x[0], x[1], x[2]) : ruta(K, x))).join('')}</div>`).join('');
    return `<section class="m1-omraden"><div class="m1-rubrik"><h3 class="h3">Alla testområden <span class="dim">· siffran i rundeln = betyget 1–4 · guld = under normen (värden utan betyg)</span></h3>${R.skala(K)}</div><div class="m1-rutnat">${kol}</div></section>`;
  }

  function mitten(K) {
    return `<section class="k m1-steg ${K.an()}">${K.topp('Ditt nästa steg · Make your move <span class="dim">– testledarens bedömning och ditt program</span>', 'i-trend', R.harProgram(K) ? 'Program' : '', 'guld')}${R.nastaSteg(K)}</section>`;
  }

  // resten av värdena: det som inte redan står i rutnätet
  function nere(K) {
    const rad = R.rad;
    const egna = [
      R.del(K, 'Syftet med testet', 'UP-test', `<p class="txt">${K.s('syfte')}</p>`),
      R.del(K, 'Mått och hållning', 'UP-test', R.rad('Vikt · längd', `${K.t('matt.vikt.v', { enh: K.h('matt.vikt.enh') })} <span class="dim">·</span> ${K.t('matt.langd.v', { dec: 1, enh: K.h('matt.langd.enh') })}`) + `<p class="txt">BMI ${K.s('matt.bmi.norm')}</p>` + B.hallningUp(K)
        + rad(K.sv('up.balflexion.namn'), `${K.t('up.balflexion.v', { enh: '°' })}${K.b('up.balflexion.betyg')}`)),
      R.del(K, 'Styrka', 'UP-test', R.under(K.sv('up.imtp.namn')) + B.imtp(K) + R.under(K.sv('up.axelpress.namn')) + B.axelpress(K) + R.under(K.sv('up.handstyrka.namn')) + B.hand(K, { utanVarden: true })),
      R.del(K, `${K.sv('up.balans.namn')} · ${K.sv('up.cmj.namn')}`, 'UP-test', (R.ettBen(K) ? B.balansEttBen(K, { utanOppna: true, utanSvaj: true }) : '') + `<p class="txt">${K.s('up.balans.norm')}</p>` + B.sittUp(K)
        + rad(`CMJ · referens <span class="dim">${K.s('up.cmj.placering.text')}</span>`, K.s('up.cmj.mal'))),
    ];
    // uppvärmningen står redan i Ditt nästa steg när en regel pekar på den
    const utan = ['matt', 'hallning', 'rorlighet', 'imtp', 'axelpress', 'hand', 'balans', 'cmj'].concat(R.stegAlla(K).some((s) => s.uppv) ? ['uppv'] : []);
    const ovriga = R.delar(K, { utan, inbodyUtan: ['testvarde', 'fettProcent'] });
    return `${R.lasGuide(K)}<section class="bilaga m1-bilaga">${egna.join('')}${ovriga.join('')}</section>`;
  }

  R.registrera({
    nr: 1, namn: 'Know your numbers', kort: 'Översikten',
    om: 'ringarna, alla testområden efter skalan 1–4, bedömningen och ditt nästa steg',
    rita: (K) => `${R.sidhuvud(K)}<div class="p-yta">${hjalte(K)}${rutnat(K)}${mitten(K)}${nere(K)}</div>${R.sidfot(K)}`,
  });
})();

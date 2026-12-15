/* Förklaringsbladet (blad 6, valfritt) – rapportens förklaringar på papper.
   På skärmen står förklaringarna vid hovring (testernas hela namn, InBody-rapportens texter, skalans original, norm- och
   LSI-texterna). Det här bladet samlar dem så att de följer med i PDF:en: välj "Skriv ut" på bladet i översikten (O).
   Bara texter ur datan och mallarnas egna regler (fokus, stark, sidoskillnad, guldets betydelse) – inga nya påståenden.
   Kontrollen räknar bara förklaringstexterna och skalan på det här bladet (bara: i skal.js). */
(function () {
  'use strict';
  const R = window.UPRapport;

  // testernas korta namn i mallarna (samma som i registret och mall 1) → hela namnet ur datan
  const TESTER = [
    ['fotDorsiflex', 'Fotled'], ['balflexion', 'Bålflexion'], ['imtp', 'Lårdrag'], ['axelpress', 'Axelpress'],
    ['handstyrka', 'Handstyrka'], ['balans', 'Svajindex'], ['sittTillStaende', 'Sitt till stående'], ['cmj', 'CMJ'],
  ];
  // InBody-raderna med samma namn som i bilagan (B.inbodyRader)
  const INBODY = [
    ['fettProcent', 'Kroppsfett'], ['fettVikt', 'Fettvikt'], ['fettfriVikt', 'Fettfri vikt'], ['skelettmuskel', 'Skelettmuskelmassa'],
    ['visceralFett', 'Visceralt fett'], ['kroppsvatska', 'Kroppsvätska'], ['bmr', 'Basalmetabolism (BMR)'],
  ];
  const fk = (rubrik, html, varde) => `<li class="fb-rad"><b>${rubrik}</b><span>${html}</span>${varde ? `<span class="fb-v">${varde}</span>` : ''}</li>`;
  // ditt värde bredvid förklaringen (samma tal som i mallarna)
  const VARDE = {
    fotDorsiflex: (K) => K.hv('up.fotDorsiflex.hoger.v', 'up.fotDorsiflex.vanster.v', { enh: '°', bH: 'up.fotDorsiflex.hoger.betyg', bV: 'up.fotDorsiflex.vanster.betyg' }),
    balflexion: (K) => `${K.t('up.balflexion.v', { enh: '°' })}${K.b('up.balflexion.betyg')}`,
    imtp: (K) => `${K.t('up.imtp.perKg.v', { dec: 1 })}<span class="dim">/kg</span>${K.b('up.imtp.perKg.betyg')}`,
    axelpress: (K) => `${K.t('up.axelpress.hoger.perKg', { dec: 2 })}${K.b('up.axelpress.hoger.betyg')}<span class="dim"> H · </span>${K.t('up.axelpress.vanster.perKg', { dec: 2 })}${K.b('up.axelpress.vanster.betyg')}<span class="dim"> V</span>`,
    handstyrka: (K) => K.hv('up.handstyrka.hoger', 'up.handstyrka.vanster', { dec: 1, enh: K.h('up.handstyrka.enh') }),
    balans: (K) => (R.ettBen(K) ? K.hv('up.balans.ettBen.hoger.svajindex', 'up.balans.ettBen.vanster.svajindex', { dec: 1, bH: 'up.balans.ettBen.hoger.betyg', bV: 'up.balans.ettBen.vanster.betyg' }) : `${K.t('up.balans.svajindex.v', { dec: 1 })}${K.b('up.balans.svajindex.betyg')}`),
    sittTillStaende: (K) => K.t('up.sittTillStaende.tid.v', { enh: K.h('up.sittTillStaende.tid.enh') }),
    cmj: (K) => K.t('up.cmj.placering.v', { enh: '%' }),
  };

  function skalan(K) {
    const S = Array.isArray(K.h('skala')) ? K.h('skala') : [];
    return `<section class="k fb-kort ${K.an()}" style="--rader:${S.length || 1}">${K.topp('Skalan 1–4', 'i-medalj', 'UP-test', 'guld')}
      <p class="txt txt-liten fb-ingress">Betygen i UP-testet. Originaltexten står som i testrapporten.</p>
      <ul class="fb-lista fb-skala">${S.map((s, i) => `<li class="fb-rad">${K.b(`skala.${i}.betyg`)}<span><b>${K.s(`skala.${i}.text`)}</b>${s && s.original ? ` <span class="dim">· i källan:</span> <i>${K.s(`skala.${i}.original`)}</i>` : ''}</span></li>`).join('')}</ul></section>`;
  }

  function testerna(K) {
    const rader = TESTER.filter(([k]) => K.h(`up.${k}.namn`)).map(([k, kort]) => fk(kort, K.s(`up.${k}.namn`), VARDE[k] ? VARDE[k](K) : ''));
    if (!rader.length) return '';
    return `<section class="k fb-kort ${K.an()}" style="--rader:${rader.length}">${K.topp('Testernas namn', 'i-dokument', 'UP-test')}
      <p class="txt txt-liten fb-ingress">I mallarna står testerna med korta namn – här är hela namnet ur testrapporten och ditt värde.</p>
      <ul class="fb-lista">${rader.join('')}</ul></section>`;
  }

  function inbody(K) {
    const rader = INBODY.filter(([k]) => K.h(`inbody.${k}.text`)).map(([k, namn]) => fk(namn, K.s(`inbody.${k}.text`), K.t(`inbody.${k}.v`, { dec: k === 'bmr' || k === 'visceralFett' ? 0 : 1, enh: K.h(`inbody.${k}.enh`) })));
    if (!rader.length) return '';
    return `<section class="k fb-kort ${K.an()}" style="--rader:${rader.length}">${K.topp(`Kroppssammansättning · ${R.ibModell(K)}`, 'i-droppe', R.ibModell(K))}
      <p class="txt txt-liten fb-ingress">Förklaringarna ur ${R.ibModell(K)}-rapporten och ditt värde.</p>
      <ul class="fb-lista">${rader.join('')}</ul></section>`;
  }

  function normer(K) {
    const rader = [
      K.h('up.imtp.norm.text') ? fk('Lårdrag', K.s('up.imtp.norm.text'), `${K.t('up.imtp.norm.min', { dec: 1 })}–${K.t('up.imtp.norm.max', { dec: 1 })}<span class="dim">/kg</span>`) : '',
      K.h('up.axelpress.norm.text') ? fk('Axelpress', K.s('up.axelpress.norm.text'), `${K.t('up.axelpress.norm.min', { dec: 2 })}–${K.t('up.axelpress.norm.max', { dec: 2 })}<span class="dim">/kg</span>`) : '',
      K.h('up.axelpress.lsi.text') ? fk('LSI', K.s('up.axelpress.lsi.text'), K.t('up.axelpress.lsi.v', { enh: '%' })) : '',
    ].filter(Boolean);
    if (!rader.length) return '';
    return `<section class="k fb-kort ${K.an()}" style="--rader:${rader.length}">${K.topp('Normer och sidoskillnad', 'i-asym', 'UP-test')}<ul class="fb-lista">${rader.join('')}</ul></section>`;
  }

  // mallarnas egna markeringar (reglerna i mall.js) – så att papperet går att läsa utan skärmen
  function markeringar(K) {
    return `<section class="k k-sand fb-kort fb-mark ${K.an()}">${K.topp('Markeringarna i mallarna', 'i-kompass', '', 'sand')}
      <ul class="fb-lista">
        ${fk('Fokus', 'betyg 2 eller lägre, eller ett värde under normen')}
        ${fk('Stark', 'betyg 4 eller bättre än normen, utan tydlig sidoskillnad')}
        ${fk('Sidoskillnad', `visas från ${R.ASYM_GRANS} % och räknas som tydlig från ${R.ASYM_TYDLIG} % (H = höger, V = vänster)`)}
        ${fk('Guld', 'bara framsteg: stegvisaren, ringarnas och bandens läge och målzonerna')}
      </ul></section>`;
  }

  function intro(K) {
    const steg = [['Know your numbers', 'Känn dina värden'], ['Make your move', 'Ta ditt steg'], ['Beat your best', 'Slå ditt bästa']];
    return `<section class="fb-intro ${K.an()}"><div><div class="et">Förklaringar</div><h2 class="h2">Så läser du din rapport</h2>
      <p class="txt">På skärmen visas förklaringarna när du pekar på ett värde. Här står de samlade, så att de följer med på papper.</p></div>
      <ol class="fb-metod">${steg.map(([en, sv], i) => `<li><span class="steg-nr">${i + 1}</span><span><b>${en}</b><i>${sv}</i></span></li>`).join('')}</ol>
      <span class="fb-trappa" aria-hidden="true">${R.trappa({ b: 120, h: 12 })}</span></section>`;
  }

  R.registrera({
    nr: 6, namn: 'Förklaringar', kort: 'Förklaringar', valfri: true,
    om: 'rapportens förklaringar på papper – testernas namn, skalan, normerna och InBody-texterna',
    rita: (K) => `${R.sidhuvud(K, { etikett: 'Förklaringar' })}<div class="p-yta"><div class="fb-yta">${intro(K)}
      <div class="fb-kol">${skalan(K)}${testerna(K)}</div>
      <div class="fb-kol">${inbody(K)}${normer(K)}</div>${markeringar(K)}</div></div>${R.sidfot(K)}`,
  });
})();

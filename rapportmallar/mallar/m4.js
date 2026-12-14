/* Mall 4 · Make your move – resultat och plan.
   Loopen i tre steg (Know your numbers · Make your move · Beat your best) över Rekordtrappan, programmet i fokus – varje steg
   i Ditt nästa steg med sina övningar (dos och utförande), alla fyra cykelpassen och den plyometriska uppvärmningen –
   och resultaten kompakt i spalter under. */
(function () {
  'use strict';
  const R = window.UPRapport;

  function loop(K) {
    const S = R.stegAlla(K); const arr = (p) => (Array.isArray(K.h(p)) ? K.h(p) : []); const ov = arr('program.ovningar'); const pass = arr('program.kondition.pass'); const harUppv = R.harDel(K.d, 'program.uppvarmning');
    const antalTal = (function rakna(d) { if (Array.isArray(d)) return d.reduce((s, x) => s + rakna(x), 0); if (d && typeof d === 'object') return Object.keys(d).filter((k) => k[0] !== '_' && k !== 'betyg' && k !== 'skala').reduce((s, k) => s + rakna(d[k]), 0); return typeof d === 'number' ? 1 : 0; })({ up: K.h('up'), inbody: K.h('inbody'), vald: K.h('vald'), kinetikiq: K.h('kinetikiq'), matt: K.h('matt') });
    const fokus = K.a.fokus.map((g) => R.esc(g.kort)).join(', ');
    const steg = [
      { nr: 1, en: 'Know your numbers', sv: 'Känn dina värden', text: `${antalTal} värden${fokus ? ` · fokus: ${fokus}` : ''}` },
      { nr: 2, en: 'Make your move', sv: 'Ta ditt steg', text: R.harProgram(K) ? `${S.filter((s) => s.id !== 'ovrigt').length} steg · ${pass.length} pass · ${ov.length} övningar${harUppv ? ' · uppvärmning' : ''}` : 'Testledarens bedömning – programmet läggs till', nu: true },
      { nr: 3, en: 'Beat your best', sv: 'Slå ditt bästa', text: K.h('test.uppfoljning') ? `Nästa test ${K.s('test.uppfoljning')} – ditt bästa, inte någon annans` : 'Följ upp – ditt bästa, inte någon annans' },
    ];
    return `<section class="m4-loop">${steg.map((s, i) => `<div class="m4-l ${K.an()}"${s.nu ? ' data-nu' : ''}${i === 2 ? ' data-sist' : ''}><span class="m4-l-nr">${s.nr}</span><div><b>${s.en}</b><i>${s.sv}</i><p>${s.text}</p></div>${i < 2 ? `<span class="m4-pil">${K.svg('i-pil')}</span>` : ''}</div>`).join('')}
      ${R.trappaCeller(3)}</section>`;
  }

  function program(K) {
    const arr = (p) => (Array.isArray(K.h(p)) ? K.h(p) : []); const ov = arr('program.ovningar'); const pass = arr('program.kondition.pass');
    return `<section class="k m4-prog ${K.an()}">
      <div class="m4-prog-topp">${K.ik('i-trend', 'guld')}<h2 class="h2">Ditt nästa steg <span class="dim">· ditt program och testledarens bedömning</span></h2>
        <div class="m4-prog-chips">${R.harProgram(K) ? `<span class="chip">${K.svg('i-cykel')}${pass.length} pass</span><span class="chip">${K.svg('i-styrka')}${ov.length} övningar</span>${R.harDel(K.d, 'program.uppvarmning') ? `<span class="chip">${K.svg('i-hopp')}uppvärmning</span>` : ''}${K.kalla('Program')}` : ''}</div></div>
      <div class="sp m4-sp">${R.stegMedProgram(K, { ikon: true, ovnKort: true, inline: true, utanKalla: true })}</div>
    </section>`;
  }

  function resultat(K) {
    const egna = [
      R.del(K, 'Testledarens bedömning', 'UP-test', `<p class="txt">${K.s('bedomning')}</p>`),
      R.del(K, 'Syftet med testet', 'UP-test', `<p class="txt">${K.s('syfte')}</p>`),
    ];
    const D = R.delar(K, { utan: ['kondition', 'ovningar', 'uppv'] });
    return `<section class="m4-res"><div class="m4-res-topp"><h3 class="h3">Resultaten kompakt</h3>${R.lasGuide(K, { inline: true, program: false })}${R.skala(K)}</div><div class="bilaga m4-bilaga">${egna.join('')}${D.join('')}</div></section>`;
  }

  R.registrera({
    nr: 4, namn: 'Make your move', kort: 'Planen',
    om: 'loopen i tre steg, programmet i fokus och resultaten kompakt',
    rita: (K) => `${R.sidhuvud(K, { etikett: 'Resultat och plan' })}<div class="p-yta">${loop(K)}${program(K)}${resultat(K)}</div>${R.sidfot(K)}`,
  });
})();

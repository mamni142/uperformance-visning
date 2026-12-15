/* Mall 5 · Personbästa-kortet – en atletprofil.
   Spindeln över områdena (rörlighet, funktion, styrka, balans, kroppssammansättning, explosivitet) räknad ur betygen och normerna
   – metoden står öppet bredvid. Normstaplarna visar varje värde mot normen i källan. Rekordtrappan bär baseline → ditt nästa steg
   → nästa personbästa. Resten av värdena och programmet i spalter under. */
(function () {
  'use strict';
  const R = window.UPRapport;

  // spindeln med axlarnas namn och poäng (SVG-text ≥ 8 px)
  /* Spindeln med etiketterna inne i kortet: sidornas etiketter på två rader (namnet, poängen under) så att de ryms i
     spalten, rutan beskuren i höjdled (viewBox) till det som ritas. */
  function spindel(K) {
    const S = 228, c = S / 2, rMax = 62, top = 21, H = 186; const om = K.a.omraden; const n = om.length;
    let svg = R.spindel(K, { storlek: S, marg: S / 2 - rMax });
    svg = svg.replace(`width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"`, `width="${S}" height="${H}" viewBox="0 ${top} ${S} ${H}"`);
    const etk = om.map((o, i) => {
      const a = -Math.PI / 2 + (i / n) * 2 * Math.PI; const x = c + Math.cos(a) * (rMax + 8), y = c + Math.sin(a) * (rMax + 8);
      const sida = Math.abs(Math.cos(a)) >= 0.2; const anc = !sida ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
      const poang = `<tspan font-weight="600" font-size="10" fill="${R.arTal(o.poang) ? 'var(--teal)' : 'var(--text-2)'}"${sida ? ` x="${x.toFixed(1)}" dy="11"` : ''}>${sida ? '' : ' '}${R.arTal(o.poang) ? R.tal(Math.round(o.poang * 10) / 10, 1) : '–'}</tspan>`;
      const y0 = !sida ? (Math.sin(a) < 0 ? y - 2 : y + 9) : y - 1;
      return `<text x="${x.toFixed(1)}" y="${y0.toFixed(1)}" text-anchor="${anc}" font-size="8.5" font-family="Poppins, sans-serif" fill="var(--teal)" font-weight="500">${R.esc(o.kort || o.namn)}${poang}</text>`;
    }).join('');
    return svg.replace('</svg>', etk + '</svg>');
  }

  // normstaplarna: värdet (eller höger och vänster) mot normen
  function normstaplar(K) {
    const h = K.h; const rader = [];
    const lage = (m) => (m && m.lage ? m.lage : null);
    const rad = (o) => {
      const vals = o.p.map((p) => h(p)).filter(R.arTal); if (!vals.length) return;
      let lo = Math.min(o.nmin ?? vals[0], ...vals), hi = Math.max(o.nmax ?? vals[0], ...vals);
      const pad = (hi - lo) * 0.45 || 1; let fran = o.fran ?? Math.max(0, lo - pad), till = o.till ?? hi + pad;
      const x = (t) => R.klam((t - fran) / (till - fran), 0, 1) * 100;
      const m = K.a.reg.find((r) => o.p.includes(r.p)); const l = lage(m);
      const ut = !!(l && l.bra != null && l.bra < 0);
      const normDel = R.arTal(o.nmin) || R.arTal(o.nmax) ? `<i class="m5-nb-norm" style="left:${x(o.nmin ?? fran).toFixed(1)}%;width:${(x(o.nmax ?? till) - x(o.nmin ?? fran)).toFixed(1)}%"></i>` : '';
      // en prick per spår. Höger och vänster får varsitt spår (H överst, V under) med bokstaven i pricken – de kan aldrig
      // ligga på varandra. Pricken hålls inom spåret; ett värde utanför skalan står vid kanten med en pil åt det hållet.
      const prick = (p, i) => {
        const v = h(p); if (!R.arTal(v)) return '';
        const ute = v < fran ? 'v' : v > till ? 'h' : '';
        return `<i class="m5-nb-prick an-skala" data-ton="${ut ? 'markerad' : ''}"${ute ? ` data-ute="${ute}" title="utanför skalan"` : ''} style="--x:${x(v).toFixed(1)}%;--i:${K.i++}">${o.sidor ? `<b>${o.sidor[i]}</b>` : ''}</i>`;
      };
      const spar = (i) => `<div class="m5-nb-spar">${normDel}${prick(o.p[i], i)}</div>`;
      const par = o.sidor && o.p.length === 2;
      const sparHtml = par ? `<div class="m5-nb-par">${spar(0)}${spar(1)}</div>` : spar(0);
      const varde = par ? `<span class="m5-nb-v m5-nb-v2"><span><i>${o.sidor[0]}</i> ${o.varden[0]}</span><span><i>${o.sidor[1]}</i> ${o.varden[1]}</span></span>` : `<span class="m5-nb-v">${o.varde}</span>`;
      rader.push(`<div class="m5-nb${par ? ' m5-nb-hv' : ''}"><span class="m5-nb-namn">${o.namn}</span>${sparHtml}${varde}<span class="m5-nb-n${ut ? ' m5-ut' : ''}">${o.norm}</span></div>`);
    };
    const t = (p, o) => K.t(p, o);
    const cmjRef = R.talIText(h('up.cmj.mal'))[0];
    const sk0 = h('inbody.testvarde.skala'); const sk = Array.isArray(sk0) ? sk0 : []; const iN = sk.findIndex((b) => b && /^normal/i.test(String(b.text || ''))); const normal = iN >= 0 && R.arTal(sk[iN].fran) && R.arTal(sk[iN].till) ? sk[iN] : null;
    const ib = K.a.reg.find((r) => r.id === 'inbody'); const bmi = K.a.reg.find((r) => r.id === 'bmi'); const sv = K.a.reg.find((r) => r.id === 'svaj');
    rad({ namn: 'Lårdrag per kg', p: ['up.imtp.perKg.v'], nmin: h('up.imtp.norm.min'), nmax: h('up.imtp.norm.max'), fran: 0, varde: `${t('up.imtp.perKg.v', { dec: 1, fkk: 'up.imtp.norm.text', fkt: 'Normen' })}${K.b('up.imtp.perKg.betyg')}`, norm: `normalt ${t('up.imtp.norm.min', { dec: 1 })}–${t('up.imtp.norm.max', { dec: 1 })}` });
    rad({ namn: 'Axelpress per kg', p: ['up.axelpress.hoger.perKg', 'up.axelpress.vanster.perKg'], sidor: ['H', 'V'], nmin: h('up.axelpress.norm.min'), nmax: h('up.axelpress.norm.max'), fran: 0, varden: [t('up.axelpress.hoger.perKg', { dec: 2 }), t('up.axelpress.vanster.perKg', { dec: 2 })], norm: `normalt ${t('up.axelpress.norm.min', { dec: 2 })}–${t('up.axelpress.norm.max', { dec: 2 })}` });
    rad({ namn: 'Handstyrka', p: ['up.handstyrka.hoger', 'up.handstyrka.vanster'], sidor: ['H', 'V'], nmin: h('up.handstyrka.norm.normalMin'), nmax: h('up.handstyrka.norm.normalMax'), varden: [t('up.handstyrka.hoger', { dec: 1, enh: 'kg' }), t('up.handstyrka.vanster', { dec: 1, enh: 'kg' })], norm: `normalt ${K.sv('up.handstyrka.norm.normal')}` });
    const svE = K.a.reg.find((r) => r.id === 'svaj-h' || r.id === 'svaj-v');
    if (R.ettBen(K)) rad({ namn: 'Svajindex', p: ['up.balans.ettBen.hoger.svajindex', 'up.balans.ettBen.vanster.svajindex'], sidor: ['H', 'V'], nmin: svE && svE.norm ? svE.norm.min : null, nmax: svE && svE.norm ? svE.norm.max : null, fran: 0, varden: [`${t('up.balans.ettBen.hoger.svajindex', { dec: 1 })}${K.b('up.balans.ettBen.hoger.betyg')}`, `${t('up.balans.ettBen.vanster.svajindex', { dec: 1 })}${K.b('up.balans.ettBen.vanster.betyg')}`], norm: svE && svE.norm ? `normalt ${R.tal(svE.norm.min, 1)}–${R.tal(svE.norm.max, 1)}` : '' });
    else rad({ namn: 'Svajindex', p: ['up.balans.svajindex.v'], nmin: sv && sv.norm ? sv.norm.min : null, nmax: sv && sv.norm ? sv.norm.max : null, fran: 0, varde: `${t('up.balans.svajindex.v', { dec: 1 })}${K.b('up.balans.svajindex.betyg')}`, norm: sv && sv.lage ? R.esc(sv.lage.text) : '' });
    rad({ namn: 'CMJ-placering', p: ['up.cmj.placering.v'], nmin: cmjRef, nmax: R.arTal(cmjRef) ? 100 : null, fran: 0, till: 100, varde: t('up.cmj.placering.v', { enh: '%' }), norm: R.arTal(cmjRef) ? `<span ${K.fkAttr('up.cmj.mal', null, 'Referens')}>atleter &gt; ${R.tal(cmjRef)} %</span>` : '' });
    rad({ namn: 'InBody-testvärde', p: ['inbody.testvarde.v'], nmin: normal ? normal.fran : null, nmax: normal ? normal.till : null, fran: 0, till: 100, varde: t('inbody.testvarde.v'), norm: ib && ib.lage ? K.sv(`inbody.testvarde.skala.${ib.lage.band}.text`) : '' });
    rad({ namn: 'BMI', p: ['matt.bmi.v'], nmin: bmi && bmi.norm ? bmi.norm.min : null, nmax: bmi && bmi.norm ? bmi.norm.max : null, varde: t('matt.bmi.v'), norm: K.sv('matt.bmi.lage') });
    rad({ namn: 'Visceralt fett', p: ['inbody.visceralFett.v'], nmin: 0, nmax: h('inbody.visceralFett.mal'), fran: 0, varde: t('inbody.visceralFett.v'), norm: R.arTal(h('inbody.visceralFett.mal')) ? `mål ≤ ${t('inbody.visceralFett.mal', { kl: '' })}` : '' });
    rad({ namn: 'Bålflexion VALD', p: ['vald.balflexion.topp'], nmin: h('vald.balflexion.normalMin'), nmax: h('vald.balflexion.normalMax'), varde: t('vald.balflexion.topp', { enh: '°' }), norm: K.sv('vald.balflexion.lage') });
    rad({ namn: 'Knäflexion max', p: ['vald.squat.knaflexionMax.hoger', 'vald.squat.knaflexionMax.vanster'], sidor: ['H', 'V'], nmin: h('vald.squat.knaflexionMax.normalMin'), nmax: h('vald.squat.knaflexionMax.normalMax'), varden: [t('vald.squat.knaflexionMax.hoger', { enh: '°' }), t('vald.squat.knaflexionMax.vanster', { enh: '°' })], norm: K.sv('vald.squat.knaflexionMax.lage') });
    return rader.join('');
  }

  function kortet(K) {
    return `<section class="k m5-kort ${K.an()}">
      <div class="m5-kort-v">
        <div class="et">Personal best · atletprofil</div>
        <div class="m5-spindel">${spindel(K)}</div>
        <div class="m5-skala">${R.skala(K)}</div>
      </div>
      <div class="m5-kort-h">
        <div class="m5-nb m5-nb-topp"><h3 class="h3">Mot normen</h3><span class="m5-nb-leg"><span><i class="m5-leg-norm"></i>normens intervall</span><span><i class="m5-leg-prick"></i>ditt värde</span><span><i class="m5-leg-prick" data-ton="markerad"></i>utanför normen</span><span><i class="m5-leg-prick m5-leg-hv">H</i>höger</span><span><i class="m5-leg-prick m5-leg-hv">V</i>vänster</span></span><span class="m5-nb-rv">Ditt värde</span><span class="m5-nb-rn">Normen</span></div>
        ${normstaplar(K)}
        <p class="m5-metod"><b>Så räknas spindeln:</b> medel av UP-testets betyg 1–4 per område. Utan betyg räknas värdet mot normen i källan: sämre än normen = 2, inom = 3, bättre = 4 (InBody: två steg under Normal = 1). VALD-mått som redan har betyg räknas en gång. CMJ-placeringen har bara en referens för atleter och räknas inte. Område utan värde = – (ytan dras in till mitten). Streckad ring = 3.</p>
      </div>
      ${trappan(K)}
    </section>`;
  }

  // Rekordtrappan: baseline (starka sidor) → ditt nästa steg (fokus) → nästa personbästa
  function trappan(K) {
    const lista = (L) => L.map((g) => `<span class="nowrap"><b>${R.esc(g.kort)}</b> ${g.matt.map((m) => K.t(m.p, { dec: g.dec, enh: m.enh === 'per kg' ? '' : m.enh })).join('<span class="dim">/</span>')}</span>`).join(' · ');
    const steg = R.stegAlla(K).filter((s) => s.id !== 'ovrigt').map((s) => R.esc(s.rubrik.toLowerCase()));
    return `<div class="m5-trappa">
      ${R.trappaCeller(3)}
      <div class="m5-t" style="--y:0"><span class="et">1 · Baseline ${K.s('test.datum')}</span><p><span class="dim">Starka sidor:</span> ${K.a.starka.length ? lista(K.a.starka) : 'inget område har bara betyg 4 ännu – baseline är ändå din startpunkt.'}</p></div>
      <div class="m5-t" style="--y:1"><span class="et">2 · Ditt nästa steg</span><p><span class="dim">Fokus:</span> ${K.a.fokus.length ? lista(K.a.fokus) : 'inga värden under normen eller med betyg ≤ 2'}${steg.length ? ` – ${steg.length} steg i ditt program.` : '.'}</p></div>
      <div class="m5-t" style="--y:2"><span class="et">3 · Nästa personbästa${K.h('test.uppfoljning') ? ` · ${K.s('test.uppfoljning')}` : ''}</span><p>${R.jamfor ? R.jamfor(K) : ''}Följ upp med samma test och jämför med dig själv. Testa dig som eliten. Slå ditt eget bästa.</p></div>
    </div>`;
  }

  function nere(K) {
    const egna = [
      R.del(K, 'Testledarens bedömning', 'UP-test', `<p class="txt">${K.s('bedomning')}</p>`),
      R.del(K, 'Asymmetrier', null, R.listaAsym(K, { kort: true })),
      R.del(K, 'Syftet med testet', 'UP-test', `<p class="txt">${K.s('syfte')}</p>`),
    ];
    const B = R.block, rad = R.rad;
    const up = [
      R.del(K, 'Mått och hållning', 'UP-test', rad('Vikt · längd', `${K.t('matt.vikt.v', { enh: K.h('matt.vikt.enh') })} <span class="dim">·</span> ${K.t('matt.langd.v', { dec: 1, enh: K.h('matt.langd.enh') })}`) + `<p class="txt">BMI ${K.s('matt.bmi.norm')}</p>` + B.hallningUp(K)),
      R.del(K, 'Styrka', 'UP-test', R.under(K.sv('up.imtp.namn')) + rad('Kraft', `${K.t('up.imtp.kraft', { enh: K.h('up.imtp.kraftEnh') })} <span class="dim">·</span> ${K.t('up.imtp.kg', { enh: 'kg' })}`) + R.under(K.sv('up.axelpress.namn')) + B.axelpress(K) + R.under(K.sv('up.handstyrka.namn')) + B.handNorm(K)),
      R.del(K, `${K.sv('up.balans.namn')} · ${K.sv('up.cmj.namn')}`, 'UP-test', (R.ettBen(K) ? B.balansEttBen(K, { utanSvaj: true }) : rad('Ögon öppna · stängda', `${K.t('up.balans.ogonOppna.v', { enh: K.h('up.balans.ogonOppna.enh') })} <span class="dim">·</span> ${K.t('up.balans.ogonStangda.v', { enh: K.h('up.balans.ogonStangda.enh') })}`)) + `<p class="txt">${K.s('up.balans.norm')}</p>` + B.sittUp(K)
        + rad('Effekt · hopphöjd', `${K.t('up.cmj.effekt.v', { enh: K.h('up.cmj.effekt.enh') })} <span class="dim">·</span> ${K.t('up.cmj.hopphojd.v', { enh: K.h('up.cmj.hopphojd.enh') })}`) + `<p class="txt">CMJ-placering ${K.s('up.cmj.placering.text')} · referens: ${K.s('up.cmj.mal')}</p>`),
    ];
    return `<section class="bilaga m5-bilaga">${egna.join('')}${up.join('')}${R.delar(K, { utan: ['matt', 'hallning', 'imtp', 'axelpress', 'hand', 'balans', 'cmj'], inbodyUtan: ['testvarde'] }).join('')}</section>`;
  }

  R.registrera({
    nr: 5, namn: 'Personbästa-kortet', kort: 'PB-kortet',
    om: 'atletprofil med spindeln, normstaplarna och Rekordtrappan',
    rita: (K) => `${R.sidhuvud(K, { etikett: 'UP Personal Best™' })}<div class="p-yta">${kortet(K)}${nere(K)}</div>${R.sidfot(K)}`,
  });
})();

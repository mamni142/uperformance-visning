/* Rapportmallarna – motorn (UPerformance · UP Personal Best™, 2026-12-09).
   Allt räknas ur window.UPRapportData (formen i struktur.js; klientfilen data-<kod>.js laddas av klient.js), så mallarna fungerar för nästa klient.
   - tal(), K.t(), K.s(), K.sv()/K.st(), K.b(): varje värde ritas med data-k="sökväg" – kontrollskriptet (test/kontroll.js) letar upp
     varje tal och varje text i elementet med sin sökväg. K.ren() = bara texten (escapad), för attribut och beräkningar.
   - analys(): regelstyrda starka sidor, fokusområden, asymmetrier, områdespoäng (spindeln) och Ditt nästa steg kopplat till programmet.
     Inga påhittade medicinska påståenden – bara betygen 1–4 och normerna som står i källan.
   - komponenter: ring, skalbricka, V/H-stapel, normband, InBody-bandet, kroppen, spindeln, Rekordtrappan, block per källa
   Mallarna (mallar/m1–m5.js) registrerar sig med UPRapport.registrera({ nr, namn, kort, om, rita(K) }). */
(function () {
  'use strict';
  const R = window.UPRapport = window.UPRapport || {};
  R.mallar = R.mallar || [];
  R.registrera = (m) => { R.mallar[m.nr - 1] = m; };

  /* ---------- grunder ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hamta = (d, p) => String(p).split('.').reduce((o, k) => (o == null ? undefined : o[k]), d);
  const arTal = (v) => typeof v === 'number' && isFinite(v);
  const antalDec = (v) => { const s = String(v); const i = s.indexOf('.'); return i < 0 || /e/i.test(s) ? 0 : Math.min(s.length - i - 1, 3); };
  function tal(v, dec) {
    if (!arTal(v)) return '–';
    const n = dec ?? antalDec(v);
    return v.toLocaleString('sv-SE', { minimumFractionDigits: n, maximumFractionDigits: n });
  }
  // tal som står i en text: "Atleter ska ha över 75 %" → [75], "mellan 1,5 och 3,0" → [1.5, 3]
  const talIText = (s) => (String(s ?? '').match(/\d+(?:[.,]\d+)?/g) || []).map((x) => parseFloat(x.replace(',', '.')));
  const klam = (v, a, b) => Math.min(b, Math.max(a, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  Object.assign(R, { esc, hamta, tal, talIText, antalDec, arTal, klam });
  R.initialer = (n) => String(n || '').split(/\s+/).filter(Boolean).map((x) => x[0].toUpperCase() + '.').join(' ');
  // anonymiserad fritext: klientens namn (varje del) blir initialer, företaget och födelsedatumet tas bort
  R.anonText = (d, t) => {
    let s = String(t ?? ''); const k = (d && d.klient) || {}; const del = String(k.namn || '').split(/\s+/).filter((x) => x.length >= 2);
    const re = (x) => new RegExp(`(^|[^\\p{L}])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'giu');
    del.forEach((x) => { s = s.replace(re(x), (m, f) => f + x[0].toUpperCase() + '.'); });
    [k.foretag, k.fodd].filter((x) => typeof x === 'string' && x.length >= 2).forEach((x) => { s = s.replace(re(x), (m, f) => f + '[dold]'); });
    return s;
  };

  // vilket band ett värde ligger i (sista bandet tar med sin övre gräns; band utan start räknas från −∞, utan slut till +∞)
  R.bandIndex = (sk, v) => (arTal(v) && Array.isArray(sk) ? sk.findIndex((b, j) => b && v >= (arTal(b.fran) ? b.fran : -Infinity) && (v < (arTal(b.till) ? b.till : Infinity) || (j === sk.length - 1 && v <= b.till))) : -1);

  /* ---------- skalan 1–4 ---------- */
  const SKALA_STD = { 4: 'Bra – behåll', 3: 'Bra – kan bli bättre', 2: 'Behöver förbättras', 1: 'Direkt risk' };
  const skalText = (d, b) => { const s = (Array.isArray(d.skala) ? d.skala : []).find((x) => x && x.betyg === b); return s && typeof s.text === 'string' ? s.text : SKALA_STD[b] || ''; };

  /* ---------- registret: varje mätvärde med område, källa och norm ---------- */
  // omr: rorlighet · funktion · styrka · balans · kropp · explosivitet. norm.typ: hog (högre bättre), lag (lägre bättre),
  // intervall (utanför = sämre), malOver, malUnder, band (InBody-testvärdet). radar: false = finns redan med som betyg i UP-testet.
  const OMRADEN = [
    { id: 'rorlighet', namn: 'Rörlighet', ik: 'i-rorlighet' },
    { id: 'funktion', namn: 'Funktion', ik: 'i-kropp' },
    { id: 'styrka', namn: 'Styrka', ik: 'i-styrka' },
    { id: 'balans', namn: 'Balans', ik: 'i-svaj' },
    { id: 'kropp', namn: 'Kroppssammansättning', kort: 'Kropp', ik: 'i-droppe' },
    { id: 'explosivitet', namn: 'Explosivitet', ik: 'i-hopp' },
  ];
  R.OMRADEN = OMRADEN;

  function register(d) {
    const h = (p) => hamta(d, p);
    const L = [];
    const add = (o) => { if (arTal(h(o.p))) L.push(o); };
    const sidor = (bas, o) => {
      add(Object.assign({}, o, { id: o.id + '-h', sida: 'H', p: `${bas}.hoger${o.under || ''}`, bp: o.betyg ? `${bas}.hoger.betyg` : undefined }));
      add(Object.assign({}, o, { id: o.id + '-v', sida: 'V', p: `${bas}.vanster${o.under || ''}`, bp: o.betyg ? `${bas}.vanster.betyg` : undefined }));
    };
    // UP-testet
    sidor('up.fotDorsiflex', { id: 'fot', grupp: 'fot', namn: 'Fotledens dorsalflexion', kort: 'Fotled', omr: 'rorlighet', kalla: 'UP-test', under: '.v', betyg: true, enh: '°' });
    add({ id: 'bal', grupp: 'bal', namn: 'Bålflexion', kort: 'Bålflexion', omr: 'rorlighet', kalla: 'UP-test', p: 'up.balflexion.v', bp: 'up.balflexion.betyg', enh: '°' });
    sidor('up.squat.knaflexion', { id: 'kna', grupp: 'kna', namn: 'Knäflexion i squat', kort: 'Knäflexion', omr: 'funktion', kalla: 'UP-test', under: '.v', betyg: true, enh: '°' });
    sidor('up.squat.hoftflexion', { id: 'hoft', grupp: 'hoft', namn: 'Höftflexion i squat', kort: 'Höftflexion', omr: 'funktion', kalla: 'UP-test', under: '.v', betyg: true, enh: '°' });
    const imtpN = h('up.imtp.norm') || {};
    add({ id: 'imtp', grupp: 'imtp', namn: 'Isometriskt lårdrag per kg', kort: 'Lårdrag', omr: 'styrka', kalla: 'UP-test', p: 'up.imtp.perKg.v', bp: 'up.imtp.perKg.betyg', enh: 'per kg', dec: 1,
      norm: { typ: 'hog', min: imtpN.min, max: imtpN.max, minP: 'up.imtp.norm.min', maxP: 'up.imtp.norm.max', dec: 1 } });
    const apN = h('up.axelpress.norm') || {};
    ['hoger', 'vanster'].forEach((s) => add({ id: 'ap-' + s[0], grupp: 'ap', sida: s[0].toUpperCase(), namn: 'Isometrisk axelpress per kg', kort: 'Axelpress', omr: 'styrka', kalla: 'UP-test',
      p: `up.axelpress.${s}.perKg`, bp: `up.axelpress.${s}.betyg`, enh: 'per kg', dec: 2, norm: { typ: 'hog', min: apN.min, max: apN.max, minP: 'up.axelpress.norm.min', maxP: 'up.axelpress.norm.max', dec: 2 } }));
    const hsN = h('up.handstyrka.norm') || {};
    ['hoger', 'vanster'].forEach((s) => add({ id: 'hand-' + s[0], grupp: 'hand', sida: s[0].toUpperCase(), namn: 'Handstyrka', kort: 'Handstyrka', omr: 'styrka', kalla: 'UP-test',
      p: `up.handstyrka.${s}`, enh: 'kg', dec: 1, norm: !normGruppPassar(d) ? null : { typ: 'hog', min: hsN.normalMin, max: hsN.normalMax, minP: 'up.handstyrka.norm.normalMin', maxP: 'up.handstyrka.norm.normalMax', dec: 1 } }));
    const svN = talIText(h('up.balans.norm'));
    // balans på ett ben (höger och vänster) när den blanketten är ifylld – annars stående balans
    sidor('up.balans.ettBen', { id: 'svaj', grupp: 'svaj', namn: 'Svajindex, balans på ett ben', kort: 'Svajindex', omr: 'balans', kalla: 'UP-test', under: '.svajindex', betyg: true, dec: 1,
      norm: svN.length >= 2 ? { typ: 'lag', min: svN[0], max: svN[1], textP: 'up.balans.norm', dec: 1 } : null });
    add({ id: 'svaj', grupp: 'svaj', namn: 'Svajindex, stående balans', kort: 'Svajindex', omr: 'balans', kalla: 'UP-test', p: 'up.balans.svajindex.v', bp: 'up.balans.svajindex.betyg', dec: 1,
      norm: svN.length >= 2 ? { typ: 'lag', min: svN[0], max: svN[1], textP: 'up.balans.norm', dec: 1 } : null });
    // "Atleter ska ha över 75 %" är en referens för atleter – inget mål för klienten och inget betyg (räknas inte i poängen eller fokus)
    const cmjRef = talIText(h('up.cmj.mal'))[0];
    add({ id: 'cmj', grupp: 'cmj', namn: 'Counter Movement Jump, placering', kort: 'CMJ', omr: 'explosivitet', kalla: 'UP-test', p: 'up.cmj.placering.v', enh: '%',
      norm: arTal(cmjRef) ? { typ: 'referens', ref: cmjRef, textP: 'up.cmj.mal' } : null });
    const bmiN = (String(h('matt.bmi.norm') || '').match(/normal\s*(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)/i) || []).slice(1).map((x) => parseFloat(x.replace(',', '.')));
    add({ id: 'bmi', grupp: 'bmi', namn: 'BMI', kort: 'BMI', omr: 'kropp', kalla: 'UP-test', p: 'matt.bmi.v', dec: 1,
      norm: bmiN.length === 2 ? { typ: 'intervall', min: bmiN[0], max: bmiN[1], textP: 'matt.bmi.norm', lageP: 'matt.bmi.lage' } : null });
    // InBody (modellen ur datan – inbody.modell – annars bara "InBody")
    const ibM = typeof h('inbody.modell') === 'string' && h('inbody.modell') ? h('inbody.modell') : 'InBody';
    add({ id: 'inbody', grupp: 'inbody', namn: 'InBody-testvärde', kort: 'InBody', omr: 'kropp', kalla: ibM, p: 'inbody.testvarde.v', norm: { typ: 'band', skala: h('inbody.testvarde.skala') || [] } });
    add({ id: 'visceral', grupp: 'visceral', namn: 'Visceralt fett', kort: 'Visceralt fett', omr: 'kropp', kalla: ibM, p: 'inbody.visceralFett.v',
      norm: arTal(h('inbody.visceralFett.mal')) ? { typ: 'malUnder', mal: h('inbody.visceralFett.mal'), malP: 'inbody.visceralFett.mal' } : null });
    // VALD (samma rörelser som UP-testets betyg – räknas inte två gånger i spindeln)
    add({ id: 'vbal', grupp: 'vbal', namn: 'Bålflexion (VALD)', kort: 'Bålflexion', omr: 'rorlighet', kalla: 'VALD', p: 'vald.balflexion.topp', enh: '°', radar: false,
      norm: { typ: 'intervall', min: h('vald.balflexion.normalMin'), max: h('vald.balflexion.normalMax'), minP: 'vald.balflexion.normalMin', maxP: 'vald.balflexion.normalMax', lageP: 'vald.balflexion.lage' } });
    ['hoger', 'vanster'].forEach((s) => add({ id: 'vkna-' + s[0], grupp: 'vkna', sida: s[0].toUpperCase(), namn: 'Knäflexion max (VALD)', kort: 'Knäflexion', omr: 'funktion', kalla: 'VALD',
      p: `vald.squat.knaflexionMax.${s}`, enh: '°', radar: false,
      norm: { typ: 'intervall', min: h('vald.squat.knaflexionMax.normalMin'), max: h('vald.squat.knaflexionMax.normalMax'), minP: 'vald.squat.knaflexionMax.normalMin', maxP: 'vald.squat.knaflexionMax.normalMax', lageP: 'vald.squat.knaflexionMax.lage' } }));
    L.forEach((m) => { m.v = h(m.p); m.betyg = m.bp ? h(m.bp) : undefined; m.lage = normLage(m, d); m.poang = poang(m); });
    return L;
  }

  // läget mot normen: bra = -1 (sämre), 0 (inom/på målet), 1 (bättre). text = kort förklaring utan medicinska påståenden.
  function normLage(m, d) {
    const n = m.norm; const v = m.v;
    if (!n) return null;
    const f = (x) => tal(x, n.dec);
    if (!arTal(v)) return null;
    if (n.typ === 'band') {
      const sk = Array.isArray(n.skala) ? n.skala.filter((b) => b && arTal(b.fran) && arTal(b.till)) : [];
      const i = R.bandIndex(sk, v);
      if (i < 0) return null;
      const ni = sk.findIndex((b) => /^normal/i.test(String(b.text || '')));
      const bra = ni < 0 ? 0 : i < ni ? -1 : i === ni ? 0 : 1;
      return { bra, text: String(sk[i].text || ''), band: i, normalBand: ni };
    }
    if (n.typ === 'referens') return arTal(n.ref) ? { bra: null, ref: true, text: v >= n.ref ? `i nivå med referensen för atleter (${f(n.ref)})` : `referensen för atleter är ${f(n.ref)}` } : null;
    if (n.typ === 'malOver') return arTal(n.mal) ? (v >= n.mal ? { bra: 0, text: `når målet ${f(n.mal)}` } : { bra: -1, text: `under målet ${f(n.mal)}` }) : null;
    if (n.typ === 'malUnder') return arTal(n.mal) ? (v <= n.mal ? { bra: 0, text: v === n.mal ? 'på målet' : 'under målgränsen' } : { bra: -1, text: `över målet ${f(n.mal)}` }) : null;
    if (!arTal(n.min) || !arTal(n.max)) return null;
    const lage = n.lageP ? hamta(d, n.lageP) : null;
    if (n.typ === 'intervall') return v < n.min || v > n.max ? { bra: -1, text: lage || 'utanför normen' } : { bra: 0, text: lage || 'inom normen' };
    if (n.typ === 'hog') return v < n.min ? { bra: -1, text: 'under normen' } : v > n.max ? { bra: 1, text: 'över normen' } : { bra: 0, text: 'inom normen' };
    if (n.typ === 'lag') return v > n.max ? { bra: -1, text: 'över normen' } : v < n.min ? { bra: 1, text: `normalt ${f(n.min)}–${f(n.max)}` } : { bra: 0, text: 'inom normen' };
    return null;
  }
  // handstyrkans normgrupp ("Män 45–49 år") mot klientens kön och ålder – passar den inte används normen inte alls
  // (ingen fokus, ingen spindelpoäng, inget steg); R.validera stoppar filen med samma regel
  function normGruppPassar(d) {
    const grupp = String(hamta(d, 'up.handstyrka.norm.grupp') || ''); const kon = String(hamta(d, 'klient.kon') || '').toLowerCase(); const al = hamta(d, 'klient.alder');
    const ga = grupp.match(/(\d+)\s*[–-]\s*(\d+)/);
    if (ga && arTal(al) && (al < +ga[1] || al > +ga[2])) return false;
    const gk = /^män|\bmän\b/i.test(grupp) ? 'man' : /kvinn/i.test(grupp) ? 'kvinna' : null; const kk = /^m(an)?$/.test(kon) ? 'man' : /^k(vinna)?$/.test(kon) ? 'kvinna' : null;
    return !(gk && kk && gk !== kk);
  }
  // områdespoängen 1–4: betyget där det finns, annars normen: under = 2, inom = 3, över = 4 (InBody-bandet: två under Normal = 1)
  function poang(m) {
    if (arTal(m.betyg)) return m.betyg;
    // CMJ-placeringen (procent i ålders- och könsgruppen) har inget betyg i testet. Områdespoängen för Explosivitet räknas
    // därför rakt ur placeringen: 0 % = 1, 100 % = 4 (2026-12-15, användaren: fysioterapeuten säger att explosiviteten går
    // att få fram ur CMJ). Bara områdets poäng – inget betyg, inget "fokus" eller "stark sida" sätts av det.
    if (m.id === 'cmj' && arTal(m.v)) return 1 + 3 * Math.min(1, Math.max(0, m.v / 100));
    const l = m.lage; if (!l || l.ref) return null;
    if (l.band != null && l.normalBand >= 0 && l.band < l.normalBand - 1) return 1;
    return l.bra < 0 ? 2 : l.bra > 0 ? 4 : 3;
  }

  /* ---------- asymmetrier ---------- */
  const ASYM_GRANS = 5, ASYM_TYDLIG = 10;
  R.ASYM_GRANS = ASYM_GRANS; R.ASYM_TYDLIG = ASYM_TYDLIG;
  function asymmetrier(d) {
    const h = (p) => hamta(d, p);
    const A = [];
    (h('vald.squat.sidor') || []).forEach((r, i) => { if (arTal(r.asym) && r.asym >= ASYM_GRANS) A.push({ namn: r.namn, kalla: 'VALD', pct: r.asym, pctP: `vald.squat.sidor.${i}.asym`, hP: `vald.squat.sidor.${i}.hoger`, vP: `vald.squat.sidor.${i}.vanster`, enh: '°' }); });
    const kt = h('vald.squat.knaflexionMax.text'); const kp = talIText(kt)[0];
    if (arTal(kp) && kp >= ASYM_GRANS) A.push({ namn: 'Knäflexion (max)', kalla: 'VALD', pct: kp, textP: 'vald.squat.knaflexionMax.text', hP: 'vald.squat.knaflexionMax.hoger', vP: 'vald.squat.knaflexionMax.vanster', enh: '°' });
    (h('kinetikiq.reps') || []).forEach((r, i) => { const p = talIText(r.asym)[0]; if (arTal(p) && p >= ASYM_GRANS) A.push({ namn: `Höft, ${String(h('kinetikiq.ovning') || 'overhead squat').toLowerCase()} rep ${r.rep}`, kalla: 'Kinetikiq', pct: p, textP: `kinetikiq.reps.${i}.asym`, hP: `kinetikiq.reps.${i}.romH`, vP: `kinetikiq.reps.${i}.romV`, enh: '°', rom: true }); });
    const fh = h('up.fotDorsiflex.hoger.v'), fv = h('up.fotDorsiflex.vanster.v');
    if (arTal(fh) && arTal(fv) && Math.max(fh, fv) > 0) { const p = Math.abs(fh - fv) / Math.max(fh, fv) * 100; if (p >= ASYM_GRANS) A.push({ namn: 'Fotledens dorsalflexion', kalla: 'UP-test', pct: p, diff: Math.abs(fh - fv), hP: 'up.fotDorsiflex.hoger.v', vP: 'up.fotDorsiflex.vanster.v', enh: '°', bH: 'up.fotDorsiflex.hoger.betyg', bV: 'up.fotDorsiflex.vanster.betyg' }); }
    // LSI: tecknet avgör sidan. Källans text säger vilket tecken som är vänster ("Minus = vänster …"); utan text gäller samma konvention.
    const lsi = h('up.axelpress.lsi.v');
    if (arTal(lsi) && Math.abs(lsi) >= ASYM_GRANS) {
      const minusVanster = !/minus\s*=\s*höger/i.test(String(h('up.axelpress.lsi.text') || ''));
      const sida = lsi === 0 ? '' : (lsi < 0) === minusVanster ? 'vänster' : 'höger';
      A.push({ namn: 'Axelpress (LSI)', kalla: 'UP-test', pct: Math.abs(lsi), pctP: 'up.axelpress.lsi.v', hP: 'up.axelpress.hoger.kg', vP: 'up.axelpress.vanster.kg', enh: 'kg', lsi: true, starkSida: sida });
    }
    A.sort((a, b) => b.pct - a.pct);
    // kort namn till löptext (Ditt nästa steg): Fotledens dorsalflexion → Fotled osv., källan inom parentes
    const kort = (n) => n.replace(/^Fotledens dorsalflexion/i, 'Fotled').replace(/^Höftflexion/i, 'Höft').replace(/^Knäflexion/i, 'Knä').replace(/, overhead squat/i, '');
    // gruppen i registret som sidoskillnaden hör till (en tydlig skillnad gör att gruppen inte räknas som stark sida)
    const grupp = (n) => (/^höft/i.test(n) ? 'hoft' : /fotled/i.test(n) ? 'fot' : /^knä/i.test(n) ? 'kna' : /axelpress/i.test(n) ? 'ap' : null);
    A.forEach((a) => { a.tydlig = a.pct >= ASYM_TYDLIG; a.kort = `${kort(a.namn)} (${a.kalla})`; a.grupp = grupp(a.namn); });
    return A;
  }

  /* ---------- Ditt nästa steg: regler som kopplar fynden till programmets övningar ----------
     Varje steg har en REGEL (mätvärdena som gör att steget finns: betyg ≤ 2, under normen, tydlig sidoskillnad) och ett DÄRFÖR
     som alltid är ett ordagrant citat ur testledarens bedömning eller programmets egen text – aldrig en egen formulering.
     Övningarna kopplas i första hand med program.ovningar[].steg (id), annars efter område/namn. program.steg[] ersätter reglerna. */
  const strangar = (v, ut = []) => { if (typeof v === 'string') ut.push(v); else if (Array.isArray(v)) v.forEach((x) => strangar(x, ut)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strangar(x, ut)); return ut; };
  function stegRegler(d, a) {
    const bed = String(hamta(d, 'bedomning') || '');
    const korpus = [bed].concat(strangar(hamta(d, 'program')));
    const ordagrant = (t) => (t && korpus.some((k) => k.includes(t)) ? t : null);
    const ov0 = hamta(d, 'program.ovningar'); const ov = Array.isArray(ov0) ? ov0 : [];
    const harLank = ov.some((o) => o && o.steg);
    const lank = (id, f) => ov.map((o, i) => (o && (harLank ? o.steg === id : f(o)) ? i : -1)).filter((i) => i >= 0);
    const sats = (re) => { const m = bed.match(re); return m ? m[0].trim() : null; };
    const fokusOmr = (o) => a.fokus.filter((g) => g.omr === o);
    const egna = hamta(d, 'program.steg');
    if (Array.isArray(egna) && egna.length) {
      return egna.filter((x) => x && typeof x === 'object').map((x, n) => { const id = String(x.id || 'steg-' + (n + 1)); return { id, rubrik: String(x.rubrik || ''), ik: 'i-trend', fynd: [], regelText: typeof x.regel === 'string' ? x.regel : '', darfor: ordagrant(typeof x.darfor === 'string' ? x.darfor.trim() : ''), ovningar: lank(id, () => false), pass: id === 'kondition', uppv: id === 'spanst' }; });
    }
    const S = [];
    // Ett steg finns bara när testledarens bedömning eller programmets egen text bär det (citatet = Därför), eller när
    // datan kopplar övningarna uttryckligen (program.ovningar[].steg). Fynd under normen och sidoskillnader är aldrig skälet
    // till en övning – de står som fokus (kanten i mall 1, trappans steg 2, normstaplarna) och följs upp vid nästa test.
    const styrka = fokusOmr('styrka'); const balCitat = sats(/[^.;]*musklerna kring[^.;]*/i);
    const ovStyrka = lank('styrka', (o) => /styrka/i.test(o.omrade));
    if ((balCitat || harLank) && ovStyrka.length) S.push({ id: 'styrka', rubrik: 'Stärk bål, bäcken och rygg', ik: 'i-styrka', fynd: styrka, darfor: ordagrant(balCitat), ovningar: ovStyrka });
    const pass = hamta(d, 'program.kondition.pass'); const kNamn = String(hamta(d, 'program.kondition.namn') || '');
    if (Array.isArray(pass) && pass.length) S.push({ id: 'kondition', rubrik: 'Bygg kondition och uthållighet', ik: /cykel/i.test(kNamn) ? 'i-cykel' : 'i-puls', fynd: fokusOmr('kropp'), darfor: ordagrant((String(hamta(d, 'program.kondition.syfte') || '').match(/^[^.]+\./) || [])[0]), pass: true });
    const bakCitat = sats(/[^.;,]*stel i [^,.;]*/i);
    const bak = lank('baksida', (o) => /baksidan av låret/i.test(o.namn));
    if (bakCitat && bak.length) S.push({ id: 'baksida', rubrik: 'Töj baksidan av låren', ik: 'i-rorlighet', fynd: [], darfor: ordagrant(bakCitat), ovningar: bak });
    const asymRor = a.asym.filter((x) => x.tydlig && /fotled|höft/i.test(x.namn));
    const ror = lank('rorlighet', (o) => /rörlighet/i.test(o.omrade));
    if (harLank && ror.length) S.push({ id: 'rorlighet', rubrik: 'Jämna ut höfter och fotleder', ik: 'i-kompass', fynd: [], asym: asymRor.slice(0, 3), darfor: null, ovningar: ror, stretch: !!hamta(d, 'program.kondition.stretch') });
    // testledarens uttryckliga rekommendation ("… rekommenderas") blir ett eget steg utan övningar
    const rek = sats(/[^–.;(]*rekommenderas/i);
    if (rek) S.push({ id: 'rekommendation', rubrik: 'Testledarens rekommendation', ik: 'i-info', fynd: [], darfor: ordagrant(rek) });
    return S;
  }

  /* Jämförelse med förra testet (d.forra i samma form): varje tal som finns i båda, förra → nu. Riktningen tolkas inte
     (högre är inte alltid bättre) – bara skillnaden visas. Utan forra: ingenting. */
  R.jamfor = function (K) {
    const f = hamta(K.d, 'forra'); if (!f || typeof f !== 'object') return '';
    const par = []; const ga = (v, vag) => { if (Array.isArray(v)) v.forEach((x, i) => ga(x, `${vag}.${i}`)); else if (v && typeof v === 'object') Object.keys(v).forEach((k) => ga(v[k], vag ? `${vag}.${k}` : k)); else if (arTal(v) && arTal(hamta(K.d, vag))) par.push(vag); };
    ga(f, '');
    if (!par.length) return '';
    const namn = (p) => { const m = K.a.reg.find((x) => x.p === p); return m ? m.kort || m.namn : p.split('.').slice(-2, -1)[0]; };
    const rader = par.map((p) => { const nu = hamta(K.d, p), fo = hamta(f, p); const dec = Math.max(antalDec(nu), antalDec(fo)); const diff = Math.round((nu - fo) * 10 ** dec) / 10 ** dec; return `<span class="jf-rad nowrap"><b>${esc(namn(p))}</b> ${K.t('forra.' + p, { dec, kl: 'dim' })} → ${K.t(p, { dec })}${diff ? ` <span class="dim">(${diff > 0 ? '+' : '−'}${tal(Math.abs(diff), dec)})</span>` : ''}</span>`; });
    return `<span class="jf" data-jamfor><span class="dim">Förra testet ${K.s('forra.test.datum')}:</span> ${rader.join(' · ')}. </span>`;
  };

  // Att följa upp vid nästa test: fokusområdena och de tydliga sidoskillnaderna (bara det som mättes – inga mål som inte står i källan)
  R.foljUpp = function (K, o = {}) {
    const F = K.a.fokus.map((g) => { const { varde, norm } = R.gruppVarde(K, g); return `<li><span><b>${esc(g.kort)}</b> ${varde}${norm ? ` <span class="dim">· ${norm}</span>` : ''}</span></li>`; })
      .concat(K.a.asym.filter((x) => x.tydlig).slice(0, o.maxAsym || 3).map((x) => `<li><span><b>${esc(x.kort)}</b> ${x.pctP ? K.t(x.pctP, { enh: '%' }) : x.textP ? K.sv(x.textP) : tal(r1(x.pct), 0) + ' %'} <span class="dim">sidoskillnad</span></span></li>`));
    return F.length ? `<ul class="lista lista-folj" data-ton="ring">${F.join('')}</ul>` : '<p class="txt txt-liten">Inga fokusområden eller tydliga sidoskillnader att följa upp.</p>';
  };

  /* ---------- analysen ---------- */
  function analys(d) {
    const reg = register(d);
    // samla per grupp (höger/vänster i samma rad)
    const grupper = [];
    reg.forEach((m) => { let g = grupper.find((x) => x.grupp === m.grupp); if (!g) { g = { grupp: m.grupp, namn: m.namn, kort: m.kort, omr: m.omr, kalla: m.kalla, norm: m.norm, enh: m.enh, dec: m.dec, matt: [] }; grupper.push(g); } g.matt.push(m); });
    grupper.forEach((g) => {
      // stark sida = ALLA mått i gruppen har betyg 4 eller ligger bättre än normen, och ingen tydlig sidoskillnad i samma rörelse
      g.starkt = g.matt.every((m) => m.betyg === 4 || (!arTal(m.betyg) && m.lage && m.lage.bra > 0));
      g.fokus = g.matt.some((m) => (arTal(m.betyg) && m.betyg <= 2) || (m.lage && m.lage.bra != null && m.lage.bra < 0));
      g.kanBattre = !g.fokus && g.matt.some((m) => m.betyg === 3);
      g.lage = (g.matt.find((m) => m.lage && m.lage.bra < 0) || g.matt.find((m) => m.lage) || {}).lage || null;
    });
    const asym = asymmetrier(d);
    grupper.forEach((g) => { const gr = g.grupp === 'vkna' ? 'kna' : g.grupp; g.asym = asym.filter((x) => x.tydlig && x.grupp === gr); if (g.asym.length) g.starkt = false; });
    const a = { reg, grupper, starka: grupper.filter((g) => g.starkt && !g.fokus), fokus: grupper.filter((g) => g.fokus), kanBattre: grupper.filter((g) => g.kanBattre), asym };
    // områdespoängen (medel av 1–4)
    a.omraden = OMRADEN.map((o) => {
      const m = reg.filter((x) => x.omr === o.id && x.radar !== false && arTal(x.poang));
      const p = m.length ? m.reduce((s, x) => s + x.poang, 0) / m.length : null;
      return Object.assign({}, o, { poang: p, matt: m });
    });
    a.steg = stegRegler(d, a);
    return a;
  }
  R.analys = analys;

  /* ---------- kontrollen av en klientfil mot strukturen (struktur.js) ----------
     R.validera(d) → [{ vag, typ, text, stoppar }]. typ: ej-ifyllt · fel-typ · betyg · rimlighet · normgrupp · lage · okänd nyckel.
     stoppar = filen ska inte laddas utan att man väljer "Ladda ändå" (då ersätter R.rensa värdena med fel typ med tomma). */
  const VALFRI = [/^inbody\.modell$/, /^test\.uppfoljning$/, /^program\.steg(\.|$)/, /^program\.varning$/, /^program\.ovningar\.\d+\.(text|steg)$/, /^skala\.\d+\.etikett$/, /^forra(\.|$)/, /\.betyg$/, /^up\.balans\.ettBen(\.|$)/];
  const KRAVDELAR = ['klient', 'test'];
  const levenshtein = (a, b) => { const m = a.length, n = b.length; const D = Array.from({ length: m + 1 }, (_, i) => [i].concat(Array(n).fill(0))); for (let j = 1; j <= n; j++) D[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return D[m][n]; };
  const forvantat = (sv) => (sv === null || typeof sv === 'number' ? 'tal' : Array.isArray(sv) ? 'lista' : typeof sv === 'object' ? 'objekt' : typeof sv === 'string' ? 'text' : typeof sv);
  const typNamn = (v) => (v === null ? 'tomt' : Array.isArray(v) ? 'en lista' : typeof v === 'object' ? 'ett objekt' : typeof v === 'number' ? 'ett tal' : typeof v === 'string' ? `texten "${v.slice(0, 18)}"` : typeof v);
  const RIMLIG = [[/^matt\.vikt\.v$/, 20, 300], [/^(matt\.langd\.v|vald\.antropometri\.langd\.v)$/, 100, 250], [/^klient\.alder$/, 5, 110], [/^matt\.bmi\.v$/, 10, 70],
    [/^(inbody\.testvarde\.v|inbody\.fettProcent\.v|up\.cmj\.placering\.v)$/, 0, 100], [/\.asym$/, 0, 100], [/^up\.axelpress\.lsi\.v$/, -100, 100], [/(betyg)$/, 1, 4]];
  R.validera = function (d, S) {
    S = S || window.UPRapportStruktur; const F = [];
    if (!d || typeof d !== 'object' || Array.isArray(d)) return [{ vag: '', typ: 'fel-typ', text: 'filen innehåller inget objekt', stoppar: true }];
    const valfri = (v) => VALFRI.some((re) => re.test(v));
    const ga = (v, sv, vag) => {
      const f = forvantat(sv);
      if (v === undefined || v === null || v === '') {
        if (KRAVDELAR.includes(vag) && v === undefined) F.push({ vag, typ: 'fel-typ', text: 'delen saknas – den behövs för sidhuvudet', stoppar: true });
        else if (!valfri(vag)) F.push({ vag, typ: 'ej-ifyllt', text: v === undefined && (f === 'objekt' || f === 'lista') ? 'delen saknas' : 'inte ifyllt', stoppar: false });
        return;
      }
      if (f === 'tal') { if (typeof v !== 'number' || !isFinite(v)) F.push({ vag, typ: 'fel-typ', text: `väntade ett tal, fick ${typNamn(v)}`, stoppar: true }); return; }
      if (f === 'text') { if (typeof v !== 'string' && typeof v !== 'number') F.push({ vag, typ: 'fel-typ', text: `väntade en text, fick ${typNamn(v)}`, stoppar: true }); return; }
      if (f === 'lista') { if (!Array.isArray(v)) { F.push({ vag, typ: 'fel-typ', text: `väntade en lista, fick ${typNamn(v)}`, stoppar: true }); return; } if (sv.length) v.forEach((x, i) => ga(x, sv[0], `${vag}.${i}`)); return; }
      if (f === 'objekt') {
        if (typeof v !== 'object' || Array.isArray(v)) { F.push({ vag, typ: 'fel-typ', text: `väntade ett objekt, fick ${typNamn(v)}`, stoppar: true }); return; }
        Object.keys(sv).forEach((k) => ga(v[k], sv[k], vag ? `${vag}.${k}` : k));
        Object.keys(v).forEach((k) => {
          const vk = vag ? `${vag}.${k}` : k;
          if (k[0] === '_' || k in sv || valfri(vk)) return;
          const kand = Object.keys(sv).map((x) => [x, levenshtein(k.toLowerCase(), x.toLowerCase())]).sort((x, y) => x[1] - y[1])[0];
          F.push({ vag: vk, typ: 'okänd nyckel', text: kand && kand[1] <= Math.max(2, Math.floor(k.length / 3)) ? `okänd nyckel – menade du "${kand[0]}"?` : 'okänd nyckel – används inte av mallarna', stoppar: false });
        });
      }
    };
    ga(d, S, '');
    // betyg 1–4 (heltal) och rimliga värden
    const blad = (v, vag, ut = []) => { if (Array.isArray(v)) v.forEach((x, i) => blad(x, `${vag}.${i}`, ut)); else if (v && typeof v === 'object') Object.keys(v).forEach((k) => blad(v[k], vag ? `${vag}.${k}` : k, ut)); else ut.push([vag, v]); return ut; };
    blad(d, '').forEach(([vag, v]) => {
      if (typeof v !== 'number') return;
      if (/\.betyg$/.test(vag) && !/^skala\./.test(vag)) { if (![1, 2, 3, 4].includes(v)) F.push({ vag, typ: 'betyg', text: `betyget ${v} finns inte – skalan är 1–4`, stoppar: true }); return; }
      const r = RIMLIG.find(([re]) => re.test(vag));
      if (r && (v < r[1] || v > r[2])) F.push({ vag, typ: 'rimlighet', text: `${tal(v)} ligger utanför ${tal(r[1])}–${tal(r[2])} – stämmer värdet?`, stoppar: false });
      else if (!r && v < 0 && !/^forra\./.test(vag)) F.push({ vag, typ: 'rimlighet', text: `negativt värde (${tal(v)}) – stämmer värdet?`, stoppar: false });
    });
    const h = (p) => hamta(d, p);
    // BMI ur vikt och längd
    const vi = h('matt.vikt.v'), la = h('matt.langd.v'), bmi = h('matt.bmi.v');
    if (arTal(vi) && arTal(la) && la > 0 && arTal(bmi)) { const r = vi / Math.pow(la / 100, 2); if (Math.abs(r - bmi) > 1) F.push({ vag: 'matt.bmi.v', typ: 'rimlighet', text: `BMI ${tal(bmi)} stämmer inte med vikt och längd (${tal(r1(r))})`, stoppar: false }); }
    // ålder ur födelsedatum och testdag
    const fo = String(h('klient.fodd') || ''), td = String(h('test.datum') || ''), al = h('klient.alder');
    if (/^\d{4}-\d{2}-\d{2}$/.test(fo) && /^\d{4}-\d{2}-\d{2}$/.test(td) && arTal(al)) { const a0 = +td.slice(0, 4) - +fo.slice(0, 4) - (td.slice(5) < fo.slice(5) ? 1 : 0); if (a0 !== al) F.push({ vag: 'klient.alder', typ: 'rimlighet', text: `åldern ${al} stämmer inte med födelsedatum och testdag (${a0})`, stoppar: false }); }
    // normgruppen (handstyrkan) mot klientens ålder och kön
    const grupp = String(h('up.handstyrka.norm.grupp') || ''); const kon = String(h('klient.kon') || '').toLowerCase();
    const ga2 = grupp.match(/(\d+)\s*[–-]\s*(\d+)/);
    if (ga2 && arTal(al) && (al < +ga2[1] || al > +ga2[2])) F.push({ vag: 'up.handstyrka.norm.grupp', typ: 'normgrupp', text: `normgruppen ${grupp} passar inte åldern ${al} – handstyrkan jämförs inte med normen`, stoppar: true });
    const gk = /^män|\bmän\b/i.test(grupp) ? 'man' : /kvinn/i.test(grupp) ? 'kvinna' : null; const kk = /^m(an)?$/.test(kon) ? 'man' : /^k(vinna)?$/.test(kon) ? 'kvinna' : null;
    if (gk && kk && gk !== kk) F.push({ vag: 'up.handstyrka.norm.grupp', typ: 'normgrupp', text: `normgruppen ${grupp} gäller inte kön ${kon} – handstyrkan jämförs inte med normen`, stoppar: true });
    const bn = String(h('matt.bmi.norm') || ''); const bk = /^\s*män/i.test(bn) ? 'man' : /^\s*kvinn/i.test(bn) ? 'kvinna' : null;
    if (bk && kk && bk !== kk) F.push({ vag: 'matt.bmi.norm', typ: 'normgrupp', text: `BMI-normen gäller ${bk === 'man' ? 'män' : 'kvinnor'}`, stoppar: false });
    // läget i texten mot värdet och normen
    const inom = (v, a, b) => arTal(v) && arTal(a) && arTal(b) && v >= a && v <= b;
    const lageFel = (p, ok) => { const t = String(h(p) || ''); if (!t) return; if (/inom normal|^normal/i.test(t) !== ok) F.push({ vag: p, typ: 'lage', text: `"${t}" stämmer inte med värdet och normen`, stoppar: false }); };
    if (arTal(h('vald.balflexion.topp'))) lageFel('vald.balflexion.lage', inom(h('vald.balflexion.topp'), h('vald.balflexion.normalMin'), h('vald.balflexion.normalMax')));
    if (arTal(h('vald.squat.knaflexionMax.hoger'))) lageFel('vald.squat.knaflexionMax.lage', inom(h('vald.squat.knaflexionMax.hoger'), h('vald.squat.knaflexionMax.normalMin'), h('vald.squat.knaflexionMax.normalMax')) && inom(h('vald.squat.knaflexionMax.vanster'), h('vald.squat.knaflexionMax.normalMin'), h('vald.squat.knaflexionMax.normalMax')));
    // LSI-tecknet mot kilona: tecknet (med källans konvention, se asymmetrier) ska peka på samma sida som är starkast i kg
    const lsiV = h('up.axelpress.lsi.v'), apH = h('up.axelpress.hoger.kg'), apV = h('up.axelpress.vanster.kg');
    if (arTal(lsiV) && lsiV !== 0 && arTal(apH) && arTal(apV) && apH !== apV) {
      const minusV = !/minus\s*=\s*höger/i.test(String(h('up.axelpress.lsi.text') || ''));
      const enligtTecken = (lsiV < 0) === minusV ? 'vänster' : 'höger'; const enligtKg = apH > apV ? 'höger' : 'vänster';
      if (enligtTecken !== enligtKg) F.push({ vag: 'up.axelpress.lsi.v', typ: 'lage', text: `LSI ${tal(lsiV)} säger att ${enligtTecken} sida är starkare, men kilona säger ${enligtKg} – stämmer tecknet?`, stoppar: false });
    }
    const bmiN = (bn.match(/normal\s*(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)/i) || []).slice(1).map((x) => parseFloat(x.replace(',', '.')));
    if (bmiN.length === 2 && arTal(bmi) && h('matt.bmi.lage')) { const t = String(h('matt.bmi.lage')); if (/normal/i.test(t) !== inom(bmi, bmiN[0], bmiN[1])) F.push({ vag: 'matt.bmi.lage', typ: 'lage', text: `"${t}" stämmer inte med BMI ${tal(bmi)} och normen`, stoppar: false }); }
    return F;
  };
  // ersätter värden med fel typ (och betyg utanför skalan) med strukturens tomma värde – så att mallarna alltid kan ritas
  R.rensa = function (d, F) {
    const ut = JSON.parse(JSON.stringify(d)); const andrade = [];
    const S = window.UPRapportStruktur || {};
    (F || R.validera(d)).filter((f) => f.stoppar && f.vag && (f.typ === 'fel-typ' || f.typ === 'betyg')).forEach((f) => {
      const del = f.vag.split('.'); const sist = del.pop(); const for0 = del.reduce((o, k) => (o == null ? undefined : o[k]), ut); if (!for0 || typeof for0 !== 'object') return;
      const sv = f.vag.split('.').reduce((o, k) => (o == null ? undefined : Array.isArray(o) ? o[0] : o[k]), S);
      for0[sist] = sv === undefined || sv === null || typeof sv === 'number' ? null : Array.isArray(sv) ? [] : typeof sv === 'object' ? {} : ''; andrade.push(f.vag);
    });
    // okända nycklar används inte av mallarna – de tas bort ur det som ritas (de står kvar i filens kontroll)
    (F || []).filter((f) => f.typ === 'okänd nyckel' && f.vag).forEach((f) => { const del = f.vag.split('.'); const sist = del.pop(); const for0 = del.reduce((o, k) => (o == null ? undefined : o[k]), ut); if (for0 && typeof for0 === 'object') delete for0[sist]; });
    KRAVDELAR.forEach((k) => { if (!ut[k] || typeof ut[k] !== 'object') ut[k] = {}; });
    return { data: ut, andrade };
  };
  // finns det något värde alls i en del av datan? (t.ex. ingen InBody-mätning för den här klienten)
  R.harDel = (d, p) => { const v = hamta(d, p); const nagot = (x) => (arTal(x) ? true : typeof x === 'string' ? !!x.trim() : Array.isArray(x) ? x.some(nagot) : x && typeof x === 'object' ? Object.keys(x).some((k) => !/^(namn|enh|enhTid|enhRorelse|kraftEnh|bokstav|skala|titel|ovning)$/.test(k) && nagot(x[k])) : false); return nagot(v); };
  // vågens modell (inbody.modell, annars bara "InBody")
  R.ibModell = (K) => K.ren('inbody.modell') || 'InBody'; // ren text (källmärken, rubriker)
  R.ibModellK = (K) => K.sv('inbody.modell') || 'InBody'; // med data-k (sidfoten)

  /* ---------- kontexten som mallarna ritar med ---------- */
  const enhHtml = (e) => (e ? `<small class="enh${e === '°' ? ' enh-grad' : ''}">${esc(e)}</small>` : '');
  R.kontext = function (d, opt = {}) {
    const K = { d, anon: !!opt.anon, kallor: !!opt.kallor };
    K.h = (p) => hamta(d, p);
    K.a = analys(d);
    K.skalText = (b) => skalText(d, b);
    // ett tal med sökväg (data-k). o: { dec, enh, kl, rakna, k: [fler sökvägar], fk: förklaringstext, fkk: förklaringens sökväg }
    K.t = (p, o = {}) => {
      // decimalerna: mallens val, men aldrig färre än värdet har (ett tal i datan avrundas aldrig bort)
      const v = hamta(d, p); const ok = arTal(v); const dec = ok ? Math.max(o.dec ?? 0, antalDec(v)) : 0;
      const at = [`class="tal${o.kl ? ' ' + o.kl : ''}"`, `data-k="${esc([p].concat(o.k || []).join(' '))}"`];
      if (o.rakna && ok) at.push(`data-rakna="${v}" data-dec="${dec}"`);
      if (o.fk || o.fkk) at.push(K.fkAttr(o.fkk, o.fk, o.fkt));
      return `<span ${at.join(' ')}>${esc(ok ? tal(v, dec) : '–')}${enhHtml(o.enh)}</span>`;
    };
    // en text med sökväg
    const ANON_P = /^(klient\.|test\.datum$)/; // de här visas inte alls anonymiserat (eller visas som de är)
    const text0 = (v) => (v == null ? '' : typeof v === 'object' ? '' : String(v));
    const text = (v, p) => { const t = text0(v); return K.anon && t && !(p && ANON_P.test(p)) ? R.anonText(d, t) : t; };
    K.s = (p, o = {}) => { const v = text(hamta(d, p), p); return `<span data-k="${esc(p)}"${o.kl ? ` class="${o.kl}"` : ''}${o.fk || o.fkk ? ' ' + K.fkAttr(o.fkk, o.fk, o.fkt) : ''}>${esc(v || '–')}</span>`; };
    // text i löptext: märkt med sökvägen men utan streck när den saknas (o.lower = gemener)
    K.sv = (p, o = {}) => { const v = text(hamta(d, p), p); return v ? `<span data-k="${esc(p)}">${esc(o.lower ? v.toLowerCase() : v)}</span>` : ''; };
    K.st = K.sv;
    K.ren = (p) => esc(text(hamta(d, p), p));
    // skalbrickan 1–4
    K.b = (p) => { const v = hamta(d, p); if (!arTal(v)) return ''; return `<i class="bb" data-b="${v}" data-k="${esc(p)}" data-fk="${esc(skalText(d, v))}" data-fk-t="Betyg ${v}" aria-label="Betyg ${v}: ${esc(skalText(d, v))}">${v}</i>`; };
    // förklaring vid hovring/fokus: rapportens egen text (sökväg) eller en given text
    K.fkAttr = (p, txt, titel) => { const t = txt ?? (p ? text(hamta(d, p), p) : ''); if (!t) return ''; return `data-fk="${esc(t)}"${p ? ` data-fk-k="${esc(p)}"` : ''}${titel ? ` data-fk-t="${esc(titel)}"` : ''}`; };
    // klienten (anonymiserad: initialer, inget födelsedatum eller företag)
    K.namn = () => { const n = text(K.h('klient.namn')); if (!K.anon) return `<span data-k="klient.namn">${esc(n || 'Klient')}</span>`; return esc(R.initialer(n) || 'Klient'); };
    K.forsta = () => { const n = String(K.h('klient.namn') || '').split(/\s+/)[0]; return K.anon || !n ? '' : esc(n); };
    K.kalla = (k) => `<span class="kalla">${esc(k)}</span>`;
    K.ik = (id, ton) => `<span class="k-ik"${ton ? ` data-ton="${ton}"` : ''}><svg class="ik" aria-hidden="true"><use href="#${id}"/></svg></span>`;
    K.svg = (id, kl = 'ik') => `<svg class="${kl}" aria-hidden="true"><use href="#${id}"/></svg>`;
    // korttopp: ikon, rubrik, källa
    K.topp = (rubrik, ik, kalla, ton, extra = '') => `<div class="k-topp">${ik ? K.ik(ik, ton) : ''}<h3 class="h3">${rubrik}</h3>${extra}${kalla ? K.kalla(kalla) : ''}</div>`;
    // H/V-par: "39° · 22°" med brickor
    K.hv = (pH, pV, o = {}) => `<span class="nowrap">${K.t(pH, o)}${o.bH ? K.b(o.bH) : ''}<span class="dim"> H · </span>${K.t(pV, o)}${o.bV ? K.b(o.bV) : ''}<span class="dim"> V</span></span>`;
    K.i = 0; K.an = (kl = 'an') => `${kl}" style="--i:${K.i++}`; // stegvis entré: class="${K.an()}"
    return K;
  };

  /* ---------- komponenter ---------- */
  // ring som i Fitness. Slutläget är en hel båge; vid visning ritas den fram med segment som tonas in (bara opacity).
  R.ring = function (o) {
    const S = o.storlek || 96, tj = o.tjock || 9, c = S / 2, r = (S - tj) / 2 - 1, C = 2 * Math.PI * r;
    const p = arTal(o.v) && arTal(o.max) && o.max > 0 ? klam(o.v / o.max, 0, 1) : 0;
    const pt = (f) => [c + r * Math.sin(f * 2 * Math.PI), c - r * Math.cos(f * 2 * Math.PI)];
    let seg = '';
    const N = Math.max(1, Math.round(p * 44)); const vant = o.fordrojning || 0;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * p, a1 = Math.min(p, ((i + 1) / N) * p + 0.004);
      const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
      seg += `<path class="ring-seg" ${o.ton ? `data-ton="${o.ton}"` : ''} style="--d:${vant + i * 22}ms${o.farg ? `;stroke:${o.farg}` : ''}" stroke-width="${tj}" d="M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)}"/>`;
    }
    let mal = '', zon = '';
    // målzonen: spåret från målet till 100 % tonat i guld, strecket är zonens början
    if (arTal(o.mal) && o.max) { const f = klam(o.mal / o.max, 0, 1); if (f < 1) zon = `<circle class="ring-zon" cx="${c}" cy="${c}" r="${r}" stroke-width="${tj}" stroke-dasharray="0 ${(f * C).toFixed(2)} ${((1 - f) * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 ${c} ${c})"/>`; const ri = r - tj / 2, ry = r + tj / 2; const s = Math.sin(f * 2 * Math.PI), co = Math.cos(f * 2 * Math.PI); mal = `<line class="ring-mal" x1="${(c + ri * s).toFixed(2)}" y1="${(c - ri * co).toFixed(2)}" x2="${(c + ry * s).toFixed(2)}" y2="${(c - ry * co).toFixed(2)}"/>`; }
    const spar = o.sparFarg ? ` style="stroke:${o.sparFarg}"` : '';
    return `<svg class="ring" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true"><circle class="ring-spar"${spar} cx="${c}" cy="${c}" r="${r}" stroke-width="${tj}"/>${zon}`
      + `<g class="ring-segment">${seg}</g><circle class="ring-bage" ${o.ton ? `data-ton="${o.ton}"` : ''} style="--slut:${vant + N * 22}ms${o.farg ? `;stroke:${o.farg}` : ''}" cx="${c}" cy="${c}" r="${r}" stroke-width="${tj}" stroke-dasharray="${(p * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 ${c} ${c})"${p === 0 ? ' opacity="0"' : ''}/>${mal}</svg>`;
  };

  // V/H-staplar (höger överst, samma skala)
  R.vh = function (K, o) {
    const vH = K.h(o.pH), vV = K.h(o.pV); const max = o.max || Math.max(vH || 0, vV || 0) * 1.15 || 1;
    const rad = (s, p, v, b, ton) => `<div class="vh-rad"><b>${s}</b><div class="vh-spar"><i class="vh-fyll an-x" data-ton="${ton || ''}" style="--v:${klam((v || 0) / max, 0, 1).toFixed(3)};--i:${K.i++}"></i></div><span>${K.t(p, { dec: o.dec, enh: o.enh })}${b ? K.b(b) : ''}</span></div>`;
    const svag = arTal(vH) && arTal(vV) && o.markeraSvag ? (vH < vV ? 'H' : 'V') : '';
    return `<div class="vh">${rad('H', o.pH, vH, o.bH, svag === 'H' ? 'markerad' : '')}${rad('V', o.pV, vV, o.bV, svag === 'V' ? 'markerad' : '')}</div>`;
  };

  // normband: spår från a till b, normens intervall i sand och värdet som prick (markerad – teal – när det är utanför normen åt fel håll)
  R.normband = function (K, o) {
    const v = K.h(o.p); const a = o.fran, b = o.till; const x = (t) => klam((t - a) / (b - a), 0, 1) * 100;
    const nMin = arTal(o.min) ? o.min : a, nMax = arTal(o.max) ? o.max : b;
    const ut = o.ton || '';
    // en etikett som skulle hamna under värdets prick (närmare än 14 % av skalan) ritas inte
    const vv = hamta(K.d, o.p); const etk = (o.etiketter || []).filter((e) => !(arTal(vv) && Math.abs(x(e.v) - x(vv)) < 14)).map((e) => `<span class="nb-etk" style="left:${x(e.v)}%">${e.html}</span>`).join('');
    return `<div class="nb"><div class="nb-spar"></div><div class="nb-norm" style="left:${x(nMin)}%;width:${(x(nMax) - x(nMin)).toFixed(2)}%"></div>${arTal(v) ? `<i class="nb-prick an-skala" data-ton="${ut}" style="left:${x(v).toFixed(2)}%;--i:${K.i++}"></i>` : ''}${etk}</div>`;
  };

  // InBody-testvärdets band (0–100, rapportens fem nivåer)
  R.inbodyBand = function (K, o = {}) {
    // lika breda steg (0–60 är ett steg), gränserna som tal, namnen under – eller som löpande rad när det är smalt (o.smal)
    const sk0 = K.h('inbody.testvarde.skala'); const sk = Array.isArray(sk0) ? sk0 : []; const v = K.h('inbody.testvarde.v'); const n = sk.length || 1;
    const nu = R.bandIndex(sk, v);
    // läget inom bandet (öppet band utan start/slut: mitt i)
    const b0 = nu < 0 ? null : sk[nu]; const inom = b0 && arTal(b0.fran) && arTal(b0.till) && b0.till > b0.fran ? klam((v - b0.fran) / (b0.till - b0.fran), 0, 1) : 0.5;
    const x = nu < 0 ? null : ((nu + inom) / n) * 100;
    const spar = sk.map((_, i) => `<i${i === nu ? ' data-nu' : ''}></i>`).join('');
    const namn = (i) => `<span${i === nu ? ' data-nu' : ''}>${K.s(`inbody.testvarde.skala.${i}.text`)}</span>`;
    const etk = o.smal ? `<div class="band-lista">${sk.map((_, i) => namn(i)).join('<i> · </i>')}</div>` : `<div class="band-etk">${sk.map((_, i) => namn(i)).join('')}</div>`;
    const tick = sk.map((b, i) => `<span style="left:${(i / n * 100).toFixed(2)}%">${K.t(`inbody.testvarde.skala.${i}.fran`, { k: i > 0 ? [`inbody.testvarde.skala.${i - 1}.till`] : [] })}</span>`).join('')
      + (sk.length ? `<span style="left:100%">${K.t(`inbody.testvarde.skala.${sk.length - 1}.till`)}</span>` : '');
    const prick = x != null ? `<i class="nb-prick an-skala" data-ton="guld" style="left:${x.toFixed(1)}%;top:-2.5px;--i:${K.i++}"></i>` : '';
    return `<div class="band${o.kl ? ' ' + o.kl : ''}"><div style="position:relative"><div class="band-spar">${spar}</div>${prick}</div><div class="band-tick">${tick}</div>${o.utanText ? '' : etk}</div>`;
  };

  // Rekordtrappan: en guldlinje som stiger i tre små steg mot en punkt (formelement, inte logotypen)
  R.trappa = function (o = {}) {
    const b = o.b || 150, h = o.h || 14, s = o.steg || 3.4, start = o.start ?? 0.64, l = o.langd ?? 0.08;
    let x = b * start, y = h - 1.5; let d = `M1,${y} H${x.toFixed(1)}`;
    for (let i = 0; i < 3; i++) { y -= s; d += ` V${y.toFixed(1)} H${(x += b * l).toFixed(1)}`; }
    d += ` H${(b - 4).toFixed(1)}`;
    return `<svg class="trappa${o.kl ? ' ' + o.kl : ''}" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}" aria-hidden="true"><path d="${d}" ${o.farg ? `style="stroke:${o.farg}"` : ''}/><circle cx="${b - 3}" cy="${y.toFixed(1)}" r="${o.prick || 2.6}" ${o.farg ? `style="fill:${o.farg}"` : ''}/></svg>`;
  };

  // logotypen (symbolen ur projektets index.html, currentColor)
  /* Kortspalter: webbläsaren fördelar korten med CSS-spalter, sedan flyttas de in i riktiga spalter
     så att sista kortet i varje spalt kan sträckas – alla spalter slutar i samma linje. Körs efter ritning
     och igen när typsnitten har laddats (höjderna ändras). */
  R.jamnaSpalter = (rot) => {
    (rot || document).querySelectorAll('[data-spalter]').forEach((el) => {
      // ryms korten inte i spalterna (långa texter, en annan klients data) blir luften tätare i steg – data-tat 1–3 (2026-12-14)
      el.removeAttribute('data-tat');
      const max = parseInt(getComputedStyle(el).columnCount, 10) || 0;
      for (let tat = 0; tat <= 3; tat++) {
        if (tat) el.setAttribute('data-tat', String(tat));
        el.querySelectorAll(':scope > .spalt').forEach((s) => { while (s.firstChild) el.insertBefore(s.firstChild, s); s.remove(); });
        el.removeAttribute('data-jamn');
        const kort = [...el.children]; if (kort.length < 2) return;
        const grupper = []; let forra = null;
        kort.forEach((k) => { const x = k.getBoundingClientRect().left; if (forra === null || Math.abs(x - forra) > 2) { grupper.push([]); forra = x; } grupper[grupper.length - 1].push(k); });
        if (grupper.length < 2) return;
        grupper.forEach((g) => { const s = document.createElement('div'); s.className = 'spalt'; el.insertBefore(s, g[0]); g.forEach((k) => s.appendChild(k)); });
        el.setAttribute('data-jamn', '');
        const spiller = (max && grupper.length > max) || [...el.querySelectorAll(':scope > .spalt')].some((s) => s.scrollHeight > el.clientHeight + 1);
        if (!spiller || !el.matches('.m3-widgets')) return;
      }
    });
  };

  /* Bilagan: spalterna balanseras av webbläsaren. Blir innehållet högre (källorna visas, en annan klients data) och
     spiller över i en femte spalt prövas i tur och ordning: fyll spalterna i ordning, tätare rader med balanserade
     spalter, tätare rader i ordning. Det första som ryms gäller. */
  // Ditt nästa steg (en rad med kort): bredderna justeras tills textens höjd är så lika som möjligt i alla kort,
  // så att inget kort har stort tomrum nertill. Varje kort minst 11 % av bredden.
  R.jamnaSteg = (rot) => {
    (rot || document).querySelectorAll('.m1-steg .steg').forEach((st) => {
      const kort = [...st.children].filter((c) => c.classList.contains('steg-rad'));
      if (kort.length < 2 || kort.length > 5) return;
      const inne = kort.map((k) => k.querySelector(':scope > div'));
      let w = kort.map(() => 1);
      let bast = null;
      for (let v = 0; v < 24; v++) {
        st.style.gridTemplateColumns = w.map((x) => `minmax(min-content, ${x.toFixed(3)}fr)`).join(' ');
        const h = inne.map((d) => d.scrollHeight);
        const max = Math.max(...h), min = Math.min(...h);
        if (!bast || max < bast.max) bast = { max, w: w.slice() };
        if (max - min < 4) break;
        const snitt = h.reduce((a, b) => a + b, 0) / h.length;
        w = w.map((x, i) => x * Math.pow(h[i] / snitt, 1));
        const sum = w.reduce((a, b) => a + b, 0);
        w = w.map((x) => Math.max(.11 * kort.length, x / sum * kort.length));
      }
      st.style.gridTemplateColumns = bast.w.map((x) => `minmax(min-content, ${x.toFixed(3)}fr)`).join(' ');
    });
  };

  R.passaBilagor = (rot) => {
    // 2026-12-14 (användaren visade korten med olika bredd: symmetrifel): stegkorten är lika breda med rubrik, Därför och Gör på
    // samma linjer (ios.css sist) – R.jamnaSteg (bredd efter textmängden) anropas inte längre
    (rot || document).querySelectorAll('.bilaga').forEach((el) => {
      const satt = (fyll, tat) => { if (tat === 'luft') { el.setAttribute('data-luft', ''); tat = false; } else el.removeAttribute('data-luft'); if (fyll) el.setAttribute('data-fyll', 'auto'); else el.removeAttribute('data-fyll'); if (tat === 3) el.setAttribute('data-tat3', ''); else el.removeAttribute('data-tat3'); if (tat) el.setAttribute('data-tat', tat >= 2 ? '2' : ''); else el.removeAttribute('data-tat'); };
      // spiller = en extra spalt i sidled eller innehåll under bilagans nederkant
      const spiller = () => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      // först ett luftigare läge (mall med plats över fyller ut sidan i stället för att lämna en tom yta nertill)
      const lagen = [[false, 'luft'], [false, false], [true, false], [false, true], [true, true], [false, 2], [true, 2], [false, 3], [true, 3]];
      el.removeAttribute('data-spill');
      // symmetri (2026-12-14): av lägena som ryms väljs det där spalterna slutar jämnast (förut det första som rymdes) – vid lika vinner det luftigaste
      // spalten räknas ur läget i sidled (indragna rader och kort hamnade förut i en egen "spalt" och förstörde jämförelsen)
      const ojamn = () => { const bb = el.getBoundingClientRect(); const cs = getComputedStyle(el); const n = parseInt(cs.columnCount, 10) || 4; const gap = (parseFloat(cs.columnGap) || 0) * (el.offsetWidth ? bb.width / el.offsetWidth : 1); // förminskad sida: gapet i skärmens pixlar
        const bredd = (bb.width - gap * (n - 1)) / n; const slut = new Array(n).fill(null);
        el.querySelectorAll('.del :is(.rad, tr, p, li, .pass, .ovn, .del-topp, .del-under, .band, .uppv, .et-teal)').forEach((d) => { for (const r of d.getClientRects()) { if (!r.height) continue;
          const i = Math.min(n - 1, Math.max(0, Math.floor((r.left + 2 - bb.left) / (bredd + gap)))); slut[i] = Math.max(slut[i] || 0, r.bottom); } });
        // mätt mot bilagans nederkant: både ojämna spalter och en tom yta under dem kostar (förut vann det tätaste läget och lämnade tomt nertill)
        const v = slut.filter((x) => x != null); return v.length ? Math.max(0, bb.bottom - Math.min(...v)) : 0; };
      // först med avsnitten hela (ingen spalt börjar med lösa rader); ryms det inte får de delas (data-dela)
      el.querySelectorAll(':scope > .del[data-slut]').forEach((d) => { d.removeAttribute('data-slut'); d.style.removeProperty('--luft-x'); d.style.removeProperty('padding-bottom'); });
      el.querySelectorAll('[data-slut-el]').forEach((x) => { x.removeAttribute('data-slut-el'); x.style.removeProperty('padding-top'); x.style.removeProperty('padding-bottom'); });
      el.querySelectorAll('[data-ny-spalt]').forEach((x) => { x.removeAttribute('data-ny-spalt'); x.style.removeProperty('break-before'); });
      const hojd = new Map(); el.querySelectorAll(':scope > .del').forEach((d) => hojd.set(d, d.offsetHeight));
      // varje kombination av delning och täthet som ryms får ett pris: ojämnhet i px + straff för att dela avsnitt (lösa rader
      // överst i en spalt) – det billigaste vinner, vid lika det luftigaste. Mall 1: hela avsnitt lämnade spalt 2 165 px kortare.
      const val = (dela) => { if (dela) { hojd.forEach((h, d) => { if (h < dela) d.setAttribute('data-hel', ''); else d.removeAttribute('data-hel'); }); el.setAttribute('data-dela', dela === 1 ? 'alla' : ''); }
        else { el.removeAttribute('data-dela'); el.querySelectorAll(':scope > .del[data-hel]').forEach((d) => d.removeAttribute('data-hel')); } };
      const STRAFF = { 0: 0, 190: 25, 130: 40, 100: 55, 1: 120 };
      // Valet minns per innehåll och bredd (2026-12-14, användaren: "det laggar när man byter"): sökningen lägger ut bilagan upp till 45 gånger
      // (0,7 s per blad) – samma text i samma bredd med samma typsnitt ger samma val, så det räknas bara en gång.
      const pp = el.closest('.papper'); const tx = el.textContent; let hs = 0; for (let n = 0; n < tx.length; n++) hs = (hs * 31 + tx.charCodeAt(n)) | 0;
      const nyckel = [pp ? pp.className : '', pp && pp.hasAttribute('data-kallor') ? 1 : 0, el.className, el.offsetWidth, el.clientHeight, tx.length, hs, document.fonts ? document.fonts.status : ''].join('|');
      // minnet följer fliken (sessionStorage: bara nyckelns kontrollsumma och valet – ingen klientdata), så att bytet mellan exemplen också går fort
      if (!R.passaMinne) { R.passaMinne = new Map(); try { JSON.parse(sessionStorage.getItem('up-passa-1') || '[]').forEach((x) => R.passaMinne.set(x[0], x[1])); } catch { /* ingen lagring */ } }
      const minne = R.passaMinne;
      let bast = minne.get(nyckel) || null;
      if (!bast) for (const dela of [0, 190, 130, 100, 1]) {
        val(dela);
        for (const [fyll, tat] of lagen) { satt(fyll, tat); if (spiller()) continue; const p = ojamn() + STRAFF[dela]; if (!bast || p < bast.p - 6) bast = { dela, fyll, tat, p }; }
      }
      if (bast && !minne.has(nyckel)) { minne.set(nyckel, bast); try { sessionStorage.setItem('up-passa-1', JSON.stringify([...minne].slice(-60))); } catch { /* ingen lagring */ } }
      if (bast) {
        val(bast.dela); satt(bast.fyll, bast.tat);
        // plats över nertill: raderna och delarna får jämnt mer luft (--luft-x) tills spalterna fyller ut höjden – ingen tom yta under bilagan
        el.style.removeProperty('--luft-x');
        if (!bast.fyll) {
          let bra = 0, bastO = ojamn();
          for (let x = 0.25; x <= 5; x += 0.25) { el.style.setProperty('--luft-x', x + 'px'); if (spiller()) break; const o = ojamn(); if (o < bastO) { bastO = o; bra = x; } }
          if (bra) el.style.setProperty('--luft-x', bra + 'px'); else el.style.removeProperty('--luft-x');
        }
        ensammaRubriker(el, spiller);
        jamnaSlut(el, bra0(el), spiller);
        return;
      }
      el.setAttribute('data-spill', ''); // ryms inte ens tätast – checklistan säger det (layoutfel "utanför papperet")
    });
  };

  /* Rekordtrappan som en rad i samma rutnät som kolumnerna den hör till: n celler, en per kolumn. Linjen går genom
     mellanrummet och reser sig exakt där nästa kolumn börjar, slutpricken har luft mot kanten. Bara CSS – följer kolumnerna
     i alla bredder och i utskriften. */
  R.trappaCeller = (n = 3) => Array.from({ length: n }, (_, i) => `<span class="tr-steg${i === 0 ? ' tr-forst' : ''}${i === n - 1 ? ' tr-sist' : ''}" style="--y:${i}" aria-hidden="true">${i === 0 ? '<i class="tr-start"></i>' : ''}${i === n - 1 ? '<i class="tr-slut"></i>' : ''}</span>`).join('');

  R.logo = (kl = '') => `<svg class="${kl}" viewBox="0 0 1274.2 395" role="img" aria-label="UPerformance"><use href="#logo"/></svg>`;

  /* ---------- kroppen i linjestil (sedd framifrån: personens höger till vänster i bild, som i InBody-rapporten) ---------- */
  // halva konturen (personens vänstra sida, x ≥ 100), speglas och jämnas till med Catmull-Rom
  const KROPP_HALV = [
    [107.5, 54], [108.5, 65], [116, 72], [128, 76.5], [139, 81], [146, 89], [149.5, 101], [152, 120], [155.5, 142], [159, 162], [164, 184], [169, 206], [172.5, 223],
    [176.5, 235], [178.5, 249], [176, 260], [171, 261], [168, 251], [165.5, 238], [162, 227], [156, 204], [150, 182], [145.5, 163], [142, 141], [139, 121], [135.5, 106],
    [132.5, 118], [130.5, 136], [127.5, 155], [126.5, 171], [129.5, 188], [133.5, 205], [134.5, 226], [132.5, 252], [129.5, 282], [127.5, 306], [127, 325], [129.5, 347],
    [127.5, 371], [122.5, 393], [120, 405], [123.5, 417], [126, 425], [115, 428.5], [108, 425.5], [107.5, 408], [108, 389], [106, 359], [106, 323], [104.5, 297],
    [103, 266], [102, 244], [100, 237],
  ];
  function glatt(P, t = 1) {
    const n = P.length; const f = (v) => +v.toFixed(1); let d = `M${P[0][0]},${P[0][1]}`;
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6 * t)},${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)},${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${p2[0]},${p2[1]}`;
    }
    return d + 'Z';
  }
  const KROPP_D = glatt(KROPP_HALV.concat(KROPP_HALV.slice(0, -1).reverse().map(([x, y]) => [200 - x, y])), 0.92);
  // leder (personens vänstra sida; höger = 200 − x)
  R.LEDER = { axel: [139, 87], armbage: [148, 160], hand: [174, 248], hoft: [117, 214], kna: [116.5, 316], fot: [117, 402], nacke: [100, 66] };
  R.KROPP_D = KROPP_D;
  // zonerna för InBody-segmenten (klipps av konturen)
  const ZON = {
    vArm: 'M128,58 L200,58 L200,300 L146.5,300 L146.5,205 L143.5,150 L139.5,108 Z',
    hArm: 'M72,58 L0,58 L0,300 L53.5,300 L53.5,205 L56.5,150 L60.5,108 Z',
    bal: 'M72,58 L128,58 L139.5,108 L143.5,150 L146.5,205 L140,214 L100,226 L60,214 L53.5,205 L56.5,150 L60.5,108 Z',
    vBen: 'M100,226 L140,214 L146.5,214 L146.5,440 L100,440 Z',
    hBen: 'M100,226 L60,214 L53.5,214 L53.5,440 L100,440 Z',
  };
  R.kropp = function (o = {}) {
    const id = 'kr' + Math.random().toString(36).slice(2, 7);
    const zoner = o.zoner ? Object.keys(ZON).map((z) => `<path d="${ZON[z]}" fill="${o.zoner[z] || 'none'}"/>`).join('') : '';
    const led = o.leder ? Object.entries(R.LEDER).filter(([k]) => o.leder.includes(k)).map(([, [x, y]]) => `<circle cx="${x}" cy="${y}" r="3.2"/><circle cx="${200 - x}" cy="${y}" r="3.2"/>`).join('') : '';
    return `<svg class="kropp${o.kl ? ' ' + o.kl : ''}" viewBox="${o.vy || '0 0 200 440'}" ${o.b ? `width="${o.b}" height="${o.h}"` : ''} aria-hidden="true">
      <defs><clipPath id="${id}"><path d="${KROPP_D}"/></clipPath></defs>
      <path d="${KROPP_D}" fill="${o.fyll || '#fff'}"/>
      <g clip-path="url(#${id})">${zoner}</g>
      <path d="${KROPP_D}" fill="none" stroke="${o.linje || 'var(--teal)'}" stroke-width="${o.tjock || 1.3}" stroke-linejoin="round"/>
      <ellipse cx="100" cy="32" rx="16.5" ry="21.5" fill="${o.fyll || '#fff'}" stroke="${o.linje || 'var(--teal)'}" stroke-width="${o.tjock || 1.3}"/>
      ${o.extra || ''}<g class="kropp-leder" fill="${o.ledFarg || 'var(--guld)'}" stroke="#fff" stroke-width="1.2">${led}</g></svg>`;
  };

  /* ---------- spindeln: områdespoängen 1–4 ---------- */
  R.spindel = function (K, o = {}) {
    const om = K.a.omraden; const n = om.length; const S = o.storlek || 220, c = S / 2, rMax = S / 2 - (o.marg || 34);
    const pt = (i, f) => { const a = -Math.PI / 2 + (i / n) * 2 * Math.PI; return [c + Math.cos(a) * rMax * f, c + Math.sin(a) * rMax * f]; };
    const fr = (p) => (p - 0) / 4; // 0–4, så att 1 inte hamnar i mitten
    // 2026-12-14 (användaren: "fixa spindeln också, mer premium"): ringarna som mjuka band (varannan tonad), hårfina axlar,
    // ytan med toning och ren kant, punkterna som vita pärlor med tealring. En axel utan värde är streckad och får ingen punkt.
    // Inga filter på SVG-former (blir fyrkantiga skuggor) – djupet kommer av toningarna.
    const har = om.map((x) => arTal(x.poang));
    const ring = (f) => om.map((_, i) => pt(i, f).map((v) => v.toFixed(1)).join(',')).join(' ');
    let natt = `<polygon points="${ring(1)}" fill="url(#sp-botten)" stroke="rgba(47,98,112,.2)" stroke-width=".8" stroke-linejoin="round"/>`;
    natt += `<polygon points="${ring(fr(3))}" fill="rgba(255,255,255,.7)" stroke="none"/><polygon points="${ring(fr(2))}" fill="rgba(47,98,112,.045)" stroke="none"/><polygon points="${ring(fr(1))}" fill="rgba(255,255,255,.8)" stroke="none"/>`;
    [1, 2, 3].forEach((s) => { natt += `<polygon points="${ring(fr(s))}" fill="none" stroke="${s === 3 ? 'rgba(148,112,63,.55)' : 'rgba(47,98,112,.13)'}" stroke-width="${s === 3 ? .8 : .5}" ${s === 3 ? 'stroke-dasharray="2.2 2.2"' : ''} stroke-linejoin="round"/>`; });
    om.forEach((_, i) => { const [x, y] = pt(i, 1); natt += `<line x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(47,98,112,${har[i] ? .14 : .22})" stroke-width=".5" ${har[i] ? '' : 'stroke-dasharray="1.5 2.5"'}/>`; });
    // ytan: ett område utan värde dras in till mitten (ingen kant ritas dit) – annars skulle kanten mellan grannarna
    // korsa axeln och se ut som ett lågt värde. Kanten ritas bara mellan två grannar som båda har värde; etiketten blir –.
    const P = om.map((x, i) => (har[i] ? pt(i, fr(x.poang)) : [c, c]).map((v) => v.toFixed(1)));
    const alla = har.every(Boolean), nagon = har.some(Boolean);
    const fyll = nagon ? `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="url(#sp-yta)" stroke="${alla ? 'var(--teal)' : 'none'}" stroke-width="1.7" stroke-linejoin="round"/>` : '';
    const kant = alla ? '' : om.map((_, i) => { const j = (i + 1) % n; return har[i] && har[j] ? `M${P[i].join(' ')}L${P[j].join(' ')}` : ''; }).join('');
    const kanter = kant ? `<path d="${kant}" fill="none" stroke="var(--teal)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const prickar = om.map((x, i) => { if (!har[i]) return ''; const [px, py] = pt(i, fr(x.poang)); return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.3" fill="#fff" stroke="var(--teal)" stroke-width="1.7"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.1" fill="var(--guld-djup)"/>`; }).join('');
    const skal = [1, 2, 3, 4].map((s) => { const [x, y] = pt(0, fr(s)); return `<text x="${(x - 5).toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="var(--text-2)" font-family="Poppins, sans-serif">${s}</text>`; }).join('');
    const defs = `<defs><linearGradient id="sp-yta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6270" stop-opacity=".34"/><stop offset="1" stop-color="#2f6270" stop-opacity=".12"/></linearGradient><linearGradient id="sp-botten" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe9e0" stop-opacity=".75"/><stop offset="1" stop-color="#e1dbd2" stop-opacity=".4"/></linearGradient></defs>`;
    return `<svg class="spindel" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true" style="overflow:visible">${defs}${natt}${skal}
      <g class="an-skala" style="transform-origin:${c}px ${c}px;--i:${K.i++}">${fyll}${kanter}${prickar}</g></svg>`;
  };

  /* ---------- block per källa (kompakta, alla värden) ---------- */
  const B = R.block = {};
  const rad = (namn, varde, o = {}) => `<div class="rad${o.kl ? ' ' + o.kl : ''}"${o.fk ? ' ' + o.fk : ''}><span>${namn}</span><span>${varde}</span></div>`;
  R.rad = rad;

  // kropp och grunddata (UP-testet)
  B.matt = (K) => rad('Vikt', K.t('matt.vikt.v', { enh: K.h('matt.vikt.enh') }))
    + rad('Längd', K.t('matt.langd.v', { dec: 1, enh: K.h('matt.langd.enh') }))
    + rad(`BMI <span class="dim">· ${K.s('matt.bmi.lage')}</span>`, K.t('matt.bmi.v'), { fk: K.fkAttr('matt.bmi.norm', null, 'BMI – norm') })
    + rad('Ålder', K.t('klient.alder', { enh: 'år' }));

  B.hallningUp = (K) => {
    const hp = 'up.hallning';
    return rad(K.sv(`${hp}.golvTillHoft.namn`), K.hv(`${hp}.golvTillHoft.hoger`, `${hp}.golvTillHoft.vanster`, { enh: K.h(`${hp}.golvTillHoft.enh`) }))
      + rad(K.sv(`${hp}.golvTillAxel.namn`), K.hv(`${hp}.golvTillAxel.hoger`, `${hp}.golvTillAxel.vanster`, { enh: K.h(`${hp}.golvTillAxel.enh`) }))
      + rad(K.sv(`${hp}.backenlutning.namn`), K.t(`${hp}.backenlutning.v`, { enh: K.h(`${hp}.backenlutning.enh`) }))
      + rad(K.s(`${hp}.wingspan.text`), `${K.t(`${hp}.wingspan.v`, { enh: K.h(`${hp}.wingspan.enh`) })} <span class="dim">kvot</span> ${K.t(`${hp}.wingspan.kvot`, { dec: 2 })}`);
  };

  B.valdHallning = (K) => ['axelfall', 'hoftfall', 'nackflexion', 'backenFram'].map((k) => {
    const p = `vald.hallning.${k}`; const s = K.h(`${p}.sida`);
    return rad(K.sv(`${p}.namn`), `${K.t(`${p}.v`, { dec: k.endsWith('fall') ? 1 : undefined, enh: K.h(`${p}.enh`) })}${s ? ` <span class="dim">${K.s(`${p}.sida`)}</span>` : ''}`);
  }).join('');

  B.imtp = (K) => `${rad('Kraft', `${K.t('up.imtp.kraft', { enh: K.h('up.imtp.kraftEnh') })} <span class="dim">·</span> ${K.t('up.imtp.kg', { enh: 'kg' })}`)}`
    + rad(`Per kg kroppsvikt <span class="dim">· norm ${K.t('up.imtp.norm.min', { dec: 1, kl: 'dim' })}–${K.t('up.imtp.norm.max', { dec: 1, kl: 'dim' })}</span>`, `${K.t('up.imtp.perKg.v', { dec: 1, fkk: 'up.imtp.norm.text', fkt: 'Normen' })}${K.b('up.imtp.perKg.betyg')}`);

  B.axelpress = (K) => rad('Höger', `${K.t('up.axelpress.hoger.kg', { enh: 'kg' })} <span class="dim">·</span> ${K.t('up.axelpress.hoger.perKg', { dec: 2 })}<span class="dim">/kg</span>${K.b('up.axelpress.hoger.betyg')}`)
    + rad('Vänster', `${K.t('up.axelpress.vanster.kg', { enh: 'kg' })} <span class="dim">·</span> ${K.t('up.axelpress.vanster.perKg', { dec: 2 })}<span class="dim">/kg</span>${K.b('up.axelpress.vanster.betyg')}`)
    + rad(`Norm per kg <span class="dim">·</span> LSI`, `${K.t('up.axelpress.norm.min', { dec: 2, kl: 'dim', fkk: 'up.axelpress.norm.text', fkt: 'Normen' })}–${K.t('up.axelpress.norm.max', { dec: 2, kl: 'dim' })} <span class="dim">·</span> ${K.t('up.axelpress.lsi.v', { enh: '%', fkk: 'up.axelpress.lsi.text', fkt: 'LSI' })}`);

  // handstyrkans norm på egen rad (ryms i smala spalter)
  B.handNorm = (K) => `<p class="txt txt-liten norm-rad">Norm ${K.s('up.handstyrka.norm.grupp')}: <span class="nowrap">svag <b>${K.s('up.handstyrka.norm.svag', { kl: 'tal' })}</b></span> · <span class="nowrap">normal <b class="tal" data-k="up.handstyrka.norm.normal up.handstyrka.norm.normalMin up.handstyrka.norm.normalMax">${K.sv('up.handstyrka.norm.normal')}</b></span> · <span class="nowrap">stark <b>${K.s('up.handstyrka.norm.stark', { kl: 'tal' })}</b></span></p>`;
  B.hand = (K, o = {}) => (o.utanVarden ? '' : rad('Höger · vänster', K.hv('up.handstyrka.hoger', 'up.handstyrka.vanster', { dec: 1, enh: K.h('up.handstyrka.enh') }))) + B.handNorm(K);

  // balans på ett ben: finns något värde i up.balans.ettBen visas höger och vänster i stället för stående balans
  R.ettBen = (K) => ['hoger', 'vanster'].some((s) => ['ogonOppna', 'ogonStangda', 'svajindex'].some((f) => R.arTal(K.h(`up.balans.ettBen.${s}.${f}`))));
  B.balansEttBen = (K, o = {}) => (o.utanOppna ? '' : rad('Ögon öppna', K.hv('up.balans.ettBen.hoger.ogonOppna', 'up.balans.ettBen.vanster.ogonOppna', { enh: K.h('up.balans.ogonOppna.enh') })))
    + rad('Ögon stängda', K.hv('up.balans.ettBen.hoger.ogonStangda', 'up.balans.ettBen.vanster.ogonStangda', { enh: K.h('up.balans.ogonStangda.enh') }))
    + (o.utanSvaj ? '' : rad('Svajindex', K.hv('up.balans.ettBen.hoger.svajindex', 'up.balans.ettBen.vanster.svajindex', { dec: 1, bH: 'up.balans.ettBen.hoger.betyg', bV: 'up.balans.ettBen.vanster.betyg' })));
  B.balans = (K) => R.ettBen(K) ? B.balansEttBen(K) : rad('Ögon öppna · stängda', `${K.t('up.balans.ogonOppna.v', { enh: K.h('up.balans.ogonOppna.enh') })} <span class="dim">·</span> ${K.t('up.balans.ogonStangda.v', { enh: K.h('up.balans.ogonStangda.enh') })}`)
    + rad('Svajindex', `${K.t('up.balans.svajindex.v', { dec: 1, fkk: 'up.balans.norm', fkt: 'Svajindex' })}${K.b('up.balans.svajindex.betyg')}`);

  B.sittUp = (K) => rad(K.sv('up.sittTillStaende.namn'), `${K.t('up.sittTillStaende.tid.v', { enh: K.h('up.sittTillStaende.tid.enh') })} <span class="dim">· centrumrörelse</span> ${K.t('up.sittTillStaende.centrumrorelse.v', { enh: K.h('up.sittTillStaende.centrumrorelse.enh') })}`, { kl: 'rad-lang' });

  B.cmj = (K) => rad('Effekt · hopphöjd', `${K.t('up.cmj.effekt.v', { enh: K.h('up.cmj.effekt.enh') })} <span class="dim">·</span> ${K.t('up.cmj.hopphojd.v', { enh: K.h('up.cmj.hopphojd.enh') })}`)
    + rad(`Placering <span class="dim">${K.s('up.cmj.placering.text')}</span>`, K.t('up.cmj.placering.v', { enh: '%' }));

  // InBody 380
  B.inbodyRader = (K, o = {}) => {
    const ib = 'inbody';
    const r = (k, namn, dec) => rad(namn, K.t(`${ib}.${k}.v`, { dec, enh: K.h(`${ib}.${k}.enh`), fkk: `${ib}.${k}.text`, fkt: namn }));
    const u = o.utan || [];
    return (u.includes('fettProcent') ? '' : r('fettProcent', 'Kroppsfett', 1)) + r('fettVikt', 'Fettvikt', 1)
      + r('fettfriVikt', 'Fettfri vikt', 1) + r('skelettmuskel', 'Skelettmuskelmassa', 1)
      + rad('Visceralt fett <span class="dim">· mål ≤ ' + K.t(`${ib}.visceralFett.mal`, { kl: 'dim' }) + '</span>', K.t(`${ib}.visceralFett.v`, { fkk: `${ib}.visceralFett.text`, fkt: 'Visceralt fett' }))
      + r('kroppsvatska', 'Kroppsvätska', 1) + r('bmr', 'Basalmetabolism (BMR)', 0);
  };
  // InBody-segmenten (A–E). 2026-12-14 (användaren: "ios avataren också i de andra mallarna"): hälsoappens avatar i liten storlek
  // bredvid raderna med bokstäverna på kroppsdelarna – som InBody-sidan i den gamla rapporten. Punkterna ur avatarens egna mått
  // (window.UPAvatar, generator/avatar.mjs); utan avataren bara raderna som förut.
  const SEG_PKT = { hArm: ['armbage-h', 'handled-h'], vArm: ['armbage-v', 'handled-v'], bal: ['mage'], hBen: ['lar-h', 'kna-h'], vBen: ['lar-v', 'kna-v'] };
  B.segment = (K, o = {}) => {
    const ids = ['hArm', 'vArm', 'bal', 'hBen', 'vBen'];
    const rader = ids.map((k) => {
      const p = `inbody.segment.${k}`;
      return o.chip ? `<span class="chip"><b>${K.s(`${p}.bokstav`)}</b> ${K.sv(`${p}.namn`)} ${K.t(`${p}.v`, { enh: 'kg' })}</span>` : rad(`<b class="tal">${K.sv(`${p}.bokstav`)}</b> ${K.sv(`${p}.namn`)}`, K.t(`${p}.v`, { enh: 'kg' }));
    }).join('');
    const A = window.UPAvatar && window.UPAvatar.punkter ? window.UPAvatar : null;
    if (o.chip || !A) return rader;
    const pkt = (k) => { const ps = SEG_PKT[k].map((id) => A.punkter[id]).filter(Boolean); if (!ps.length) return null; const x = ps.reduce((s, q) => s + q[0], 0) / ps.length / A.b * 100, y = ps.reduce((s, q) => s + q[1], 0) / ps.length / A.h * 100;
      return [x, y]; };
    // en prick på kroppsdelen och bokstaven bredvid: benen utåt, armarna ovanför pricken (figuren behöver då ingen luft i sidorna),
    // C på bålen (personens höger = vänster i bilden)
    const bokst = ids.map((k) => { const q = pkt(k); if (!q) return ''; const sida = k === 'bal' ? 'm' : (/^h/.test(k) ? 'h' : 'v') + (/Arm$/.test(k) ? ' arm' : ''); const pos = `left:${q[0].toFixed(1)}%;top:${q[1].toFixed(1)}%`;
      return `${sida === 'm' ? '' : `<i class="ibseg-p" style="${pos}"></i>`}<b class="ibseg-l" data-sida="${sida}" style="${pos}">${K.sv(`inbody.segment.${k}.bokstav`)}</b>`; }).join('');
    return `<div class="ibseg"><div class="ibseg-av" aria-hidden="true"><img src="${R.esc(A.src)}" alt="">${bokst}</div><div class="ibseg-rader">${rader}</div></div>`;
  };

  // VALD: antropometri
  B.antropometri = (K, o = {}) => {
    const p = 'vald.antropometri'; const rows = K.h(`${p}.sidor`) || [];
    const top = o.lopande
      ? `<p class="txt txt-liten">${['langd', 'wingspan', 'wingspanMinusLangd', 'wingspanKvot', 'bal'].map((k) => `${K.sv(`${p}.${k}.namn`)} <b class="tal">${K.t(`${p}.${k}.v`, { dec: k === 'wingspanKvot' ? 2 : undefined, enh: K.h(`${p}.${k}.enh`) })}</b>`).join(' · ')}</p>`
      : ['langd', 'wingspan', 'wingspanMinusLangd', 'wingspanKvot', 'bal'].map((k) => rad(K.sv(`${p}.${k}.namn`), K.t(`${p}.${k}.v`, { dec: k === 'wingspanKvot' ? 2 : undefined, enh: K.h(`${p}.${k}.enh`) }))).join('');
    const tab = `<table class="tb tb-hv"><thead><tr><th>${esc(K.h(`${p}.enh`) || 'cm')}</th><th>H</th><th>V</th><th>Asym.</th></tr></thead><tbody>${rows.map((r, i) =>
      `<tr><td>${K.sv(`${p}.sidor.${i}.namn`)}</td><td>${K.t(`${p}.sidor.${i}.hoger`, { dec: 1 })}</td><td>${K.t(`${p}.sidor.${i}.vanster`, { dec: 1 })}</td><td>${K.t(`${p}.sidor.${i}.asym`, { enh: '%' })}</td></tr>`).join('')}</tbody></table>`;
    return o.bara === 'topp' ? top : o.bara === 'tab' ? tab : top + tab;
  };

  // VALD: bålflexion, squat och sitt till stå
  B.valdBal = (K) => rad(`${K.sv('vald.balflexion.namn')} <span class="dim">· topp · snitt</span>`, `${K.t('vald.balflexion.topp', { enh: '°' })} <span class="dim">·</span> ${K.t('vald.balflexion.snitt', { enh: '°' })}`)
    + rad(`<span class="dim">Normalt</span> ${K.t('vald.balflexion.normalMin', { kl: 'dim' })}–${K.t('vald.balflexion.normalMax', { enh: '°', kl: 'dim' })}`, K.s('vald.balflexion.lage', { kl: 'chip' }));
  B.valdKnaMax = (K) => rad(K.sv('vald.squat.knaflexionMax.namn'), K.hv('vald.squat.knaflexionMax.hoger', 'vald.squat.knaflexionMax.vanster', { enh: '°' }))
    + rad(`<span class="dim">Normalt</span> ${K.t('vald.squat.knaflexionMax.normalMin', { kl: 'dim' })}–${K.t('vald.squat.knaflexionMax.normalMax', { enh: '°', kl: 'dim' })}`, K.s('vald.squat.knaflexionMax.lage', { kl: 'chip' }))
    + `<p class="txt txt-liten" style="margin:2px 0 1px">${K.s('vald.squat.knaflexionMax.text')}</p>`;
  B.valdSquatTab = (K) => {
    const rows = K.h('vald.squat.sidor') || [];
    return `<table class="tb tb-hv"><thead><tr><th>Squat, botten</th><th>H</th><th>V</th><th>Asym.</th></tr></thead><tbody>${rows.map((r, i) => {
      const p = `vald.squat.sidor.${i}`;
      return `<tr${r.asym >= ASYM_TYDLIG ? ' data-markerad' : ''}><td>${K.sv(`${p}.namn`)}</td><td>${K.t(`${p}.hoger`, { enh: '°' })}</td><td>${K.t(`${p}.vanster`, { enh: '°' })}</td><td>${K.t(`${p}.asym`, { enh: '%' })}</td></tr>`;
    }).join('')}</tbody></table>`;
  };
  B.valdOvrigt = (K) => (K.h('vald.squat.ovrigt') || []).map((r, i) => rad(K.sv(`vald.squat.ovrigt.${i}.namn`), K.s(`vald.squat.ovrigt.${i}.v`, { kl: 'tal' }))).join('');
  B.valdSitt = (K) => rad(K.sv('vald.sittTillStaende.namn'), `${K.t('vald.sittTillStaende.tid', { enh: K.h('vald.sittTillStaende.enhTid') })} <span class="dim">· per rep</span> ${K.t('vald.sittTillStaende.snittPerRep', { enh: K.h('vald.sittTillStaende.enhTid') })} <span class="dim">· sidled</span> ${K.t('vald.sittTillStaende.sidledsrorelse', { enh: K.h('vald.sittTillStaende.enhRorelse') })}`, { kl: 'rad-lang' });

  // Kinetikiq: overhead squat, höften per repetition + nyckelbenets kontraktioner
  B.kinetikiq = (K, o = {}) => {
    // transponerad: en rad per mått, en kolumn per repetition (ryms i en smal spalt)
    const reps = K.h('kinetikiq.reps') || [];
    const p = (i) => `kinetikiq.reps.${i}`;
    const hv = (i, a, b, dec) => `<span class="nowrap">${K.t(`${p(i)}.${a}`, { dec })}<span class="dim">/</span><wbr>${K.t(`${p(i)}.${b}`, { dec })}</span>`; // <wbr>: med många repetitioner får paret brytas efter snedstrecket
    // o.rom === 'snitt': bara snittet (sidorna och asymmetrin står på annat ställe i mallen)
    const radAv = (namn, f) => `<tr><td>${namn}</td>${reps.map((_, i) => `<td>${f(i)}</td>`).join('')}</tr>`;
    const tab = `<table class="tb tb-kin"${reps.length > 2 ? ' data-manga' : ''}><thead><tr><th>Höft · H/V</th>${reps.map((_, i) => `<th>Rep ${K.t(`${p(i)}.rep`, { kl: 'th-tal' })}</th>`).join('')}</tr></thead><tbody>`
      + radAv('Min °', (i) => hv(i, 'minH', 'minV'))
      + radAv('Max °', (i) => hv(i, 'maxH', 'maxV'))
      + (o.rom === 'snitt' ? radAv('ROM‑snitt&nbsp;°', (i) => K.t(`${p(i)}.romSnitt`)) : radAv('ROM&nbsp;°', (i) => hv(i, 'romH', 'romV')) + radAv('<span class="tb-under">snitt</span>', (i) => K.t(`${p(i)}.romSnitt`)))
      + radAv('°/s', (i) => hv(i, 'hastH', 'hastV', 1)) + radAv('<span class="tb-under">snitt</span>', (i) => K.t(`${p(i)}.hastSnitt`, { dec: 1 }))
      + (o.rom === 'snitt' ? '' : radAv('Asymmetri', (i) => K.s(`${p(i)}.asym`, { kl: 'tal markerad-tal' })))
      + '</tbody></table>';
    const kon = (K.h('kinetikiq.kontraktioner') || []).map((k, i) => `<div class="rad"><span>${K.sv(`kinetikiq.kontraktioner.${i}.namn`)}</span><span class="kon-v"><span>${K.t(`kinetikiq.kontraktioner.${i}.cm`, { dec: 1, enh: 'cm' })}</span><span>${K.t(`kinetikiq.kontraktioner.${i}.ms`, { dec: 2, enh: 'm/s' })}</span></span></div>`).join('');
    return o.bara === 'tab' ? tab : o.bara === 'kon' ? kon : { tab, kon };
  };
  B.kinetikiqMeta = (K) => `${K.s('kinetikiq.ovning')} <span class="dim">·</span> kl. ${K.s('kinetikiq.tid')} <span class="dim">· vikt vid mätningen</span> ${K.t('kinetikiq.viktVidMatning', { enh: 'kg' })}`;

  // träningsprogrammet
  B.pass = (K, i, o = {}) => {
    const p = `program.kondition.pass.${i}`; const delar = K.h(`${p}.delar`) || [];
    if (o.kompakt) return `<div class="pass pass-kompakt"><div class="pass-topp"><b>Pass ${K.t(`${p}.nr`, { kl: 'pass-nr' })}</b><span>${K.sv(`${p}.langd`)}</span></div><p><span class="pass-uv">Uppv.</span> ${K.sv(`${p}.uppv`)}<i> · </i>${delar.map((_, j) => K.sv(`${p}.delar.${j}`)).join('<i> · </i>')}<i> · </i><span class="pass-uv">Nedv.</span> ${K.sv(`${p}.nedv`)}</p></div>`;
    return `<div class="pass${o.kl ? ' ' + o.kl : ''}"><div class="pass-topp"><b>Pass ${K.t(`${p}.nr`, { kl: 'pass-nr' })}</b><span>${K.s(`${p}.langd`)}</span></div>`
      + `<ol class="pass-delar"><li class="pass-uv"><span>Uppvärmning</span> ${K.s(`${p}.uppv`)}</li>${delar.map((_, j) => `<li>${K.s(`${p}.delar.${j}`)}</li>`).join('')}<li class="pass-uv"><span>Nedvarvning</span> ${K.s(`${p}.nedv`)}</li></ol></div>`;
  };
  B.ovning = (K, i, o = {}) => {
    const p = `program.ovningar.${i}`; const t = K.h(`${p}.text`);
    if (o.inline) return `<li class="ovn ovn-inline${o.kl ? ' ' + o.kl : ''}"><b>${K.sv(`${p}.namn`)}</b> <span class="chip chip-guld">${K.sv(`${p}.dos`)}</span>${o.omrade ? ` <i class="ovn-omr">${K.sv(`${p}.omrade`)}</i>` : ''}${t ? ` <span class="ovn-t">${K.sv(`${p}.text`)}</span>` : ''}</li>`;
    return `<li class="ovn${o.kl ? ' ' + o.kl : ''}"><div class="ovn-topp"><b>${K.sv(`${p}.namn`)}</b><span class="ovn-dos">${o.omrade ? `<i class="ovn-omr">${K.sv(`${p}.omrade`)}</i>` : ''}<span class="chip chip-guld">${K.sv(`${p}.dos`)}</span></span></div>${t && !o.utanText ? `<p>${K.sv(`${p}.text`)}</p>` : ''}</li>`;
  };
  B.uppvarmning = (K, o = {}) => {
    const p = 'program.uppvarmning';
    return `<div class="uppv"><div class="ovn-topp"><b>${K.sv(`${p}.namn`)}</b><span class="chip chip-guld">${K.sv(`${p}.dos`)}</span></div><p>${(K.h(`${p}.ovningar`) || []).map((_, i) => K.s(`${p}.ovningar.${i}`)).join(' <span class="dim">·</span> ')}</p>${o.utanKalla ? '' : `<p class="uppv-kalla">Källa: ${K.s(`${p}.kalla`)}</p>`}</div>`;
  };

  /* ---------- bilagan: alla värden som små avsnitt (mallarna väljer bort det de visar på annat sätt) ---------- */
  R.under = (text) => `<div class="del-under">${text}</div>`;
  // läsguiden ovanför bilagan (2026-12-14, användaren: "mer pedagogisk så det blir lättare att förklara för kunden"): vilken färg
  // som hör till vilken källa och vad förkortningarna betyder – bara mallarnas egna begrepp, inga nya påståenden
  // spalternas slut i samma linje (2026-12-14, användaren visade bilagor där spalterna slutade på olika höjd): sista kortet i varje
  // spalt får lite mer luft mellan sina rader (eller nertill) tills det slutar vid bilagans underkant. Kort som delas mellan två spalter
  // rörs inte (luften skulle hamna i båda bitarna). Spiller något över tas allt bort igen.
  const bra0 = (el) => parseFloat(el.style.getPropertyValue('--luft-x')) || 0;
  // en underrubrik (eller ett korts rubrik) får aldrig stå ensam längst ner i en spalt med sitt innehåll i nästa (2026-12-14, användaren
  // visade "Isometrisk axelpress" sist i en spalt): rubriken börjar då nästa spalt – bara om sidan fortfarande ryms
  function ensammaRubriker(el, spiller) {
    el.querySelectorAll('[data-ny-spalt]').forEach((x) => { x.removeAttribute('data-ny-spalt'); x.style.removeProperty('break-before'); });
    for (let varv = 0; varv < 4; varv++) {
      const rub = [...el.querySelectorAll(':scope > .del > .del-under, :scope > .del > .del-topp')].find((r) => { const n = r.nextElementSibling; if (!n) return false;
        const a = r.getBoundingClientRect(), b = n.getBoundingClientRect(); return b.top < a.top - 4; });
      if (!rub) return;
      const mal = rub.classList.contains('del-topp') ? rub.parentElement : rub;
      mal.setAttribute('data-ny-spalt', ''); mal.style.breakBefore = 'column';
      if (spiller()) { mal.removeAttribute('data-ny-spalt'); mal.style.removeProperty('break-before'); return; }
    }
    // ett kort som bara får en liten bit (under 46 px) längst ner i en spalt flyttas helt till nästa spalt, om allt ändå ryms
    for (let varv = 0; varv < 4; varv++) {
      const sk = el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1;
      const d = [...el.querySelectorAll(':scope > .del:not([data-ny-spalt])')].find((x) => { const r = x.getClientRects(); return r.length > 1 && r[0].height / sk < 46; });
      if (!d) return;
      d.setAttribute('data-ny-spalt', ''); d.style.breakBefore = 'column';
      if (spiller()) { d.removeAttribute('data-ny-spalt'); d.style.removeProperty('break-before'); return; }
    }
  }
  function jamnaSlut(el, bas, spiller) {
    const matt = () => { const bb = el.getBoundingClientRect(); const sk = el.offsetWidth ? bb.width / el.offsetWidth : 1; const cs = getComputedStyle(el);
      const n = parseInt(cs.columnCount, 10) || 4; const gap = (parseFloat(cs.columnGap) || 0) * sk; const w = (bb.width - gap * (n - 1)) / n;
      return { bb, sk, n, kol: (r) => Math.min(n - 1, Math.max(0, Math.floor((r.left + 2 - bb.left) / (w + gap)))) }; };
    const ta = () => el.querySelectorAll('[data-slut-el]').forEach((x) => { x.removeAttribute('data-slut-el'); x.style.removeProperty('padding-top'); x.style.removeProperty('padding-bottom'); });
    // luften läggs jämnt på alla rader i spalten (bara rader som står helt i spalten), högst 3 px per rad – inga stora glapp i ett enskilt kort.
    // Trycker det ut något backar den stegvis (hela, tre fjärdedelar, hälften, en fjärdedel) i stället för att ta bort allt.
    const kor = (f) => {
      for (let varv = 0; varv < 6; varv++) {
        const M = matt(); const sista = new Array(M.n).fill(null);
        el.querySelectorAll(':scope > .del').forEach((d) => { for (const r of d.getClientRects()) { if (!r.height) continue; const i = M.kol(r); if (!sista[i] || r.bottom > sista[i].b) sista[i] = { d, b: r.bottom }; } });
        let andrat = false;
        sista.forEach((s, i) => { if (!s) return; const g = ((M.bb.bottom - s.b) / M.sk - 1.5) * f; if (g < 1.5) return;
          const rader = [...el.querySelectorAll('.rad, .lista li, .m2-r, .ovn, .pass-kompakt, .del > p.txt')].filter((x) => { const rr = x.getClientRects(); return rr.length === 1 && M.kol(rr[0]) === i; });
          if (!rader.length) return; const per = Math.min(3, g / rader.length) / 2; if (per < .1) return;
          rader.forEach((x) => { const cs = getComputedStyle(x); x.setAttribute('data-slut-el', ''); x.style.paddingTop = (parseFloat(cs.paddingTop) + per) + 'px'; x.style.paddingBottom = (parseFloat(cs.paddingBottom) + per) + 'px'; });
          andrat = true; });
        if (spiller()) return false;
        if (!andrat) break;
      }
      return true;
    };
    for (const f of [1, .75, .5, .25]) { if (kor(f)) return; ta(); }
  }
  R.lasGuide = (K, o = {}) => {
    const k = [['UP-test', 'UP-test'], ['InBody', R.ibModell(K)], ['VALD', 'VALD'], ['Kinetikiq', 'Kinetikiq']].concat(o.program === false || !R.harProgram(K) ? [] : [['Program', 'Programmet']]);
    return `<div class="las-guide"${o.inline ? ' data-inline' : ''}>${o.inline ? '' : '<b>Så läser du värdena</b>'}<span class="lg-k">${k.map(([id, namn]) => `<span data-kalla="${id}"><i></i>${namn}</span>`).join('')}</span>${o.inline ? '' : '<span class="lg-f"><b>H</b> höger · <b>V</b> vänster · <b>Δ</b> skillnad mellan sidorna · siffran i rundeln = betyget 1–4</span>'}</div>`;
  };
  R.del = (K, rubrik, kalla, html, o = {}) => `<section class="del${o.kl ? ' ' + o.kl : ''}"${o.bryt ? ' data-bryt' : ''}${kalla ? ` data-k="${esc(String(kalla).split(' ')[0])}"` : ''}><div class="del-topp"><span class="et">${rubrik}</span>${kalla ? K.kalla(kalla) : ''}</div>${html}</section>`;
  R.delar = function (K, o = {}) {
    const ut = o.utan || []; const D = [];
    // delar utan något värde i datan (t.ex. ingen InBody-mätning) hoppas över
    const DEL = { inbody: 'inbody', valdHallning: 'vald.hallning', antro: 'vald.antropometri', valdRorelse: 'vald', kinetikiq: 'kinetikiq', kondition: 'program.kondition', ovningar: 'program.ovningar', uppv: 'program.uppvarmning', imtp: 'up.imtp', axelpress: 'up.axelpress', hand: 'up.handstyrka', balans: 'up.balans', cmj: 'up.cmj' };
    const med = (id, f) => { if (!ut.includes(id) && (!DEL[id] || R.harDel(K.d, DEL[id]))) D.push(f()); };
    med('matt', () => R.del(K, 'Mått', 'UP-test', rad('Vikt · längd', `${K.t('matt.vikt.v', { enh: K.h('matt.vikt.enh') })} <span class="dim">·</span> ${K.t('matt.langd.v', { dec: 1, enh: K.h('matt.langd.enh') })}`) + rad(`BMI <span class="dim">· ${K.s('matt.bmi.lage')}</span>`, K.t('matt.bmi.v')) + `<p class="txt txt-liten">${K.s('matt.bmi.norm')}</p>`));
    med('hallning', () => R.del(K, 'Hållning', 'UP-test', B.hallningUp(K)));
    med('rorlighet', () => R.del(K, 'Rörlighet och squat', 'UP-test', rad('Fotledens dorsalflexion', K.hv('up.fotDorsiflex.hoger.v', 'up.fotDorsiflex.vanster.v', { enh: '°', bH: 'up.fotDorsiflex.hoger.betyg', bV: 'up.fotDorsiflex.vanster.betyg' }))
      + rad(K.sv('up.balflexion.namn'), `${K.t('up.balflexion.v', { enh: '°' })}${K.b('up.balflexion.betyg')}`)
      + rad(K.sv('up.squat.knaflexion.namn'), K.hv('up.squat.knaflexion.hoger.v', 'up.squat.knaflexion.vanster.v', { enh: '°', bH: 'up.squat.knaflexion.hoger.betyg', bV: 'up.squat.knaflexion.vanster.betyg' }))
      + rad(K.sv('up.squat.hoftflexion.namn'), K.hv('up.squat.hoftflexion.hoger.v', 'up.squat.hoftflexion.vanster.v', { enh: '°', bH: 'up.squat.hoftflexion.hoger.betyg', bV: 'up.squat.hoftflexion.vanster.betyg' }))
      + rad(K.sv('up.squat.ryggflexion.namn'), K.t('up.squat.ryggflexion.v', { enh: '°' }))));
    med('imtp', () => R.del(K, K.sv('up.imtp.namn'), 'UP-test', B.imtp(K)));
    med('axelpress', () => R.del(K, K.sv('up.axelpress.namn'), 'UP-test', B.axelpress(K)));
    med('hand', () => R.del(K, K.sv('up.handstyrka.namn'), 'UP-test', B.hand(K)));
    med('balans', () => R.del(K, K.sv('up.balans.namn'), 'UP-test', B.balans(K) + `<p class="txt txt-liten">${K.s('up.balans.norm')}</p>` + B.sittUp(K)));
    med('cmj', () => R.del(K, K.sv('up.cmj.namn'), 'UP-test', B.cmj(K) + rad('Referens', K.s('up.cmj.mal'))));
    const ibU = o.inbodyUtan || [];
    med('inbody', () => R.del(K, `${R.ibModell(K)} · ${K.sv('inbody.datum')}`, R.ibModell(K), `<div class="hall-ihop">${ibU.includes('testvarde') ? '' : rad('Testvärde', K.t('inbody.testvarde.v'))}${R.inbodyBand(K, { smal: true })}</div>` + B.inbodyRader(K, { utan: ibU }) + B.segment(K)));
    med('valdHallning', () => R.del(K, 'Hållning', 'VALD', B.valdHallning(K)));
    med('antro', () => R.del(K, 'Antropometri', 'VALD', B.antropometri(K, { lopande: true })));
    med('valdRorelse', () => R.del(K, 'Bålflexion och squat', 'VALD', B.valdBal(K) + B.valdKnaMax(K) + B.valdSquatTab(K) + B.valdOvrigt(K) + B.valdSitt(K)));
    med('kinetikiq', () => { const k = B.kinetikiq(K); return R.del(K, `Kinetikiq · ${K.sv('kinetikiq.ovning')}`, 'Kinetikiq', `<p class="txt txt-liten">${B.kinetikiqMeta(K)}</p>${k.tab}<div class="et et-teal" style="margin-top:3px">Nyckelbenet · förflyttning och hastighet</div>${k.kon}`); });
    med('kondition', () => R.del(K, K.sv('program.kondition.namn'), 'Program', `<p class="txt txt-liten">${K.s('program.kondition.syfte')}</p><div class="pass-rad pass-rad-smal">${(K.h('program.kondition.pass') || []).map((_, i) => B.pass(K, i, { kompakt: true })).join('')}</div><p class="txt txt-liten"><b class="tal">Stretch:</b> ${K.s('program.kondition.stretch')}</p>`, { bryt: true }));
    med('ovningar', () => R.del(K, 'Övningar', 'Program', `<ul class="ovn-lista">${(K.h('program.ovningar') || []).map((_, i) => B.ovning(K, i, { omrade: true, inline: true })).join('')}</ul>`, { bryt: true }));
    med('uppv', () => R.del(K, 'Uppvärmning', 'Program', B.uppvarmning(K)));
    return D;
  };

  /* ---------- delade sektioner ---------- */
  // sidhuvudet: logotyp, produkt, konfidentiellt + namn och meta
  R.sidhuvud = function (K, o = {}) {
    const meta = [];
    if (!K.anon) meta.push(`<span>Född <b>${K.s('klient.fodd')}</b></span>`);
    meta.push(`<span><b>${K.t('klient.alder', { kl: '' })}</b> år · ${K.s('klient.kon')}</span>`);
    if (!K.anon) meta.push(`<span>${K.s('klient.foretag')}</span>`);
    meta.push(`<span>Testdag <b>${K.s('test.datum')}</b></span>`);
    meta.push(`<span>Testledare <b>${K.s('test.testledare')}</b></span>`);
    if (K.h('test.uppfoljning')) meta.push(`<span>Nästa test <b>${K.s('test.uppfoljning')}</b></span>`);
    const lang = !K.anon && String(K.h('klient.namn') || '').length > 34;
    return `<header class="p-sidhuvud">
      <div class="p-topp"><div class="p-logo">${R.logo()}<i class="p-logo-del"></i><span class="p-produkt">UP Personal Best™</span></div>
        <div class="p-topp-h"><span class="et">${o.etikett || 'Testrapport'} · ${K.s('test.titel')}</span></div></div>
      ${o.utanPerson ? '' : `<div class="p-person"><h1 class="p-namn"${lang ? ' data-lang' : ''}>${K.namn()}</h1>${o.hoger || `<div class="p-meta">${meta.join('')}</div>`}</div>`}
    </header>`;
  };
  R.metaPills = function (K) {
    const meta = [];
    if (!K.anon) meta.push(`<span>Född <b>${K.s('klient.fodd')}</b></span>`);
    meta.push(`<span><b>${K.t('klient.alder', { kl: '' })}</b> år · ${K.s('klient.kon')}</span>`);
    if (!K.anon) meta.push(`<span>${K.s('klient.foretag')}</span>`);
    meta.push(`<span>Testdag <b>${K.s('test.datum')}</b></span>`);
    meta.push(`<span>Testledare <b>${K.s('test.testledare')}</b></span>`);
    return meta.join('');
  };

  // sidfoten: Rekordtrappan, metoden, källraden
  R.sidfot = function (K, o = {}) {
    return `<footer class="p-fot">
      <div class="p-fot-trappa"><span class="p-fot-slogan">Know your numbers. Make your move. Beat your best.</span></div>
      <div class="p-fot-kallor"><b>Källor</b><span data-kalla="UP-test"><i></i>UP-test</span><span data-kalla="InBody"><i></i>${R.ibModellK(K)} (${K.s('inbody.datum')})</span><span data-kalla="VALD"><i></i>VALD</span><span data-kalla="Kinetikiq"><i></i>Kinetikiq</span>${R.harProgram(K) ? `<span data-kalla="Program"><i></i>Träningsprogram och ${K.s('program.uppvarmning.kalla')}</span>` : ''}${o.extra ? '<span class="p-fot-extra">' + o.extra + '</span>' : ''}</div>
      <div class="p-fot-tl">Testledare <b>${K.sv('test.testledare')}</b></div>
      <div class="p-fot-h"><b>Personligt och konfidentiellt</b>UPerformance · UP Personal Best™</div>
    </footer>`;
  };

  R.skala = (K) => `<div class="skala">${(K.h('skala') || []).map((s, i) => `<span data-fk="${esc(s.original || '')}" data-fk-k="skala.${i}.original" data-fk-t="I källan">${K.b(`skala.${i}.betyg`)}${K.s(`skala.${i}.text`)}</span>`).join('')}</div>`;

  // listorna: starka sidor, fokusområden, asymmetrier
  R.gruppVarde = function (K, g, o = {}) {
    const ms = g.matt; const dec = g.dec;
    const varde = ms.map((m) => `${K.t(m.p, { dec, enh: m.enh === 'per kg' ? '' : m.enh })}${m.bp ? K.b(m.bp) : ''}${m.sida ? `<span class="dim"> ${m.sida}</span>` : ''}`).join('<span class="dim"> · </span>');
    let norm = '';
    const n = g.norm;
    if (n && !o.utanNorm) {
      if (n.typ === 'band') norm = ms[0].lage ? `${K.s('inbody.testvarde.skala.' + ms[0].lage.band + '.text')}` : '';
      else if (n.typ === 'referens') norm = `referens: ${K.s(n.textP)}`;
      else if (n.typ === 'malOver') norm = `mål ${K.s(n.textP)}`;
      else if (n.typ === 'malUnder') norm = `mål ≤ ${K.t(n.malP, { kl: 'dim' })}`;
      else if (n.typ === 'intervall' && n.lageP) norm = `${K.s(n.lageP)}`;
      else if (n.minP) norm = `normalt ${K.t(n.minP, { dec: n.dec, kl: 'dim' })}–${K.t(n.maxP, { dec: n.dec, kl: 'dim' })}`;
      else if (arTal(n.min) && arTal(n.max)) norm = `normalt ${tal(n.min, n.dec)}–${tal(n.max, n.dec)}`;
    }
    return { varde, norm };
  };
  R.listaGrupper = function (K, lista, o = {}) {
    if (!lista.length) return `<p class="txt txt-liten">${o.tom || 'Inget att visa.'}</p>`;
    return `<ul class="lista"${o.ton ? ` data-ton="${o.ton}"` : ''}>${lista.map((g) => { const { varde, norm } = R.gruppVarde(K, g, o); return `<li><span><b>${esc(o.kort ? g.kort : g.namn)}</b> ${varde}${norm ? ` <span class="dim">· ${norm}</span>` : ''}</span></li>`; }).join('')}</ul>`;
  };
  R.listaAsym = function (K, o = {}) {
    const A = K.a.asym.slice(0, o.max || 99);
    if (!A.length) return '<p class="txt txt-liten">Inga sidoskillnader över gränsen.</p>';
    return `<ul class="lista" data-ton="ring">${A.map((a) => {
      let v;
      if (a.diff != null) v = `<span class="nowrap">${K.t(a.hP, { enh: a.enh })}${a.bH ? K.b(a.bH) : ''} H</span> · <span class="nowrap">${K.t(a.vP, { enh: a.enh })}${a.bV ? K.b(a.bV) : ''} V</span> <span class="dim">· ${tal(r1(a.diff))}° skillnad</span>`;
      else if (a.lsi) v = `LSI ${K.t(a.pctP, { enh: '%' })}${a.starkSida ? ` <span class="dim">· ${a.starkSida} starkare</span>` : ''}`;
      else if (a.textP && a.rom) v = `${K.s(a.textP, { kl: 'tal markerad-tal' })} <span class="dim">· ROM ${K.t(a.hP)}/${K.t(a.vP, { enh: '°' })}</span>`;
      else if (a.textP) v = `${K.s(a.textP)}`;
      else v = `${K.t(a.pctP, { enh: '%', kl: a.tydlig ? 'markerad-tal' : '' })} <span class="dim">· <span class="nowrap">${K.t(a.hP, { enh: a.enh })} H</span> · <span class="nowrap">${K.t(a.vP, { enh: a.enh })} V</span></span>`;
      return `<li><span><b>${esc(o.kort ? a.kort : a.namn)}</b> ${v}${o.kalla && !o.kort ? ` <span class="dim">(${esc(a.kalla)})</span>` : ''}</span></li>`;
    }).join('')}</ul>`;
  };

  // Ditt nästa steg med hela programmet (varje övning, pass och uppvärmningen hamnar under det steg som pekar på den;
  // det som ingen regel pekar på samlas under "Även i programmet")
  R.stegAlla = function (K) {
    const S = K.a.steg.map((s) => Object.assign({}, s)); const ov = K.h('program.ovningar') || [];
    const anv = new Set(); S.forEach((s) => (s.ovningar || []).forEach((i) => anv.add(i)));
    const ovr = ov.map((_, i) => i).filter((i) => !anv.has(i));
    const harPass = S.some((s) => s.pass) || !K.h('program.kondition.pass'), harUppv = S.some((s) => s.uppv) || !K.h('program.uppvarmning');
    if (ovr.length || !harPass || !harUppv) S.push({ id: 'ovrigt', rubrik: 'Även i ditt program', ik: 'i-kalender', fynd: [], ovningar: ovr, pass: !harPass, uppv: !harUppv });
    return S;
  };
  // o.pass: 'kompakt' (en löpande rad per pass) eller 'lista' (uppvärmning, delar och nedvarvning som lista); o.ikon: ikonruta vid steget
  // utan träningsprogram i underlaget (t.ex. en gammal rapport som gjorts om): programdelarna visas inte
  R.harProgram = (K) => R.harDel(K.d, 'program');
  R.tomtSteg = () => '<p class="txt txt-liten dim steg-tomt">Inget träningsprogram i underlaget – stegen kopplas till övningarna när programmet finns.</p>';
  R.stegMedProgram = function (K, o = {}) {
    const S = R.stegAlla(K);
    if (!S.length) return R.tomtSteg();
    return S.map((s, n) => {
      const varfor = R.stegVarfor(K, s);
      let inn = '';
      if (s.ovningar && s.ovningar.length) inn += `<ul class="ovn-lista sp-ovn">${s.ovningar.map((i) => B.ovning(K, i, { omrade: true, inline: o.inline, kl: o.ovnKort ? 'ovn-kort' : '' })).join('')}</ul>`;
      if (s.pass) inn += `<div class="sp-pass-topp"><b>${K.sv('program.kondition.namn')}</b> <span class="dim">· ${K.sv('program.kondition.syfte')}</span></div><div class="pass-rad">${(K.h('program.kondition.pass') || []).map((_, i) => B.pass(K, i, { kompakt: o.pass !== 'lista' })).join('')}</div><p class="sp-stretch"><b>Stretch efter passet:</b> ${K.sv('program.kondition.stretch')}</p>`;
      if (s.uppv) inn += B.uppvarmning(K, { utanKalla: o.utanKalla });
      const ik = o.ikon && s.ik ? `<span class="sp-ik">${K.svg(s.ik)}</span>` : '';
      return `<div class="sp-rad ${K.an()}"><div class="sp-v"><span class="steg-nr">${n + 1}</span><div>${ik}<h4>${R.esc(s.rubrik)}</h4>${varfor.length && inn ? `<p><span class="dim">Därför:</span> ${varfor.join(' · ')}</p>` : ''}</div></div><div class="sp-h">${inn || (varfor.length ? `<p class="sp-darfor"><span class="dim">Därför:</span> ${varfor.join(' · ')}</p>` : '')}</div></div>`;
    }).join('');
  };
  // Därför = bara citatet ur bedömningen/programmet (och testledarens egen regeltext i program.steg) – aldrig mätvärden
  R.stegVarfor = function (K, s) {
    const varfor = [];
    if (s.darfor) varfor.push(`<q class="citat-q">${esc(K.anon ? R.anonText(K.d, s.darfor) : s.darfor)}</q>`);
    if (s.regelText) varfor.push(esc(K.anon ? R.anonText(K.d, s.regelText) : s.regelText));
    return varfor;
  };

  // Ditt nästa steg (kopplat till programmet)
  R.nastaSteg = function (K, o = {}) {
    const S = R.stegAlla(K).slice(0, o.max || 9);
    if (!S.length) return R.tomtSteg();
    const ov = (i) => `${K.sv(`program.ovningar.${i}.namn`)} <span class="dim">${K.sv(`program.ovningar.${i}.dos`)}</span>`;
    // stegens bredd efter textmängden (kortet med mest text blir bredast) – då slutar korten i samma höjd utan tomrum nertill
    const langd = [];
    const rader = S.map((s, n) => {
      const varfor = R.stegVarfor(K, s);
      const gor = [];
      if (s.ovningar && s.ovningar.length) gor.push(s.ovningar.map(ov).join(' · '));
      if (s.pass) gor.push(`${K.sv('program.kondition.namn')}: ${(K.h('program.kondition.pass') || []).length} pass att välja mellan`);
      if (s.uppv) gor.push(`${K.sv('program.uppvarmning.namn')} <span class="dim">${K.sv('program.uppvarmning.dos')}</span>: ${(K.h('program.uppvarmning.ovningar') || []).map((_, i) => K.sv(`program.uppvarmning.ovningar.${i}`)).join(' · ')}`);
      if (s.stretch) gor.push(`stretch: ${K.sv('program.kondition.stretch', { lower: true })}`);
      // tomma celler för tabellformen i mall 1 (dolda i övriga mallar, mall.css)
      const TOM = (kl) => `<p class="steg-c steg-tom ${kl}" aria-hidden="true">–</p>`;
      const html = `<div class="steg-rad ${K.an()}"><span class="steg-nr">${n + 1}</span><div><h4>${esc(s.rubrik)}</h4>${varfor.length ? `<p class="steg-c steg-darfor"><span class="dim">Därför:</span> ${varfor.join(' · ')}</p>` : TOM('steg-darfor')}${o.utanGor ? '' : !gor.length ? TOM('steg-gor') : `<p class="steg-c steg-gor"><b>Gör:</b> ${gor.join(' · ')}</p>`}</div></div>`;
      langd.push(Math.max(90, html.replace(/<[^>]+>/g, '').length));
      return html;
    });
    const kol = langd.map((l) => `minmax(0, ${Math.pow(l, .85).toFixed(1)}fr)`).join(' ');
    return `<div class="steg" style="--steg-kol:${kol}">${rader.join('')}</div>`;
  };
})();

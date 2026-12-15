/* Kort version · Sammanfattningen – EN luftig A4 med bara det viktigaste (2026-12-14).
   Användaren: "en version som bara ska vara 1 sida a4 och den ska bara innehålla de viktigaste och se mycket snyggare och
   stilrenare ut … en knapp som gör att man kan välja mellan 2 olika". Växeln Fullständig | Kort ligger i verktygsraden (skal.js).
   Innehåll: testledarens bedömning, de två nyckeltalen (InBody-testvärdet, CMJ-placeringen), profilen över de sex områdena,
   starka sidor och fokus, Ditt nästa steg och metoden. Allt hämtas ur datafilen med samma regler som mallarna 1–5 (mall.js) –
   inget nytt räknas eller påstås här. Bladet visar med flit inte alla värden: kontrollen räknar bara layouten (kortv: true).
   Stil: mallar/kort.css. */
(function () {
  'use strict';
  const R = window.UPRapport;

  // bedömningen och de två ringarna
  function hjalte(K) {
    const ib = K.a.reg.find((m) => m.id === 'inbody'); const sk = K.h('inbody.testvarde.skala') || [];
    const normal = Array.isArray(sk) ? sk.find((b) => b && /^normal/i.test(String(b.text || ''))) : null;
    const cmjRef = R.talIText(K.h('up.cmj.mal'))[0];
    // en lång bedömning får mindre grad (texten står alltid ordagrant och hel)
    const n = String(K.h('bedomning') || '').length; const lang = n > 520 ? ' data-lang="2"' : n > 300 ? ' data-lang="1"' : '';
    const tal = (rubrik, ringHtml, mitt, under) => `<div class="kv-tal ${K.an()}"><div class="kv-ring">${ringHtml}<div class="kv-ring-mitt">${mitt}</div></div><div class="kv-tal-text"><b>${rubrik}</b>${under}</div></div>`;
    return `<section class="kv-hjalte">
      <div class="kv-bed ${K.an()}"${lang}><div class="et">Testledarens bedömning</div><div class="kv-citat">${meningar(K)}</div><p class="kv-av"><span>${K.s('test.testledare')} <span class="dim">· testledare</span></span></p></div>
      <div class="kv-talrad">
        ${tal('InBody-testvärde', R.ring({ v: K.h('inbody.testvarde.v'), max: 100, storlek: 92, tjock: 8, mal: normal && R.arTal(normal.fran) ? normal.fran : null }),
          K.t('inbody.testvarde.v', { rakna: true }), `<small>av 100</small>${ib && ib.lage ? `<span class="chip chip-guld">${K.s('inbody.testvarde.skala.' + ib.lage.band + '.text')}</span>` : ''}`)}
        ${tal('CMJ-placering', R.ring({ v: K.h('up.cmj.placering.v'), max: 100, storlek: 92, tjock: 8, fordrojning: 120 }),
          K.t('up.cmj.placering.v', R.arTal(K.h('up.cmj.placering.v')) ? { rakna: true, enh: '%' } : {}), `<small>${K.sv('up.cmj.placering.text') || 'placering'}</small>${R.arTal(cmjRef) ? `<span class="chip" ${K.fkAttr('up.cmj.mal', null, 'Referens')}>atleter &gt; ${R.tal(cmjRef)} %</span>` : ''}`)}
      </div>
    </section>`;
  }

  // bedömningen, lättare att läsa (2026-12-14, användaren: "fixa så det är lättare att läsa"): en mening per rad med luft emellan.
  // Texten är ordagrann (K.s – anonymiserad som överallt); en bit som är mycket kort eller följs av liten bokstav (t.ex. en
  // förkortning) hålls ihop med nästa.
  function meningar(K) {
    const html = K.s('bedomning'); const m = /^(<span[^>]*>)([\s\S]*)<\/span>$/.exec(html); if (!m) return html;
    const bitar = m[2].match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) || [m[2]]; const ut = [];
    bitar.forEach((b) => { const t = b.trim(); if (!t) return; const forr = ut[ut.length - 1]; if (forr != null && (forr.length < 28 || /^[a-zåäö(]/.test(t))) ut[ut.length - 1] = forr + ' ' + t; else ut.push(t); });
    if (ut.length < 2) return html;
    return `${m[1]}${ut.map((t) => `<span class="kv-men">${t}</span>`).join(' ')}</span>`;
  }

  // spindeln med områdenas namn (SVG-text ≥ 8 px)
  function spindel(K) {
    const S = 300, c = S / 2, rMax = 102; const om = K.a.omraden; const n = om.length;
    let svg = R.spindel(K, { storlek: S, marg: S / 2 - rMax });
    const top = 26, H = 248;
    svg = svg.replace(`width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"`, `width="${S}" height="${H}" viewBox="0 ${top} ${S} ${H}"`);
    const etk = om.map((o, i) => {
      const a = -Math.PI / 2 + (i / n) * 2 * Math.PI; const x = c + Math.cos(a) * (rMax + 10), y = c + Math.sin(a) * (rMax + 10);
      const sida = Math.abs(Math.cos(a)) >= 0.2; const anc = !sida ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
      const y0 = !sida ? (Math.sin(a) < 0 ? y - 2 : y + 9) : y + 3;
      return `<text x="${x.toFixed(1)}" y="${y0.toFixed(1)}" text-anchor="${anc}" font-size="9.5" font-family="Poppins, sans-serif" fill="var(--teal-djup)" font-weight="500">${R.esc(o.kort || o.namn)}</text>`;
    }).join('');
    return svg.replace('</svg>', etk + '</svg>');
  }

  // den andra korta versionen (R.kortBild = 'avatar', 2026-12-14): avataren i stället för spindeln, med höger och vänster vid
  // fyra leder – axel (axelpress per kg), höft och knä (squat) och fotled (dorsalflexion) – värdet och testets betyg.
  const LEDER = [
    ['axel', 'Axel', (sd) => [`up.axelpress.${sd}.perKg`, { dec: 2 }, `up.axelpress.${sd}.betyg`]],
    ['hoft', 'Höft', (sd) => [`up.squat.hoftflexion.${sd}.v`, { enh: '°' }, `up.squat.hoftflexion.${sd}.betyg`]],
    ['kna', 'Knä', (sd) => [`up.squat.knaflexion.${sd}.v`, { enh: '°' }, `up.squat.knaflexion.${sd}.betyg`]],
    ['fotled', 'Fotled', (sd) => [`up.fotDorsiflex.${sd}.v`, { enh: '°' }, `up.fotDorsiflex.${sd}.betyg`]],
  ];
  function avatar(K) {
    const A = window.UPAvatar; if (!A) return spindel(K);
    const sida = (S) => LEDER.map(([led, namn, f]) => { const p = A.punkter[`${led}-${S}`]; if (!p) return ''; const [pv, o, pb] = f(S === 'h' ? 'hoger' : 'vanster');
      return `<span class="kv-av-chip" data-sida="${S}" style="top:${(p[1] / A.h * 100).toFixed(2)}%"><small>${namn}</small><b>${K.t(pv, o)}</b>${K.b(pb)}</span>`; }).join('');
    const prickar = LEDER.map(([led]) => ['h', 'v'].map((S) => { const p = A.punkter[`${led}-${S}`]; return p ? `<i class="kv-av-p" style="left:${(p[0] / A.b * 100).toFixed(2)}%;top:${(p[1] / A.h * 100).toFixed(2)}%"></i>` : ''; }).join('')).join('');
    return `<div class="kv-avatar"><span class="kv-av-rub" data-sida="h">Höger</span><span class="kv-av-rub" data-sida="v">Vänster</span>${sida('h')}<div class="kv-av-b" aria-hidden="true"><img src="${R.esc(A.src)}" alt="">${prickar}</div>${sida('v')}</div>`;
  }

  // de sex områdena: namn, mätare 0–4 och poängen (samma medel av betygen som spindeln)
  function omraden(K) {
    let cmjVisas = false;
    const rader = K.a.omraden.map((o) => {
      const har = R.arTal(o.poang); let p = har ? R.klam(o.poang / 4, 0, 1) * 100 : 0;
      // Explosivitet: testet sätter inget betyg 1–4 på CMJ, så det finns ingen poäng att räkna medel av. Finns placeringen
      // (procent i ålders- och könsgruppen) visas den i stället – det uppmätta värdet, inget påhittat betyg (2026-12-15,
      // användaren: "explosivitet kommer inte med fast datan är där").
      const cmj = !har && o.id === 'explosivitet' ? K.h('up.cmj.placering.v') : null;
      if (R.arTal(cmj)) {
        p = R.klam(cmj / 100, 0, 1) * 100; cmjVisas = true;
        return `<li class="kv-omr ${K.an()}">${K.ik(o.ik)}<span class="kv-omr-namn">${R.esc(o.namn)}</span>
        <span class="kv-matare" aria-hidden="true"><i style="--p:${p.toFixed(1)}%"></i><b></b><b></b><b></b></span>
        <span class="kv-omr-p">${K.t('up.cmj.placering.v', { enh: '%' })}<small> CMJ</small></span></li>`;
      }
      return `<li class="kv-omr ${K.an()}">${K.ik(o.ik)}<span class="kv-omr-namn">${R.esc(o.namn)}</span>
        <span class="kv-matare" aria-hidden="true"><i style="--p:${p.toFixed(1)}%"></i><b></b><b></b><b></b></span>
        <span class="kv-omr-p">${har ? R.tal(Math.round(o.poang * 10) / 10, 1) : '–'}<small> av 4</small></span></li>`;
    }).join('');
    return `<section class="k kv-profil ${K.an()}">
      <div class="kv-profil-v">${R.kortBild === 'avatar' ? avatar(K) : `<div class="kv-spindel">${spindel(K)}</div>`}</div>
      <div class="kv-profil-h"><div class="et">Din profil</div><h2 class="kv-h">${R.kortBild === 'avatar' ? 'Kroppen och sex områden' : 'Sex områden, ett läge'}</h2><ul class="kv-omraden">${rader}</ul>
        <p class="kv-not">Poängen är medel av testets betyg 1–4 per område.${cmjVisas ? ' Explosivitet: CMJ-placeringen i din grupp (testet ger inget betyg).' : R.arTal(K.h('up.cmj.placering.v')) ? ' Explosivitet är räknad ur CMJ-placeringen i din grupp (0 % = 1, 100 % = 4).' : ''} ${R.skala(K)}</p></div>
    </section>`;
  }

  // starka sidor och fokus (samma listor som i mallarna)
  function listor(K) {
    const kort = (rubrik, ik, lista, ton, tom) => `<section class="k kv-lista ${K.an()}"><div class="kv-lista-topp">${K.ik(ik, ton === 'guld' ? 'guld' : '')}<h2 class="kv-h">${rubrik}</h2><span class="kv-antal">${lista.length || ''}</span></div>${lista.length ? `<ul class="kv-rader"${ton ? ` data-ton="${ton}"` : ''}>${lista.map((g) => { const { varde, norm } = R.gruppVarde(K, g, { kort: true }); return `<li><b>${R.esc(g.kort)}</b><span class="kv-rad-v"><span class="nowrap">${varde}</span>${norm ? ` <span class="dim nowrap">· ${norm}</span>` : ''}</span></li>`; }).join('')}</ul>` : R.listaGrupper(K, lista, { kort: true, ton, tom })}</section>`;
    return `<div class="kv-par">${kort('Dina starka sidor', 'i-medalj', K.a.starka, '', 'Inget område har bara betyg 4 ännu – baseline är din startpunkt.')}${kort('Ditt fokus', 'i-mal', K.a.fokus, 'guld', 'Inga värden under normen eller med betyg 2 eller lägre.')}</div>`;
  }

  // Ditt nästa steg: stegen som bedömningen och programmet bär – rubrik, därför (citatet) och vad som ska göras
  function steg(K) {
    const alla = R.stegAlla(K); const egna = alla.filter((s) => s.id !== 'ovrigt'); const S = egna.length ? egna : alla;
    const ov = (i) => `<span class="nowrap">${K.sv(`program.ovningar.${i}.namn`)}</span> <span class="dim">${K.sv(`program.ovningar.${i}.dos`)}</span>`;
    const rader = S.map((s, n) => {
      const varfor = R.stegVarfor(K, s); const gor = [];
      if (s.ovningar && s.ovningar.length) gor.push(s.ovningar.map(ov).join(' · '));
      if (s.pass) gor.push(`${K.sv('program.kondition.namn')}: ${(K.h('program.kondition.pass') || []).length} pass att välja mellan`);
      if (s.uppv) gor.push(`${K.sv('program.uppvarmning.namn')} <span class="dim">${K.sv('program.uppvarmning.dos')}</span>`);
      return `<li class="kv-steg ${K.an()}"${varfor.length && gor.length ? '' : ` data-utan="${varfor.length ? 'gor' : gor.length ? 'darfor' : 'bada'}"`}><span class="steg-nr">${n + 1}</span><h4>${R.esc(s.rubrik)}</h4>${varfor.length ? `<p class="kv-darfor">${varfor.join(' · ')}</p>` : ''}${gor.length ? `<p class="kv-gor">${gor.join(' · ')}</p>` : ''}</li>`;
    }).join('');
    const mer = egna.length && alla.length > egna.length;
    // raden uppe till höger: alltid när fler delar av programmet finns i den fullständiga rapporten, annars bara när passningen
    // har dolt spalten Gör (data-vid-dold, kort.css) – och bara om något steg har övningar eller pass att hänvisa till
    const harGor = /class="kv-gor"/.test(rader);
    return `<section class="k kv-stegkort ${K.an()}"><div class="kv-lista-topp">${K.ik('i-trend', 'guld')}<div><div class="et">Make your move</div><h2 class="kv-h">Ditt nästa steg</h2></div>${mer || harGor ? `<span class="kv-under"${mer ? '' : ' data-vid-dold'}>Hela programmet med alla övningar och pass står i den fullständiga rapporten.</span>` : ''}</div>
      ${S.length ? `<div class="kv-stegrub" aria-hidden="true"><span></span><span>Steg</span><span>Därför</span><span>Gör</span></div><ol class="kv-steglista">${rader}</ol>` : R.tomtSteg()}</section>`;
  }

  // passningen: ryms inte bladet blir det tätare i sju steg, det mildaste först. Texterna står alltid kvar hela och ordagrant
  // (minst 8 px); det enda som döljs är stegens spalt Gör (steg 6) – då säger raden i kortets huvud var övningarna står.
  //   1 luften mellan och i korten · 2 listornas rader · 3 stegens rader · 4 mindre spindel och ringar
  //   5 sidhuvudet, bedömningen och profilen i mindre grad · 6 spalten Gör döljs · 7 minsta graden (bedömningen 9 px, Därför 8 px)
  // Ryms det ändå inte står bladet kvar i steg 7 och kontrollen (checklistan, utskriftsspärren) säger att det spiller.
  // Körs efter R.passaBilagor (skal.js anropar den efter varje ritning och när typsnitten är klara).
  //
  // 2026-12-14 (användaren: "kan du inte fixa de andra du nämnde" – extrema texter spillde, och blad med lite innehåll fick tomma ytor):
  //   Före stegen: finns gott om plats över (t.ex. en gammal rapport utan program) växer bladet i tre lägen (data-luft: större
  //   spindel och ringar, mer luft i raderna, större bedömning) i stället för att lämna tomma ytor mellan korten.
  //   Efter steg 7, bara om det fortfarande spiller – och alltid med en rad som säger vad som står i den fullständiga rapporten:
  //   8 listorna visar färre rader ("+ N till …") · 9 färre steg ("+ N steg till …") · 10 bedömningen kortas vid en meningsgräns
  //   ("Bedömningen fortsätter …"). Inget kortas tyst, och texten som står kvar är ordagrann.
  const FULL = 'i den fullständiga rapporten';
  const forra = R.passaBilagor;
  R.passaBilagor = (rot) => {
    if (forra) forra(rot);
    (rot || document).querySelectorAll('.papper.kv').forEach((p) => {
      const yta = p.querySelector('.kv-yta'); const par = p.querySelector('.kv-par'); const st = p.querySelector('.kv-stegkort'); if (!yta) return;
      [par, st, yta, p].forEach((e) => e && e.removeAttribute('data-tat'));
      yta.removeAttribute('data-luft');
      // återställ det som en tidigare passning kortade
      p.querySelectorAll('.kv-fler').forEach((e) => e.remove());
      p.querySelectorAll('[data-kv-dold]').forEach((e) => { e.hidden = false; e.removeAttribute('data-kv-dold'); });
      const citat = p.querySelector('.kv-citat');
      if (citat && citat._hel != null) { citat.innerHTML = citat._hel; citat._hel = null; }
      // mäts ur layouten (delarnas höjd + luften mellan dem), inte med scrollHeight: entréanimationen flyttar korten med transform
      // och det räknas in i scrollHeight – bladet såg då ut att spilla och blev tätast (med Gör dold) varje gång det ritades med rörelse
      const hojd = () => { const d = Array.from(yta.children); const gap = parseFloat(getComputedStyle(yta).rowGap) || 0; return d.reduce((h, e) => h + e.offsetHeight, 0) + gap * Math.max(0, d.length - 1); };
      const spiller = () => hojd() > yta.clientHeight + 1.5;
      const satt = (e, v) => e && e.setAttribute('data-tat', v);
      // gott om plats: väx (störst först, backa om det inte ryms)
      if (yta.clientHeight - hojd() > 40) { for (const l of ['3', '2', '1']) { yta.setAttribute('data-luft', l); if (!spiller()) break; yta.removeAttribute('data-luft'); } }
      if (!spiller()) return;
      yta.removeAttribute('data-luft');
      const steg = [() => satt(yta, '1'), () => satt(par, '1'), () => satt(st, '1'), () => satt(yta, '2'), () => { satt(yta, '3'); satt(p, '3'); }, () => satt(st, '2'), () => { satt(yta, '4'); satt(st, '3'); }];
      for (const f of steg) { if (!spiller()) return; f(); }
      if (!spiller()) return;
      // 8 och 9: färre rader, en i taget, med en rad som säger hur många som står i den fullständiga rapporten
      const korta = (lista, minst, text) => {
        const rader = Array.from(lista.children).filter((e) => !e.classList.contains('kv-fler')); if (rader.length <= minst) return;
        const not = document.createElement('li'); not.className = 'kv-fler'; lista.append(not);
        for (let n = rader.length - 1; n >= minst && spiller(); n--) { rader[n].hidden = true; rader[n].setAttribute('data-kv-dold', ''); not.textContent = text(rader.length - n); }
        if (!rader.some((r) => r.hidden)) not.remove();
      };
      // listorna turas om (den längsta först) så att de blir lika långa
      const listor = Array.from(p.querySelectorAll('.kv-rader'));
      for (let minst = 5; minst >= 2 && spiller(); minst--) listor.forEach((l) => korta(l, minst, (n) => `+ ${n} till ${FULL}`));
      // en lista kan ha kortats i flera varv: slå ihop raderna "+ N till" till en
      listor.forEach((l) => { const f = Array.from(l.querySelectorAll('.kv-fler')); if (f.length > 1) { const n = l.querySelectorAll('[data-kv-dold]').length; f.slice(1).forEach((e) => e.remove()); f[0].textContent = `+ ${n} till ${FULL}`; } });
      const sl = p.querySelector('.kv-steglista');
      if (sl && spiller()) korta(sl, 2, (n) => `+ ${n} steg till ${FULL}`);
      // 10: bedömningen kortas vid en meningsgräns (texten som står kvar är ordagrann)
      if (citat && spiller()) {
        citat._hel = citat.innerHTML;
        const men = Array.from(citat.querySelectorAll('.kv-men'));
        const f = document.createElement('span'); f.className = 'kv-fler'; f.textContent = `Bedömningen fortsätter ${FULL}.`;
        if (men.length > 1) { men[men.length - 1].after(f); for (let n = men.length - 1; n >= 1 && spiller(); n--) men[n].hidden = true; }
        else { // en enda lång mening: kortas vid ett ordmellanrum
          const hel = citat.textContent; let n = hel.length;
          while (n > 120 && spiller()) { n = hel.lastIndexOf(' ', n - 40); if (n < 0) break; citat.textContent = hel.slice(0, n).trim() + ' … '; citat.append(f); }
        }
      }
    });
  };

  // vilka delar som ska med väljs i Bygg din PDF (bygg.js, R.kortVal) – utan val är alla med
  const delar = (K) => { const v = R.kortVal || {}; return [['hjalte', hjalte], ['profil', omraden], ['listor', listor], ['steg', steg]].filter(([id]) => v[id] !== false).map(([, f]) => f(K)).join(''); };

  R.registrera({
    nr: 7, namn: 'Sammanfattning', kort: 'Kort', valfri: true, kortv: true, bilder: [['spindel', 'Diagram'], ['avatar', 'Avatar']],
    om: 'en sida med det viktigaste: bedömningen, nyckeltalen, profilen, fokus och ditt nästa steg',
    rita: (K) => `${R.sidhuvud(K, { etikett: 'Sammanfattning' })}<div class="p-yta kv-yta">${delar(K)}</div>${R.sidfot(K)}`,
  });
})();

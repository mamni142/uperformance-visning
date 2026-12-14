/* Roger Melin exempel (2026-12-14) – Rogers version av rapporten ("Personlig hälsoprofil") i vår form.
   Fyra A4-blad: 1 Kroppsprofil · 2 Funktion, styrka och balans · 3 Vad betyder dina resultat? · 4 En enkel start.
   Allt innehåll kommer ur klientfilen (window.UPRogerData, data-roger-<kod>.js via ?klient=<kod>, standard data-roger-exempel.js) –
   här finns bara formen och de fasta rubrikerna. Klientfilen är undantagen i git (riktiga hälsodata, bara lokalt).
   Adressen: #b1–#b4 (bladet), ?anon=1 (initialer, företaget dolt), ?statisk=1 (ingen rörelse – testerna).
   Dale Reese exempel = index.html (UP Personal Best-mallarna); växeln Exempel finns i båda verktygsraderna. */
(function () {
  'use strict';
  let D = window.UPRogerData || null;
  const A = window.UPAvatar || null;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = new URLSearchParams(location.search);
  const st = { kallor: false, ver: 'full', bild: 'avatar', zoom: 'bredd', anon: q.get('anon') === '1', statisk: q.get('statisk') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches, blad: 1 };
  const PAPPER_B = 793.7, PAPPER_H = 1121.76;

  const ik = (id, kl) => `<svg class="ik${kl ? ' ' + kl : ''}" aria-hidden="true"><use href="#${esc(id)}"/></svg>`;
  const kik = (id, ton) => `<span class="k-ik"${ton ? ` data-ton="${ton}"` : ''}>${ik(id)}</span>`;
  const logo = () => '<svg viewBox="0 0 1274.2 395" role="img" aria-label="UPerformance"><use href="#logo"/></svg>';
  // tal → svensk skrift; dec = antal decimaler (utan dec: som talet är)
  const tal = (v, dec) => (typeof v !== 'number' || !isFinite(v) ? '–' : (dec == null ? String(v) : v.toFixed(dec)).replace('.', ',').replace('-', '−'));
  const pct = (v, max) => Math.max(0, Math.min(100, (v / max) * 100)).toFixed(2) + '%';
  const initialer = (n) => String(n || '').split(/\s+/).filter(Boolean).map((x) => x[0].toUpperCase() + '.').join(' ');
  const namn = () => (st.anon ? initialer(D.klient.namn) : D.klient.namn);
  const fornamn = () => (st.anon ? 'Du' : String(D.klient.namn || '').split(/\s+/)[0] || 'Du');
  const lage = (l) => (l ? ` data-lage="${esc(l)}"` : '');

  /* ---------- gemensamt: sidhuvud, sidfot, kortets huvud ---------- */
  function sidhuvud(etikett) {
    const meta = [];
    if (!st.anon && D.klient.foretag) meta.push(`<span>${esc(D.klient.foretag)}</span>`);
    meta.push(`<span><b>${esc(D.klient.alder)}</b> år</span>`);
    meta.push(`<span>Testdag <b>${esc(D.test.datumText)}</b></span>`);
    return `<header class="p-sidhuvud">
      <div class="p-topp"><div class="p-logo">${logo()}<i class="p-logo-del"></i><span class="p-produkt">Personlig hälsoprofil</span></div>
        <div class="p-topp-h"><span class="et">${esc(etikett)}</span></div></div>
      <div class="p-person"><h1 class="p-namn">${esc(namn())}</h1><div class="p-meta">${meta.join('')}</div></div>
    </header>`;
  }
  function sidfot(n, text) {
    return `<footer class="p-fot rg-fot"><div class="rg-fot-text">${esc(text || `Källa: ${D.test.kalla} · ${D.test.forbehall}`)}</div>
      <div class="p-fot-h"><b>Personligt och konfidentiellt</b>UPerformance${n ? ` · ${n} / ${BLAD.length}` : ' · Kort version'}</div></footer>`;
  }
  const huvud = (ikon, rubrik, under, ton) => `<div class="rg-huvud">${kik(ikon, ton)}<div><h2 class="rg-h">${esc(rubrik)}</h2>${under ? `<p class="rg-under">${esc(under)}</p>` : ''}</div></div>`;
  const rader = (lista) => `<ul class="rg-rader">${lista.map((r) => `<li${lage(r.lage)}>${esc(r.text)}</li>`).join('')}</ul>`;
  // en rad höger/vänster: bokstav, spår med fyllnad (och ev. normband), värde
  const hv = (bokstav, v, max, o = {}) => `<div class="rg-hv"${lage(o.lage)}><i>${bokstav}</i><span class="rg-spar">${o.band ? `<span class="rg-band" style="left:${pct(o.band[0], max)};width:${pct(o.band[1] - o.band[0], max)}"></span>` : ''}<span class="rg-fyll" style="width:${pct(v, max)}"></span></span><b>${tal(v, o.dec)}</b></div>`;

  // avataren med den fettfria massan per kroppsdel
  function segAvatar() {
    const G = D.kropp.segment; if (!A) return '';
    const punkt = { 'arm-h': 'armbage-h', 'arm-v': 'armbage-v', bal: 'mage', 'ben-h': 'kna-h', 'ben-v': 'kna-v' };
    const chips = G.delar.map((d) => { const p = A.punkter[punkt[d.id]]; if (!p) return ''; const sida = /-h$/.test(d.id) ? 'h' : /-v$/.test(d.id) ? 'v' : 'm';
      const pos = `left:${(p[0] / A.b * 100).toFixed(2)}%;top:${(p[1] / A.h * 100).toFixed(2)}%`;
      return `<i class="rg-av-p" style="${pos}"></i><span class="rg-av-chip" data-sida="${sida}" style="${pos}"><small>${esc(d.namn)}</small><b>${tal(d.v, 1)}</b></span>`; }).join('');
    return `<div class="rg-av"><div class="rg-av-b"><img src="${esc(A.src)}" alt="">${chips}</div></div><ul class="rg-seg-lista sr">${G.delar.map((d) => `<li>${esc(d.namn)} <b>${tal(d.v, 1)}</b></li>`).join('')}</ul>`;
  }
  function staplar() {
    const S = D.kropp.sammansattning; const skala = []; for (let x = 0; x <= S.max; x += 10) skala.push(x);
    return `<div class="rg-staplar">${S.rader.map((r) => `<div class="rg-stapel"><span class="rg-stapel-n">${esc(r.namn)}</span><span class="rg-spar"><span class="rg-fyll" style="width:${pct(r.v, S.max)}"></span></span><b>${tal(r.v, 1)}</b></div>`).join('')}
            <div class="rg-axel" aria-hidden="true"><span></span><span class="rg-axel-s">${skala.map((x) => `<i style="left:${pct(x, S.max)}">${x}</i>`).join('')}</span><span>kg</span></div></div>`;
  }

  /* ---------- den korta versionen: en A4 med helheten (bild = avatar | diagram) ----------
     Nyckeltalen, kroppen (avataren med segmenten eller staplarna), kroppen i två delar och fettet kring organen,
     det som redan är bra, de tre sakerna att lägga krut på och starten i åtta veckor. Allt ur samma klientfil. */
  const KV_DELAR = [['tal', 'Nyckeltal'], ['bild', 'Kroppen (bilden)'], ['tva', 'Kroppen i två delar'], ['organ', 'Fett kring organen'], ['bra', 'Det som redan är bra'], ['krut', 'Tre saker att lägga krut på'], ['start', 'Åtta veckor'], ['varning', 'Viktigt att veta']];
  const KV = {};
  function bladKort() {
    const med = (id) => KV[id] !== false;
    const K = D.kropp; const E = D.enkelt; const S = D.start; const O = E.organ; const B = E.kropp; const avatar = st.bild === 'avatar' && A;
    const del = {
      tal: () => `<div class="rg-tal4">${K.nyckeltal.map((t) => `<section class="k rg-tal"><span class="et">${esc(t.etikett)}</span><p class="rg-stor"><b>${esc(t.varde)}</b>${t.enhet ? ` <span>${esc(t.enhet)}</span>` : ''}</p><p class="rg-under">${esc(t.under)}</p></section>`).join('')}</div>`,
      bild: () => `${avatar ? `<section class="k rg-kort rg-seg">${huvud('i-kropp', 'Segmentell fettfri massa', K.segment.under)}${segAvatar()}</section>`
          : `<section class="k rg-kort">${huvud('i-droppe', 'Kroppssammansättning', K.sammansattning.under)}${staplar()}</section>`}`,
      tva: () => `<section class="k rg-kort">${huvud('i-kropp', B.rubrik, B.under)}
            <div class="rg-delar"><span class="rg-del-fett" style="width:${pct(B.fettProc, 100)}">${esc(B.fettEtikett)}</span><span class="rg-del-fri" style="width:${pct(B.fettfriProc, 100)}">${esc(B.fettfriEtikett)}</span></div>
            <div class="rg-delar-text"><span>${esc(B.fettText)}</span><span>${esc(B.fettfriText)}</span></div>
          </section>`,
      organ: () => `<section class="k rg-kort">${huvud('i-matare', O.rubrik, O.under)}
            <div class="rg-kv-organ"><p class="rg-stor"><b>${esc(O.nivaText)}</b></p>
            <div class="rg-organ"><div class="rg-matare"><span class="rg-malzon" style="width:${pct(O.mal, O.max)}"></span><span class="rg-fyll rg-orgfyll" style="width:${pct(O.niva, O.max)}"></span><i class="rg-malstreck" style="left:${pct(O.mal, O.max)}"></i><i class="rg-mark" style="left:${pct(O.niva, O.max)}"></i></div>
              <div class="rg-skala rg-skala-ord"><b class="rg-ord-mal" style="left:${pct(O.mal, O.max)}">${esc(O.malText)}</b><b class="rg-ord-du" style="left:${pct(O.niva, O.max)}">${esc(O.duText)}</b></div></div></div>
          </section>`,
      bra: () => `<section class="k rg-kort">${huvud('i-medalj', E.bra.rubrik)}
            <ul class="rg-bra">${E.bra.rader.map((r) => `<li>${ik('i-bock')}<span><b>${esc(r.fet)}</b> – ${esc(r.text)}</span></li>`).join('')}</ul>
          </section>`,
      krut: () => `<section class="k rg-kort">${huvud('i-mal', E.krut.rubrik, '', 'guld')}
        <ol class="rg-kv-krut">${E.krut.kort.map((k, i) => `<li><span class="rg-nr">${i + 1}</span><div><h3>${esc(k.rubrik)}</h3><p class="rg-varde">${esc(k.varde)}</p><p class="rg-under">${esc(k.under)}</p></div><p class="rg-gor">${ik('i-pil')}<span><b>Gör:</b> ${esc(k.gor)}</span></p></li>`).join('')}</ol>
      </section>`,
      start: () => `<section class="k rg-kort">${huvud('i-trend', S.rubrik, S.ovningar.under, 'guld')}
        <div class="rg-kv-start"><ul class="rg-veckor">${S.okning.veckor.map((v, i) => `<li><b>${esc(v.v)}</b>${remsa(S.okning.veckor, i)}<span>${esc(v.text)}</span></li>`).join('')}</ul>
          <div class="rg-kv-ovn"><span class="et">${esc(S.ovningar.rubrik)}</span><p class="rg-text">${S.ovningar.rader.map((r) => esc(r.namn)).join(' · ')}</p>
            <ul class="rg-kv-dag">${S.dagligt.map((d) => `<li><b>${esc(d.rubrik)}</b><span>${esc(d.dos)}</span></li>`).join('')}</ul></div></div>
      </section>`,
      varning: () => `<section class="k rg-varning">${kik('i-varning', 'sand')}<p class="rg-not">${esc(S.varning)}</p></section>`,
    };
    const h = (id) => (med(id) ? del[id]() : '');
    const kol = h('tva') + h('organ') + h('bra'); const bild = h('bild');
    // mittraden: bilden till vänster och korten till höger – saknas den ena fyller den andra bredden
    const rad1 = bild || kol ? `<div class="rg-rad rg-kv-rad1"${bild && kol ? '' : ` data-ensam="${bild ? 'bild' : 'kol'}"`}>${bild}${kol ? `<div class="rg-kv-kol">${kol}</div>` : ''}</div>` : '';
    return `${sidhuvud('Sammanfattning')}
    <div class="p-yta rg-yta rg-kv">${h('tal')}${rad1}${h('krut')}${h('start')}${h('varning')}</div>${sidfot(0, E.fot)}`;
  }

  /* ---------- blad 1: Kroppsprofil ---------- */
  function bladKropp() {
    const K = D.kropp; const S = K.sammansattning; const G = K.segment;
    return `${sidhuvud('Kroppsprofil')}
    <div class="p-yta rg-yta rg-b1">
      <div class="rg-tal4">${K.nyckeltal.map((t) => `<section class="k rg-tal"><span class="et">${esc(t.etikett)}</span><p class="rg-stor"><b>${esc(t.varde)}</b>${t.enhet ? ` <span>${esc(t.enhet)}</span>` : ''}</p><p class="rg-under">${esc(t.under)}</p></section>`).join('')}</div>
      <div class="rg-rad rg-rad-b1">
        <section class="k rg-kort">${huvud('i-droppe', 'Kroppssammansättning', S.under)}
          ${staplar()}
          <p class="rg-not">${esc(S.not)}</p>
        </section>
        <section class="k rg-kort rg-seg">${huvud('i-kropp', 'Segmentell fettfri massa', G.under)}
          ${segAvatar() || `<ul class="rg-seg-lista">${G.delar.map((d) => `<li>${esc(d.namn)} <b>${tal(d.v, 1)}</b></li>`).join('')}</ul>`}
        </section>
      </div>
      <section class="k rg-kort">${huvud('i-linjal', 'Hållning')}
        <div class="rg-tal3">${K.hallning.tal.map((t) => `<div><span class="rg-under">${esc(t.etikett)}</span><p class="rg-stor rg-stor-2"><b>${esc(t.varde)}</b></p></div>`).join('')}</div>
        <div class="rg-linje"></div>
        ${K.hallning.rader.map((r, i) => `<p class="${i ? 'rg-not' : 'rg-text'}">${esc(r)}</p>`).join('')}
      </section>
    </div>${sidfot(1)}`;
  }

  // svajindex höger och vänster mot normen: normzonen är ett band bakom båda staplarna, värdet står i stapelns ände
  function svaj(B) {
    const steg = B.max <= 10 ? 2 : Math.ceil(B.max / 4); const skala = []; for (let x = 0; x <= B.max; x += steg) skala.push(x);
    const radH = (namn, v, l) => `<div class="rg-svaj-rad"${lage(l)}><i>${namn}</i><span class="rg-svaj-spar"><span class="rg-svaj-fyll" style="width:${pct(v, B.max)}"></span></span><b>${tal(v, 1)}</b></div>`;
    return `<div class="rg-svaj"><div class="rg-svaj-topp"><b>Svajindex</b></div>
      <div class="rg-svaj-yta"><div class="rg-svaj-ram"><div class="rg-svaj-zon" style="left:${pct(B.normFran, B.max)};width:${pct(B.normTill - B.normFran, B.max)}" aria-hidden="true"><span>norm</span></div></div>
        ${radH('Höger', B.h, B.lageH)}${radH('Vänster', B.v, B.lageV)}
        <div class="rg-svaj-skala" aria-hidden="true">${skala.map((x) => `<i style="left:${pct(x, B.max)}">${x}</i>`).join('')}</div></div></div>`;
  }

  /* ---------- blad 2: Funktion, styrka och balans ---------- */
  function bladFunktion() {
    const F = D.funktion; const R = F.rorlighet; const S = F.styrka; const B = F.balans;
    return `${sidhuvud('Funktion, styrka och balans')}
    <div class="p-yta rg-yta rg-b2">
      <div class="rg-rad rg-rad3">
        <section class="k rg-kort">${huvud('i-rorlighet', 'Rörlighet', R.under)}
          <div class="rg-parlista">${R.par.map((p) => `<div class="rg-par"${lage(p.lage)}><div class="rg-par-topp"><b>${esc(p.namn)}</b><i class="rg-prick"></i></div>${hv('H', p.h, R.max, { lage: p.lage })}${hv('V', p.v, R.max, { lage: p.lage })}</div>`).join('')}</div>
          ${rader(R.par.map((p) => ({ text: p.text, lage: p.lage })).concat(R.rader))}
        </section>
        <section class="k rg-kort">${huvud('i-styrka', 'Styrka', S.under)}
          <div class="rg-matarblock"${lage(S.lage)}>
            <p class="rg-stor"><b>${tal(S.varde, 1)}</b> <span>${esc(fornamn())}</span></p>
            <div class="rg-matare"><span class="rg-zon" style="left:${pct(S.mal, S.max)};width:${pct(S.malTill - S.mal, S.max)}"></span><span class="rg-fyll" style="width:${pct(S.varde, S.max)}"></span><i class="rg-mark" style="left:${pct(S.varde, S.max)}"></i></div>
            <div class="rg-skala" aria-hidden="true"><i style="left:0">0</i><i style="left:50%">${tal(S.max / 2)}</i><i style="left:100%">${tal(S.max)}</i><b style="left:${pct(S.mal, S.max)}">${esc(S.malText)}</b></div>
          </div>
          ${rader(S.rader)}
        </section>
        <section class="k rg-kort">${huvud('i-svaj', 'Balans på ett ben', B.under)}
          ${svaj(B)}
          ${rader(B.rader)}
        </section>
      </div>
      <section class="k rg-kort rg-fokus">${huvud('i-mal', 'Träningsfokus', F.fokus.under, 'guld')}
        <ol class="rg-steg">${F.fokus.steg.map((s, i) => `<li><span class="rg-nr">${i + 1}</span><div><h3>${esc(s.rubrik)}</h3><p class="rg-text">${esc(s.text)}</p></div></li>`).join('')}</ol>
      </section>
      <div class="rg-rad rg-rad2">
        <section class="k rg-kort">${huvud('i-klocka', 'Sitt till stående')}
          <div class="rg-tal3 rg-tal2">${F.sitt.tal.map((t) => `<div><p class="rg-stor"><b>${esc(t.varde)}</b> <span>${esc(t.enhet)}</span></p><span class="rg-under">${esc(t.under)}</span></div>`).join('')}</div>
        </section>
        <section class="k rg-kort">${huvud('i-info', 'Färgmarkering i rapporten', '', 'ljus')}
          <ul class="rg-farg">${F.farg.rader.map((r) => `<li${lage(r.lage)}><i></i>${esc(r.text)}</li>`).join('')}</ul>
          <p class="rg-not">${esc(F.farg.not)}</p>
        </section>
      </div>
    </div>${sidfot(2)}`;
  }

  /* ---------- blad 3: Vad betyder dina resultat? ---------- */
  function bladEnkelt() {
    const E = D.enkelt; const K = E.kropp; const O = E.organ;
    return `${sidhuvud('Din hälsa, enkelt förklarad')}
    <div class="p-yta rg-yta rg-b3">
      <div class="rg-titel"><h2>${esc(E.rubrik)}</h2><p>${esc(E.ingress)}</p></div>
      <div class="rg-rad rg-rad2">
        <section class="k rg-kort">${huvud('i-kropp', K.rubrik, K.under)}
          <div class="rg-delar"><span class="rg-del-fett" style="width:${pct(K.fettProc, 100)}">${esc(K.fettEtikett)}</span><span class="rg-del-fri" style="width:${pct(K.fettfriProc, 100)}">${esc(K.fettfriEtikett)}</span></div>
          <div class="rg-delar-text"><span>${esc(K.fettText)}</span><span>${esc(K.fettfriText)}</span></div>
          <p class="rg-text">${esc(K.text)}</p>
        </section>
        <section class="k rg-kort">${huvud('i-matare', O.rubrik, O.under)}
          <p class="rg-stor"><b>${esc(O.nivaText)}</b></p>
          <div class="rg-organ"><div class="rg-matare"><span class="rg-malzon" style="width:${pct(O.mal, O.max)}"></span><span class="rg-fyll rg-orgfyll" style="width:${pct(O.niva, O.max)}"></span><i class="rg-malstreck" style="left:${pct(O.mal, O.max)}"></i><i class="rg-mark" style="left:${pct(O.niva, O.max)}"></i></div>
            <div class="rg-skala" aria-hidden="true"><i style="left:0">0</i><i style="left:100%">${tal(O.max)}</i></div><div class="rg-skala rg-skala-ord"><b class="rg-ord-mal" style="left:${pct(O.mal, O.max)}">${esc(O.malText)}</b><b class="rg-ord-du" style="left:${pct(O.niva, O.max)}">${esc(O.duText)}</b></div></div>
          <p class="rg-text">${esc(O.text)}</p>
        </section>
      </div>
      <section class="k rg-kort">${huvud('i-medalj', E.bra.rubrik)}
        <ul class="rg-bra">${E.bra.rader.map((r) => `<li>${ik('i-bock')}<span><b>${esc(r.fet)}</b> – ${esc(r.text)}</span></li>`).join('')}</ul>
      </section>
      <div class="rg-mellan"><span class="et">Fokus</span><h2 class="rg-h rg-h-stor">${esc(E.krut.rubrik)}</h2></div>
      <div class="rg-krut">${E.krut.kort.map((k, i) => `<section class="k rg-krutrad"><div class="rg-krut-v"><span class="rg-nr">${i + 1}</span>${kik(k.ikon, 'guld')}<h2 class="rg-h">${esc(k.rubrik)}</h2></div>
          <div class="rg-krut-m"><span class="et">Vad det betyder</span><p class="rg-text">${esc(k.betyder)}</p></div>
          <div class="rg-krut-h"><p class="rg-varde">${esc(k.varde)}</p><p class="rg-under">${esc(k.under)}</p><p class="rg-gor">${ik('i-pil')}<span><b>Gör:</b> ${esc(k.gor)}</span></p></div></section>`).join('')}</div>
    </div>${sidfot(3, E.fot)}`;
  }

  /* ---------- blad 4: En enkel start – åtta veckor ---------- */
  function bladStart() {
    const S = D.start; const O = S.ovningar; const U = S.okning;
    return `${sidhuvud('Din hälsa, enkelt förklarad')}
    <div class="p-yta rg-yta rg-b4">
      <div class="rg-titel"><h2>${esc(S.rubrik)}</h2><p>${esc(S.ingress)}</p></div>
      <div class="rg-rad rg-rad-b4">
        <section class="k rg-kort">${huvud('i-styrka', O.rubrik, O.under)}
          <ol class="rg-ovn">${O.rader.map((r, i) => `<li><span class="rg-nr rg-nr-liten">${i + 1}</span><b>${esc(r.namn)}</b><span>${esc(r.text)}</span></li>`).join('')}</ol>
          <p class="rg-not">${esc(O.not)}</p>
        </section>
        <section class="k rg-kort">${huvud('i-trend', U.rubrik, U.under, 'guld')}
          <ul class="rg-veckor">${U.veckor.map((v, i) => `<li data-fas="${i + 1}"><b>${esc(v.v)}</b>${remsa(U.veckor, i)}<span>${esc(v.text)}</span></li>`).join('')}</ul>
          <div class="rg-linje"></div>
          ${U.rader.map((r) => `<p class="rg-text">${esc(r)}</p>`).join('')}
          <p class="rg-viktigt">${esc(U.viktigt)}</p>
        </section>
      </div>
      <div class="rg-rad rg-rad3">${S.dagligt.map((d) => `<section class="k rg-kort"><div class="rg-huvud">${kik(d.ikon)}<div><h2 class="rg-h">${esc(d.rubrik)}</h2><p class="rg-dos">${esc(d.dos)}</p></div></div><p class="rg-text">${esc(d.text)}</p></section>`).join('')}</div>
      <section class="k rg-varning">${kik('i-varning', 'sand')}<p class="rg-text">${esc(S.varning)}</p></section>
    </div>${sidfot(4, S.kallor)}`;
  }

  // veckoremsan: alla veckor som rutor, de som raden gäller är fyllda (talen läses ur "Vecka 1–2")
  function remsa(veckor, i) {
    const spann = veckor.map((v) => { const m = /(\d+)\D+(\d+)/.exec(v.v || ''); return m ? [+m[1], +m[2]] : null; }); if (spann.some((s) => !s)) return '';
    const sist = Math.max.apply(null, spann.map((s) => s[1])); if (sist > 16) return ''; let ut = '';
    for (let n = 1; n <= sist; n++) ut += `<i${n >= spann[i][0] && n <= spann[i][1] ? ' data-pa' : ''}></i>`;
    return `<span class="rg-remsa" aria-hidden="true">${ut}</span>`;
  }

  const BLAD = [
    { nr: 1, namn: 'Kroppsprofil', kort: 'Kropp', rita: bladKropp },
    { nr: 2, namn: 'Funktion, styrka och balans', kort: 'Funktion', rita: bladFunktion },
    { nr: 3, namn: 'Vad betyder dina resultat?', kort: 'Enkelt förklarat', rita: bladEnkelt },
    { nr: 4, namn: 'En enkel start – åtta veckor', kort: 'Start', rita: bladStart },
  ];

  /* ---------- skalet ---------- */
  function verktyg() {
    $('#verktyg').innerHTML = `
      <a class="vk-logo" href="#b1" aria-label="UPerformance – rapportmallar">${logo()}<span><b>Personlig hälsoprofil</b>Rapportmallar</span></a>
      <nav class="vk-ex" aria-label="Exempel"><span class="vk-ex-et">Exempel</span><a href="index.html" title="Dale Reese exempel: UP Personal Best-mallarna">Dale Reese</a><a href="roger.html" aria-current="page" title="Roger Melin exempel: Personlig hälsoprofil">Roger Melin</a></nav>
      ${D ? `<div class="vk-ver rg-ver" role="group" aria-label="Version av rapporten">
        <button data-ver="full" aria-pressed="true" title="Fullständig: fyra blad (V växlar)">${ik('i-dokument')}Fullständig</button>
        <button data-ver="kort" aria-pressed="false" title="Kort version: en sida med helheten (V växlar)">${ik('i-gnista')}Kort <small>· 1 sida</small></button>
      </div>
      <div class="vk-ex vk-bild rg-bild" role="group" aria-label="Bild i den korta versionen"><button data-bild="diagram" aria-pressed="false" title="Kort version med staplarna">Diagram</button><button data-bild="avatar" aria-pressed="true" title="Kort version med avataren">Avatar</button></div>
      <div class="vk-seg"><div class="seg rg-flikar" role="group" aria-label="Välj blad">
        ${BLAD.map((b) => `<button data-blad="${b.nr}" aria-selected="false" aria-pressed="false" title="Blad ${b.nr}: ${esc(b.namn)} (tangent ${b.nr})"><i>${b.nr}</i><span class="seg-namn">${esc(b.kort)}</span></button>`).join('')}
        <span class="seg-platta" aria-hidden="true"></span></div></div>
      <span class="vk-klient" data-klient></span>` : ''}
      <span class="vk-flex"></span>
      ${D ? `<div class="vk-grupp" id="vk-verktyg" role="group" aria-label="Verktyg">
        <span class="vk-kl" role="group" aria-label="Visning">
        <button class="vk" data-g="anon" aria-pressed="${st.anon}" title="Anonymisera: initialer i stället för namn, företaget dolt (A)">${ik('i-oga-av')}<span class="vk-text">Anonymisera</span></button>
        <button class="vk" data-g="kallor" aria-pressed="${st.kallor}" title="Visa källan för varje blad (K)">${ik('i-dokument')}<span class="vk-text">Källor</span></button>
        <button class="vk" data-g="zoom" aria-pressed="false" title="Zoom: bredden (högst 100 %) eller hela sidan (Z)">${ik('i-sok')}<span class="vk-text" data-zoom-text>Bredd</span></button>
        </span><span class="vk-kl" role="group" aria-label="Klientfiler">
        <button class="vk" data-g="ladda" title="Ladda annan klient (.json med samma form som den tomma mallen)">${ik('i-uppladdning')}<span class="vk-text">Ladda klient</span></button>
        <button class="vk" data-g="tom" title="Ladda ner en tom klientfil (data-roger-ny-klient.json) med samma struktur – fyll i och ladda med Ladda klient">${ik('i-ladda-ner')}<span class="vk-text">Tom mall</span></button>
        <button class="vk" data-g="gamla" title="Gör om gamla PDF-rapporter (UP-testet och Kinetikiq) – öppnas i Dale Reese exempel">${ik('i-loop')}<span class="vk-text">Gör om gamla</span></button>
        </span>
        <button class="vk vk-status" data-g="status" title="Kontrollen: finns varje värde och text ur klientfilen med på de fyra bladen?">${ik('i-bock')}<span data-status-text>Kontroll …</span></button>
        <button class="vk vk-bygg" data-g="bygg" aria-haspopup="dialog" title="Bygg din PDF: välj blad, ordning, bild och delar (B)">${ik('i-rutnat')}<span class="vk-text">Bygg PDF</span></button>
        <button class="vk vk-primar" data-g="skriv" title="Skriv ut eller spara som PDF – det som visas (P)">${ik('i-skrivare')}<span class="vk-text">Skriv ut / PDF</span></button>
      </div>` : ''}
      <input type="file" id="rg-filval" accept=".json,application/json" hidden>`;
  }
  /* ---------- samma verktyg som Dale: kontrollen, källor, ladda klient, tom mall ---------- */
  let beskedT = 0;
  function besked(html, ms) {
    let b = $('.rg-besked'); if (!b) { b = document.createElement('div'); b.className = 'besked rg-besked'; b.setAttribute('role', 'status'); document.body.append(b); }
    b.innerHTML = html; b.setAttribute('data-syns', ''); clearTimeout(beskedT); beskedT = setTimeout(() => b.removeAttribute('data-syns'), ms || 3200);
  }
  // kontrollen: varje text och tal i klientfilen ska stå på något av de fyra bladen (talen som de skrivs: decimalkomma)
  function kontroll() {
    if (!D) return null; const lugn0 = st.anon; st.anon = false;
    const d = document.createElement('div'); d.innerHTML = BLAD.map((b) => b.rita()).join(' '); st.anon = lugn0;
    const sida = d.textContent.replace(/\s+/g, ' '); const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
    let antal = 0; const saknas = [];
    const ga = (v, vag) => {
      if (v == null || v === '') return;
      if (Array.isArray(v)) { v.forEach((x, i) => ga(x, vag + '[' + i + ']')); return; }
      if (typeof v === 'object') { Object.keys(v).forEach((k) => { if (!/^(id|max|ikon|farg|lage[A-Z]?)$/.test(k)) ga(v[k], vag ? vag + '.' + k : k); }); return; } // id, skalans max, ikon och läge är inte text på bladet
      if (typeof v === 'boolean') return;
      if (typeof v === 'number') { antal++; const s = String(v).replace('.', ','); const h = String(Math.round(v)); if (!sida.includes(s) && !sida.includes(v.toFixed(1).replace('.', ',')) && !sida.includes(v.toFixed(2).replace('.', ',')) && !sida.includes(h)) saknas.push(vag); return; }
      const t = norm(v); if (t.length < 3 || /^(i-[a-z-]+|godkant|forbattra|prioriterat|guld|sand|teal|h|v|m)$/.test(t)) return;
      antal++; if (!sida.includes(t)) saknas.push(vag);
    };
    ga(D, '');
    return { antal, saknas };
  }
  function status() {
    const el = $('[data-status-text]'); if (!el) return null; const k = kontroll(); if (!k) return null;
    el.textContent = k.saknas.length ? `${k.saknas.length} saknas` : `${k.antal} tal ✓`;
    el.closest('.vk').toggleAttribute('data-varning', !!k.saknas.length); return k;
  }
  // tom klientfil: samma struktur som den inlästa, utan innehåll (texter tomma, tal null, listor med en tom rad)
  function tomMall() {
    const tom = (v) => (Array.isArray(v) ? (v.length ? [tom(v[0])] : []) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).map((k) => [k, tom(v[k])])) : typeof v === 'number' ? null : typeof v === 'boolean' ? false : '');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(tom(D), null, 2) + '\n'], { type: 'application/json' })); a.download = 'data-roger-ny-klient.json';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    besked('<b>Tom klientfil</b> – fyll i och ladda den med Ladda klient.');
  }
  // ladda klient: en .json med samma huvuddelar (läses bara i webbläsaren, skickas ingenstans, sparas inte)
  function laddaFil(fil) {
    if (!fil) return; if (fil.size > 2 * 1024 * 1024) { besked('Filen är för stor för en klientfil.', 4200); return; }
    fil.text().then((txt) => {
      let d; try { d = JSON.parse(txt); } catch { besked('Filen gick inte att läsa – välj en <b>.json</b> med samma form som den tomma mallen.', 5200); return; }
      const fel = ['klient', 'test', 'kropp', 'funktion', 'enkelt', 'start'].filter((k) => !d || typeof d[k] !== 'object' || !d[k]);
      if (fel.length) { besked(`Filen saknar delarna: ${esc(fel.join(', '))}. Utgå från den tomma mallen.`, 5200); return; }
      const forr = D; D = d;
      try { verktyg(); rendera(); mjukt(); status(); besked(`<b>${esc(fil.name)}</b> är inläst.`); }
      catch { D = forr; verktyg(); rendera(); status(); besked('Filen har inte samma form som mallen – inget ändrades. Utgå från den tomma mallen.', 5200); }
    });
  }
  // brickan Klient (initialer och testdag) och plattan bakom det valda bladet – som i Dale Reese exempel
  function synka() {
    const kl = $('[data-klient]'); if (kl) kl.innerHTML = `<span class="sr">Inläst klient:</span>Klient: <b>${esc(initialer(D.klient.namn) || '–')}</b> · testdag ${esc(D.test.datum)}`;
    const vald = $('.rg-flikar button[aria-selected="true"]'); const pl = $('.rg-flikar .seg-platta');
    if (vald && pl && vald.offsetWidth) { pl.style.setProperty('--pw', vald.offsetWidth + 'px'); pl.style.setProperty('--px', vald.offsetLeft + 'px'); }
    const z = $('[data-zoom-text]'); if (z) z.textContent = st.zoom === 'sida' ? 'Hel sida' : 'Bredd';
  }
  function rendera() {
    const scen = $('#scen');
    if (!D) { scen.innerHTML = `<div class="tomt"><h1>Ingen klientfil</h1><p>Roger Melin exempel läser <b>${esc(window.UPRogerKalla || 'data-roger-exempel.js')}</b> bredvid mallarna. Filen innehåller hälsodata och finns därför bara lokalt på den här datorn.</p><a class="vk" href="index.html">Till Dale Reese exempel</a></div>`; return; }
    document.body.dataset.ver = st.ver;
    if (st.ver === 'kort') scen.innerHTML = `<div class="papper-ram" id="kort"><article class="papper rg rg-kort-blad" data-blad="kort" data-bild="${st.bild}"${st.statisk ? '' : ' data-anim'} aria-label="Kort version">${bladKort()}</article></div>`;
    else scen.innerHTML = BLAD.map((b) => `<div class="papper-ram" id="b${b.nr}" data-blad="${b.nr}"><article class="papper rg" data-blad="${b.nr}"${st.statisk ? '' : ' data-anim'} aria-label="Blad ${b.nr}: ${esc(b.namn)}">${b.rita()}</article></div>`).join('');
    document.title = `Personlig hälsoprofil – ${namn()} – ${D.test.datum}`;
    if (window.UPRapport) window.UPRapport.passaBilagor(scen); // egen logga (Bygg din PDF)
    skala(); markera();
  }
  function skala() {
    const scen = $('#scen'); const vb = scen.clientWidth - (innerWidth <= 900 ? 24 : 40);
    const vh = innerHeight - $('#verktyg').offsetHeight - 60;
    let s = st.zoom === 'sida' ? Math.min(vb / PAPPER_B, Math.max(vh, 300) / PAPPER_H) : Math.min(1, vb / PAPPER_B); s = Math.max(0.2, Math.min(s, 1));
    { const dpr = window.devicePixelRatio || 1; const px = Math.round(PAPPER_B * s * dpr); if (px > 0) s = px / (PAPPER_B * dpr); }
    const r = document.documentElement.style; r.setProperty('--skala', s.toFixed(4)); r.setProperty('--ram-b', (PAPPER_B * s).toFixed(2) + 'px'); r.setProperty('--ram-h', (PAPPER_H * s).toFixed(2) + 'px');
  }
  function hash() { history.replaceState(null, '', location.pathname + location.search + (st.ver === 'kort' ? (st.bild === 'diagram' ? '#kort-diagram' : '#kort') : '#b' + st.blad)); }
  function mjukt() { const s = $('#scen'); s.removeAttribute('data-byt'); void s.offsetWidth; s.setAttribute('data-byt', ''); }
  function bytVer(v, bild) { st.ver = v; if (bild) st.bild = bild; rendera(); mjukt(); scrollTo(0, 0); hash(); if (!st.statisk) setTimeout(() => $$('.papper[data-anim]').forEach((p) => p.removeAttribute('data-anim')), 1400); }
  function markera() {
    $$('.rg-ver button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ver === st.ver))); $$('.rg-bild button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bild === st.bild)));
    $$('.rg-flikar button').forEach((b) => { const v = String(+b.dataset.blad === st.blad); b.setAttribute('aria-pressed', v); b.setAttribute('aria-selected', v); });
    synka();
  }
  function ga(n, o = {}) {
    n = Math.max(1, Math.min(BLAD.length, n)); st.blad = n; markera();
    const ram = $('#b' + n); if (ram && !o.tyst) { const y = ram.getBoundingClientRect().top + scrollY - $('#verktyg').offsetHeight - 14; scrollTo({ top: Math.max(0, y), behavior: st.statisk ? 'auto' : 'smooth' }); }
    if (!o.tyst) history.replaceState(null, '', location.pathname + location.search + '#b' + n);
  }
  // bladet som syns mest markeras i flikarna medan man rullar
  let rullar = 0;
  function folj() {
    cancelAnimationFrame(rullar);
    rullar = requestAnimationFrame(() => { const mitt = innerHeight * 0.4; let bast = st.blad, d0 = Infinity; $$('.papper-ram').forEach((r) => { const b = r.getBoundingClientRect(); const d = b.top <= mitt && b.bottom >= mitt ? 0 : Math.min(Math.abs(b.top - mitt), Math.abs(b.bottom - mitt)); if (d < d0) { d0 = d; bast = +r.dataset.blad; } }); if (bast !== st.blad) { st.blad = bast; markera(); } });
  }
  function start() {
    { const h0 = location.hash.replace('#', ''); if (!h0 || h0 === 'kort' || h0 === 'kort-avatar') st.ver = 'kort'; /* utan hash: Kort + Avatar, som Dale */ else if (h0 === 'kort-diagram') { st.ver = 'kort'; st.bild = 'diagram'; } }
    verktyg(); rendera(); setTimeout(status, st.statisk ? 0 : 400);
    document.addEventListener('change', (e) => { if (e.target.id === 'rg-filval') { laddaFil(e.target.files[0]); e.target.value = ''; } });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-blad]'); if (b && b.closest('.rg-flikar')) { ga(+b.dataset.blad); return; }
      const v = e.target.closest('.rg-ver [data-ver]'); if (v) { bytVer(v.dataset.ver); return; }
      const bi = e.target.closest('.rg-bild [data-bild]'); if (bi) { bytVer('kort', bi.dataset.bild); return; }
      const g = e.target.closest('[data-g]'); if (!g) return;
      if (g.dataset.g === 'skriv') window.print();
      else if (g.dataset.g === 'kallor') { st.kallor = !st.kallor; g.setAttribute('aria-pressed', String(st.kallor)); document.body.toggleAttribute('data-rg-kallor', st.kallor); }
      else if (g.dataset.g === 'ladda') $('#rg-filval').click();
      else if (g.dataset.g === 'tom') tomMall();
      else if (g.dataset.g === 'gamla') { besked('Gamla PDF-rapporter görs om i <b>Dale Reese exempel</b> – öppnar det …', 1600); setTimeout(() => { location.href = 'index.html?gamla=1#m1'; }, 700); }
      else if (g.dataset.g === 'status') { const k = status(); if (k) besked(k.saknas.length ? `<b>${k.saknas.length} värden saknas på bladen:</b> ${esc(k.saknas.slice(0, 6).join(', '))}${k.saknas.length > 6 ? ' …' : ''}` : `<b>Allt är med.</b> ${k.antal} värden och texter ur klientfilen står på de fyra bladen.`, 5200); }
      else if (g.dataset.g === 'zoom') { st.zoom = st.zoom === 'sida' ? 'bredd' : 'sida'; skala(); synka(); }
      else if (g.dataset.g === 'bygg') { if (window.UPBygg) window.UPBygg.oppna(); }
      else if (g.dataset.g === 'anon') { st.anon = !st.anon; g.setAttribute('aria-pressed', String(st.anon)); const y = scrollY; rendera(); scrollTo(0, y); }
    });
    document.addEventListener('keydown', (e) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !D) return;
      const k = e.key.toLowerCase();
      if (k === 'v') { bytVer(st.ver === 'kort' ? 'full' : 'kort'); e.preventDefault(); } else if (/^[1-4]$/.test(k)) { if (st.ver === 'kort') bytVer('full'); ga(+k); e.preventDefault(); } else if (k === 'p') { window.print(); e.preventDefault(); } else if (k === 'k') { $('[data-g="kallor"]').click(); e.preventDefault(); } else if (k === 'z') { $('[data-g="zoom"]').click(); e.preventDefault(); } else if (k === 'b') { if (window.UPBygg) window.UPBygg.oppna(); e.preventDefault(); } else if (k === 'a') { $('[data-g="anon"]').click(); e.preventDefault(); }
    });
    addEventListener('resize', () => { skala(); synka(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(synka); addEventListener('scroll', folj, { passive: true });
    if (!st.statisk) setTimeout(() => $$('.papper[data-anim]').forEach((p) => p.removeAttribute('data-anim')), 1400);
    const h = /^#b([1-4])$/.exec(location.hash); if (h && D) setTimeout(() => ga(+h[1]), 60);
  }
  /* ---------- Bygg din PDF: samma ark som Dale Reese exempel (bygg.js) – här är gränssnittet det behöver ---------- */
  const papper = (nr) => {
    if (nr <= BLAD.length) return `<article class="papper rg" data-mall="${nr}" data-blad="${nr}">${BLAD[nr - 1].rita()}</article>`;
    return `<article class="papper rg rg-kort-blad" data-mall="${nr}" data-blad="kort" data-bild="${st.bild}">${bladKort()}</article>`;
  };
  const IK = ['i-kropp', 'i-styrka', 'i-glodlampa', 'i-trend'];
  const OM = ['vikt, längd, BMI, kroppssammansättning, segment och hållning', 'rörlighet, styrka, balans, träningsfokus och sitt till stående', 'resultaten enkelt förklarade och tre saker att lägga krut på', 'sex övningar, åtta veckor och det dagliga'];
  if (D) window.UPRapport = {
    esc, initialer, exempel: 'roger', pdfTitel: 'Personlig hälsoprofil', kortVal: KV, passaBilagor() {}, jamnaSpalter() {},
    get kortBild() { return st.bild; }, set kortBild(v) { st.bild = v === 'diagram' ? 'diagram' : 'avatar'; },
    mallar: BLAD.map((b, i) => ({ nr: b.nr, namn: b.namn, rubrik: 'Blad ' + b.nr, om: OM[i], ik: IK[i] })).concat([
      { nr: 5, namn: 'Sammanfattning', rubrik: 'Kort version', om: 'en sida med helheten – välj bild och delar', valfri: true, kortv: true, ik: 'i-gnista', bilder: [['avatar', 'Avatar'], ['diagram', 'Diagram']], delar: KV_DELAR },
    ]),
    skal: { ritaPapper: papper, rendera, st: { data: D, alla: false, get statisk() { return st.statisk; }, get anon() { return st.anon; }, set anon(v) { st.anon = !!v; const k = $('[data-g="anon"]'); if (k) k.setAttribute('aria-pressed', String(st.anon)); }, get mall() { return st.ver === 'kort' ? 5 : 1; } } },
  };
  window.UPRoger = { st, BLAD, rendera, ga, bytVer };
  start();
})();

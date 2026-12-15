/* Gör om gamla rapporter (2026-12-14, användaren: "fixa en generator knapp som enkelt genererar gamla pdf till dem nya").
   Knappen "Gör om gamla" i verktygen (och PDF:er som släpps i fönstret) öppnar dialogen: välj de gamla PDF-rapporterna →
   de skickas till generatorn på den här datorn (generator/server.py → gor-om.mjs) → en ny klientfil och en färdig PDF per person.
   Inget lämnar datorn. Körs sidan utan generatorn (t.ex. från en vanlig webbadress) läses PDF:erna i stället direkt i
   webbläsaren (2026-12-15, användaren: "fixa så det fungerar direkt på github länken", "inte behöva någon mapp"):
   samma läsare (generator/las_pdf.py + texter.py) körs med Pyodide + PyMuPDF, klientfilen byggs ur struktur.js som i
   gor-om.mjs, rapporten visas i fliken och PDF:en ritas av pdfned.js och laddas ner direkt ("gör så pdf:en laddas ner
   direkt när den är klar"). Filerna laddas aldrig upp någonstans. */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ik = (id) => `<svg class="ik" aria-hidden="true"><use href="#${id}"/></svg>`;
  const post = (vag, kropp) => fetch(vag, { method: 'POST', headers: { 'X-UP': '1' }, body: kropp }).then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.fel || ('fel ' + r.status)); return j; });
  const dlg = document.createElement('dialog'); dlg.className = 'kp gm'; dlg.setAttribute('aria-labelledby', 'gm-rubrik');
  const st = { filer: [], lage: 'valj', fel: '', resultat: null, finns: null, forklaring: false, steg: '', webb: [] };
  const WEBB = () => st.finns === false; // ingen generator på datorn: allt görs i webbläsaren
  try { if (new URLSearchParams(location.search).get('webb') === '1') st.finns = false; } catch { /* ingen fråga */ } // ?webb=1 provar webbläsarläget även när generatorn är igång

  /* ---------- i webbläsaren: Pyodide + PyMuPDF kör samma las_pdf.py ---------- */
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
  let pyLofte = null;
  const steg = (t) => { st.steg = t; const el = dlg.querySelector('[data-gm-steg]'); if (el) el.textContent = t; };
  function laddaPy() {
    if (pyLofte) return pyLofte;
    pyLofte = (async () => {
      steg('Hämtar PDF-läsaren (första gången tar det en stund) …');
      if (!window.loadPyodide) await new Promise((ok, fel) => { const s = document.createElement('script'); s.src = PYODIDE + 'pyodide.js'; s.onload = ok; s.onerror = () => fel(new Error('PDF-läsaren kunde inte hämtas – kontrollera uppkopplingen')); document.head.append(s); });
      const py = await window.loadPyodide({ indexURL: PYODIDE });
      await py.loadPackage('pymupdf');
      const hamta = async (n) => { const r = await fetch('generator/' + n, { cache: 'no-cache' }); if (!r.ok) throw new Error('hittar inte generator/' + n); return r.text(); };
      const [las, texter] = await Promise.all([hamta('las_pdf.py'), hamta('texter.py')]);
      py.FS.mkdirTree('/gen'); py.FS.mkdirTree('/in');
      py.FS.writeFile('/gen/las_pdf.py', las); py.FS.writeFile('/gen/texter.py', texter);
      py.runPython("import sys\nsys.path.insert(0, '/gen')\nimport json, las_pdf\ndef _las(f):\n    try:\n        return json.dumps(las_pdf.las(f))\n    except Exception as e:\n        return json.dumps({'fil': f, 'typ': 'fel', 'fel': type(e).__name__ + ': ' + str(e)})\n");
      return py;
    })();
    pyLofte.catch(() => { pyLofte = null; });
    return pyLofte;
  }
  // samma parning och samma bygge som generator/gor-om.mjs (ändras det där, ändra här)
  const nyckel = (n) => (n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, ' ').trim();
  const dagar = (a, b) => (a && b ? Math.abs(new Date(a) - new Date(b)) / 864e5 : Infinity);
  const VALFRIA = new Set(['inbody.modell', 'test.uppfoljning']);
  function satt(d, vag, v) {
    const delar = vag.split('.'); let o = d;
    for (let i = 0; i < delar.length - 1; i++) {
      const k = /^\d+$/.test(delar[i]) ? +delar[i] : delar[i];
      if (o[k] === undefined) {
        if (Array.isArray(o) && o.length) o[k] = Object.fromEntries(Object.keys(o[0]).map((x) => [x, typeof o[0][x] === 'string' ? '' : null]));
        else return false;
      }
      o = o[k];
      if (o === null || typeof o !== 'object') return false;
    }
    const sista = /^\d+$/.test(delar.at(-1)) ? +delar.at(-1) : delar.at(-1);
    if (!(sista in o) && !VALFRIA.has(vag)) return false;
    o[sista] = v; return true;
  }
  function bygg(u, k) {
    const d = JSON.parse(JSON.stringify(window.UPRapportStruktur));
    delete d.program; // finns inte i de gamla PDF:erna
    for (const kalla of [u, k].filter(Boolean)) for (const [n, v] of Object.entries(kalla.data)) satt(d, n, v);
    if (!k) delete d.kinetikiq;
    return d;
  }
  async function korWebb() {
    if (!window.UPRapportStruktur) throw new Error('strukturen (struktur.js) är inte laddad');
    const py = await laddaPy();
    const lasta = [];
    for (let i = 0; i < st.filer.length; i++) {
      const f = st.filer[i];
      steg(`Läser fil ${i + 1} av ${st.filer.length} …`);
      await new Promise((r) => setTimeout(r, 30)); // låt texten ritas innan läsningen tar tråden
      const vag = `/in/${i}.pdf`;
      py.FS.writeFile(vag, new Uint8Array(await f.arrayBuffer()));
      const x = JSON.parse(py.globals.get('_las')(vag)); x.fil = f.name; lasta.push(x);
      try { py.FS.unlink(vag); } catch { /* redan borta */ }
    }
    steg('Bygger rapporterna …');
    const up = lasta.filter((x) => x.typ === 'up'), kin = lasta.filter((x) => x.typ === 'kinetikiq');
    const anv = new Set(); const upptagna = new Set();
    st.webb = up.map((u) => {
      const n = nyckel(u.data['klient.namn']);
      const k = kin.filter((x) => !anv.has(x) && n && nyckel(x.data['klient.namn']) === n && dagar(x.datum, u.datum) <= 14).sort((a, b) => dagar(a.datum, u.datum) - dagar(b.datum, u.datum))[0];
      if (k) anv.add(k);
      const ini = (u.data['klient.namn'] || 'okand').split(/\s+/).map((x) => nyckel(x)[0] || '').join('').slice(0, 4) || 'x';
      let kod = `gen-${ini}-${(u.datum || 'utan-datum').replace(/-/g, '')}`.slice(0, 36); const grund = kod; let j = 2; while (upptagna.has(kod)) kod = `${grund}-${j++}`; upptagna.add(kod);
      try {
        return { kod, d: bygg(u, k), kinetikiq: !!k, saknasLista: [...u.saknas, ...(k ? k.saknas : [])], osakra: [...u.osakra, ...(k ? k.osakra : [])] };
      } catch (e) { return { kod, fel: String((e && e.message) || e).slice(0, 200) }; }
    });
    // PDF:en laddas ner direkt när den är klar (användaren 2026-12-15) – den fullständiga rapporten per person
    st.visad = -1;
    for (let i = 0; i < st.webb.length; i++) {
      const x = st.webb[i]; if (x.fel) continue;
      try { await pdfWebb(i, 'full'); } catch (e) { x.pdfFel = String((e && e.message) || e).slice(0, 160); }
    }
    return {
      webb: true,
      klienter: st.webb.map((x) => (x.fel ? { kod: x.kod, fel: x.fel } : { kod: x.kod, kinetikiq: x.kinetikiq, saknas: x.saknasLista.length, lasIgenom: x.osakra.length })),
      utanUp: kin.filter((x) => !anv.has(x)).map((x) => x.fil),
      okanda: lasta.filter((x) => x.typ !== 'up' && x.typ !== 'kinetikiq').map((x) => x.fil + (x.fel ? ' (kunde inte läsas)' : '')),
    };
  }
  // öppnar en omgjord rapport i fliken (samma väg som Ladda klient – ingenting sparas i webbläsaren)
  async function visaWebb(i) {
    const x = st.webb[i], S = window.UPRapport && window.UPRapport.skal; if (!x || !x.d || !S) return false;
    if (st.visad === i) return true;
    if (!await S.anvand(JSON.parse(JSON.stringify(x.d)), x.kod, { tyst: true })) return false;
    S.st.kalla = `data-${x.kod}.js`; S.st.laddadFil = true; S.st.osparat = false;
    S.rendera(); st.visad = i;
    return true;
  }
  async function oppnaWebb(i) { if (await visaWebb(i)) dlg.close(); }
  // PDF:en ritas i webbläsaren (pdfned.js) och laddas ner direkt; den färdiga filen sparas i minnet för knappen
  const FULL = () => (st.forklaring ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5]), KORT = [7];
  async function pdfWebb(i, sort) {
    const x = st.webb[i], P = window.UPPdfNed; if (!x || !x.d || !P) return;
    x.pdf = x.pdf || {};
    if (!x.pdf[sort]) {
      if (!await visaWebb(i)) throw new Error('rapporten kunde inte visas');
      x.pdf[sort] = (await P.skapa(sort === 'kort' ? KORT : FULL(), { steg: (a, b) => steg(`Skapar PDF:en – blad ${a} av ${b} …`) })).blob;
    }
    P.ladda(x.pdf[sort], `${x.kod} - UP Personal Best${sort === 'kort' ? ' - kort' : ''}.pdf`);
  }
  function sparaWebb(i) {
    const x = st.webb[i]; if (!x || !x.d) return;
    const text = `/* Genererad ${new Date().toISOString().slice(0, 10)} ur gamla rapporter (i webbläsaren).\n   Riktiga hälsodata – bara lokalt, aldrig i git eller publicerat. */\nwindow.UPRapportData = ${JSON.stringify(x.d, null, 1)};\n`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = `data-${x.kod}.js`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const storlek = (b) => (b >= 1 << 20 ? (b / (1 << 20)).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' kB');

  function rita() {
    let kropp;
    if (st.lage === 'kor') {
      kropp = `<div class="gm-vantar" role="status"><span class="gm-snurra" aria-hidden="true"></span><div><b>Läser ${st.filer.length} ${st.filer.length === 1 ? 'fil' : 'filer'} och bygger de nya rapporterna …</b><p data-gm-steg>${WEBB() ? esc(st.steg || 'Startar …') : 'Det tar ungefär en halv minut per person. Stäng inte fliken.'}</p></div></div>`;
    } else if (st.lage === 'klar') {
      const R = st.resultat; const K = R.klienter || [];
      kropp = (K.length ? `<ul class="gm-klara">${K.map((k) => {
        // en klient som inte gick att göra om: felet i klartext, de andra är klara ändå
        if (k.fel) return `<li class="gm-klar-fel"><div class="gm-klar-text"><b>${esc(k.kod)}</b><span>Kunde inte göras om: ${esc(k.fel)}</span></div></li>`;
        if (R.webb) {
          const i = K.indexOf(k), x = st.webb[i] || {};
          const attW = [k.saknas ? `${k.saknas} fält gick inte att läsa` : '', k.lasIgenom ? `${k.lasIgenom} att läsa igenom` : ''].filter(Boolean);
          const lista = [...(x.saknasLista || []).map((s) => `<li>Saknas: ${esc(s)}</li>`), ...(x.osakra || []).map((o) => `<li>Läs igenom ${esc(o.falt)}: ${esc(o.varfor)}</li>`)].join('');
          return `<li><div class="gm-klar-text"><b>${esc(k.kod)}</b><span>${k.kinetikiq ? 'UP-test + Kinetikiq' : 'UP-test (ingen Kinetikiq-fil)'}${attW.length ? ' · ' + esc(attW.join(' · ')) : ' · inget att anmärka'}${x.pdfFel ? ' · PDF:en kunde inte skapas (' + esc(x.pdfFel) + ') – öppna rapporten och använd Bygg PDF' : ''}</span>${lista ? `<details class="gm-granska"><summary>Granska</summary><ul>${lista}</ul></details>` : ''}</div>
          <div class="gm-klar-knappar"><button type="button" class="vk vk-primar" data-gm-pdf="${i}" data-sort="full" title="Ladda ner den fullständiga rapporten igen">${ik('i-ladda-ner')}<span>Fullständig</span></button><button type="button" class="vk vk-primar" data-gm-pdf="${i}" data-sort="kort" title="Ladda ner den korta versionen (1 sida)">${ik('i-ladda-ner')}<span>Kort</span></button><button type="button" class="vk" data-gm-oppna="${i}" title="Visa rapporten här i fliken">Öppna</button><button type="button" class="vk" data-gm-spara="${i}" title="Spara klientfilen på datorn – den kan laddas igen med Ladda klient">${ik('i-ladda-ner')}<span>Klientfil</span></button></div></li>`;
        }
        const mapp = `klienter/${encodeURIComponent(k.kod)}/`;
        const pdf = mapp + encodeURIComponent(k.full || 'UP Personal Best - testrapport.pdf');
        const kort = k.kort ? mapp + encodeURIComponent(k.kort) : '';
        const att = [k.saknas ? `${k.saknas} fält gick inte att läsa` : '', k.lasIgenom ? `${k.lasIgenom} att läsa igenom` : '', k.anmarkningar ? `${k.anmarkningar} anmärkningar från mallarna` : ''].filter(Boolean);
        return `<li><div class="gm-klar-text"><b>${esc(k.kod)}</b><span>${k.kinetikiq ? 'UP-test + Kinetikiq' : 'UP-test (ingen Kinetikiq-fil)'}${att.length ? ' · ' + esc(att.join(' · ')) : ' · inget att anmärka'}</span></div>
          <div class="gm-klar-knappar"><a class="vk vk-primar" href="${pdf}" download="${esc(k.kod)} - UP Personal Best.pdf" title="Den fullständiga rapporten${k.sidor ? ' (' + k.sidor + ' sidor)' : ''}">${ik('i-ladda-ner')}<span>Fullständig</span></a>${kort ? `<a class="vk vk-primar" href="${kort}" download="${esc(k.kod)} - UP Personal Best - kort.pdf" title="Den korta versionen (1 sida)">${ik('i-ladda-ner')}<span>Kort</span></a>` : ''}<a class="vk" href="?klient=${encodeURIComponent(k.kod)}" title="Öppna rapporten här – växla Fullständig | Kort i verktygsraden">Öppna</a><a class="vk" href="klienter/${encodeURIComponent(k.kod)}/granska.txt" target="_blank" rel="noopener">Granska</a></div></li>`;
      }).join('')}</ul>` : '<p class="gm-fel">Ingen UP-testrapport kändes igen bland filerna.</p>')
        + ((R.utanUp || []).length ? `<p class="gm-not"><b>Kinetikiq utan UP-rapport</b> (samma namn och testdag saknas): ${R.utanUp.map(esc).join(', ')}</p>` : '')
        + ((R.okanda || []).length ? `<p class="gm-not"><b>Hoppade över</b> (känns inte igen): ${R.okanda.map(esc).join(', ')}</p>` : '')
        + (K.length ? `<p class="gm-not">Träningsprogrammet finns inte i de gamla PDF:erna – rapporterna visar därför inga programdelar. Läs igenom <b>Granska</b> innan rapporten lämnas ut.${R.webb ? ' PDF:en har laddats ner till mappen Hämtade filer.' : ''}</p>` : '');
    } else {
      kropp = `<button type="button" class="gm-yta" data-gm="valj">${ik('i-uppladdning')}<b>Välj gamla PDF-rapporter</b><span>eller dra dem hit · UP-testet och Kinetikiq-filen för en eller flera personer</span></button>`
        + (st.filer.length ? `<ul class="gm-filer">${st.filer.map((f, i) => `<li><span>${ik('i-dokument')}${esc(f.name)}</span><span class="gm-stl">${storlek(f.size)}</span><button type="button" class="gm-bort" data-gm-bort="${i}" aria-label="Ta bort ${esc(f.name)}">×</button></li>`).join('')}</ul>` : '')
        + `<label class="gm-val"><input type="checkbox" data-gm="forklaring"${st.forklaring ? ' checked' : ''}> Ta med förklaringsbladet (blad 6) i PDF:en</label>`
        + (st.fel ? `<p class="gm-fel" role="alert">${esc(st.fel)}</p>` : '');
    }
    const antal = st.lage === 'klar' ? ((st.resultat || {}).klienter || []).filter((k) => !k.fel).length : 0;
    const knappar = st.lage === 'kor' ? '' : st.lage === 'klar'
      ? '<button type="button" class="vk" data-gm="fler">Gör om fler</button><button class="vk vk-primar" value="stang">Klar</button>'
      : `<button class="vk" value="avbryt">Avbryt</button><button type="button" class="vk vk-primar" data-gm="kor"${st.filer.length ? '' : ' disabled'}>Gör om ${st.filer.length ? st.filer.length + (st.filer.length === 1 ? ' fil' : ' filer') : ''}</button>`;
    dlg.innerHTML = `<form method="dialog" class="kp-inne gm-inne"><h2 id="gm-rubrik">${st.lage === 'klar' ? (antal ? (antal === 1 ? 'Rapporten är klar' : antal + ' rapporter är klara') : 'Inget gjordes om') : 'Gör om gamla rapporter'}</h2>
      <p class="kp-ingress">${st.lage === 'klar' && !antal ? 'Välj UP-testets PDF (och gärna Kinetikiq-filen från samma testdag).' : st.lage === 'klar' ? (WEBB() ? 'PDF:en har laddats ner. Rapporterna finns annars bara i den här fliken – ingenting skickas vidare.' : 'De nya rapporterna ligger i mappen <b>klienter</b>. Allt finns bara på den här datorn.') : (WEBB() ? 'Gamla PDF-rapporter blir nya rapporter i de här mallarna. Filerna läses i webbläsaren på den här datorn – de laddas inte upp någonstans.' : 'Gamla PDF-rapporter blir nya rapporter i de här mallarna. Filerna läses på den här datorn – inget skickas vidare.')}</p>
      <div class="kp-grupper gm-kropp">${kropp}</div><div class="kp-knappar">${knappar}</div></form>
      <input type="file" accept=".pdf,application/pdf" multiple hidden data-gm-fil>`;
  }
  function laggTill(filer) {
    for (const f of filer) { if (!(/\.pdf$/i.test(f.name) || f.type === 'application/pdf')) continue; if (!st.filer.some((x) => x.name === f.name && x.size === f.size)) st.filer.push(f); }
    st.fel = ''; if (st.lage !== 'kor') { st.lage = 'valj'; rita(); }
  }
  async function kor() {
    st.lage = 'kor'; st.fel = ''; rita();
    try {
      if (st.finns === null) await koll();
      if (WEBB()) { st.resultat = await korWebb(); st.lage = 'klar'; st.filer = []; rita(); const b = dlg.querySelector('.vk-primar'); if (b) b.focus(); return; }
      const { batch } = await post('/_gen/ny');
      for (const f of st.filer) await post(`/_gen/fil?batch=${batch}&namn=${encodeURIComponent(f.name)}`, f).catch((e) => { throw new Error(`${f.name}: ${e.message}`); });
      st.resultat = await post(`/_gen/kor?batch=${batch}${st.forklaring ? '&forklaring=1' : ''}`);
      st.lage = 'klar'; st.filer = [];
    } catch (e) { st.lage = 'valj'; st.fel = 'Det gick inte: ' + e.message; }
    rita(); const f = dlg.querySelector('.vk-primar'); if (f) f.focus();
  }
  const koll = () => fetch('/_gen/status').then((r) => r.ok && r.json()).then((j) => { st.finns = !!(j && j.ok); }, () => { st.finns = false; });
  dlg.addEventListener('click', (e) => {
    const o = e.target.closest('[data-gm-oppna]'); if (o) { oppnaWebb(+o.dataset.gmOppna); return; }
    const sp = e.target.closest('[data-gm-spara]'); if (sp) { sparaWebb(+sp.dataset.gmSpara); return; }
    const pd = e.target.closest('[data-gm-pdf]'); if (pd) { pd.disabled = true; pdfWebb(+pd.dataset.gmPdf, pd.dataset.sort).catch(() => {}).then(() => { pd.disabled = false; }); return; }
    const b = e.target.closest('[data-gm-bort]'); if (b) { st.filer.splice(+b.dataset.gmBort, 1); rita(); return; }
    const g = e.target.closest('[data-gm]'); if (!g) { if (e.target === dlg && st.lage !== 'kor') dlg.close(); return; }
    if (g.dataset.gm === 'valj') dlg.querySelector('[data-gm-fil]').click();
    else if (g.dataset.gm === 'kor') kor();
    else if (g.dataset.gm === 'fler') { st.lage = 'valj'; st.resultat = null; rita(); }
  });
  dlg.addEventListener('change', (e) => {
    if (e.target.matches('[data-gm-fil]')) laggTill(e.target.files);
    else if (e.target.matches('[data-gm="forklaring"]')) st.forklaring = e.target.checked;
  });
  dlg.addEventListener('cancel', (e) => { if (st.lage === 'kor') e.preventDefault(); }); // Esc stänger inte mitt i körningen
  dlg.addEventListener('dragover', (e) => { e.preventDefault(); });
  dlg.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); document.body.removeAttribute('data-slapp'); if (e.dataTransfer) laggTill(e.dataTransfer.files); });

  window.UPGamla = {
    oppna(filer) {
      if (!dlg.isConnected) document.body.append(dlg);
      if (st.lage === 'klar') { st.lage = 'valj'; st.resultat = null; }
      if (filer) laggTill(filer); else rita();
      if (!dlg.open) dlg.showModal();
      if (st.finns === null) koll().then(() => { if (st.lage === 'valj') rita(); });
    },
    st, rita,
  };
})();

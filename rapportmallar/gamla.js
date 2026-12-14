/* Gör om gamla rapporter (2026-12-14, användaren: "fixa en generator knapp som enkelt genererar gamla pdf till dem nya").
   Knappen "Gör om gamla" i verktygen (och PDF:er som släpps i fönstret) öppnar dialogen: välj de gamla PDF-rapporterna →
   de skickas till generatorn på den här datorn (generator/server.py → gor-om.mjs) → en ny klientfil och en färdig PDF per person.
   Inget lämnar datorn. Körs sidan från en server utan generatorn säger dialogen hur den startas. */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ik = (id) => `<svg class="ik" aria-hidden="true"><use href="#${id}"/></svg>`;
  const post = (vag, kropp) => fetch(vag, { method: 'POST', headers: { 'X-UP': '1' }, body: kropp }).then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.fel || ('fel ' + r.status)); return j; });
  const dlg = document.createElement('dialog'); dlg.className = 'kp gm'; dlg.setAttribute('aria-labelledby', 'gm-rubrik');
  const st = { filer: [], lage: 'valj', fel: '', resultat: null, finns: null, forklaring: false };
  const storlek = (b) => (b >= 1 << 20 ? (b / (1 << 20)).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' kB');

  function rita() {
    const kan = st.finns !== false;
    let kropp;
    if (st.lage === 'kor') {
      kropp = `<div class="gm-vantar" role="status"><span class="gm-snurra" aria-hidden="true"></span><div><b>Läser ${st.filer.length} ${st.filer.length === 1 ? 'fil' : 'filer'} och bygger de nya rapporterna …</b><p>Det tar ungefär en halv minut per person. Stäng inte fliken.</p></div></div>`;
    } else if (st.lage === 'klar') {
      const R = st.resultat; const K = R.klienter || [];
      kropp = (K.length ? `<ul class="gm-klara">${K.map((k) => {
        // en klient som inte gick att göra om: felet i klartext, de andra är klara ändå
        if (k.fel) return `<li class="gm-klar-fel"><div class="gm-klar-text"><b>${esc(k.kod)}</b><span>Kunde inte göras om: ${esc(k.fel)}</span></div></li>`;
        const mapp = `klienter/${encodeURIComponent(k.kod)}/`;
        const pdf = mapp + encodeURIComponent(k.full || 'UP Personal Best - testrapport.pdf');
        const kort = k.kort ? mapp + encodeURIComponent(k.kort) : '';
        const att = [k.saknas ? `${k.saknas} fält gick inte att läsa` : '', k.lasIgenom ? `${k.lasIgenom} att läsa igenom` : '', k.anmarkningar ? `${k.anmarkningar} anmärkningar från mallarna` : ''].filter(Boolean);
        return `<li><div class="gm-klar-text"><b>${esc(k.kod)}</b><span>${k.kinetikiq ? 'UP-test + Kinetikiq' : 'UP-test (ingen Kinetikiq-fil)'}${att.length ? ' · ' + esc(att.join(' · ')) : ' · inget att anmärka'}</span></div>
          <div class="gm-klar-knappar"><a class="vk vk-primar" href="${pdf}" download="${esc(k.kod)} - UP Personal Best.pdf" title="Den fullständiga rapporten${k.sidor ? ' (' + k.sidor + ' sidor)' : ''}">${ik('i-ladda-ner')}<span>Fullständig</span></a>${kort ? `<a class="vk vk-primar" href="${kort}" download="${esc(k.kod)} - UP Personal Best - kort.pdf" title="Den korta versionen (1 sida)">${ik('i-ladda-ner')}<span>Kort</span></a>` : ''}<a class="vk" href="?klient=${encodeURIComponent(k.kod)}" title="Öppna rapporten här – växla Fullständig | Kort i verktygsraden">Öppna</a><a class="vk" href="klienter/${encodeURIComponent(k.kod)}/granska.txt" target="_blank" rel="noopener">Granska</a></div></li>`;
      }).join('')}</ul>` : '<p class="gm-fel">Ingen UP-testrapport kändes igen bland filerna.</p>')
        + ((R.utanUp || []).length ? `<p class="gm-not"><b>Kinetikiq utan UP-rapport</b> (samma namn och testdag saknas): ${R.utanUp.map(esc).join(', ')}</p>` : '')
        + ((R.okanda || []).length ? `<p class="gm-not"><b>Hoppade över</b> (känns inte igen): ${R.okanda.map(esc).join(', ')}</p>` : '')
        + (K.length ? '<p class="gm-not">Träningsprogrammet finns inte i de gamla PDF:erna – rapporterna visar därför inga programdelar. Läs igenom <b>Granska</b> innan rapporten lämnas ut.</p>' : '');
    } else {
      kropp = (kan ? '' : '<p class="gm-fel"><b>Generatorn är inte igång.</b> Dubbelklicka på <b>Starta rapportverktyget.bat</b> i mappen rapportmallar och öppna sidan därifrån – då fungerar knappen.</p>')
        + `<button type="button" class="gm-yta" data-gm="valj"${kan ? '' : ' disabled'}>${ik('i-uppladdning')}<b>Välj gamla PDF-rapporter</b><span>eller dra dem hit · UP-testet och Kinetikiq-filen för en eller flera personer</span></button>`
        + (st.filer.length ? `<ul class="gm-filer">${st.filer.map((f, i) => `<li><span>${ik('i-dokument')}${esc(f.name)}</span><span class="gm-stl">${storlek(f.size)}</span><button type="button" class="gm-bort" data-gm-bort="${i}" aria-label="Ta bort ${esc(f.name)}">×</button></li>`).join('')}</ul>` : '')
        + `<label class="gm-val"><input type="checkbox" data-gm="forklaring"${st.forklaring ? ' checked' : ''}> Ta med förklaringsbladet (blad 6) i PDF:en</label>`
        + (st.fel ? `<p class="gm-fel" role="alert">${esc(st.fel)}</p>` : '');
    }
    const antal = st.lage === 'klar' ? ((st.resultat || {}).klienter || []).filter((k) => !k.fel).length : 0;
    const knappar = st.lage === 'kor' ? '' : st.lage === 'klar'
      ? '<button type="button" class="vk" data-gm="fler">Gör om fler</button><button class="vk vk-primar" value="stang">Klar</button>'
      : `<button class="vk" value="avbryt">Avbryt</button><button type="button" class="vk vk-primar" data-gm="kor"${st.filer.length && kan ? '' : ' disabled'}>Gör om ${st.filer.length ? st.filer.length + (st.filer.length === 1 ? ' fil' : ' filer') : ''}</button>`;
    dlg.innerHTML = `<form method="dialog" class="kp-inne gm-inne"><h2 id="gm-rubrik">${st.lage === 'klar' ? (antal ? (antal === 1 ? 'Rapporten är klar' : antal + ' rapporter är klara') : 'Inget gjordes om') : 'Gör om gamla rapporter'}</h2>
      <p class="kp-ingress">${st.lage === 'klar' && !antal ? 'Välj UP-testets PDF (och gärna Kinetikiq-filen från samma testdag).' : st.lage === 'klar' ? 'De nya rapporterna ligger i mappen <b>klienter</b>. Allt finns bara på den här datorn.' : 'Gamla PDF-rapporter blir nya rapporter i de här mallarna. Filerna läses på den här datorn – inget skickas vidare.'}</p>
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
      const { batch } = await post('/_gen/ny');
      for (const f of st.filer) await post(`/_gen/fil?batch=${batch}&namn=${encodeURIComponent(f.name)}`, f).catch((e) => { throw new Error(`${f.name}: ${e.message}`); });
      st.resultat = await post(`/_gen/kor?batch=${batch}${st.forklaring ? '&forklaring=1' : ''}`);
      st.lage = 'klar'; st.filer = [];
    } catch (e) { st.lage = 'valj'; st.fel = 'Det gick inte: ' + e.message; }
    rita(); const f = dlg.querySelector('.vk-primar'); if (f) f.focus();
  }
  dlg.addEventListener('click', (e) => {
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
      if (st.finns === null || st.finns === false) fetch('/_gen/status').then((r) => r.ok && r.json()).then((j) => { st.finns = !!(j && j.ok); }, () => { st.finns = false; }).then(() => { if (st.lage === 'valj') rita(); });
    },
    st, rita,
  };
})();

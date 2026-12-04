/* UPerformance × Ridsport – mässpresentationen (Sweden International Horse Show 2026).
   EN motor för båda versionerna: fristående (presentation/index.html, lage 'fri') och inbakad på visningssidan (ridsport/index.html, lage 'inbakad').
   Scenen ritas i logiska pixlar (minst 1600 × 900) och skalas med zoom så att text och iframe är skarpa. Telefonen ligger kvar i DOM:en hela tiden
   (iframen laddas aldrig om) och flyttas bara med transform mellan lägena hoger | vanster | mitt | dold.
   Källor för texterna: UPerformance – Intern presentation (nov 2026), Varumärkesguide, Play It Forward-guiden, Grafisk profil och horseshow.se (läst 2026-12-04).
   Exempel är märkta. Appen är ett koncept av UPerformance – inte en officiell app från SIHS eller Svenska Ridsportförbundet. */
(() => {
  'use strict';
  const TM = '<sup>™</sup>';
  const SIHS_GRUPPER = [
    ['Huvudpartners', [['agria', 'Agria'], ['hm', 'H&M'], ['mediatec', 'Creative Technology']]],
    ['Official partners', [['hooks', 'Hööks'], ['lovsta', 'Lövsta Stuteri'], ['bae', 'BAE Systems']]],
    ['Arrangörer och värdstad', [['stockholmlive', 'Stockholm Live'], ['svrf', 'Svenska Ridsportförbundet'], ['feidriving', 'FEI Driving'], ['sthlmstad', 'Stockholms stad']]],
  ];
  // Linjeikoner (24 × 24, currentColor)
  const IK = {
    sits: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6l-3.5 6M12 13l4 1.2.8 4.8M7 10.5l5-1.5"/><path d="M15.5 8.5a5 5 0 0 1 1.5 3" stroke-dasharray="1.5 1.5"/>',
    flamma: '<path d="M12 21c-3.5 0-6-2.4-6-5.6 0-3.4 3-5.2 3.5-8.9 2.6 1.6 3.4 4 3.1 5.6 1-.4 1.8-1.4 2-2.8 1.8 1.4 3.4 3.6 3.4 6.1 0 3.2-2.5 5.6-6 5.6z"/>',
    stretch: '<circle cx="15.5" cy="4.5" r="2"/><path d="M4 20l5-6 3 2 2.5-6.5L19 12M9 14l-1.5-4.5 5.5-2"/>',
    puls: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M7.5 12.5h2.4l1.3-2.6 1.8 5 1.2-2.4h2.3"/>',
    timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 13V9M10 2.5h4M18.5 6.5 20 5"/>',
    andas: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h14a3 3 0 1 1-3 3M3 12h7"/>',
    droppe: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
    hink: '<path d="M5 8.5h14l-1.6 11.5H6.6z"/><path d="M7 8.5a5 5 0 0 1 10 0"/>',
    hjalm: '<path d="M4 15.5a8 8 0 0 1 16 0V17H4z"/><path d="M20 17h2.5M12 7.5V11"/>',
    bana: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M8.5 7.5c4 0 7 1.8 7 4.5s-3 4.5-7 4.5"/>',
    tacke: '<path d="M4 8h16v8.5L17 19.5H7L4 16.5z"/><path d="M4 12h16M9.5 8V5.5h5V8"/>',
    hovsko: '<path d="M7 20v-7.5a5 5 0 0 1 10 0V20"/><path d="M5 20h4M15 20h4"/><circle cx="8.6" cy="13" r=".7"/><circle cx="15.4" cy="13" r=".7"/><circle cx="12" cy="8.6" r=".7"/>',
    rosett: '<circle cx="12" cy="9" r="5"/><circle cx="12" cy="9" r="2"/><path d="M9.2 13.2 7.5 21l4.5-2.4 4.5 2.4-1.7-7.8"/>',
    pass: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M8 14l2.5 2.5L16 12"/>',
    profil: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.9-3.7 3.7-5.6 7.2-5.6s6.3 1.9 7.2 5.6"/>',
    kropp: '<circle cx="12" cy="4.6" r="2.2"/><path d="M12 7.5v6.5m0 0-3 6.5m3-6.5 3 6.5M6 10.2l6-1.4 6 1.4"/>',
    screening: '<path d="M3 12h4l2-5 3.5 10 2.5-5H21"/>',
    verktyg: '<path d="M14.5 6.5a4 4 0 0 0 4.9 4.9L21 13l-8 8-3-3 8-8-1.6-1.6a4 4 0 0 0-4.9-4.9l2.4 2.4-1.6 1.6z" transform="translate(-1.5 -1)"/>',
    spel: '<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 13v4m-3.5 3h7"/>',
    partner: '<path d="M3 12.5 7.5 8l3 1.5 3-1.5 3 .5L21 12.5"/><path d="m7.5 8 5 5.5a1.6 1.6 0 0 0 2.3-2.2M10 15.5l1.5 1.5a1.6 1.6 0 0 0 2.3-2.2M7.5 13l1.6 1.6"/>',
    dagbok: '<path d="M6 3.5h11a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6z"/><path d="M6 3.5v17M9.5 8h5m-5 3.5h5"/>',
    plattform: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4M7 12l3-3 2.5 2 4.5-4"/>',
    hast: '<path d="M16.5 4.5 18 3l.5 2.5c1.6 1.2 2.4 3 2 4.5l-2.2.3-1.5-1-3 3 .7 8.2h-2l-1.2-5.5-4.3 1.5-.7 4H4.5l.5-5.2C3.5 14 3.5 11.5 5 10c2-2 5.4-1.7 7.5-3.7z"/>',
    stall: '<path d="m3 10 9-6 9 6v10H3z"/><path d="M9 20v-6h6v6m-6-6 6 6m0-6-6 6"/>',
    pil: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    hand: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-2.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4.6 14a1.5 1.5 0 0 1 2.4-1.8L9 14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  };
  const ik = (n, k = '') => `<svg class="ik ${k}" viewBox="0 0 24 24" aria-hidden="true">${IK[n] || ''}</svg>`;
  const logo = (k = '') => `<svg class="upp-logo ${k}" viewBox="0 0 1274.2 395" aria-label="UPerformance" role="img"><use href="#logo"/></svg>`;

  // ---- bilderna ----
  // tel: var telefonen står. flik: appens flik (postMessage). om: spela appens intro. ton: mork = mörk scen. tid: sekunder i autospel.
  const BILDER = (P) => [
    { id: 'titel', namn: 'UPerformance × Ridsport', tel: 'hoger', om: true, ton: 'mork', tid: 18, html: `
      <div class="b-inne b-titel">
        <span class="tag" data-in>Sweden International Horse Show · 3–6 dec 2026</span>
        <div class="titel-loggor" data-in>${logo('tl-up')}<i>×</i><img src="${P.partner}sihs/sihs.png" alt="Sweden International Horse Show" class="tl-sihs"><i>×</i><span class="tl-rid"><img src="${P.partner}svrf/svrf-marke.svg" alt="">Ridsport</span></div>
        <h1 data-in>Vi bygger hälsoappar <em>efter era behov.</em></h1>
        <p class="ingress" data-in>UPerformance tar elitidrottens sätt att mäta och följa upp till appen i fickan. Appen här bredvid är byggd för ryttare – ett levande exempel på vad vi kan bygga för er.</p>
        <div class="titel-rad" data-in><span class="pill">${ik('hand')}Prova appen i telefonen</span><span class="pill pill-tunn">Strawberry Arena, Stockholm</span></div>
        <p class="not" data-in>Koncept av UPerformance – inte en officiell app från SIHS eller Svenska Ridsportförbundet.</p>
      </div>` },
    { id: 'berattelsen', namn: 'Berättelsen', tel: 'dold', tid: 15, html: `
      <div class="b-inne b-delad">
        <div class="b-text">
          <span class="tag" data-in>Berättelsen</span>
          <h2 data-in>Sprungna ur idrotten. <em>Byggda på data.</em></h2>
          <ol class="tidslinje">
            <li data-in><b>Slutet av 70-talet</b><span>En ny tränare tar över IFK Göteborg, med idrottsskadeterapeuten Dale Reese. Halvtidsspelarna mäts och får varsin plan – och laget når toppen i Europa.</span></li>
            <li data-in><b>Decennierna efter</b><span>I klubblag och landslag ser Dale samma mönster: skickliga spelare förlorar säsonger på skador som gick att undvika.</span></li>
            <li data-in><b>2020</b><span>Dale och landslagsspelaren Gustav Svensson grundar UPerformance. Datan vi bygger på samlades långt innan dess.</span></li>
          </ol>
          <blockquote data-in>”Tillgänglighet är den bästa värvningen.”</blockquote>
        </div>
        <div class="fotos fotos-3">
          <figure data-in class="f1"><img src="${P.bild}station.jpg" alt="Teststation hos UPerformance"></figure>
          <figure data-in class="f2"><img src="${P.bild}surfplatta.jpg" alt="Testledare och spelare går igenom resultat på en surfplatta"></figure>
          <figure data-in class="f3"><img src="${P.bild}planen.jpg" alt="Test ute på fotbollsplanen"></figure>
        </div>
      </div>` },
    { id: 'metoden', namn: 'Metoden', tel: 'dold', tid: 14, html: `
      <div class="b-inne b-delad b-omvand">
        <div class="fotos fotos-2">
          <figure data-in class="f1"><img src="${P.bild}matning.jpg" alt="Mätning med surfplatta på stativ"></figure>
          <figure data-in class="f2"><img src="${P.bild}analys.jpg" alt="Rörelseanalys på surfplattan"></figure>
        </div>
        <div class="b-text">
          <span class="tag" data-in>Metoden</span>
          <h2 data-in>Individen först.</h2>
          <ol class="steg3">
            <li data-in><i>1</i><b>Mät</b><span>Vi testar varje individ som eliten och sätter en utgångspunkt.</span></li>
            <li data-in><i>2</i><b>Planera</b><span>Varje individ får en plan utifrån sina egna förutsättningar.</span></li>
            <li data-in><i>3</i><b>Följ upp</b><span>Vi mäter igen, ser utvecklingen och agerar innan något händer.</span></li>
          </ol>
          <p class="punch" data-in>Sluta gissa. Börja mäta.</p>
        </div>
      </div>` },
    { id: 'ryttaren', namn: 'Exemplet: ridsport', tel: 'hoger', flik: 'kropp', tid: 16, html: `
      <div class="b-inne">
        <span class="tag" data-in>Exemplet · ridsport</span>
        <h2 data-in>Ryttaren är <em>idrottaren.</em></h2>
        <p class="ingress" data-in>Hästen får veterinär och hovslagare. Ryttarens rygg, nacke och axlar får sällan samma omsorg. Appen visar ryttaren i tävlingsklädsel och hästen i 3D – var ridsportens besvär brukar sitta, vad man kan göra åt dem och en logg för hästens hälsa.</p>
        <div class="kort-par">
          <div class="kort" data-in>${ik('hast')}<b>Sadeln</b><span>Stötar, balans och fall.</span></div>
          <div class="kort" data-in>${ik('stall')}<b>Stallet</b><span>Hinkar, höbalar, skottkärra och grep – varje dag.</span></div>
        </div>
        <p class="prova" data-in>${ik('hand')}Prova: byt mellan ryttare och häst, tryck på kroppen – och tryck igen för att släcka.</p>
        <p class="not" data-in>Allmän bild, ingen diagnos.</p>
      </div>` },
    { id: 'skraddarsytt', namn: 'Skräddarsytt', tel: 'mitt', flik: 'stall', tid: 18, html: `
      <div class="b-mitt">
        <div class="b-v">
          <span class="tag" data-in>Skräddarsytt</span>
          <h2 data-in>Ni väljer delarna. <em>Vi bygger appen.</em></h2>
          ${[['profil', 'Profil och intro', 'Intro, frågor och ett personligt ryttarpass efter er målgrupp.'], ['kropp', 'Kroppen i 3D', 'Ryttare i tävlingsklädsel och häst – besvär, logg och övningar.'], ['screening', 'Screening och självtest', 'Test hemma som leder till test med oss.'], ['verktyg', 'Verktyg', 'Timers, guider och checklistor.']]
            .map(([i, b, t]) => `<div class="modul" data-in>${ik(i)}<div><b>${b}</b><span>${t}</span></div></div>`).join('')}
        </div>
        <div class="b-h">
          ${[['spel', 'Spel och belöningar', 'Poäng, utmärkelser och rabattkoder.'], ['partner', 'Sponsorer och partners', 'Partnerna syns där användaren är.'], ['dagbok', 'Dagbok och data', 'Användaren loggar – och äger sin data.'], ['plattform', 'Plattform', 'Dashboard för klubb, förbund eller arbetsgivare.']]
            .map(([i, b, t]) => `<div class="modul" data-in>${ik(i)}<div><b>${b}</b><span>${t}</span></div></div>`).join('')}
          <p class="mitt-fot" data-in>Allt i appen bredvid är byggt för ridsporten. Samma byggstenar formas efter er – och det som saknas bygger vi.</p>
        </div>
      </div>` },
    { id: 'partners', namn: 'Sponsorer och partners', tel: 'vanster', flik: 'stall', tid: 16, html: `
      <div class="b-inne">
        <span class="tag" data-in>Sponsorer och partners</span>
        <h2 data-in>Partnerna syns <em>där användaren är.</em></h2>
        <p class="ingress" data-in>Appen visar mässans partners som de står på horseshow.se – i introt, överst i Stallet och på sargen i VM-spelet. I en app för er blir det era sponsorer, med logga, budskap och erbjudanden.</p>
        <div class="loggvagg">
          ${SIHS_GRUPPER.map(([rub, l]) => `<div class="lv-grupp" data-in><small>${rub}</small><div>${l.map(([id, n]) => `<span class="lv-logga" title="${n}"><img src="${id === 'svrf' ? `${P.partner}svrf/svrf-marke.svg` : `${P.partner}sihs/${id}.png`}" alt="${n}"></span>`).join('')}</div></div>`).join('')}
        </div>
        <p class="not" data-in>Koncept av UPerformance – inte en officiell app från SIHS. Mässans partners är inte kopplade till erbjudandena i spelet.</p>
      </div>` },
    { id: 'spelet', namn: 'Spel och belöningar', tel: 'hoger', flik: 'hopp', tid: 18, html: `
      <div class="b-inne">
        <span class="tag" data-in>Spel och belöningar</span>
        <h2 data-in>Spelet bygger <em>vanan.</em></h2>
        <p class="ingress" data-in>VM i hoppning i 32-bitarsstil, med publik, storbildsskärm och topplista: hoppa i rätt läge, bygg kombo, rid felfritt – och lås upp belöningar. Samma motor kan bära er tävling, era utmärkelser och era erbjudanden.</p>
        <div class="poang">
          <div data-in><b>+50</b><span>Perfekt avsprång</span></div>
          <div data-in><b>+25</b><span>Kombo</span></div>
          <div data-in><b>+500</b><span>Felfri runda</span></div>
          <div data-in>${ik('lock')}<span>Rabattkoder som låses upp</span></div>
        </div>
        <p class="prova" data-in>${ik('hand')}Prova: tryck på Hoppa i rätt läge före hindret.</p>
        <p class="not" data-in>Sponsorerna och koderna i spelet är påhittade exempel. Villkoren bestäms med era partners.</p>
      </div>` },
    { id: 'verktyg', namn: 'Verktyg', tel: 'vanster', flik: 'stall', tid: 18, html: `
      <div class="b-inne b-verktyg">
        <span class="tag" data-in>Verktyg</span>
        <h2 data-in>Allt i stallet – <em>i fickan.</em></h2>
        <p class="ingress" data-in>Femton verktyg för ryttaren och hästen, byggda för vardagen i stallet.</p>
        <div class="vk-grupp" data-in><small>${ik('kropp')}För ryttaren</small><div class="vk-rutnat"><div class="vk-ruta" data-ton="teal" style="--c:0"><span class="vk-ik">${ik('sits')}</span><div><b>Sitsanalys</b><span>Vinklarna i sadeln mot målet – med övningar</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:1"><span class="vk-ik">${ik('flamma')}</span><div><b>Uppvärmning</b><span>Leder och muskler redo före passet</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:2"><span class="vk-ik">${ik('stretch')}</span><div><b>Stretch efteråt</b><span>Höft, rygg och nacke – steg för steg</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:3"><span class="vk-ik">${ik('puls')}</span><div><b>Pulszoner</b><span>Dina zoner ur ålder och vilopuls</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:4"><span class="vk-ik">${ik('timer')}</span><div><b>Intervaller</b><span>Arbete och vila med ring och signal</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:5"><span class="vk-ik">${ik('andas')}</span><div><b>Andas före start</b><span>Lugn puls före banan</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:6"><span class="vk-ik">${ik('droppe')}</span><div><b>Vätska</b><span>Dagens mål efter hur länge du rider</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:7"><span class="vk-ik">${ik('hink')}</span><div><b>Lyftkoll</b><span>Hinkar, balar och sadlar – skona ryggen</span></div></div><div class="vk-ruta" data-ton="teal" style="--c:8"><span class="vk-ik">${ik('hjalm')}</span><div><b>Hjälmkoll</b><span>Passform och när hjälmen ska bytas</span></div></div></div></div>
        <div class="vk-grupp" data-in><small>${ik('hast')}För hästen<span class="vk-ny">${ik('plus')}Ert nästa verktyg – vi bygger det ni saknar</span></small><div class="vk-rutnat"><div class="vk-ruta" data-ton="sand" style="--c:9"><span class="vk-ik">${ik('dagbok')}</span><div><b>Hästdagbok</b><span>Pass, känsla och kalender per häst</span></div></div><div class="vk-ruta" data-ton="sand" style="--c:10"><span class="vk-ik">${ik('bana')}</span><div><b>Ridbanan</b><span>20 × 40 med bokstäver och mönster</span></div></div><div class="vk-ruta" data-ton="sand" style="--c:11"><span class="vk-ik">${ik('tacke')}</span><div><b>Täckesguide</b><span>Rätt täcke efter väder och klippning</span></div></div><div class="vk-ruta" data-ton="sand" style="--c:12"><span class="vk-ik">${ik('hovsko')}</span><div><b>Hovslagarkoll</b><span>Påminner när det är dags igen</span></div></div><div class="vk-ruta" data-ton="sand" style="--c:13"><span class="vk-ik">${ik('pass')}</span><div><b>Ridpass</b><span>Planera och bocka av veckans pass</span></div></div><div class="vk-ruta" data-ton="sand" style="--c:14"><span class="vk-ik">${ik('rosett')}</span><div><b>Tävlingsdag</b><span>Checklista från stallet till banan</span></div></div></div></div>
        <p class="not" data-in>Sitsanalysen och hälsovärdena i appen visar exempelvärden. Allmänna råd – ingen diagnos.</p>
      </div>` },
    { id: 'screening', namn: 'Screening', tel: 'hoger', flik: 'screening', tid: 16, html: `
      <div class="b-inne">
        <span class="tag" data-in>Screening</span>
        <h2 data-in>Från appen till <em>ett test med oss.</em></h2>
        <ol class="kedja">
          <li data-in><i>1</i><div><b>Självtest hemma</b><span>Balans, planka och rörlighet med tidtagning i appen.</span></div></li>
          <li data-in><i>2</i><div><b>Screening med UPerformance</b><span>Vi testar varje individ som eliten och sätter en utgångspunkt.</span></div></li>
          <li data-in><i>3</i><div><b>Plan och uppföljning</b><span>En plan utifrån egna förutsättningar – och vi mäter igen.</span></div></li>
        </ol>
        <p class="punch" data-in>Know your numbers.</p>
        <p class="not" data-in>Appens tumregler är ingen diagnos. Beslut om vård fattas alltid av vården.</p>
      </div>` },
    { id: 'plattform', namn: 'Plattformen', tel: 'hoger', flik: 'jag', tid: 18, html: `
      <div class="b-inne">
        <span class="tag" data-in>Medicinsk plattform</span>
        <h2 data-in>All data. <em>Ett ställe.</em></h2>
        <div class="plattform">
          <div class="dash" data-in aria-label="Exempel på en dashboard">
            <div class="dash-topp"><span>${ik('plattform')}Klubbens vy</span><em>Exempel</em></div>
            <div class="dash-tal"><div><b>48</b><small>Testade</small></div><div><b>92 %</b><small>av baseline</small></div><div><b>31</b><small>Självtest i veckan</small></div></div>
            <div class="dash-graf">${[38, 52, 46, 61, 58, 70, 66, 78].map((h, i) => `<i style="--h:${h}%;--i:${i}"></i>`).join('')}</div>
            <div class="dash-rad"><span>Ländrygg</span><i style="--p:.72"></i></div>
            <div class="dash-rad"><span>Nacke och axlar</span><i style="--p:.55"></i></div>
            <div class="dash-lank" aria-hidden="true"><i></i></div>
          </div>
          <ul class="punkter">
            <li data-in><b>Individen äger sin data</b><span>Allt som samlas in lagras i plattformen, där varje individ kommer åt sin egen data.</span></li>
            <li data-in><b>Helheten för klubb, förbund och arbetsgivare</b><span>Klubben ser % av baseline för truppen. Företaget får UP Team Best${TM} för organisationen.</span></li>
            <li data-in><b>Utveckling över tid</b><span>När nyckeltalen förbättras, minskar risken.</span></li>
            <li data-in><b>Ryttarpasset i appen</b><span>Veckomål, märken och hästar på ett ställe – prova Jag-fliken.</span></li>
          </ul>
        </div>
        <p class="not" data-in>Medicinsk data hanteras av extern tredjepart. Dashboarden visar exempeldata.</p>
      </div>` },
    { id: 'erbjudandet', namn: 'Erbjudandet', tel: 'dold', tid: 18, html: `
      <div class="b-inne b-bred">
        <span class="tag" data-in>Erbjudandet</span>
        <h2 data-in>En avsändare, <em>två varumärken.</em></h2>
        <div class="erbj">
          <div class="erbj-kort" data-in><small>För elitklubbar</small><b>UP Baseline${TM}</b><em>Everything starts with a baseline.</em><span>Varje spelare får en egen nollpunkt före säsong. Klubben vet både hur spelaren utvecklas och när spelaren är tillbaka efter skada.</span><div class="erbj-v"><i>Progression</i><i>Back to Baseline</i></div></div>
          <div class="erbj-kort" data-in><small>För företag</small><b>UP Personal Best${TM}</b><em>Personal best. Business better.</em><span>Varje medarbetare testas som eliten och slår sitt eget bästa. UP Team Best${TM} ger HR och ledning bilden på organisationsnivå.</span><div class="erbj-v"><i>Know your numbers</i><i>Make your move</i><i>Beat your best</i></div></div>
        </div>
        <div class="pif" data-in>
          <div class="pif-marke" aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27"/><path class="p1" d="M17 30h7m-3-3 3 3-3 3"/><path class="p2" d="M27 30h7m-3-3 3 3-3 3"/><path class="p3" d="M37 30h7m-3-3 3 3-3 3"/></svg></div>
          <div><b>Play It Forward</b><span>10 % av varje testinvestering går till rörelse för unga. Det ingår för alla kunder.*</span></div>
          <em>Din rörelse blir någon annans start.</em>
        </div>
        <div class="ref" data-in><small>Används av</small><span>Brommapojkarna</span><i></i><span>Djurgården Hockey</span><i></i><span>IFK Värnamo</span></div>
        <p class="not" data-in>* Gäller testerna. Appen och medicinska tester räknas inte, eftersom vi enbart förmedlar dem.</p>
      </div>` },
    { id: 'teamet', namn: 'Teamet', tel: 'dold', tid: 14, html: `
      <div class="b-inne b-bred">
        <span class="tag" data-in>Teamet</span>
        <h2 data-in>Sprungna <em>ur idrotten.</em></h2>
        <div class="team">
          ${[['GS', 'Gustav Svensson', 'VD', 'Elitfotbollsspelare sedan 2000. Landslagsspelare 2009–2021. Före detta lagkapten i IFK Göteborg.'],
            ['DR', 'Dale Reese', 'Medicinskt ansvarig', 'Idrottsskadeterapeut. Tidigare aktiv i Svenska Fotbollförbundet. Över 25 års erfarenhet från internationell elitsport.'],
            ['PB', 'Paul Balsom', 'Partner och advisory board', 'Fil.dr i fysiologi, Karolinska Institutet. Prestationsansvarig för svenska herrlandslaget i 26 år och nio mästerskap. Tidigare Head of Sports Science i Leicester City.'],
            ['MA', 'Magnus Andreasson Grentzelius', 'CCO', 'Över 20 år i kommersiellt ledarskap. Tidigare kommersiell chef i IFK Göteborg.']]
            .map(([i, n, r, t]) => `<div class="person" data-in><span class="init">${i}</span><small>${r}</small><b>${n}</b><span>${t}</span></div>`).join('')}
        </div>
      </div>` },
    { id: 'avslut', namn: 'Vad behöver ni?', tel: 'hoger', flik: 'stall', ton: 'mork', tid: 18, html: `
      <div class="b-inne b-titel">
        <span class="tag" data-in>Vad behöver ni?</span>
        <h1 data-in>Berätta vad er app ska kunna. <em>Vi bygger den.</em></h1>
        <p class="ingress" data-in>Klubb, förbund, arbetsgivare eller partner – vi formar appen, spelet, belöningarna och plattformen efter er.</p>
        <div class="titel-rad" data-in><span class="pill">${ik('hand')}Prova appen här i montern</span></div>
        <div class="avslut-fot" data-in>${logo('af-up')}<span><b>Know your numbers.</b>uperformance.se</span></div>
      </div>` },
  ];
  // läget för Horse Show (3–6 dec 2026): dagar kvar, dag x av 4 eller tack för i år
  const sihsLage = () => { const d = new Date(), s = new Date(2026, 11, 3), dag = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - s) / 864e5);
    return dag < 0 ? `Om ${-dag} ${dag === -1 ? 'dag' : 'dagar'}` : dag < 4 ? `<b>Live</b><em>Dag ${dag + 1} av 4</em>` : 'Tack för i år'; };
  // knappen Hästen: ett hästhuvud som nickar, galopperar till när man trycker
  const HF_HAST = '<svg class="hf-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 2.6l1.2 2.2c3 .9 5 3.8 5 7.1V21h-4.6l-1.7-4.6c-1 .5-2.2.6-3.3.3l-2.6-.8c-.9-.3-1.5-1.1-1.5-2 0-.6.2-1.1.6-1.5l3.9-4.1.4-3.6z"/><circle cx="14.6" cy="8.4" r=".9" fill="#fff"/><path d="M15.6 4.6c1.6-.6 3.3 0 4.3 1.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" class="hf-man"/></svg>';
  // Visningssidans startläge (inbakad): text till vänster, telefonen i mitten, det UPerformance bygger till höger.
  const HEM = (P) => ({ id: 'hem', namn: 'Start', tel: 'mitt', flik: null, tid: 0, html: `
    <div class="b-mitt b-hem">
      <div class="b-v">
        <div class="hem-loggor" data-in>${logo('hl-up')}<i>×</i><span class="tl-rid"><img src="${P.partner}svrf/svrf-marke.svg" alt="">Ridsport</span></div>
        <div class="hem-sihs" data-in><i class="hs-glans" aria-hidden="true"></i><i class="hs-stjarnor" aria-hidden="true">${'<b></b>'.repeat(7)}</i>
          <span class="hs-logga-ram"><img src="${P.partner}sihs/sihs.png" alt="Sweden International Horse Show" class="hs-logga"></span>
          <div class="hs-text"><span class="hs-lage"><i></i>${sihsLage()}</span><b>Besök oss i montern</b>
            <span class="hs-fakta"><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>3–6 december 2026</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>Strawberry Arena</span></span></div></div>
        <span class="tag" data-in>Koncept · hälsoapp för ryttare</span>
        <h1 data-in>Säker i sadeln. <em>Stark i stallet.</em></h1>
        <p class="ingress" data-in>Ett exempel på vad UPerformance bygger: en hälsoapp skräddarsydd för ridsporten – med kroppen i 3D, screening, verktyg, spel och partners.</p>
        <div class="hem-knappar" data-in>
          <button type="button" class="knapp knapp-prim" data-k="spela-pres"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Spela presentationen</button>
          <button type="button" class="knapp knapp-sek" data-k="om">Introt</button>
          <button type="button" class="knapp knapp-sek knapp-sc-mobil" data-k="showcase"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 5h3"/><path d="M3.5 8v8M20.5 8v8"/></svg>Showcase</button>
          <button type="button" class="knapp knapp-sek knapp-visning" data-k="visning" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8z"/></svg>Visningsläge</button>
        </div>
        <span class="tag tag-liten" data-in>Hoppa direkt till</span>
        <div class="hem-flikar" role="group" aria-label="Flikar i appen" data-in>
          ${[['stall', 'Stallet', 'stall'], ['kropp', 'Ryttaren', 'kropp'], ['hast', 'Hästen', ''], ['hopp', 'VM-spelet', 'spel'], ['screening', 'Screening', 'screening'], ['jag', 'Ryttarpass', 'profil']].map(([v, n, ic], i) => `<button type="button" data-hemflik="${v}" aria-pressed="${i === 0}"${v === 'hast' ? ' class="hf-hast"' : ''}><span class="hf-ruta">${v === 'hast' ? HF_HAST : ik(ic)}</span>${n}</button>`).join('')}
        </div>
        <p class="not" data-in>Prototyp med exempeldata – inga riktiga personuppgifter. Koncept av UPerformance, inte en officiell app från SIHS eller Svenska Ridsportförbundet. Sponsorerna i spelet är påhittade exempel.</p>
      </div>
      <div class="b-h">
        <span class="tag" data-in>UPerformance bygger efter era behov</span>
        <ol class="hem-lista">
          <li data-in>${ik('kropp')}<div><b>Skräddarsytt</b><span>Profil, kropp i 3D, screening och verktyg – format efter er sport.</span></div></li>
          <li data-in>${ik('spel')}<div><b>Spel och belöningar</b><span>Poäng, utmärkelser och rabattkoder som bygger vanan.</span></div></li>
          <li data-in>${ik('partner')}<div><b>Sponsorer och partners</b><span>Partnerna syns där användaren är.</span></div></li>
          <li data-in class="hl-verktyg">${ik('verktyg')}<div><b>Femton verktyg i stallet</b><span class="hl-ikoner">${['sits', 'puls', 'timer', 'hjalm', 'dagbok', 'bana', 'tacke', 'hovsko', 'rosett'].map((k, n) => `<i style="--n:${n}" data-ton="${n < 4 ? 'teal' : 'sand'}">${ik(k)}</i>`).join('')}</span></div></li>
          <li data-in>${ik('plattform')}<div><b>Plattform med all data</b><span>Individen äger sin data – klubb, förbund och arbetsgivare ser helheten.</span></div></li>
        </ol>
        <div class="hem-om" data-in><small>Om UPerformance</small><b>Sprungna ur idrotten. Byggda på data.</b><span>Grundat 2020 av idrottsskadeterapeuten Dale Reese och landslagsspelaren Gustav Svensson. Mät, planera, följ upp.</span><em>Know your numbers.</em></div>
      </div>
    </div>` });

  const TELEFON = `<div class="upp-tel-ram"><div class="tel">
    <div class="skarm">
      <div class="statusrad"><span data-klocka>9:41</span><span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.3-1.4A10.5 10.5 0 0 0 8 .5C5.2.5 2.6 1.6.7 3.5L2 4.9a8.5 8.5 0 0 1 6-2.4zm0 4c1.2 0 2.3.5 3.2 1.2l1.3-1.4A6.6 6.6 0 0 0 8 4.5c-1.7 0-3.3.7-4.5 1.8l1.3 1.4C5.7 7 6.8 6.5 8 6.5zm0 2.4L6.3 10.6 8 12l1.7-1.4z"/></svg><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="17" height="8" rx="2"/><rect x="24.5" y="4" width="1.8" height="4" rx=".9" opacity=".5"/></svg></span></div>
      <div class="on" aria-hidden="true"></div>
      <iframe src="about:blank" title="UPerformance × Ridsport – appen" allow="fullscreen"></iframe>
      <div class="hem-strek" aria-hidden="true"></div>
    </div>
  </div></div>`;

  function starta(o) {
    const P = { app: o.app, bild: o.bild, partner: o.partner };
    const fri = o.lage === 'fri', lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lista = BILDER(P), hem = fri ? null : HEM(P);
    const rot = o.rot; rot.classList.add('upp'); rot.dataset.lage = o.lage;
    rot.innerHTML = `
      <div class="upp-bak" aria-hidden="true"><i class="bk bk-1"></i><i class="bk bk-2"></i><i class="bk bk-3"></i><i class="bk-mork"><i class="bk bk-4"></i><i class="bk bk-5"></i></i><i class="bk-stoft"></i></div>
      <div class="upp-yta" data-yta>
        <header class="upp-topp"><span class="ut-v">${logo('ut-logo')}<i></i><span>× Ridsport</span></span><span class="ut-h"><span>Sweden International Horse Show</span><i></i><span>3–6 dec 2026</span><em>Koncept</em></span></header>
        <div class="upp-bilder" data-bilder>${(hem ? [hem] : []).concat(lista).map((b) => `<section class="bild" data-id="${b.id}" data-tel="${b.tel}" aria-label="${b.namn}">${b.html}</section>`).join('')}</div>
        <div class="upp-tel" data-tel-lage="dold">${TELEFON}</div>
        ${fri ? '' : `<button type="button" class="upp-sc-knapp" data-k="showcase"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 5h3"/><path d="M3.5 8v8M20.5 8v8"/></svg><span>Öppna showcase</span><small>appen i fokus</small></button>`}
        <button type="button" class="upp-telknapp" data-k="telstor"><svg viewBox="0 0 24 24" class="tk-upp"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg><svg viewBox="0 0 24 24" class="tk-ned"><path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/></svg><span class="tk-upp">Prova appen stort</span><span class="tk-ned">Tillbaka till bilden</span></button>
        <nav class="upp-kontroll" aria-label="Presentationen">
          <div class="uk-seg">${lista.map((b, i) => `<button type="button" class="uk-s" data-gaa="${i}" aria-label="${i + 1}. ${b.namn}"><i></i></button>`).join('')}</div>
          <div class="uk-rad">
            <div class="uk-vanster">
              <button type="button" class="uk-knapp" data-k="forra" aria-label="Föregående">${'<svg viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6"/></svg>'}</button>
              <button type="button" class="uk-knapp uk-spela" data-k="spela" aria-label="Spela automatiskt"><svg class="ik-spela" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="ik-paus" viewBox="0 0 24 24"><path d="M8 5.5v13m8-13v13"/></svg></button>
              <button type="button" class="uk-knapp" data-k="nasta" aria-label="Nästa">${'<svg viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6"/></svg>'}</button>
              <span class="uk-nr" data-nr>01 / ${String(lista.length).padStart(2, '0')}</span><span class="uk-namn" data-namn></span>
              <span class="uk-paus" data-pausinfo>Pausad medan appen används</span>
            </div>
            <div class="uk-hoger">
              <button type="button" class="uk-knapp uk-text" data-k="oversikt">Översikt</button>
              <button type="button" class="uk-knapp" data-k="helskarm" aria-label="Helskärm"><svg viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></button>
              ${fri ? '' : '<button type="button" class="uk-knapp uk-text uk-stang" data-k="stang">Avsluta</button>'}
            </div>
          </div>
        </nav>
        <div class="upp-oversikt" data-oversikt hidden><div class="uo-inne"><div class="uo-topp"><b>Översikt</b><button type="button" class="uk-knapp uk-text" data-k="oversikt">Stäng</button></div>
          <div class="uo-rutor">${lista.map((b, i) => `<button type="button" class="uo-ruta" data-gaa="${i}" style="--i:${i}"><i>${String(i + 1).padStart(2, '0')}</i><b>${b.namn}</b><small>${b.tel === 'dold' ? 'Bild' : 'Bild + appen'}</small></button>`).join('')}</div></div></div>
        <p class="upp-tips" data-tips>→ eller klicker: nästa · A: spela automatiskt · F: helskärm · O: översikt</p>
      </div>
      <div class="upp-svart" data-svart hidden></div>
      ${fri ? '' : `<div class="upp-sc" data-sc hidden role="dialog" aria-modal="true" aria-label="Showcase – appen i fokus">
        <iframe title="Showcase – appen i fokus" allow="autoplay; fullscreen"></iframe>
        <div class="upp-sc-verktyg"><a class="upp-sc-ny" href="${P.app.replace(/app\.html.*/, 'showcase.html')}" target="_blank" rel="noopener">Öppna i ny flik<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>
          <button type="button" class="upp-sc-stang" data-k="showcase-stang" aria-label="Stäng showcasen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>Stäng</button></div>
      </div>`}
      <div class="upp-ladd" data-ladd aria-hidden="true">
        <div class="ul-par">${logo('ul-up')}<i>×</i><span class="tl-rid"><img src="${P.partner}svrf/svrf-marke.svg" alt="">Ridsport</span></div>
        <div class="ul-linje"><i data-ladd-fyll></i></div>
        <p>Sweden International Horse Show · 3–6 dec 2026</p>
      </div>`;

    const $ = (s) => rot.querySelector(s), $$ = (s) => [...rot.querySelectorAll(s)];
    const yta = $('[data-yta]'), tel = $('.upp-tel'), ram = $('.upp-tel-ram'), f = $('iframe');
    const sektioner = $$('.bild'), segs = $$('.uk-s');
    sektioner.forEach((s) => s.querySelectorAll('[data-in]').forEach((el, i) => el.style.setProperty('--i', i)));
    const nrEl = $('[data-nr]'), namnEl = $('[data-namn]');

    // ---- skala: logisk yta minst 1600 × 900 som fyller fönstret ----
    let W = 1600, H = 900, tw = 426, th = 898;
    const lagen = {};
    // iPhone/iPad (WebKit): zoom ger iframen fel bredd (appen blir för stor) – där skalas med transform i stället
    let TRANS = /[?&]skala=transform/.test(location.search) || /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) || !CSS.supports('zoom', '2');
    const zooma = (el, s) => { if (TRANS) { el.style.zoom = ''; el.style.transformOrigin = '0 0'; el.style.transform = 'scale(' + s + ')'; } else { el.style.transform = ''; el.style.zoom = s; } };
    let mobil = false, telStor = false;
    function skala() {
      // telefonläge (stående telefon eller smalt fönster): en kolumn som rullar, telefonen mindre längst ner
      mobil = innerWidth < 560 || innerHeight > innerWidth * 1.15; // telefon, iPad stående och andra höga fönster
      rot.toggleAttribute('data-mobil', mobil);
      if (mobil) return skalaMobil();
      telStor = false; rot.removeAttribute('data-tel-stor');
      const s = Math.min(innerWidth / 1600, innerHeight / 900);
      W = innerWidth / s; H = innerHeight / s;
      zooma(yta, s); yta.style.width = W + 'px'; yta.style.height = H + 'px';
      const ts = Math.min(1, (H - 210) / 898);
      zooma(ram, ts); tw = 426 * ts; th = 898 * ts;
      const pad = Math.max(96, W * 0.065);
      const cxH = Math.min(W * 0.73, W - pad - tw / 2 + 20), cxV = W - cxH, cxM = W / 2, y = 0;
      yLage.pres = Math.max(78, (H - th) / 2 - 18); yLage.hem = (H - th) / 2;
      Object.assign(lagen, { hoger: [cxH - tw / 2, y], vanster: [cxV - tw / 2, y], mitt: [cxM - tw / 2, y], dold: [cxH - tw / 2 + 140, y + 30] });
      const st = yta.style;
      st.setProperty('--pad', pad + 'px'); st.setProperty('--tw', tw + 'px');
      st.setProperty('--h-slut', (cxH - tw / 2 - 84) + 'px');       // innehållets högerkant när telefonen står till höger
      st.setProperty('--v-start', (cxV + tw / 2 + 84) + 'px');       // innehållets vänsterkant när telefonen står till vänster
      st.setProperty('--m-bredd', (cxM - tw / 2 - 64 - pad) + 'px'); // kolumnerna runt telefonen i mitten
      placeraTel(true);
    }
    function skalaMobil() {
      const LW = innerWidth < 600 ? 440 : 640, s = innerWidth / LW; W = LW; // telefon 440, surfplatta 640 logiska px H = innerHeight / s;
      zooma(yta, s); yta.style.width = W + 'px'; yta.style.height = H + 'px';
      const kontroll = rot.hasAttribute('data-pres') ? 112 : 22; // startsidan har ingen kontrollrad
      // telefonen: 38 % av höjden – eller nästan hela skärmen när den är förstorad
      const ts = telStor ? Math.min((H - 150) / 898, (W - 40) / 426) : Math.min(.46, (H * (rot.hasAttribute('data-pres') ? .38 : .3)) / 898);
      zooma(ram, ts); tw = 426 * ts; th = 898 * ts;
      const x = (W - tw) / 2, y = telStor ? 74 : H - kontroll - th - 4;
      yLage.pres = 0; yLage.hem = 0;
      Object.assign(lagen, { hoger: [x, y], vanster: [x, y], mitt: [x, y], dold: [x, H + 40] });
      const st = yta.style;
      st.setProperty('--pad', '20px'); st.setProperty('--tw', tw + 'px');
      st.setProperty('--m-bot', (kontroll + th + 56) + 'px');
      st.setProperty('--m-bot-dold', kontroll + 'px');
      st.setProperty('--m-tel-y', (telStor ? 26 : y - 44) + 'px');
      placeraTel(true);
    }
    // showcasen i ett eget lager: laddas när den öppnas, töms när den stängs (filmen och appen slutar spela)
    let scFokus = null;
    function showcase(v) {
      const sc = $('[data-sc]'); if (!sc) return;
      const ifr = sc.querySelector('iframe');
      if (v) {
        scFokus = document.activeElement;
        ifr.onload = () => { try { ifr.contentDocument.addEventListener('keydown', (e) => { if (e.key === 'Escape') showcase(false); }); } catch (e) { /* */ } };
        ifr.src = P.app.replace(/app\.html.*/, 'showcase.html') + '?inbakad=1';
        sc.hidden = false; requestAnimationFrame(() => sc.setAttribute('data-oppen', ''));
        rot.setAttribute('data-sc-oppen', '');
        sc.querySelector('.upp-sc-stang').focus({ preventScroll: true });
      } else {
        if (sc.hidden) return;
        sc.removeAttribute('data-oppen'); rot.removeAttribute('data-sc-oppen');
        setTimeout(() => { sc.hidden = true; ifr.src = 'about:blank'; }, lugn ? 0 : 420);
        scFokus?.focus?.({ preventScroll: true });
      }
    }
    function vaxlaTelStor(v = !telStor) {
      telStor = v && mobil; rot.toggleAttribute('data-tel-stor', telStor);
      if (!mobil) return;
      skalaMobil(); requestAnimationFrame(() => { tel.style.transition = ''; });
    }
    let telLage = 'dold';
    const yLage = { pres: 0, hem: 0 };
    function placeraTel(direkt) {
      const [x, y0] = lagen[telLage] || [0, 0], y = y0 + (rot.hasAttribute('data-pres') ? yLage.pres : yLage.hem);
      if (direkt) { tel.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { tel.style.transition = ''; })); }
      tel.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      tel.dataset.telLage = telLage;
    }

    // ---- appen i iframen ----
    let appKlar = false, appTid = 0, ko = null;
    const skicka = (m) => { try { f.contentWindow.postMessage(m, location.origin); } catch (e) { /* appen inte laddad */ } };
    function stadaApp() {
      // en pågående portanimation (ladport) i appen skulle annars ligga kvar när vi byter flik utifrån
      try { const d = f.contentDocument; d.querySelectorAll('.ladport').forEach((n) => n.remove()); delete d.body.dataset.inkomst; } catch (e) { /* inte samma ursprung */ }
    }
    function appVisa(b) {
      if (!b || !(b.flik || b.om)) return;
      if (!appKlar) { ko = b; return; }
      if (b.om) { if (performance.now() - appTid > 14000) skicka({ up: 'om' }); return; }
      stadaApp(); skicka({ up: 'flik', v: b.flik });
    }
    f.addEventListener('load', () => {
      if (f.src.endsWith('about:blank')) return;
      try { if (!TRANS && Math.abs(f.contentWindow.innerWidth - 402) > 2) { TRANS = true; skala(); } } catch (e) { /* */ }
      appKlar = true; appTid = performance.now();
      try { // aktivitet i appen pausar autospelet; klickerns PageUp/PageDown fungerar även när appen har fokus
        const d = f.contentDocument;
        ['pointerdown', 'wheel', 'touchstart'].forEach((t) => d.addEventListener(t, () => aktivitet(), { capture: true, passive: true }));
        d.addEventListener('keydown', (ev) => { if (['PageDown', 'PageUp'].includes(ev.key)) { ev.preventDefault(); f.blur(); window.focus(); ev.key === 'PageDown' ? nasta() : forra(); } else aktivitet(); }, true);
      } catch (e) { /* */ }
      if (ko) { const b = ko; ko = null; if (!b.om) appVisa(b); }
    });
    setTimeout(() => { f.src = P.app + (new URLSearchParams(location.search).get('gard') === 'anim' ? '&gard=anim' : ''); }, lugn ? 0 : 500);

    // ---- navigering ----
    let nu = -1, spelar = false, pausApp = false, senast = 0, iPres = fri;
    const bildFor = (i) => (i < 0 ? hem : lista[i]);
    const sektFor = (i) => sektioner[hem ? i + 1 : i];
    function gaTill(i, { tyst } = {}) {
      if (iPres) i = (i + lista.length) % lista.length;
      const fore = sektFor(nu);
      if (fore && nu !== i) { fore.removeAttribute('data-aktiv'); }
      nu = i;
      const b = bildFor(i), s = sektFor(i);
      s.setAttribute('data-aktiv', '');
      rot.dataset.ton = b.ton || 'ljus';
      if (telStor) vaxlaTelStor(false);
      telLage = b.tel; rot.dataset.telLage = b.tel; placeraTel(false);
      appVisa(b);
      if (iPres) {
        segs.forEach((g, k) => { g.toggleAttribute('data-klar', k < i); g.toggleAttribute('data-nu', k === i); g.style.setProperty('--t', b.tid + 's'); });
        const seg = segs[i]; if (seg) { const ii = seg.querySelector('i'); ii.style.animation = 'none'; void ii.offsetWidth; ii.style.animation = ''; }
        nrEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(lista.length).padStart(2, '0')}`;
        namnEl.textContent = b.namn;
        if (fri && !tyst) history.replaceState(null, '', '#' + (i + 1));
      }
    }
    const nasta = () => { if (!iPres) return; pausApp = false; uppdateraSpel(); gaTill(nu + 1); };
    const forra = () => { if (!iPres) return; pausApp = false; uppdateraSpel(); gaTill(nu - 1); };
    function uppdateraSpel() { rot.toggleAttribute('data-spelar', spelar && iPres); rot.toggleAttribute('data-paus-app', spelar && pausApp); }
    function satSpel(v) { spelar = v; pausApp = false; uppdateraSpel(); }
    function aktivitet() { senast = Date.now(); if (spelar && !pausApp) { pausApp = true; uppdateraSpel(); } }
    // autospelet fortsätter av sig självt när appen inte rörts på 35 s (montern)
    setInterval(() => { if (spelar && pausApp && Date.now() - senast > 35000) { pausApp = false; uppdateraSpel(); nasta(); } }, 2000);
    rot.addEventListener('animationend', (ev) => { if (ev.animationName === 'uk-fyll' && spelar && !pausApp && ev.target.parentElement === segs[nu]) nasta(); });

    function startaPres(auto) { iPres = true; rot.dataset.pres = ''; if (mobil) skalaMobil(); satSpel(auto); gaTill(0); }
    function stangPres() { if (fri) return; iPres = false; delete rot.dataset.pres; if (mobil) skalaMobil(); satSpel(false); visaOversikt(false); gaTill(-1); markeraHemFlik('stall'); }
    const markeraHemFlik = (v) => { $('[data-hemflik]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hemflik === v))); if (v) $('[data-k="visning"]').forEach((b) => b.setAttribute('aria-pressed', 'false')); };
    function visaOversikt(v) { const ov = $('[data-oversikt]'); if (v === undefined) v = ov.hidden; ov.hidden = !v; rot.toggleAttribute('data-ov', v); }
    function helskarm() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }

    rot.addEventListener('click', (ev) => {
      const k = ev.target.closest('[data-k]'), g = ev.target.closest('[data-gaa]'), hf = ev.target.closest('[data-hemflik]');
      if (g) { if (!iPres) startaPres(false); visaOversikt(false); pausApp = false; uppdateraSpel(); gaTill(+g.dataset.gaa); return; }
      if (hf) { stadaApp(); skicka(hf.dataset.hemflik === 'hast' ? { up: 'flik', v: 'kropp', avatar: 'hast' } : hf.dataset.hemflik === 'kropp' ? { up: 'flik', v: 'kropp', avatar: 'ryttare' } : { up: 'flik', v: hf.dataset.hemflik }); markeraHemFlik(hf.dataset.hemflik); return; }
      if (!k) return;
      const a = k.dataset.k;
      if (a === 'nasta') nasta(); else if (a === 'forra') forra();
      else if (a === 'spela') { satSpel(!spelar); if (spelar) gaTill(nu); }
      else if (a === 'oversikt') visaOversikt();
      else if (a === 'helskarm') helskarm();
      else if (a === 'stang') stangPres();
      else if (a === 'telstor') vaxlaTelStor();
      else if (a === 'showcase') showcase(true);
      else if (a === 'showcase-stang') showcase(false);
      else if (a === 'spela-pres') startaPres(true);
      else if (a === 'om') { skicka({ up: 'om' }); appTid = performance.now(); markeraHemFlik('stall'); }
      else if (a === 'visning') { stadaApp(); const vb = ev.target.closest('[data-k]'), pa = vb.getAttribute('aria-pressed') !== 'true'; vb.setAttribute('aria-pressed', String(pa)); skicka(pa ? { up: 'visning' } : { up: 'flik', v: 'stall' }); markeraHemFlik(pa ? '' : 'stall'); }
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.key, ov = !$('[data-oversikt]').hidden, svart = $('[data-svart]');
      if (!svart.hidden && t !== 'F5') { svart.hidden = true; ev.preventDefault(); return; }
      if (rot.hasAttribute('data-sc-oppen')) { if (t === 'Escape') showcase(false); return; } // tangenterna styr inte presentationen bakom
      if (t === 'Escape') { if (telStor) vaxlaTelStor(false); else if (ov) visaOversikt(false); else if (!fri && iPres) stangPres(); return; }
      if (t === 'f' || t === 'F') { helskarm(); return; }
      if (!iPres) { if (t === 'p' || t === 'P') startaPres(true); return; }
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(t)) { if (t === 'Enter' && ev.target.closest('button')) return; ev.preventDefault(); nasta(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(t)) { ev.preventDefault(); forra(); }
      else if (t === 'Home') gaTill(0); else if (t === 'End') gaTill(lista.length - 1);
      else if (t === 'a' || t === 'A' || t === 'p' || t === 'P') { satSpel(!spelar); gaTill(nu); }
      else if (t === 'o' || t === 'O' || t === 'g' || t === 'G') visaOversikt();
      else if (t === 'b' || t === 'B' || t === '.') svart.hidden = false;
      else if (/^[1-9]$/.test(t)) gaTill(Math.min(lista.length, +t) - 1);
    });
    $('[data-svart]').addEventListener('click', (ev) => { ev.currentTarget.hidden = true; });
    // svep på pekskärm (utanför telefonen)
    let sx = null;
    $('[data-bilder]').addEventListener('pointerdown', (ev) => { if (ev.pointerType !== 'mouse') sx = ev.clientX; });
    $('[data-bilder]').addEventListener('pointerup', (ev) => { if (sx === null) return; const dx = ev.clientX - sx; sx = null; if (Math.abs(dx) > 60) (dx < 0 ? nasta : forra)(); });
    // kontrollerna vilar när musen står still
    let vilaT = 0;
    const vakna = () => { rot.removeAttribute('data-vila'); clearTimeout(vilaT); vilaT = setTimeout(() => rot.setAttribute('data-vila', ''), 3200); };
    addEventListener('pointermove', vakna, { passive: true }); vakna();
    // tipsraden en gång
    setTimeout(() => $('[data-tips]').setAttribute('data-borta', ''), 7000);

    const klocka = () => { const d = new Date(); rot.querySelector('[data-klocka]').textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
    klocka(); setInterval(klocka, 15000);
    addEventListener('resize', skala); skala();

    // startläge
    const q = new URLSearchParams(location.search), auto = q.get('auto') === '1';
    if (fri) { const h = parseInt(location.hash.slice(1), 10); startaPres(auto); if (h > 1) gaTill(Math.min(lista.length, h) - 1, { tyst: true }); }
    else if (q.get('pres') === '1' || auto) startaPres(true);
    else gaTill(-1);

    // laddningen: minst 2,2 s, klar när appen laddat
    const ladd = $('[data-ladd]'), fyll = $('[data-ladd-fyll]'), t0 = performance.now(), MIN = lugn ? 400 : 2200;
    const steg = () => {
      const t = performance.now() - t0, p = Math.min(appKlar ? 1 : 0.9, t / MIN);
      fyll.style.transform = `scaleX(${p.toFixed(3)})`;
      if ((appKlar && t >= MIN) || t > 12000) { ladd.setAttribute('data-klar', ''); rot.setAttribute('data-redo', ''); setTimeout(() => ladd.remove(), 900); return; }
      requestAnimationFrame(steg);
    };
    requestAnimationFrame(steg);
    // för test
    rot._upp = { lage: () => ({ nu, iPres, spelar, pausApp, telLage, appKlar, W, H, tw, th }), gaTill, nasta, forra, startaPres, stangPres };
  }
  window.UPPres = { starta };
})();

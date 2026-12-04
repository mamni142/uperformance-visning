/* Uperformance × Ridsport – hälsoappen för ryttare (prototyp, koncept). Samma upplägg som Uperformances hälsoapp (halsoapp/):
   intro → välkommen → fem frågor → "Vi skapar din profil" → flikarna Gården · Kropp · Hoppa (spelet) · Screening · Jag.
   Gården = hästgården i dagsljus (gard.js), Kropp = 3D-kroppen (kropp.js, kopia ur halsoapp) med ridsportens vanliga skadeområden,
   Hoppa = VM-hoppningen (hoppning.js) med poäng och sponsorernas rabattkoder. Verktyg och dagens incheckning öppnas som iOS-blad.
   Allt är exempel – ingen diagnos, inga riktiga koder. Omgång 3 (2026-12-04): ljust tema, nytt intro, gården, verktyg, coach. */
(() => {
  'use strict';
  const NYCKEL = 'up-ridsport-v1';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ik = (n, k = '') => `<svg class="ik ${k}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const idag = () => new Date().toISOString().slice(0, 10);

  // ---- innehållet ----
  const GRENAR = ['Hoppning', 'Dressyr', 'Fälttävlan', 'Distans', 'Western', 'Fritid & tur'];
  const ONT = [['landrygg', 'Ländrygg'], ['nacke', 'Nacke'], ['axel-h', 'Axel'], ['handled-h', 'Handled'], ['hoft-v', 'Höft'], ['kna-h', 'Knä'], ['fotled-v', 'Fotled'], ['huvud', 'Hjärnskakning']];
  // Ridsportens vanliga skadeområden – allmän bild (ingen statistik): fall från hästen och hantering från marken
  const RISKER = [
    { id: 'huvud', kort: 'Huvud', namn: 'Huvud', ton: 'rod', hur: 'Fall från hästen', text: 'Hjärnskakning är den allvarligaste risken vid fall. Hjälm vid varje ridpass – även hemma och vid longering.', ovn: 'Byt hjälm efter ett fall, även om den ser hel ut.' },
    { id: 'nacke', kort: 'Nacke', namn: 'Nacke', ton: 'gul', hur: 'Fall · ridning', text: 'Nacken tar emot vid fall och belastas i sitsen. Stark bål och rörlig bröstrygg avlastar.', ovn: 'Nickningar och rotation 2 × 10 före ridning.' },
    { id: 'axel-h', kort: 'Axel', namn: 'Axel och nyckelben', ton: 'rod', hur: 'Fall', text: 'Vid fall tar man emot sig med axeln eller armen. Fallträning lär kroppen att rulla.', ovn: 'Väggänglar och utåtrotation med band 3 × 12.' },
    { id: 'handled-h', kort: 'Handled', namn: 'Handled och underarm', ton: 'gul', hur: 'Fall · tyglar', text: 'Att ta emot sig med rak arm belastar handleden. Greppstyrkan arbetar i varje pass.', ovn: 'Greppträning med handduk 3 × 30 s.' },
    { id: 'landrygg', kort: 'Ländrygg', namn: 'Ländrygg', ton: 'rod', hur: 'Sitsen · stallarbete', text: 'Ett vanligt besvär hos ryttare. Sitsen dämpar hästens rörelse, och mockning, hö och vattenhinkar lyfter tungt.', ovn: 'Höftfällning med rak rygg 3 × 10 – lyft med benen.' },
    { id: 'hoft-v', kort: 'Höft', namn: 'Höft och bäcken', ton: 'gul', hur: 'Sitsen · fall', text: 'Rörliga höfter ger en följsam sits. Stela höftböjare drar i ländryggen.', ovn: 'Utfallssteg med höftsträck 2 × 30 s per sida.' },
    { id: 'kna-h', kort: 'Knä', namn: 'Knä', ton: 'gul', hur: 'Stigbygeln · klämning', text: 'Knäet kan klämmas mot hinder, väggar och boxdörrar. Korta stigbyglar ger ett böjt knä länge.', ovn: 'Knäböj mot stol 3 × 12.' },
    { id: 'fotled-v', kort: 'Fotled', namn: 'Fot och fotled', ton: 'gul', hur: 'Från marken', text: 'Tramp och vridning vid avsittning och hantering. Skor med tåhätta i stallet.', ovn: 'Balans på ett ben 3 × 30 s, sedan blundande.' },
    { id: 'brost', kort: 'Revben', namn: 'Bröstkorg och revben', ton: 'ok', hur: 'Spark · fall', text: 'Sparkar och fall mot bröstet. Säkerhetsväst vid terrängritt och fälttävlan.', ovn: 'Andning med bröstrygg – 5 lugna andetag i sidoliggande rotation.' },
  ];
  // Hästens vanliga besvär – allmän bild för den som sköter hästen, ingen diagnos. Zonerna = klot på 3D-hästen (hast3d.js: y upp, huvudet mot +z).
  const HAST_RISKER = [
    { id: 'hovar', namn: 'Hovar', ton: 'rod', hur: 'Hovböld · sprickor · skoning', text: 'Hovarna bär hela hästen. Värme, lukt, sprickor eller en lös sko märks först här.', ovn: 'Kratsa ur och känn efter värme före och efter varje pass.' },
    { id: 'senor', namn: 'Senor och kotor', ton: 'rod', hur: 'Hårt underlag · hopp', text: 'Böjsenorna på frambenen tar mycket vid hopp och på hårt eller djupt underlag.', ovn: 'Dra handen nedför benen varje dag – jämför höger och vänster.' },
    { id: 'has', namn: 'Has', ton: 'gul', hur: 'Samling · vändningar', text: 'Hasen jobbar i samling, vändningar och avsprång. Svullnad eller stelhet syns ofta efter vila.', ovn: 'Lång skritt i början av passet innan hasen får jobba.' },
    { id: 'rygg', namn: 'Rygg och sadelläge', ton: 'gul', hur: 'Sadeln · ryttarens sits', text: 'En sadel som inte passar ger tryck och ömhet. Din sits påverkar hästens rygg – därför hänger de ihop.', ovn: 'Tryck lätt längs ryggen – ryggar hästen undan? Låt en sadelutprovare titta.' },
    { id: 'nacke', kort: 'Nacke', namn: 'Nacke och hals', ton: 'gul', hur: 'Hand · tygeltag', text: 'En hård eller ojämn hand och för mycket ihopsamling spänner nacken.', ovn: 'Morotsstretch åt båda hållen efter passet.' },
    { id: 'bakdel', namn: 'Bakdel och lår', ton: 'gul', hur: 'Uppvärmning · galopp', text: 'De stora musklerna bak driver hästen. Kall muskel i galopp och hopp ger sträckningar.', ovn: 'Minst 10 minuter skritt och trav innan galopp och hopp.' },
    { id: 'mun', namn: 'Mun och tänder', ton: 'ok', hur: 'Bettet · tandkoll', text: 'Vassa tandkanter och ett bett som skaver gör hästen ovillig i handen.', ovn: 'Tandkoll hos veterinär eller hästtandvårdare en gång om året.' },
    { id: 'bog', namn: 'Bog och skuldra', ton: 'ok', hur: 'Hopp · nedförsbacke', text: 'Bogen tar emot landningar och nedförsbackar.', ovn: 'Skritt i lätta backar bygger bogen långsamt.' },
  ];
  const HAST_ZON = {
    hovar: [[-0.14, 0.04, 0.51, 0.11], [0.14, 0.04, 0.51, 0.11], [-0.19, 0.04, -0.59, 0.11], [0.19, 0.04, -0.59, 0.11]],
    senor: [[-0.14, 0.27, 0.50, 0.13], [0.14, 0.27, 0.50, 0.13]],
    has: [[-0.19, 0.52, -0.66, 0.12], [0.19, 0.52, -0.66, 0.12]],
    rygg: [[0, 1.38, -0.12, 0.30]],
    nacke: [[0, 1.68, 0.45, 0.22]],
    bakdel: [[-0.20, 1.12, -0.72, 0.22], [0.20, 1.12, -0.72, 0.22]],
    mun: [[0, 1.60, 0.90, 0.14]],
    bog: [[-0.22, 1.12, 0.40, 0.20], [0.22, 1.12, 0.40, 0.20]],
  };
  // hästens logg: det man ser och känner (inspirerat av hur hästappar loggar hälsa på en kroppskarta – egen form)
  const HL_TYP = [['svullnad', 'Svullnad'], ['varme', 'Värme'], ['sar', 'Sår eller skav'], ['om', 'Öm vid tryck'], ['halta', 'Hälta'], ['annat', 'Annat']];
  const HL_NIVA = [['Lätt', 'ok'], ['Märkbar', 'gul'], ['Tydlig', 'rod']];
  const STATIONER = [
    { namn: 'Balans och avsittning', ik: 'balans', c: '#2f6270', tid: '08:30', text: 'Stå på ett ben, sedan blundande. Landning från en låg låda – som när du sitter av.',
      hur: 'Ett ben i taget med öppna och slutna ögon, sedan ett kontrollerat hopp ner från en låg låda.', varfor: 'Balansen räddar dig när hästen tvärstannar, och avsittningen är en vanlig skada på fotled och knä.' },
    { namn: 'Bålstabilitet i sitsen', ik: 'planka', c: '#6d919b', tid: '08:50', text: 'Planka och sidoplanka, sedan sits på boll med störning – håller bålen när hästen gör en snabb rörelse?',
      hur: 'Planka och sidoplanka på tid, sedan sittande på boll medan testledaren ger små knuffar.', varfor: 'En stark bål håller sitsen stilla i hästens rörelse – och avlastar ländryggen.' },
    { namn: 'Höfter och bäcken', ik: 'ryttare', c: '#4f7f8c', tid: '09:10', text: 'Höftböjare, adduktorer och rotation höger mot vänster. Sneda höfter = sned sits.',
      hur: 'Rörlighet i höftböjare, insida lår och rotation – alltid höger mot vänster.', varfor: 'Skillnad mellan sidorna ger en sned sits som hästen känner direkt.' },
    { namn: 'Bröstrygg och nacke', ik: 'kropp', c: '#8f7cc4', tid: '09:30', text: 'Rotation sittande och nackens rörlighet – en upprätt överkropp utan spänning.',
      hur: 'Rotation sittande på pall och nackens rörlighet åt alla håll.', varfor: 'En rörlig bröstrygg ger en upprätt sits utan spända axlar och nacke.' },
    { namn: 'Greppstyrka och armar', ik: 'grep', c: '#e0b45a', tid: '09:45', text: 'Handdynamometer höger och vänster – tyglarna, ledhästen och hinkarna.',
      hur: 'Handdynamometer tre gånger per hand, bästa värdet räknas.', varfor: 'Tyglar, ledhäst och hinkar – greppet jobbar hela stalldagen, gärna lika på båda sidor.' },
    { namn: 'Lyft i stallet', ik: 'hobal', c: '#d4675c', tid: '10:00', text: 'Lyftteknik med höbal och vattenhink: rak rygg, nära kroppen, lyft med benen.',
      hur: 'Du lyfter en höbal och bär två hinkar medan testledaren tittar på tekniken.', varfor: 'Stallarbetet är tunga lyft varje dag – tekniken skyddar ryggen i längden.' },
  ];
  // självtest hemma (2026-12-04): appens mål är tumregler, inte normvärden
  const SJALVTEST = [
    { id: 'ettben', namn: 'Ett ben', under: 'Öppna ögon', mal: 30, ik: 'balans', c: '#2f6270', omr: 'balans', hur: 'Stå på ett ben med händerna i midjan. Stoppa när foten tar i marken.' },
    { id: 'blund', namn: 'Ett ben', under: 'Blundande', mal: 15, ik: 'balans', c: '#4f7f8c', omr: 'balans', hur: 'Samma sak med slutna ögon – stå nära en vägg.' },
    { id: 'planka', namn: 'Planka', under: 'På underarmarna', mal: 60, ik: 'planka', c: '#6d919b', omr: 'bal', hur: 'Rak linje från huvud till hälar. Stoppa när höften sjunker.' },
    { id: 'sido', namn: 'Sidoplanka', under: 'Höger och vänster', mal: 30, ik: 'planka', c: '#8f7cc4', omr: 'bal', sidor: true, hur: 'På underarmen, höften lyft. Gör båda sidor – skillnaden syns i sitsen.' },
  ];
  // rapportens områden och var de syns på 3D-ryttaren
  const SC_OMR = [
    { id: 'balans', namn: 'Balans', zoner: ['fotled-v', 'kna-h'], ex: .82 }, { id: 'bal', namn: 'Bål', zoner: ['landrygg'], ex: .64 },
    { id: 'hofter', namn: 'Höfter', zoner: ['hoft-v'], ex: .48 }, { id: 'brost', namn: 'Bröstrygg', zoner: ['brost', 'nacke'], ex: .74 }, { id: 'grepp', namn: 'Grepp', zoner: ['handled-h'], ex: .9 },
  ];
  const SYMTOM = ['Huvudvärk eller tryck i huvudet', 'Illamående eller kräkningar', 'Yrsel eller dålig balans', 'Ljus- eller ljudkänslig', 'Känner mig "dimmig" eller trög', 'Minns inte fallet'];
  const ATERGANG = [['Vila', 'Tills symtomen har lagt sig'], ['Vardagen', 'Promenad, skola, jobb'], ['Lätt kondition', 'Cykel eller rask promenad utan häst'], ['Stallet', 'Stallarbete och markarbete'], ['Skritt i sadeln', 'Lugn häst, ingen hoppning'], ['Full träning', 'Först när allt ovan gått utan symtom']];
  // Påhittade exempelpartner – riktiga sponsorer och villkor bestäms med tävlingen
  const SPONSORER = [
    // Belöningskorten med Horse Show-partnernas loggor (2026-12-04, användaren: "ja loggor på korten, märk dem exempel"): EXEMPEL –
    // inga riktiga erbjudanden, inga rabatter/procent/villkor från företagen och koder som uppenbart inte går att använda (…-EXEMPEL).
    { namn: 'Agria', logga: 'partner/sihs/agria.png', farg: '#2f6fb1', grans: 1000, rabatt: 'Så kan en partnerbelöning se ut', kod: 'AGRIA-EXEMPEL' },
    { namn: 'Hööks', logga: 'partner/sihs/hooks.png', farg: '#c8102e', grans: 2500, rabatt: 'Så kan en partnerbelöning se ut', kod: 'HOOKS-EXEMPEL' },
    { namn: 'Lövsta Stuteri', logga: 'partner/sihs/lovsta.png', farg: '#1f5a46', grans: 4000, rabatt: 'Så kan en partnerbelöning se ut', kod: 'LOVSTA-EXEMPEL' },
    { namn: 'Uperformance', farg: '#6d919b', grans: 6000, rabatt: 'Så kan en partnerbelöning se ut', kod: 'UPERF-EXEMPEL' },
  ];
  const HASTAR = [
    { namn: 'Bella', farg: 'fux', drag: 'bles', ras: 'Svenskt varmblod, 9 år', gor: 'Longeras i trav' },
    { namn: 'Zorro', farg: 'svart', drag: 'stjarna', ras: 'Friesian, 12 år', gor: 'Galopp med ryttare' },
    { namn: 'Silver', farg: 'skimmel', drag: '', ras: 'Connemara, 14 år', gor: 'Galopperar på spåret' },
    { namn: 'Kaj', farg: 'brun', drag: 'bles', ras: 'Halvblod, 7 år', gor: 'Travar runt hagen' },
    { namn: 'Gyllen', farg: 'black', drag: 'bles', ras: 'Fjordhäst, 11 år', gor: 'Skrittar på ängen' },
    { namn: 'Majken', farg: 'fux', drag: 'stjarna', ras: 'Svenskt varmblod, 6 år', gor: 'Vilar i hagen' },
  ];
  // verktygen (iOS-widgets som öppnar ett blad)
  const VERKTYG = [
    { id: 'sits', namn: 'Sitsanalys', under: 'Vinklar · koncept', ik: 'kamera', c: '#2f6270', grupp: 'dig' },
    { id: 'uppvarm', namn: 'Uppvärmning', under: '6 × 30 s', ik: 'kropp', c: '#2f6270', grupp: 'dig' },
    { id: 'stretch', namn: 'Stretch efteråt', under: '5 × 30 s', ik: 'kropp', c: '#6d919b', grupp: 'dig' },
    { id: 'puls', namn: 'Pulszoner', under: 'Efter din ålder', ik: 'screen', c: '#d4675c', grupp: 'dig' },
    { id: 'intervall', namn: 'Intervaller', under: 'Trav · skritt', ik: 'tid', c: '#4f7f8c', grupp: 'dig' },
    { id: 'andning', namn: 'Andas före start', under: 'Fyrkantsandning', ik: 'hjarta', c: '#4f7f8c', grupp: 'dig' },
    { id: 'vatska', namn: 'Vätska', under: 'Stalldagen', ik: 'droppe', c: '#8fc9e8', grupp: 'dig' },
    { id: 'lyft', namn: 'Lyftkoll', under: 'Hinkar i balans', ik: 'hink', c: '#8fc9e8', grupp: 'dig' },
    { id: 'hjalm', namn: 'Hjälmkoll', under: 'Efter fall?', ik: 'skold', c: '#e39b72', grupp: 'dig' },
    { id: 'dagbok', namn: 'Hästdagbok', under: 'Logga & planera', ik: 'bok', c: '#6d919b', grupp: 'hast' },
    { id: 'bana', namn: 'Ridbanan', under: 'Mönster A–C', ik: 'bana', c: '#3fa46a', grupp: 'hast' },
    { id: 'tacke', namn: 'Täckesguide', under: 'Efter vädret', ik: 'tacke', c: '#4f7f8c', grupp: 'hast' },
    { id: 'hovslag', namn: 'Hovslagarkoll', under: 'Veckor sedan sist', ik: 'sko', c: '#e0b45a', grupp: 'hast' },
    { id: 'pass', namn: 'Ridpass', under: 'Logga & veckan', ik: 'kal', c: '#6d919b', grupp: 'hast' },
    { id: 'tavling', namn: 'Tävlingsdag', under: 'Checklista', ik: 'pokal', c: '#e0b45a', grupp: 'hast' },
  ];
  const STRETCH = [['Höftböjare i utfall', 'Knät i marken, skjut höften fram'], ['Baksida lår', 'Foten på en pall, rak rygg'], ['Ljumskar i fjärilen', 'Fotsulorna mot varandra'],
    ['Bröstöppnare i dörren', 'Armen mot karmen, vrid bort'], ['Nacke åt sidan', 'Örat mot axeln, lugnt']];
  const ZONER = [['I1', 'Lätt', .5, .6, '#8fc9e8'], ['I2', 'Lugn uthållighet', .6, .7, '#3fa46a'], ['I3', 'Medel', .7, .8, '#e0b45a'], ['I4', 'Tröskel', .8, .9, '#e39b72'], ['I5', 'Max', .9, 1, '#d4675c']];
  const UPPVARM = [['Nickningar och nackrotation', 'Lugnt, 10 åt varje håll'], ['Armcirklar', 'Stora cirklar, fram och bak'], ['Bålrotation stående', 'Händerna på höfterna'],
    ['Höftcirklar', 'Som en hula-hoop'], ['Utfallssteg med sträck', 'Byt ben efter 15 s'], ['Tåhävningar', 'Vader och fotleder']];
  const PASSTYPER = [['Dressyr', '#6d919b'], ['Hoppning', '#2f6270'], ['Tur i skogen', '#3fa46a'], ['Longering', '#e0b45a'], ['Markarbete', '#8fc9e8']];
  const TAVLING = ['Hjälm, väst och handskar packade', 'Hästpasset med', 'Starttid och startnummer koll', 'Vatten och mat till dig själv', 'Uppvärmning för dig – 10 min', 'Andas lugnt före start'];

  // ---- läget ----
  const STANDARD = { profil: null, poang: 0, basta: 0, upplast: [], rundor: 0, felfri: 0, ck: {}, pass: null, sak: [], tavling: [], hjalm: { ar: 2023, fall: false } };
  let st; try { st = { ...STANDARD, ...JSON.parse(localStorage.getItem(NYCKEL) || '{}') }; } catch (x) { st = { ...STANDARD }; }
  if (!st.pass) st.pass = exempelPass();
  const spara = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(st)); } catch (x) {} };
  const app = $('#app');
  let gard = null, kropp = null, hast3 = null, kUi = { avatar: 'ryttare', hast: 0, vy: 'risk' }, spel = null, flik = 'stall', vtTimer = null;
  function exempelPass() { const ut = [], d = new Date(); [[1, 'Dressyr', 45], [2, 'Tur i skogen', 60], [4, 'Hoppning', 40], [5, 'Markarbete', 30]].forEach(([n, typ, min]) => { const x = new Date(d); x.setDate(d.getDate() - n); ut.push({ dag: x.toISOString().slice(0, 10), typ, min, kansla: 2, exempel: true }); }); return ut; }

  const toast = (t) => { $$('.toast').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t; document.body.append(d); setTimeout(() => d.remove(), 2600); };
  const visa = (html, klass = '') => { app.className = 'app ' + klass; app.innerHTML = html; app.scrollTop = 0; };
  // Mjuka byten (omgång 10): skärmen tonar ut med lite oskärpa innan nästa kommer in; morkna = tonar till natten före ladans portar.
  let byter = false;
  function byt(fn) { if (lugn || byter) return fn(); byter = true; app.classList.add('app-ut'); setTimeout(() => { byter = false; fn(); }, 420); }
  function morkna(fn) { if (lugn) return fn(); const d = document.createElement('div'); d.className = 'morkna'; document.body.append(d);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('pa'))); setTimeout(() => { fn(); setTimeout(() => d.remove(), 120); }, 720); }
  const loggor = (k = '') => `<span class="loggor ${k}"><svg class="lg-up" viewBox="0 0 1274.2 395" aria-label="Uperformance"><use href="#logo"/></svg><i class="lg-x">×</i><span class="lg-rid">${hastsko()}<b>Ridsport</b></span></span>`;
  // Svenska Ridsportförbundets märke (svrf.js, 2026-12-04, användaren: "ta deras logo istället för hästloggan du gjort").
  // Funktionen heter kvar hastsko så att alla ställen som visar märket följer med.
  function hastsko(k = '') { return window.UPSvrf.marke(k); }
  // Uperformances hela logga (ringen med U:et + ordmärket Performance)
  const ordmarke = (k = '') => `<svg class="ordmarke ${k}" viewBox="0 0 1274.2 395" aria-label="Uperformance"><use href="#logo" width="1274.2" height="395"/></svg>`;
  const ring = (p, klass, r = 52, mitt = '') => `<span class="${klass}" style="--p:${p}"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="${r}"/><circle class="fg" cx="60" cy="60" r="${r}" pathLength="1"/></svg>${mitt}</span>`;

  // ---- 0. bakgrundsfilmen (hästar i hagen, användarens video 2026-12-04) ----
  // Ett lager utanför #app: spelar vidare utan att börja om mellan introt, välkommen och frågorna. body[data-film] styr slöjan per skärm.
  let film = null;
  // solnedgången på slätten (användaren valde den 2026-12-04: "behåll solnedgången")
  const FILM = 'solnedgang';
  function bakfilm(lage) {
    if (!lage) { document.body.removeAttribute('data-film'); if (film) film.pause(); return; }
    if (!film) {
      const d = document.createElement('div'); d.className = 'bakfilm'; d.setAttribute('aria-hidden', 'true');
      d.dataset.film = FILM; d.style.backgroundImage = 'url(film/' + FILM + '.jpg)';
      d.innerHTML = '<video muted playsinline loop preload="auto" poster="film/' + FILM + '.jpg"><source src="film/' + FILM + '.mp4?v=1" type="video/mp4"></video><i class="bakfilm-slojan"></i><i class="bakfilm-ljus"></i>';
      document.body.prepend(d); film = d.querySelector('video'); film.muted = true;
      film.addEventListener('playing', () => d.setAttribute('data-spelar', ''), { once: true });
    }
    document.body.dataset.film = lage;
    if (!lugn && film.paused) film.play().catch(() => {});
  }

  // ---- 1. introt ----
  // Introt (omgång 10, 2026-12-04, användaren: "tydligare up logga och häst loggan … iOS super hög detalj … ljuset mjukt och lyxigt"):
  // solnedgången bakom, mjukt ljus som andas och svaga strålar, två glasmärken (U-ringen ritas, hästskon ritas och hästen stiger fram),
  // Uperformances riktiga ordmärke svepes fram och får ett ljussken, × Ridsport spärrat, tidslinje nertill. Bara transform/opacity i det som loopar.
  // Sweden International Horse Show 2026 (horseshow.se, läst 2026-12-04): partners och arrangörer som de står på sajten.
  // Loggorna hämtade därifrån med användarens godkännande (partner/sihs/). Appen är ett koncept av Uperformance – inte SIHS:s eller förbundets app.
  const SIHS = { namn: 'Sweden International Horse Show', start: '2026-12-03', slut: '2026-12-06', plats: 'Strawberry Arena, Stockholm',
    program: ['Internationell hoppning', 'Stockholm Dressage Trophy', 'FEI World Cup Driving', 'Indoor Eventing', 'World Cup tölt', 'Ridsportmässan'],
    grupper: [
      ['Huvudpartners', [['agria', 'Agria'], ['hm', 'H&M'], ['mediatec', 'Creative Technology']]],
      ['Official partners', [['hooks', 'Hööks'], ['lovsta', 'Lövsta Stuteri'], ['bae', 'BAE Systems']]],
      ['Arrangörer och värdstad', [['stockholmlive', 'Stockholm Live'], ['svrf', 'Svenska Ridsportförbundet'], ['feidriving', 'FEI Driving'], ['sthlmstad', 'Stockholm stad']]],
    ] };
  const sihsLogga = ([id, namn]) => id === 'svrf' ? `<span class="sl-logga sl-svrf" title="${namn}">${hastsko()}</span>`
    : `<span class="sl-logga" title="${namn}"><img src="partner/sihs/${id}.png" alt="${namn}" loading="lazy"></span>`;
  const INTRO_MS = 9200;
  function intro(visning = false) {
    // visning: introts bild står kvar (filmen fortsätter, inga partner, ingen tidslinje, inget nästa steg) tills visningssidan väljer något annat
    if (visning && $('.ki-visning')) return;
    stada();
    visa(`<section class="intro ki ki-sihs${visning ? ' ki-visning' : ''}" aria-label="Uperformance – Sweden International Horse Show × Ridsport" style="--ki-ms:${INTRO_MS}ms">
      <div class="ki-topp">
        <span class="ki-mark ki-up ks-up" aria-hidden="true"><svg viewBox="0 0 400 400"><circle class="ki-ring" cx="200" cy="200" r="180" pathLength="1"/><use href="#logo" width="1274.2" height="395" class="ki-u"/></svg></span>
        <h1 class="ki-titel"><span class="ki-ord"><span class="ki-ordtext">Uperformance</span></span><span class="ks-rad1">presenterar</span></h1>
        <div class="ks-par">
          <span class="ks-sihs"><img src="partner/sihs/sihs.png" alt="Sweden International Horse Show"></span>
          <span class="ki-kryss ks-x" aria-hidden="true"><i></i><i></i></span>
          <span class="ks-rid">${hastsko('ks-sko')}<b>Ridsport</b></span>
        </div>
        <p class="ks-fakta">3–6 dec 2026 · Strawberry Arena, Stockholm</p>
      </div>
      ${visning ? '' : `<div class="ks-partner"><div class="ks-panel">
        ${SIHS.grupper.map(([rub, l], g) => `<div class="ks-grupp" style="--g:${g};--n:${l.length}"><small>${rub}</small><div>${l.map(sihsLogga).join('')}</div></div>`).join('')}
      </div></div>`}
      <div class="ki-fot"><span class="ki-koncept ks-koncept">Koncept av Uperformance · inte en officiell app</span><span class="ki-tid" aria-hidden="true"><i></i></span></div>
    </section>`, 'app-intro');
    bakfilm('intro'); // samma film fortsätter (startar inte om)
    if (visning) return;
    const klar = () => { if (!$('.intro') || $('.ki-visning') || byter) return; if (st.profil) { byter = true; morkna(() => { byter = false; inkomst = true; huvud(); }); } else byt(valkommen); };
    $('.intro').addEventListener('click', klar);
    setTimeout(klar, lugn ? 900 : INTRO_MS);
  }

  // ---- 2. välkommen ----
  function valkommen() {
    stada();
    visa(`<section class="valk">
      <div class="valk-text">${loggor('loggor-liten')}
        <h1>Säker i sadeln.<br><em>Stark i stallet.</em></h1>
        <p>Ridsportens skador sker både på hästryggen och från marken. Appen samlar din kropp, din screening och vardagen på gården.</p>
        <div class="valk-chips">${[['kropp', 'Kroppen i 3D', 'Ryttare och häst', '#2f6270'], ['screen', 'Screening', 'Ditt läge', '#4f7f8c'], ['hopp', 'VM-spelet', 'Hoppa för poäng', '#6d919b'], ['hink', 'Verktyg', 'Femton i stallet', '#c99a4b']].map(([i, t, u, c], n) => `<span style="--n:${n};--c:${c}"><i>${ik(i)}</i><b>${t}</b><small>${u}</small></span>`).join('')}</div>
        <button class="knapp-prim" type="button" data-g="starta">Skapa din profil ${ik('pil')}</button>
        <small>5 frågor · ungefär en minut · koncept med exempeldata</small></div></section>`, 'app-valk');
    bakfilm('valk');
  }

  // ---- 3. frågorna ----
  const svar = { namn: 'Andreas', fodd: 1992, kon: 'man', gren: 'Hoppning', niva: 'fritid', timmar: 6, ont: ['landrygg'] };
  const FRAGOR = [
    { rubrik: 'Vad heter du?', ik: 'jag', c: '#2f6270', html: () => `<input class="falt" data-f="namn" value="${e(svar.namn)}" autocomplete="given-name" aria-label="Förnamn">` },
    { rubrik: 'Vilken gren rider du?', ik: 'hopp', c: '#6d919b', html: () => `<div class="val">${GRENAR.map((g) => `<button type="button" class="valknapp" data-v="gren" data-x="${g}" aria-pressed="${svar.gren === g}">${e(g)}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="Nivå"><button type="button" data-v="niva" data-x="fritid" aria-pressed="${svar.niva === 'fritid'}">Fritid</button><button type="button" data-v="niva" data-x="tavling" aria-pressed="${svar.niva === 'tavling'}">Tävling</button></div>` },
    { rubrik: 'Hur många timmar i sadeln per vecka?', ik: 'tid', c: '#4f7f8c', html: () => `<div class="reglage"><b data-timmar>${svar.timmar} h</b><input type="range" min="1" max="25" value="${svar.timmar}" data-f="timmar" aria-label="Timmar per vecka"></div><p class="hjalp">Stallarbetet räknas för sig – det är också träning för kroppen.</p>` },
    { rubrik: 'Har du ont någonstans?', ik: 'kropp', c: '#e39b72', html: () => `<div class="val">${ONT.map(([id, n]) => `<button type="button" class="valknapp" data-ont="${id}" aria-pressed="${svar.ont.includes(id)}">${e(n)}</button>`).join('')}</div><p class="hjalp">Välj gärna flera – eller inget.</p>` },
    { rubrik: 'Födelseår', ik: 'kal', c: '#8fc9e8', html: () => `<input class="falt" type="number" min="1930" max="2015" data-f="fodd" value="${svar.fodd}" aria-label="Födelseår"><div class="seg" role="group" aria-label="Kön"><button type="button" data-v="kon" data-x="kvinna" aria-pressed="${svar.kon === 'kvinna'}">Kvinna</button><button type="button" data-v="kon" data-x="man" aria-pressed="${svar.kon === 'man'}">Man</button></div>` },
  ];
  function fraga(i) {
    stada();
    if (i >= FRAGOR.length) return byt(skapar);
    const f = FRAGOR[i];
    visa(`<section class="fraga"><div class="fr-topp"><button class="ik-knapp" type="button" data-g="bak" aria-label="Tillbaka">${ik('bak')}</button>
      <div class="fr-steg">${FRAGOR.map((_, j) => `<i ${j <= i ? 'data-klar' : ''} ${j === i ? 'data-nu' : ''}></i>`).join('')}</div><span>${i + 1}/5</span></div>
      <div class="fr-inne"><span class="fr-ikon" style="--c:${f.c}">${ik(f.ik)}</span><h2>${f.rubrik}</h2>${f.html()}</div>
      <button class="knapp-prim fr-nasta" type="button" data-g="nasta">${i === FRAGOR.length - 1 ? 'Skapa profilen' : 'Nästa'} ${ik('pil')}</button></section>`, 'app-fraga');
    bakfilm('fraga');
    app.dataset.fraga = i;
  }
  function skapar() {
    visa(`<section class="skapar">${ring(0, 'sk-ring', 52, hastsko('sk-sko'))}
      <h2>Vi skapar din profil</h2><ul class="sk-lista">${['Din gren och nivå', 'Ryttarens riskområden på kroppen', 'Screening anpassad för ryttare', 'Stallet, hästarna och verktygen'].map((t, i) => `<li style="--i:${i}"><i></i>${t}</li>`).join('')}</ul></section>`, 'app-skapar');
    bakfilm('skapar');
    st.profil = { ...svar, skapad: Date.now() }; spara();
    setTimeout(() => morkna(() => { inkomst = true; huvud(); }), lugn ? 600 : 3300);
  }

  // ---- 4. huvudvyn med flikarna ----
  // Kropp-fliken: ryttaren och hästen växlar mjukt i samma ikon (två symboler, CSS-animering i liquid.css 18)
  // hindret i plusknappen (användaren: "rak, inte buggad, verklig, animeras snyggt och lever"): två stöd, tre rödvita bommar,
  // en häst som hoppar över med jämna mellanrum och bommarna som darrar lite när den passerat
  const HOPP_IKON = '<svg class="ik ik-hopp" viewBox="0 0 24 24" aria-hidden="true"><path class="hi-mark" d="M1 20.6h22"/><g class="hi-hast"><use href="#i-hast" width="9" height="9" transform="matrix(-1 0 0 1 9 0)"/></g><g class="hi-bom hi-b2"><path class="hi-vit" d="M5 17h14"/><path class="hi-rod" d="M5 17h14"/></g><g class="hi-bom hi-b1"><path class="hi-vit" d="M5 12.2h14"/><path class="hi-rod" d="M5 12.2h14"/></g><path class="hi-stod" d="M2.6 20.5V8.4q0-.9.9-1.2l1.6-.5v13.8zM21.4 20.5V8.4q0-.9-.9-1.2l-1.6-.5v13.8z"/><path class="hi-fot" d="M1.4 20.5h5M17.6 20.5h5"/></svg>';
  const KH_IKON = '<svg class="ik ik-kh" viewBox="0 0 24 24" aria-hidden="true"><g class="kh kh-ryt"><use href="#i-ryttare"/></g><g class="kh kh-hast"><use href="#i-hast"/></g></svg>';
  const FLIKAR = [['stall', 'Stallet', 'stall'], ['kropp', 'Kropp', 'kropphast'], ['hopp', 'Hoppa', 'hopp'], ['screening', 'Screening', 'screen'], ['jag', 'Jag', 'jag']];
  function huvud(till) {
    stada(); bakfilm(null);
    flik = till || flik;
    visa(`<main class="sida" data-sida="${flik}"></main>
      <nav class="flikrad" aria-label="Flikar"><i class="flik-droppe" aria-hidden="true"></i>${FLIKAR.map(([id, n, i]) => `<button type="button" data-flik="${id}" class="${id === 'hopp' ? 'flik-mitt' : ''}" aria-current="${id === flik ? 'page' : 'false'}">${id === 'hopp' ? HOPP_IKON : i === 'kropphast' ? KH_IKON : ik(i)}<span>${n}</span></button>`).join('')}</nav>`, 'app-huvud');
    ritaFlik();
  }
  function stada() { stangArk(true); if (gard) { gard.stoppa(); gard = null; } if (kropp) { kropp.forstor(); kropp = null; } if (hast3) { hast3.forstor(); hast3 = null; } if (spel) { spel.stoppa(); spel = null; } }
  function droppe() {
    const d = $('.flik-droppe'), b = $(`.flikrad [data-flik="${flik}"]`); if (!d || !b) return;
    // droppen får plats med etiketten (Screening rymdes inte) och står centrerad under knappen, inom flikraden
    const lab = b.querySelector('span'), nav = b.parentElement, w = Math.max(b.offsetWidth, (lab ? lab.scrollWidth : 0) + 30), x = Math.max(4, Math.min(nav.clientWidth - w - 4, b.offsetLeft + (b.offsetWidth - w) / 2));
    d.style.opacity = flik === 'hopp' ? 0 : 1; d.style.width = w + 'px'; d.style.setProperty('--x', x + 'px');
  }
  function ritaFlik() {
    if (gard) { gard.stoppa(); gard = null; } if (kropp) { kropp.forstor(); kropp = null; } if (hast3) { hast3.forstor(); hast3 = null; } if (spel) { spel.stoppa(); spel = null; }
    const gammal = $('.sida'), s = gammal.cloneNode(false); gammal.replaceWith(s); s.dataset.sida = flik; s.scrollTop = 0;
    $$('[data-flik]').forEach((b) => b.setAttribute('aria-current', b.dataset.flik === flik ? 'page' : 'false'));
    ({ stall: vyGard, kropp: vyKropp, hopp: vyHopp, screening: vyScreening, jag: vyJag })[flik](s);
    s.insertAdjacentHTML('beforeend', `<footer class="app-slut"><span class="app-slut-logga">${loggor('loggor-liten')}</span><p>Koncept av Uperformance – inte en officiell app från Svenska Ridsportförbundet. All data är exempel och stannar på telefonen.</p></footer>`);
    requestAnimationFrame(droppe);
    if (flik !== 'stall' && flik !== 'jag') doljTillsRull(s); // Jag visas hel direkt (användaren)
  }
  // stilren entré på alla flikar (användaren: "menyn ska vara ensam och sektionerna kommer fram när man börjar rulla"):
  // allt som skulle hamna nere vid flikraden döljs tills man rullar – bara när sidan går att rulla, aldrig det som är klistrat
  function doljTillsRull(s) {
    s.removeAttribute('data-visar'); // cloneNode(false) i ritaFlik tar med attributen från förra fliken
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!s.isConnected || s.scrollTop > 6 || s.scrollHeight - s.clientHeight < 60) return;
      const nav = $('.flikrad'), grans = (nav ? nav.getBoundingClientRect().top : innerHeight) - 150, top0 = s.getBoundingClientRect().top;
      const mark = []; let i = 0;
      $$(':scope > *, :scope > * > *, .kort-lista, .kort-lista > *, .gd-sek, .gd-sek > *, .gd-grid > *, .app-slut', s).forEach((el) => {
        if (mark.some((m) => m.contains(el))) return;
        const r = el.getBoundingClientRect(), pos = getComputedStyle(el).position;
        if (!r.height || r.top - top0 < 80 || r.top <= grans || pos === 'sticky' || pos === 'fixed') return;
        el.setAttribute('data-vantar', ''); el.style.setProperty('--vi', Math.min(i++, 6)); mark.push(el);
      });
      if (!mark.length) return;
      const visa = () => { if (s.scrollTop < 6) return; s.removeEventListener('scroll', visa); s.setAttribute('data-visar', ''); };
      s.addEventListener('scroll', visa, { passive: true });
    }));
  }
  const p = () => st.profil || svar;
  const dagHalsning = () => { const h = new Date().getHours(); return h < 10 ? 'God morgon' : h < 18 ? 'Hej' : 'God kväll'; };

  // dagens form: incheckningen räknar fram ett tal och coachen säger vad passet ska bli
  function formNu() {
    const c = st.ck[idag()];
    if (!c) return { tal: 78, exempel: true, ton: 'ok', rad: 'Exempel – checka in för din egen dagsform', coach: 'Checka in på tio sekunder: sömn, energi och om något gör ont.' };
    const tal = Math.max(5, Math.min(100, Math.round(c.somn / 8 * 35 + c.energi * 4 + (10 - c.ont) * 2.5)));
    let coach, ton = 'ok';
    if (c.ont >= 6) { coach = 'Vila från ridning i dag – skritt för hand eller markarbete. Sitter det i: prata med vården.'; ton = 'rod'; }
    else if (c.somn < 6) { coach = 'Kort natt. Ett lugnt pass i dag och 5 min uppvärmning innan du sitter upp.'; ton = 'gul'; }
    else if (c.energi >= 7 && c.ont <= 3) coach = 'Grönt ljus – en bra dag för hoppning eller tekniken du vill nöta.';
    else { coach = 'Ett vanligt pass. Värm upp din egen kropp först – hästen gör det redan.'; ton = c.ont >= 4 ? 'gul' : 'ok'; }
    return { tal, exempel: false, ton, rad: `Sov ${c.somn} h · energi ${c.energi}/10 · ont ${c.ont}/10`, coach };
  }
  const tonFarg = { ok: '#4f7f8c', gul: '#e0b45a', rod: '#d4675c' };
  function formKort() {
    const f = formNu();
    const c = st.ck[idag()] || { somn: 7.5, energi: 7, ont: 2 };
    const pass = f.ton === 'rod' ? ['Skritt för hand', 'i-hast'] : f.ton === 'gul' ? ['Lugn dressyr', 'i-hast'] : ['Hoppning', 'i-hopp'];
    const mat = [['Sömn', c.somn / 9, `${c.somn} h`], ['Energi', c.energi / 10, `${c.energi}/10`], ['Kroppen', (10 - c.ont) / 10, c.ont <= 2 ? 'Bra' : `ont ${c.ont}`]];
    return `<section class="kort gd-form sp-form gd-bred" data-formkort data-ton="${f.ton}" style="--rc:${tonFarg[f.ton]}">
      <div class="sp-topp">${ring(f.tal / 100, 'form-ring', 50, `<b>${f.tal}</b><small>form</small>`).replace('class="form-ring"', `class="form-ring" style="--p:${f.tal / 100};--rc:${tonFarg[f.ton]}"`)}
        <div class="gd-form-text"><small class="ogon">Dagens form${f.exempel ? ' · exempel' : ''}</small><h3>${f.ton === 'rod' ? 'Vila i dag' : f.ton === 'gul' ? 'Ta det lugnt' : 'Redo att rida!'}</h3>
          <span class="sp-pass"><svg class="ik" aria-hidden="true"><use href="#${pass[1]}"/></svg>Dagens pass: <b>${pass[0]}</b></span></div></div>
      <div class="sp-matare">${mat.map(([n, v, t]) => `<div><small>${n}</small><i style="--v:${Math.max(.06, Math.min(1, v))}"></i><b>${t}</b></div>`).join('')}</div>
      <p class="sp-coach">${f.coach}</p>
      <button class="knapp-prim gd-form-knapp" type="button" data-g="checkin">${ik('bock')} ${f.exempel ? 'Checka in – 10 sek' : 'Ändra incheckningen'}</button></section>`;
  }


  // Stallfilmen i hjälten (2026-12-04, användaren: "lägg in den som bakgrundsvideo i stället för animeringen … kasta inte animeringen, vill testa först").
  // Gårdens animering finns kvar: ?gard=anim. "Du ska få en känsla att du kommer in till din lada": när man loggar in (efter profilen eller introt)
  // öppnas ladans portar i 3D, ljuset strömmar in, kameran glider in i stallgången och filmen krymper ner till hjälten (ladport).
  const GARD_ANIM = new URLSearchParams(location.search).get('gard') === 'anim';
  let inkomst = false;
  // en film: börjar i stallgången, glider till hästen och spelar hela klippet fram och tillbaka (21,7 s, sömlös slinga)
  const stallFilm = (k = '') => `<video class="${k}" muted playsinline loop autoplay preload="auto" poster="film/stallet.jpg?v=5"><source src="film/stallet.mp4?v=5" type="video/mp4"></video>`;
  const portSvg = () => `<svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke-linejoin="round"><g stroke="rgba(40, 8, 6, .45)" stroke-width="10"><rect x="5" y="5" width="90" height="390" vector-effect="non-scaling-stroke"/><path d="M5 200H95M5 5L95 200M95 5L5 200M5 200L95 395M95 200L5 395" vector-effect="non-scaling-stroke"/></g>
      <g stroke="#f4ead9" stroke-width="7"><rect x="5" y="5" width="90" height="390" vector-effect="non-scaling-stroke"/><path d="M5 200H95M5 5L95 200M95 5L5 200M5 200L95 395M95 200L5 395" vector-effect="non-scaling-stroke"/></g></g></svg>
      <i class="lp-gangjarn g1"></i><i class="lp-gangjarn g2"></i><i class="lp-handtag"></i>`;
  // Filmiskt (omgång 10, användaren: "gör portarna långsammare och mer filmiska"): filmband upptill/nertill, kameran glider fram mot portarna,
  // regeln släpper, portarna går upp på 2,6 s, ljusstrålar och damm i ljuset, kameran går in i stallgången, välkomsten, sedan krymper filmen
  // till hjälten och korten glider upp som ett ark. Totalt ~6,4 s. Allt är transform/opacity utom filmens höjd i slutet (en gång).
  // mjukt avslut (användaren: "efter välkommen Andreas ett mjukt fint avslut, allt annat kommer fram mjukt – inte pang"): filmen går över i
  // Gården vid klar, resten av portscenen tonar bort på 1,4 s medan Gården kommer fram i lugn ordning (app.css "Mjukt avslut")
  const LP = { krymp: 4900, klar: 5100, slut: 9200 };
  function ladport(s) {
    const hj = $('.stall-hjalte', s), hv = $('.sf-video', s);
    document.body.dataset.inkomst = '';
    const o = document.createElement('div'); o.className = 'ladport'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = `<div class="lp-film">${stallFilm()}<i class="lp-tona"></i></div>
      <i class="lp-stralar"></i><div class="lp-damm">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--y:${30 + (i * 53) % 55}%;--d:${(i % 6) * .35}s;--s:${1 + (i % 3) * .6}"></i>`).join('')}</div>
      <div class="lp-scen"><i class="lp-glipa"></i><div class="lp-portar"><div class="lp-dorr lp-v">${portSvg()}</div><div class="lp-dorr lp-h">${portSvg()}</div></div></div>
      <i class="lp-blixt"></i><i class="lp-vinjett"></i>
      <div class="lp-valkommen"><i class="lpv-ljus"></i><span class="lpv-marke">${hastsko()}</span><small>${dagHalsning()} · välkommen in</small><b>${e(p().namn)}</b><i class="lpv-linje"></i><em>Stallet är redo – dina hästar väntar</em></div>
      <i class="lp-svart"></i>`;
    document.body.appendChild(o);
    const v = $('video', o); v.loop = false; v.muted = true; v.removeAttribute('autoplay'); v.pause();
    setTimeout(() => v.play().catch(() => {}), 1500);
    setTimeout(() => o.classList.add('lp-krymp'), LP.krymp);
    setTimeout(() => {
      // portarnas video blir Gårdens video: samma element flyttas in, så filmen fortsätter utan att börja om
      if (hv && hv.isConnected) { v.className = hv.className; v.loop = true; v.style.cssText = ''; hv.replaceWith(v); v.play().catch(() => {}); }
      o.classList.add('lp-ut'); setTimeout(() => o.remove(), 1600);
    }, LP.klar);
    setTimeout(() => delete document.body.dataset.inkomst, LP.slut);
  }

  // Gården som översikt (2026-12-04, användaren: "skönare dashboard-översikt … symmetrisk … allt ska navigera smart på hela sidan"):
  // en lägre filmhjälte, en klistrad avsnittsväljare (Idag · Hästarna · Verktyg · Säkerhet) som följer rullningen, och rutnät med två lika spalter.
  const GD_SEK = [['idag', 'Idag'], ['hastar', 'Hästarna'], ['verktyg', 'Verktyg'], ['sakerhet', 'Säkerhet']];
  let gdGrupp = 'dig';
  // Horse Show-kortet på Gården: läget (dagar kvar / pågår dag x av 4 / avslutat), programmet och partnerna
  function sihsKort() {
    // stilren version (användaren: "mer stilrent, elegant, smart"): dagarna som fyra segment med idag markerad, programmet i en lugn rad,
    // huvudpartnerna på en gemensam ljus list, monter-raden som knapp
    const d0 = new Date(SIHS.start + 'T00:00'), nu = new Date(), dag = 864e5, n = Math.floor((nu - d0) / dag);
    const live = n >= 0 && n < 4, fore = n < 0;
    const dagar = ['Tor', 'Fre', 'Lör', 'Sön'].map((t, i) => `<li ${i === n ? 'data-idag' : i < n ? 'data-klar' : ''}><i></i><span>${t} ${3 + i}</span></li>`).join('');
    return `<section class="kort gd-bred sihs-kort">
      <div class="sihs-topp"><img src="partner/sihs/sihs.png" alt="Sweden International Horse Show">
        <span class="sihs-lage" ${live ? 'data-live' : ''}><i></i>${live ? 'Live' : fore ? `Om ${-n} d` : 'Avslutad'}</span></div>
      <div class="sihs-rubrik"><b>${live ? `Dag ${n + 1} av 4` : '3–6 december'}</b><span>Strawberry Arena · Stockholm</span></div>
      <ol class="sihs-dagar">${dagar}</ol>
      <p class="sihs-prog">${SIHS.program.slice(0, 3).join('<i>·</i>')}</p>
      <div class="sihs-list" aria-label="Huvudpartners">${SIHS.grupper[0][1].map(([id, namn]) => `<img src="partner/sihs/${id}.png" alt="${namn}" title="${namn}">`).join('<i></i>')}</div>
      <div class="sihs-monter"><span class="sihs-u"><svg viewBox="0 0 400 400" aria-hidden="true"><use href="#logo" width="1274.2" height="395"/></svg></span><div><b>Besök oss i montern</b><small>Ridsportmässan · koncept, inte en officiell app</small></div></div>
    </section>`;
  }
  function veckaKort() {
    const d = new Date(), dagar = Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - 6 + i); return x; });
    const min = dagar.map((x) => { const k = x.toISOString().slice(0, 10); return st.pass.filter((y) => y.dag === k).reduce((a, y) => a + y.min, 0); });
    const max = Math.max(60, ...min), sum = min.reduce((a, b) => a + b, 0), ex = st.pass.length && st.pass.every((x) => x.exempel);
    return `<button type="button" class="kort gd-ruta gd-vecka" data-vt="pass"><span class="gd-emblem" aria-hidden="true">${ik('hast')}</span><small class="ogon">I sadeln${ex ? ' · exempel' : ''}</small>
      <b class="gd-tal">${sum}<small> min</small></b><span class="gd-sub">senaste 7 dagarna</span>
      <span class="gd-staplar" aria-hidden="true">${min.map((m, i) => `<i style="--h:${Math.max(.06, m / max)}" ${i === 6 ? 'data-idag' : ''}><em>${'SMTOTFL'[dagar[i].getDay()]}</em></i>`).join('')}</span></button>`;
  }
  function spelRuta() {
    const nasta = SPONSORER.find((x) => st.poang < x.grans), andel = nasta ? st.poang / nasta.grans : 1;
    return `<button type="button" class="kort gd-ruta gd-spel" data-g="till-hopp"><span class="gd-emblem gd-rosett" aria-hidden="true">${ik('pokal')}</span><small class="ogon">VM i hoppning</small>
      <b class="gd-tal">${st.poang}<small> p</small></b><span class="gd-sub">${SPONSORER.filter((x) => st.poang >= x.grans).length}/${SPONSORER.length} exempelkoder upplåsta</span>
      <span class="gd-mat gd-bom" aria-hidden="true"><i style="--p:${andel}"></i></span><span class="gd-sub gd-nasta">${nasta ? `Nästa: ${e(nasta.namn)} vid ${nasta.grans} p` : 'Alla koder upplåsta'}</span></button>`;
  }
  const GD_SNABB = [['vt', 'pass', 'kal', 'Logga pass', '#6d919b'], ['vt', 'dagbok', 'bok', 'Dagboken', '#2f6270'], ['vt', 'uppvarm', 'kropp', 'Värm upp', '#e0b45a'], ['hl', 'hast', 'hast', 'Logga häst', '#d4675c']];
  // hästkorten (2026-12-04, användaren: "bättre animeringar … variera deras animeringar … unik"): pälsens färg som sken, egen rörelse per häst (data-hp), kort text på två rader
  const PALS = { fux: '#c2652f', svart: '#3a3a44', skimmel: '#b9c2cc', brun: '#7a4a2c', black: '#c9a36a' };
  const HAST_LYNNE = ['Pigg och nyfiken', 'Stark och stolt', 'Lugn veteran'];
  function hastRuta(h, i) {
    const n = hlOppna(i).length, sist = st.dagbok.filter((x) => x.hast === i && x.dag <= idag()).sort((a, b) => b.dag.localeCompare(a.dag))[0];
    const sen = sist ? Math.round((new Date(idag()) - new Date(sist.dag)) / 864e5) : null, nar = sen === null ? '' : sen === 0 ? 'i dag' : sen === 1 ? 'i går' : `för ${sen} d sedan`;
    return `<button type="button" class="kort gd-hast" data-gdhast="${i}" data-hp="${i % 3}" style="--hf:${PALS[h.farg] || '#8a6a4a'};--i:${i}"><span class="gd-hast-sken" aria-hidden="true"></span>
      <span class="hk-bild"><i class="gd-hast-ring" aria-hidden="true"></i>${window.UPStall.hastSvg(h, { dorr: false })}</span><b>${e(h.namn)}</b><em>${HAST_LYNNE[i % 3]}</em>
      <small>${sist ? `${e(sist.typ)}<br>${nar}` : 'Ingen logg än<br>&nbsp;'}</small>
      <span class="gd-status" data-ton="${n ? 'gul' : 'ok'}"><i></i>${n ? `${n} att följa upp` : 'Mår bra'}</span></button>`;
  }
  const gdVerktyg = () => VERKTYG.filter((v) => v.grupp === gdGrupp).map((v) => `<button type="button" class="vt gd-vt" data-vt="${v.id}"><span class="vt-ik" style="--c:${v.c}">${ik(v.ik)}</span><b>${v.namn}</b><small>${v.under}</small></button>`).join('');
  function vyGard(s) {
    const vecka = veckaMin();
    s.innerHTML = `<section class="stall-hjalte gd-hjalte"><div class="stall-scen${GARD_ANIM ? '' : ' stall-film'}" data-scen>${GARD_ANIM ? '' : stallFilm('sf-video') + '<i class="sf-tona"></i><i class="gd-frost" aria-hidden="true"></i>'}</div>
        <div class="sh-topp">${loggor('loggor-liten')}<span class="koncept">Koncept</span></div>
        <div class="sh-text"><small>${new Date().toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>${dagHalsning()}, ${e(p().namn)}</h1><p>${vecka} min i sadeln i veckan · ${st.poang} poäng i VM</p></div>
        <div class="sh-hast" data-hastkort hidden></div></section>
      <nav class="gd-nav" aria-label="Gå till avsnitt"><div class="seg gd-seg" role="group">${GD_SEK.map(([id, t], i) => `<button type="button" data-gdtill="${id}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></nav>
      <div class="gdv">
        <section class="gd-sek" data-gdsek="idag" aria-label="Idag"><div class="gd-grid">
          ${sihsKort()}
          ${formKort()}
          ${veckaKort()}${spelRuta()}
          <div class="gd-snabb gd-bred">${GD_SNABB.map(([t, id, i, n, c]) => `<button type="button" class="gd-sv" ${t === 'vt' ? `data-vt="${id}"` : 'data-g="gd-hastlogg"'}><span class="vt-ik" style="--c:${c}">${ik(i)}</span>${n}</button>`).join('')}</div>
        </div></section>
        <section class="gd-sek" data-gdsek="hastar" aria-labelledby="gd-h-hastar"><h2 class="gd-rubrik" id="gd-h-hastar">Hästarna <small>exempel</small></h2>
          <div class="gd-hastar">${HASTAR.slice(0, 3).map(hastRuta).join('')}</div></section>
        <section class="gd-sek" data-gdsek="verktyg" aria-labelledby="gd-h-vt"><h2 class="gd-rubrik" id="gd-h-vt">Verktyg
          <span class="seg gd-grupp" role="group" aria-label="Verktyg för">${[['dig', 'För dig'], ['hast', 'För hästen']].map(([g, t]) => `<button type="button" data-gdgrupp="${g}" aria-pressed="${g === gdGrupp}">${t}</button>`).join('')}</span></h2>
          <div class="gd-verktyg" data-gdverktyg>${gdVerktyg()}</div></section>
        <section class="gd-sek" data-gdsek="sakerhet" aria-labelledby="gd-h-sak"><h2 class="gd-rubrik" id="gd-h-sak">Säkerhet</h2>
          <div class="gd-grid">
            <section class="kort gd-bred" data-sakkort><small class="ogon">Före varje pass</small>${sakHtml()}</section>
            <div class="gd-risker gd-bred">${RISKER.slice(0, 6).map((r) => `<button type="button" class="kort risk gd-risk" data-risk="${r.id}" data-ton="${r.ton}"><i></i><b>${r.kort || r.namn}</b><small>${r.hur}</small></button>`).join('')}</div>
            <section class="kort gd-bred"><small class="ogon">Stallsysslor är också träning</small><h3>Lyft med benen, inte med ryggen</h3>
              <ul class="lista">${[['hink', 'Vattenhinkar', 'En i varje hand – samma vikt på båda sidor.', '#8fc9e8'], ['hobal', 'Höbalar', 'Nära kroppen, böj i höft och knä, rak rygg.', '#e0b45a'], ['grep', 'Mockning', 'Byt hand och sida var tionde tag.', '#3fa46a']].map(([i, r, t, c]) => `<li>${ik(i, 'ruta').replace('class="ik ruta"', `class="ik ruta" style="--c:${c}"`)}<div><b>${r}</b><small>${t}</small></div></li>`).join('')}</ul></section>
          </div>
          <p class="not">Allmän bild – ingen statistik och ingen diagnos. Har du ont: prata med vården (1177).</p></section>
      </div>`;
    if (!GARD_ANIM) { const sv = $('.sf-video', s); sv.muted = true; if (!lugn) sv.play().catch(() => {}); else sv.removeAttribute('autoplay');
      if (inkomst && !lugn) ladport(s); }
    inkomst = false;
    if (GARD_ANIM) gard = window.UPGard.montera($('[data-scen]', s), { hastar: HASTAR, onHast: (h, i) => {
      gard.gaTill(i); const k = $('[data-hastkort]', s);
      k.innerHTML = `<div class="hk"><span class="hk-bild">${window.UPStall.hastSvg(h, { dorr: false })}</span><div><b>${e(h.namn)}</b><small>${e(h.ras)} · ${e(h.gor)} · exempel</small><p>${hastTips(h)}</p></div><button class="ik-knapp" type="button" data-g="hast-stang" aria-label="Stäng">${ik('x')}</button></div>`;
      k.hidden = false;
    } });
    gdFolj(s);
  }
  // avsnittsväljaren: markerar avsnittet man läser, klick glider dit; navigeringen får glas när den har fastnat överst
  function gdFolj(s) {
    const nav = $('.gd-nav', s), sek = $$('[data-gdsek]', s), txt = $('.sh-text', s), fr = $('.gd-frost', s);
    let vantar = false, lasTill = 0;
    const markera = (id) => $$('[data-gdtill]', nav).forEach((b) => b.setAttribute('aria-pressed', b.dataset.gdtill === id));
    const folj = () => { vantar = false; const y = s.scrollTop, nt = nav.getBoundingClientRect().bottom; s.toggleAttribute('data-gd-rullad', y > 16);
      if (fr) { const gf = nav.getBoundingClientRect().top - s.getBoundingClientRect().top; fr.style.setProperty('--gf', Math.round(gf) + 'px'); fr.style.setProperty('--gk', Math.min(1, y / 140).toFixed(3)); }
      nav.toggleAttribute('data-fast', nav.getBoundingClientRect().top - s.getBoundingClientRect().top <= (parseFloat(getComputedStyle(nav).top) || 0) + 1);
      if (txt && !lugn) { const k = Math.max(0, Math.min(1, y / 240)); txt.style.opacity = String(1 - k * k); txt.style.transform = `translateY(${y * .35}px) scale(${1 - k * .12})`; } // som en iOS-storrubrik: krymper mjukt och tonar
      if (Date.now() < lasTill) return;
      let akt = sek[0].dataset.gdsek; sek.forEach((x) => { if (x.getBoundingClientRect().top - nt < 120) akt = x.dataset.gdsek; });
      if (s.scrollTop + s.clientHeight >= s.scrollHeight - 4) akt = sek[sek.length - 1].dataset.gdsek;
      markera(akt); };
    if (s._gdFolj) s.removeEventListener('scroll', s._gdFolj);
    s._gdFolj = () => { if (!vantar) { vantar = true; requestAnimationFrame(folj); } };
    s.addEventListener('scroll', s._gdFolj, { passive: true }); folj();
    nav.addEventListener('click', (ev) => { const b = ev.target.closest('[data-gdtill]'); if (!b) return;
      const mal = $(`[data-gdsek="${b.dataset.gdtill}"]`, s), y = b.dataset.gdtill === 'idag' ? 0 : s.scrollTop + mal.getBoundingClientRect().top - s.getBoundingClientRect().top - (parseFloat(getComputedStyle(nav).top) || 0) - nav.offsetHeight - 6;
      markera(b.dataset.gdtill); lasTill = Date.now() + 700; s.scrollTo({ top: y, behavior: lugn ? 'auto' : 'smooth' }); });
  }
  const SAK = ['Hjälm på – även vid longering och hemma', 'Säkerhetsväst vid terräng och fälttävlan', 'Säkerhetsstigbyglar eller -utlösning', 'Skor med tåhätta i stallet'];
  const sakHtml = () => { const k = (st.sakDag === idag() ? st.sak : []); return `<ul class="bock">${SAK.map((t, i) => `<li data-sak="${i}" ${k.includes(i) ? 'data-klar' : ''}><i></i><span>${t}</span></li>`).join('')}</ul>
    <div class="bock-mat"><i style="--p:${k.length / SAK.length}"></i>${k.length}/${SAK.length} i dag</div>`; };
  const hastTips = (h) => ({ Bella: 'Longeras i dag. Bra tillfälle att träna din egen balans på marken medan hon jobbar.', Zorro: 'Stark i handen – greppstyrkan jobbar. Byt tygelhand i skritt.', Silver: 'Lugn veteran. Bra häst för balansövningar utan stigbyglar.', Kaj: 'Ung och snabb åt sidan. Säkerhetsväst på i hagen.', Gyllen: 'Bred rygg – dina höfter får jobba. Stretcha höftböjarna efteråt.', Majken: 'Tävlingsdebut snart. Planera vila för både häst och ryttare.' }[h.namn] || 'Exempelhäst.');
  const veckaMin = () => { const fran = new Date(); fran.setDate(fran.getDate() - 6); const f = fran.toISOString().slice(0, 10); return st.pass.filter((x) => x.dag >= f).reduce((a, x) => a + x.min, 0); };

  function vyKropp(s) {
    const H = kUi.avatar === 'hast';
    s.innerHTML = `<section class="kropp-hjalte" data-avatar="${kUi.avatar}"><div class="kr-gard" data-krgard aria-hidden="true"></div><div class="kr-topp"><small class="ogon">Kroppen</small>
        <div class="kr-avatar" role="group" aria-label="Visa kroppen för"><i class="kr-av-markor"></i><button type="button" data-avatar="ryttare" aria-pressed="${!H}">${ik('kropp')}Ryttare</button><button type="button" data-avatar="hast" aria-pressed="${H}">${ik('sko')}Häst</button></div>
        <h1 class="kr-rubrik"><span data-rub="ryttare">Ryttarens kropp</span><span data-rub="hast">Hästens kropp</span></h1>
        <div class="kr-val" data-val="ryttare"><div class="seg" role="group" aria-label="Visa"><button type="button" data-kvy="risk" aria-pressed="${kUi.vy !== 'ont'}">Ridsportens risker</button><button type="button" data-kvy="ont" aria-pressed="${kUi.vy === 'ont'}">Mitt ont</button></div></div>
        <div class="kr-val" data-val="hast"><div class="kr-hastar">${HASTAR.slice(0, 3).map((h, i) => `<button type="button" data-khast="${i}" aria-pressed="${i === kUi.hast}"><span class="hk-bild">${window.UPStall.hastSvg(h, { dorr: false })}</span><b>${h.namn}</b></button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Visa"><button type="button" data-hvy="risk" aria-pressed="${kUi.hvy !== 'logg'}">Vanliga besvär</button><button type="button" data-hvy="logg" aria-pressed="${kUi.hvy === 'logg'}">Logg${hlOppna().length ? ` <b class="kr-antal">${hlOppna().length}</b>` : ''}</button></div></div></div>
        <div class="kr-scen"><div class="kr-lag" data-lag="ryttare" data-kropp></div><div class="kr-lag" data-lag="hast" data-hast3></div>
          <p class="kr-tips" data-val="hast">${ik('kropp')}Tryck på hästen för att logga</p></div></section>
      <div class="kort-lista" data-risklista>${H ? hastLista() : riskLista(kUi.vy)}</div>`;
    // gårdsanimeringen långt bort bakom ryttaren och hästen (samma gard.js som ?gard=anim, bara som kuliss – inga klick)
    // gårdsanimeringen bakom ryttaren och hästen (användaren 2026-12-04: "lägg tillbaka bakgrunds gården" – toppen på Kropp ska inte röras)
    if (window.UPGard) gard = window.UPGard.montera($('[data-krgard]', s), { hastar: HASTAR, sol: [.86, .19] }); // solen högt uppe till höger, bredvid molnen
    kropp = window.UPKropp.montera($('[data-kropp]', s), { lage: 'motionar', kropp: p().kon === 'kvinna' ? 'kvinna' : 'man', interaktiv: true, autoVrid: true, etiketter: true, tillbehor: 'ryttare' });
    ritaRyttarZoner();
    kropp.onVal && kropp.onVal((id) => { if (kUi.avatar !== 'ryttare') return; const forr = !!kUi.huvud; kUi.huvud = id === 'huvud' ? !forr : false; if (forr !== kUi.huvud) ritaRyttarZoner(); if (!id || (id === 'huvud' && !kUi.huvud)) { kropp.markera(null); return; } kUi.oppen = id; document.querySelectorAll('[data-rkkort]').forEach((k) => { const o = k.dataset.rkkort === id; k.toggleAttribute('data-oppen', o); k.querySelector('[data-kacc]').setAttribute('aria-expanded', o); }); const r = $(`[data-rkkort="${id}"]`, s); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.setAttribute('data-hl', ''); setTimeout(() => r.removeAttribute('data-hl'), 1600); } });
    if (H) { monteraHast(); kropp.pausa && kropp.pausa(); }
  }
  // huvudet lyser inte förrän man trycker på det (användaren: "ansiktet ska inte lysa rött förrän man trycker, tona ner det, gå att trycka bort"):
  // då en dämpad röd ton (nivå 3), ett nytt tryck på huvudet eller utanför tar bort den
  const riskZoner = () => RISKER.filter((r) => r.id !== 'huvud' || kUi.huvud).map((r) => r.id === 'huvud' ? { id: r.id, ton: r.ton, niva: 3, text: r.kort } : { id: r.id, ton: r.ton, text: r.kort });
  const ritaRyttarZoner = () => kropp && kropp.satZoner(kUi.vy === 'ont' ? (p().ont || []).map((id) => ({ id, niva: 5, text: (ONT.find((x) => x[0] === id) || [])[1] })) : riskZoner());
  // hästen monteras först när man byter till den (laddar modell/hast.bin)
  function monteraHast() {
    if (hast3) return hast3;
    const el = $('[data-hast3]'); if (!el || !window.UPHast) return null;
    hast3 = window.UPHast.montera(el, { zoner: HAST_ZON, farg: HASTAR[kUi.hast].farg, onVal: (id) => { if (kUi.avatar === 'hast') hlLogga(id); } });
    ritaHastZoner(); return hast3;
  }
  const hlRaknare = () => { const b = $('[data-hvy="logg"]'); if (b) { const n = hlOppna().length; b.innerHTML = 'Logg' + (n ? ` <b class="kr-antal">${n}</b>` : ''); } };
  const hlOppna = (i = kUi.hast) => (st.hlogg || []).filter((x) => x.hast === i && !x.klar);
  function ritaHastZoner() {
    if (!hast3) return;
    if (kUi.hvy === 'logg') { const per = {}; hlOppna().forEach((x) => { per[x.zon] = Math.max(per[x.zon] || 0, x.niva); });
      hast3.satZoner(Object.keys(per).map((id) => ({ id, ton: HL_NIVA[per[id]][1], text: (HAST_RISKER.find((r) => r.id === id) || {}).namn }))); }
    else hast3.satZoner(HAST_riskZoner());
  }
  // Kropp-listan (2026-12-04, användaren: "samma sak på hela sidan men rör inte bakgrunden, avatarerna och knapparna högst upp"):
  // rubrik med räknare, kort som fälls ut ett i taget (kUi.oppen) och en knapp som visar området på 3D-kroppen
  const TON_NAMN = { rod: 'Hög risk', gul: 'Vanligt', ok: 'Låg risk' };
  const TON_TEXT = { rod: 'Kan bli allvarligt – värt att förebygga', gul: 'Händer ofta men brukar gå över', ok: 'Ovanligt' };
  const extraTagg = (hur) => /du har ont/.test(hur) ? '<b class="k-du">Du</b>' : '';
  // smartare lista (användaren: "gör en annan smartare design"): grupperad efter risknivå i en glaspanel per nivå (iOS inset-grupp),
  // hög risk först, nivån som tre staplar per rad och "Du" där du har ont
  const kGrupper = (lista, rad) => ['rod', 'gul', 'ok'].map((ton) => { const l = lista.filter((x) => x.ton === ton); if (!l.length) return '';
    return `<section class="kort k-grupp" data-ton="${ton}"><header class="k-grupp-rub"><span class="k-niva"><i></i><i></i><i></i></span><div><b>${TON_NAMN[ton]}</b><small>${TON_TEXT[ton]}</small></div><em>${l.length}</em></header>${l.map((x) => rad(x, lista.indexOf(x))).join('')}</section>`; }).join('');
  const kRubrik = (t, lista) => { const n = (ton) => lista.filter((x) => x.ton === ton).length;
    return `<h2 class="gd-rubrik k-rubrik">${t}<span class="k-rakna">${['rod', 'gul', 'ok'].filter((x) => n(x)).map((x) => `<span data-ton="${x}"><i></i>${n(x)}</span>`).join('')}</span></h2>`; };
  const kKort = ({ id, ton, namn, hur, text, ovn, attr, visa, extra = '', ovnRubrik = 'Övning' }, n) => `<section class="k-kort" ${attr}="${id}" data-ton="${ton}" style="--n:${n}" ${kUi.oppen === id ? 'data-oppen' : ''}>
      <button type="button" class="k-huvud" data-kacc="${id}" aria-expanded="${kUi.oppen === id}"><span class="k-niva" aria-label="${TON_NAMN[ton] || ''}"><i></i><i></i><i></i></span><span><b>${namn}</b><small>${hur}</small></span><span class="k-ton">${extraTagg(hur)}</span><svg class="ik k-chev" aria-hidden="true"><use href="#i-pil"/></svg></button>
      <div class="k-mer"><div><p>${text}</p><div class="rk-ovn">${ik('bock')}<span><b>${ovnRubrik}:</b> ${ovn}</span></div>
        <div class="k-knappar"><button type="button" class="knapp-sek k-visa" ${visa}="${id}">${ik(visa === 'data-hrk' ? 'hast' : 'kropp')} Visa på ${visa === 'data-hrk' ? 'hästen' : 'kroppen'}</button>${extra}</div></div></div></section>`;
  const hastLista = () => {
    const h = HASTAR[kUi.hast];
    if (kUi.hvy === 'logg') {
      const l = (st.hlogg || []).filter((x) => x.hast === kUi.hast).sort((a, b) => (a.klar ? 1 : 0) - (b.klar ? 1 : 0) || b.dag.localeCompare(a.dag));
      const knapp = `<button type="button" class="knapp-prim hl-ny" data-g="hl-ny">${ik('plus')}Logga något på ${e(h.namn)}</button>`;
      if (!l.length) return `<h2 class="gd-rubrik k-rubrik">Logg · ${e(h.namn)}</h2><section class="kort tom hl-tom"><span class="hl-tom-ik">${ik('hast')}</span><h3>Inget loggat på ${e(h.namn)}</h3><p>Tryck på hästen där du ser eller känner något – svullnad, värme, ett sår. Då kan du följa det dag för dag och visa veterinären.</p>${knapp}</section>`;
      return `<h2 class="gd-rubrik k-rubrik">Logg · ${e(h.namn)}<span class="k-rakna"><span data-ton="gul"><i></i>${l.filter((x) => !x.klar).length} öppna</span></span></h2>` + knapp + l.map((x, n) => { const zon = HAST_RISKER.find((r) => r.id === x.zon) || {}; const typ = (HL_TYP.find((t) => t[0] === x.typ) || [])[1] || x.typ; const dagar = Math.round((new Date(idag()) - new Date(x.dag)) / 864e5);
        return `<section class="kort hl-post" data-ton="${HL_NIVA[x.niva][1]}" ${x.klar ? 'data-klar' : ''} style="--n:${n}" data-hlzon="${x.zon}"><div class="rk-topp"><i></i><div><h3>${e(zon.namn || x.zon)} · ${e(typ)}</h3>
          <small>${HL_NIVA[x.niva][0]} · ${dagar === 0 ? 'idag' : dagar === 1 ? 'igår' : dagar + ' dagar sedan'}${x.klar ? ' · läkt' : dagar >= 3 ? ' · <b>följ upp</b>' : ''}</small></div>
          <button type="button" class="hl-klar" data-hlklar="${x.id}" aria-pressed="${!!x.klar}">${ik('bock')}<span>${x.klar ? 'Läkt' : 'Markera läkt'}</span></button></div>${x.text ? `<p>${e(x.text)}</p>` : ''}</section>`; }).join('')
        + `<p class="not">Loggen sparas bara i den här telefonen (prototyp). Hälta, feber, kraftig svullnad eller ett djupt sår: ring veterinären.</p>`;
    }
    if (!HAST_RISKER.some((x) => x.id === kUi.oppen)) kUi.oppen = HAST_RISKER[0].id;
    return kRubrik('Vanliga besvär', HAST_RISKER) + kGrupper(HAST_RISKER, (r, n) => kKort({ ...r, attr: 'data-rkkort', visa: 'data-hrk', ovnRubrik: 'Daglig koll', extra: `<button type="button" class="knapp-prim k-logga" data-hllogga="${r.id}">${ik('plus')} Logga</button>` }, n)) + `<p class="not">Allmän bild av vanliga besvär hos ridhästar – ingen diagnos. Hälta, feber, kraftig svullnad eller ett djupt sår: ring veterinären.</p>`;
  };
  // byt mellan ryttaren och hästen: scenerna glider i varandra, bara den som syns ritas
  function bytAvatar(av) {
    if (av === kUi.avatar) return; kUi.avatar = av;
    const hj = $('.kropp-hjalte'); if (!hj) return;
    hj.dataset.avatar = av; $$('[data-avatar]', hj).forEach((b) => b.tagName === 'BUTTON' && b.setAttribute('aria-pressed', b.dataset.avatar === av));
    const lista = $('[data-risklista]'); lista.dataset.byter = '';
    setTimeout(() => { lista.innerHTML = av === 'hast' ? hastLista() : riskLista(kUi.vy); delete lista.dataset.byter; }, lugn ? 0 : 260);
    if (av === 'hast') { const h = monteraHast(); h && h.visa(); h && h.fortsatt(); setTimeout(() => kropp && kropp.pausa && kropp.pausa(), 800); }
    else { kropp && kropp.fortsatt && kropp.fortsatt(); kropp && kropp.skanna && kropp.skanna(1600); setTimeout(() => hast3 && hast3.pausa(), 800); }
  }
  function hlLogga(zon, hast = kUi.hast) {
    const h = HASTAR[hast], z = HAST_RISKER.find((r) => r.id === zon) || HAST_RISKER[0];
    hast3 && hast3.markera(z.id);
    oppnaArk(`Logga på ${e(h.namn)}`, `<div class="hl-ark" data-hlzonval="${z.id}">
      <div class="hl-zonrad"><span class="hk-bild">${window.UPStall.hastSvg(h, { dorr: false })}</span><div><small class="ogon">Var</small><div class="hl-zoner">${HAST_RISKER.map((r) => `<button type="button" data-hlzon2="${r.id}" aria-pressed="${r.id === z.id}">${r.namn}</button>`).join('')}</div></div></div>
      <small class="ogon">Vad ser eller känner du?</small><div class="hl-typer">${HL_TYP.map(([id, n], i) => `<button type="button" data-hltyp="${id}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
      <small class="ogon">Hur mycket?</small><div class="seg hl-niva" role="group">${HL_NIVA.map(([n, t], i) => `<button type="button" data-hlniva="${i}" data-ton="${t}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
      <textarea class="hl-text" data-hltext rows="2" placeholder="Anteckning, t.ex. vänster fram, varmt efter passet"></textarea>
      <button class="knapp-prim" type="button" data-g="hl-spara" data-hasti="${hast}">Spara i loggen ${ik('bock')}</button>
      <p class="not">Allmän logg för dig som sköter hästen – ingen bedömning. Hälta, feber eller kraftig svullnad: ring veterinären.</p></div>`);
  }
  const riskLista = (vy) => {
    const ont = p().ont || [];
    const lista = vy === 'ont' ? RISKER.filter((r) => ont.includes(r.id)) : RISKER;
    if (!lista.length) return `<h2 class="gd-rubrik k-rubrik">Där du har ont</h2><section class="kort tom hl-tom"><span class="hl-tom-ik">${ik('kropp')}</span><h3>Inget ont registrerat</h3><p>Bra! Ridsportens risker finns under den andra fliken.</p></section>`;
    if (!lista.some((x) => x.id === kUi.oppen)) kUi.oppen = lista[0].id;
    return kRubrik(vy === 'ont' ? 'Där du har ont' : 'Ridsportens risker', lista) + kGrupper(lista, (r, n) => kKort({ ...r, hur: r.hur + (ont.includes(r.id) ? ' · du har ont här' : ''), attr: 'data-rkkort', visa: 'data-rk' }, n)) + `<p class="not">Allmän bild av ridsportens skador – ingen diagnos. Vid huvudvärk, illamående eller yrsel efter ett fall: sök vård direkt (1177, vid akut fara 112).</p>`;
  };

  // topplistan: påhittade exempelryttare + du, som arkadens high score-lista med tre bokstäver (2026-12-04)
  const TOPP = [['Ella', 7420], ['Noah', 6880], ['Wilma', 6105], ['Alva', 5310], ['Liam', 4470], ['Saga', 3550]];
  const initialer = (n) => (String(n || 'Du').normalize('NFC').replace(/[^A-Za-zÅÄÖåäö]/g, '').toUpperCase() + 'XXX').slice(0, 3);
  const PX = (t, o) => window.UPHopp && window.UPHopp.pixel ? window.UPHopp.pixel(t, o) : `<span>${e(t)}</span>`;
  // placeringen räknas ur hela den sorterade listan (förut jämfördes nya arrayer med indexOf och alla utom du fick plats 0)
  const topplista = () => {
    const du = [initialer(p().namn), st.basta, true], alla = [...TOPP.map(([n, v]) => [initialer(n), v, false]), du].sort((a, b) => b[1] - a[1]);
    const FARG = ['#f6d98e', '#d9dcd3', '#e3a47a'];
    const rad = (x) => { const plats = alla.indexOf(x) + 1, f = x[2] ? '#dbb590' : FARG[plats - 1] || '#f6f4ef';
      return `<li ${x[2] ? 'data-du' : ''} ${plats <= 3 ? `data-pall="${plats}"` : ''} aria-label="${plats}: ${x[2] ? 'Du' : x[0]}, ${x[1]} poäng">${PX(plats + '.', { farg: f, alt: '' })}${PX(x[0], { farg: f, alt: '' })}<i aria-hidden="true"></i>${PX(String(x[1]).padStart(5, '0'), { farg: f, alt: '' })}</li>`; };
    const l = alla.slice(0, 7); if (!l.includes(du)) l[6] = du;
    return `<ol class="ha-topp">${l.map(rad).join('')}</ol>`;
  };
  const haStat = () => `<div class="ha-tal">${PX('POÄNG', { farg: '#a7d2ff', alt: '' })}${PX(String(st.poang).padStart(5, '0'), { farg: '#f6d98e', s: 3, alt: `${st.poang} poäng totalt` })}</div>
    <div class="ha-tal">${PX('REKORD', { farg: '#a7d2ff', alt: '' })}${PX(String(st.basta).padStart(5, '0'), { farg: '#dbb590', s: 3, alt: `Bästa runda ${st.basta} poäng` })}</div>
    <div class="ha-tal">${PX('RUNDOR', { farg: '#a7d2ff', alt: '' })}${PX(String(st.rundor || 0).padStart(2, '0'), { farg: '#f6f4ef', s: 3, alt: `${st.rundor || 0} rundor` })}</div>`;
  const haBel = () => { const sista = SPONSORER[SPONSORER.length - 1].grans;
    return `<div class="ha-rubrik">${PX('BELÖNINGAR', { farg: '#f6d98e', s: 3 })}<small>Exempel</small></div>
      <div class="ha-mat" style="--p:${Math.min(1, st.poang / sista)}" role="img" aria-label="${st.poang} av ${sista} poäng"><i></i>${SPONSORER.map((x) => `<b style="--x:${x.grans / sista}" ${st.poang >= x.grans ? 'data-klar' : ''}></b>`).join('')}</div>
      <ul class="ha-pris">${SPONSORER.map((x) => { const klar = st.poang >= x.grans; return `<li ${klar ? 'data-klar' : ''} style="--f:${x.farg}">
        <span class="ha-exempel">Exempel – inget riktigt erbjudande</span>
        ${x.logga ? `<span class="ha-logga"><img src="${x.logga}" alt="${e(x.namn)}" loading="lazy"></span>` : `<span class="ha-marke" aria-hidden="true">${PX(x.namn[0], { farg: '#ffffff', s: 3, alt: '' })}</span>`}
        <b>${e(x.namn)}</b><small>${e(x.rabatt)}</small>
        ${klar ? `<button type="button" class="ha-kod" data-kod="${x.kod}" aria-label="Kopiera exempelkoden ${x.kod}">${PX(x.kod, { farg: '#1a1420', kant: false, alt: '' })}</button>` : `<span class="ha-las">${ik('las')}${PX(x.grans + ' P', { farg: '#a7aba2', alt: `Låses upp vid ${x.grans} poäng` })}</span>`}</li>`; }).join('')}</ul>
      <p class="ha-not">Exempel på hur partnerbelöningar kan se ut – inga riktiga erbjudanden och koderna går inte att använda. Riktiga belöningar och villkor bestäms med partnerna.</p>`; };
  function vyHopp(s) {
    s.innerHTML = `<section class="hopp-hjalte ha-hjalte"><div class="ha-skylt"><span class="ha-lampor" aria-hidden="true"></span>${PX('ARENASPEL · KONCEPT', { farg: '#dbb590', alt: 'Arenaspel, koncept' })}
        <h1>${PX('VM I', { farg: '#a7d2ff', s: 3, alt: '' })}${PX('HOPPNING', { farg: '#f6d98e', s: 5, alt: 'VM i hoppning' })}</h1>
        <p>Tolv hinder i arenan. Tryck <b>Hoppa</b> när mätaren lyser guld – perfekt avsprång ger bonus, felfri runda 500 extra.</p></div>
      <div class="ha-stat" data-ha-stat>${haStat()}</div></section>
      <div class="hopp-spel ha-skarm" data-spel></div>
      <div class="kort-lista ha-lista">
      <section class="kort ha-kort beloning-kort" data-ha-bel style="margin:0">${haBel()}</section>
      <section class="kort ha-kort" data-topp><div class="ha-rubrik">${PX('TOPPLISTA', { farg: '#f6d98e', s: 3 })}<small>Bästa runda · exempelryttare</small></div>${topplista()}</section>
      <section class="kort ha-kort ha-reklam"><div class="ha-rubrik">${PX('ARENAN', { farg: '#a7d2ff', s: 3 })}<small>Reklamskyltarna</small></div>
        <p>Skyltarna runt banan visar partnerna till Sweden International Horse Show i pixelgrafik. De är arenareklam – inte kopplade till belöningarna eller koderna ovan.</p>
        <p class="ha-not">Koncept av Uperformance – inte en officiell app från SIHS eller Svenska Ridsportförbundet.</p></section></div>`;
    spel = window.UPHopp.montera($('[data-spel]', s), { sponsorer: SPONSORER, rekord: st.basta,
      reklam: SIHS.grupper.flatMap(([, l]) => l).map(([id, namn]) => ({ namn, src: id === 'svrf' ? 'partner/svrf/svrf-marke.svg' : `partner/sihs/${id}.png` })),
      huvudlogga: 'partner/sihs/sihs.png', onPoang: (poang, r) => {
      const fore = st.poang; st.poang += poang; st.basta = Math.max(st.basta, poang); st.rundor++; if (r && r.ren) st.felfri++;
      const nya = SPONSORER.filter((x) => fore < x.grans && st.poang >= x.grans); nya.forEach((x) => st.upplast.push(x.kod)); spara();
      if (nya.length) toast(`${ik('pokal')} Exempelbelöning upplåst: ${e(nya.map((x) => x.namn).join(', '))} – inget riktigt erbjudande`);
      uppdateraBeloning();
    }, onBeloning: () => $('[data-ha-bel]').scrollIntoView({ behavior: 'smooth' }) });
  }
  function uppdateraBeloning() { if (flik !== 'hopp') return; const b = $('[data-ha-bel]'); if (b) b.innerHTML = haBel(); const t = $('[data-topp] .ha-topp'); if (t) t.outerHTML = topplista(); const s = $('[data-ha-stat]'); if (s) s.innerHTML = haStat(); }

  // Screening som ridsportens testdag (2026-12-04, användaren: "bra design och ux och detaljer, verktyg, animeringar, ikoner och 3d, super anpassad för ridsporten"):
  // rapporten på 3D-ryttaren, stationerna som fälls ut, självtest hemma med tidtagning och efter ett fall med symtomkoll. Samma avsnittsväljare som Gården (gdFolj).
  let scSymtom = [], scOppen = 0;
  const scResultat = () => { const t = st.sjalvtest || {}; return SC_OMR.map((o) => {
    const egna = SJALVTEST.filter((x) => x.omr === o.id && t[x.id]); if (!egna.length) return { ...o, v: o.ex, egen: false };
    const v = egna.reduce((a, x) => a + Math.min(1, (x.sidor ? Math.min(t[x.id].h || 0, t[x.id].v || 0) : t[x.id].sek) / x.mal), 0) / egna.length; return { ...o, v, egen: true }; }); };
  const scTon = (v) => v >= .75 ? 'ok' : v >= .5 ? 'gul' : 'rod';
  function scRapport() {
    const res = scResultat(), ok = res.filter((x) => scTon(x.v) === 'ok').length, egna = res.some((x) => x.egen);
    return `<section class="kort gd-bred sc-rapport" data-scrapport><div class="sc-rap-topp">${ring(ok / res.length, 'sc-ring', 50, `<b>${ok}/${res.length}</b><small>gröna</small>`)}
        <div><small class="ogon">${egna ? 'Dina självtest + exempel' : 'Exempelrapport'}</small><h3>${ok === res.length ? 'Redo för säsongen' : ok >= 3 ? 'Bra grund – två saker att jobba med' : 'Börja med grunderna'}</h3><p>Tryck på ett område – det lyser på ryttaren.</p></div></div>
      <div class="sc-omr">${res.map((o) => `<button type="button" class="sc-o" data-scomr="${o.id}" data-ton="${scTon(o.v)}"><span>${o.namn}${o.egen ? ' <em>ditt test</em>' : ''}</span><i style="--v:${o.v.toFixed(2)}"></i><b>${Math.round(o.v * 100)}</b></button>`).join('')}</div>
      <div class="sc-skala"><span data-ton="ok">Grönt – fortsätt så</span><span data-ton="gul">Gult – övningar</span><span data-ton="rod">Rött – fysioterapeut</span></div></section>`;
  }
  const scStationer = () => STATIONER.map((x, i) => `<article class="kort sc-st" data-scst="${i}" ${i === scOppen ? 'data-oppen' : ''} style="--c:${x.c}">
      <button type="button" class="sc-st-huvud" data-scstation="${i}" aria-expanded="${i === scOppen}"><span class="vt-ik">${ik(x.ik)}</span><span class="sc-st-namn"><small>${x.tid} · station ${i + 1}</small><b>${x.namn}</b></span><svg class="ik sc-chev" aria-hidden="true"><use href="#i-pil"/></svg></button>
      <div class="sc-st-mer"><div><dl><dt>Så testar vi</dt><dd>${x.hur}</dd><dt>Varför för ryttaren</dt><dd>${x.varfor}</dd></dl></div></div></article>`).join('');
  // figurerna visar rörelsen: svajar på ett ben (mer med bindel), plankan andas längs den raka linjen, sidoplankan lyfter höften och byter sida
  const SC_FIG = {"ettben":"<g class=\"fa-svaj\"><circle cx=\"60\" cy=\"14\" r=\"6.5\"/><path d=\"M60 21v25M60 25l-12 9 6 10M60 25l12 9-6 10M60 46l-1 14v13\"/><g class=\"fa-kna\"><path d=\"M60 46l11 9-7 8\"/></g></g>","blund":"<g class=\"fa-svaj fa-mer\"><circle cx=\"60\" cy=\"14\" r=\"6.5\"/><path d=\"M60 21v25M60 25l-12 9 6 10M60 25l12 9-6 10M60 46l-1 14v13\"/><g class=\"fa-kna\"><path d=\"M60 46l11 9-7 8\"/></g><path class=\"fa-band\" d=\"M53 13h14M67 13l5 3M67 13l5-2\"/></g>","planka":"<path class=\"fa-linje\" d=\"M20 50L104 63\"/><circle cx=\"21\" cy=\"56\" r=\"6.5\"/><path d=\"M30 73H17M30 73V59\"/><path d=\"M28 59L64 64L102 71\"><animate attributeName=\"d\" dur=\"3.2s\" repeatCount=\"indefinite\" values=\"M28 59L64 64L102 71;M28 59L64 64L102 71;M28 59L64 70L102 71;M28 59L64 64L102 71\" keyTimes=\"0;.45;.75;1\"/></path><path d=\"M102 71l4 2\"/>","sido":"<g class=\"fa-vand\"><circle cx=\"25\" cy=\"51\" r=\"6.5\"/><path d=\"M34 73H24M34 73V58\"/><path d=\"M32 58L66 64L102 72\"><animate attributeName=\"d\" dur=\"3s\" repeatCount=\"indefinite\" values=\"M32 58L66 71L102 72;M32 58L66 64L102 72;M32 58L66 64L102 72;M32 58L66 71L102 72\" keyTimes=\"0;.25;.8;1\"/></path><path d=\"M40 59l9-8 6 9\"><animate attributeName=\"d\" dur=\"3s\" repeatCount=\"indefinite\" values=\"M40 60l9-6 6 12;M40 59l9-8 6 9;M40 59l9-8 6 9;M40 60l9-6 6 12\" keyTimes=\"0;.25;.8;1\"/></path></g>"};
  const scSjalv = () => { const t = st.sjalvtest || {}; return SJALVTEST.map((x) => { const r = t[x.id], v = r ? (x.sidor ? `H ${r.h || 0} · V ${r.v || 0} s` : `${r.sek} s`) : null;
    const p = r ? Math.min(1, (x.sidor ? Math.min(r.h || 0, r.v || 0) : r.sek) / x.mal) : 0;
    return `<button type="button" class="kort sc-test" data-sjalvtest="${x.id}" data-fig="${x.id}" style="--c:${x.c};--mal:${x.mal}"><span class="sc-test-omr">Testar ${x.omr === 'balans' ? 'balansen' : 'bålen'}</span>
      <span class="sc-fig" aria-hidden="true"><svg viewBox="10 4 100 74">${SC_FIG[x.id]}<path class="fa-golv" d="M8 74h104"/></svg><span class="sc-fig-tid"><i></i><em>${x.sidor ? '<b class="fa-h">Höger</b><b class="fa-v">Vänster</b>' : `${x.mal} s`}</em></span></span><b>${x.namn}</b><small>${x.under} · mål ${x.mal} s</small>
      <span class="sc-test-v">${v ? `Bäst: ${v}` : 'Inte gjort än'}</span><span class="sc-test-start">${ik('tid')} ${v ? 'Testa igen' : 'Starta'}</span></button>`; }).join(''); };
  const scSymtomHtml = () => `<ul class="sc-symtom">${SYMTOM.map((t, i) => `<li><button type="button" data-symtom="${i}" aria-pressed="${scSymtom.includes(i)}"><i>${ik('bock')}</i>${t}</button></li>`).join('')}</ul>
      <div class="sc-svar" data-ton="${scSymtom.length ? 'rod' : 'ok'}">${scSymtom.length ? `${ik('skold')}<div><b>Sitt inte upp i dag</b>Ring 1177 för råd. Vid medvetslöshet, kramper, upprepade kräkningar eller om det blir värre: ring 112.</div>` : `${ik('bock')}<div><b>Inga symtom ikryssade</b>Symtom kan komma timmar senare – känn efter igen i kväll och i morgon.</div>`}</div>`;
  function vyScreening(s) {
    s.innerHTML = `<section class="sc-hjalte sc-fokus"><small class="ogon">Screening · koncept</small><h1>Ryttarscreening</h1><p>Sex stationer på en förmiddag – inför säsongen och efter ett fall.</p>
        <div class="sc-scen"><div class="sc-3d" data-sc-kropp></div>${(() => { const res = scResultat(), ok = res.filter((x) => scTon(x.v) === 'ok').length, sv = res.reduce((a, x) => x.v < a.v ? x : a), t = SJALVTEST.find((x) => x.omr === sv.id);
          return `<div class="sc-lage">${ring(ok / res.length, 'sc-lage-ring', 50, `<b>${ok}/${res.length}</b><small>gröna</small>`)}<div><small>${res.some((x) => x.egen) ? 'Ditt läge' : 'Ditt läge · exempel'}</small><b>Jobba på: ${sv.namn.toLowerCase()}</b><span>${Math.round(sv.v * 100)} % av målet – ${t ? `testa ${t.namn.toLowerCase()} hemma` : 'se stationen'}</span></div>
            ${t ? `<button type="button" class="sc-lage-knapp" data-sjalvtest="${t.id}" aria-label="Starta ${t.namn}">${ik('tid')}</button>` : `<button type="button" class="sc-lage-knapp" data-gdtill="stationer" aria-label="Visa stationerna">${ik('pil')}</button>`}</div>`; })()}
        </div><div class="sc-piller sc-piller-en"><span>${ik('kal')} Exempel: lör 09:00</span><i></i><span>${ik('plats')} Ridskolan</span><i></i><span>${ik('tid')} 90 min</span></div>
        <div class="sc-cta"><button type="button" class="knapp-prim" data-g="sc-anmal">${ik('kal')} Anmäl intresse</button><button type="button" class="knapp-sek" data-gdtill="sjalvtest">${ik('balans')} Testa hemma</button></div></section>
      <nav class="gd-nav" aria-label="Gå till avsnitt"><div class="seg gd-seg" role="group">${[['rapport', 'Rapport'], ['stationer', 'Stationer'], ['sjalvtest', 'Självtest'], ['fall', 'Efter fall']].map(([id, t], i) => `<button type="button" data-gdtill="${id}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></nav>
      <div class="gdv">
        <section class="gd-sek" data-gdsek="rapport" aria-labelledby="sc-h-rap"><h2 class="gd-rubrik" id="sc-h-rap">Din rapport <small>automatiskt efter testet</small></h2><div class="gd-grid">${scRapport()}</div></section>
        <section class="gd-sek" data-gdsek="stationer" aria-labelledby="sc-h-st"><h2 class="gd-rubrik" id="sc-h-st">Sex stationer <small>90 min</small></h2><div class="sc-stationer">${scStationer()}</div></section>
        <section class="gd-sek" data-gdsek="sjalvtest" aria-labelledby="sc-h-sj"><h2 class="gd-rubrik" id="sc-h-sj">Självtest hemma <small>2 min</small></h2><ol class="kort sc-sa"><li><i>1</i>Välj ett test</li><li><i>2</i>Tryck Starta och håll positionen</li><li><i>3</i>Tryck Stopp när du tappar den – bästa tiden hamnar i rapporten</li></ol><div class="sc-tester" data-sctester>${scSjalv()}</div>
          <p class="not">Målen är appens tumregler – inte normvärden. Resultaten syns i rapporten.</p></section>
        <section class="gd-sek" data-gdsek="fall" aria-labelledby="sc-h-fall"><h2 class="gd-rubrik" id="sc-h-fall">Efter ett fall</h2>
          <div class="gd-grid"><section class="kort larm gd-bred"><small class="ogon">Hjärnskakning – ta det på allvar</small><h3>Har du något av det här?</h3><div data-scsymtom>${scSymtomHtml()}</div>
            <div class="larm-knappar"><a class="knapp-sek" href="tel:1177">Ring 1177</a><a class="knapp-sek larm-112" href="tel:112">Akut: 112</a></div></section>
          <section class="kort gd-bred"><small class="ogon">Tillbaka i sadeln</small><h3>Ett steg per dygn utan symtom</h3><ol class="sc-trappa">${ATERGANG.map(([t, u], i) => `<li style="--i:${i}"><i>${i + 1}</i><div><b>${t}</b><small>${u}</small></div></li>`).join('')}</ol>
            <p class="not">Kommer symtomen tillbaka: gå ett steg tillbaka. Din vårdkontakt avgör – appen är en remiss vidare, inte en läkare.</p></section></div>
          <p class="not">Symtomen sparas inte – de finns bara medan sidan är öppen.</p></section>
      </div>`;
    const stl = $('.sc-stationer', s); requestAnimationFrame(() => stl && stl.style.setProperty('--sc-h', (stl.offsetHeight - 60) + 'px')); // ljuspunkten vandrar hela linjen
    gdFolj(s); $$('.sc-hjalte [data-gdtill]', s).forEach((b) => b.addEventListener('click', () => $(`.gd-nav [data-gdtill="${b.dataset.gdtill}"]`, s).click()));
    kropp = window.UPKropp.montera($('[data-sc-kropp]', s), { lage: 'motionar', kropp: p().kon === 'kvinna' ? 'kvinna' : 'man', interaktiv: true, autoVrid: true, etiketter: true, tillbehor: 'ryttare' });
    scZoner();
    kropp.onVal && kropp.onVal((id) => { const o = SC_OMR.find((x) => x.zoner.includes(id)); if (o) scMarkera(o.id); });
  }
  const scZoner = () => kropp && kropp.satZoner(scResultat().flatMap((o) => o.zoner.map((id) => ({ id, ton: scTon(o.v), text: o.namn }))));
  function scMarkera(id) { $$('[data-scomr]').forEach((b) => b.toggleAttribute('data-vald', b.dataset.scomr === id)); const o = SC_OMR.find((x) => x.id === id); if (o && kropp) kropp.markera(o.zoner[0]); }
  let stUr = null;
  function sjalvtest(id) {
    const x = SJALVTEST.find((y) => y.id === id); let sida = 'h', sek = 0, gar = false;
    const inne = () => `<p class="sc-hur">${x.hur}</p>${x.sidor ? `<div class="seg" role="group" style="justify-self:center">${[['h', 'Höger'], ['v', 'Vänster']].map(([k, t]) => `<button type="button" data-stsida="${k}" aria-pressed="${k === sida}">${t}</button>`).join('')}</div>` : ''}
      <div style="justify-self:center">${ring(0, 'vt-ring st-ring', 52, `<b data-st-tid>0</b><small>av ${x.mal} s</small>`)}</div>
      <div class="vt-knappar"><button type="button" class="knapp-prim" data-g="st-start">${ik('tid')} Starta</button></div><p class="not">Appens mål ${x.mal} s – en tumregel, inget normvärde.</p>`;
    oppnaArk(x.namn + ' · ' + x.under, inne(), (a) => { a.style.setProperty('--c', x.c);
      a.addEventListener('click', (ev) => {
        const sb = ev.target.closest('[data-stsida]'); if (sb && !gar) { sida = sb.dataset.stsida; $$('[data-stsida]', a).forEach((b) => b.setAttribute('aria-pressed', b === sb)); return; }
        const k = ev.target.closest('[data-g="st-start"]'); if (!k) return; ev.stopPropagation();
        if (!gar) { gar = true; sek = 0; k.innerHTML = `${ik('bock')} Stopp`; navigator.vibrate && navigator.vibrate(20);
          const t0 = Date.now(); clearInterval(vtTimer); vtTimer = setInterval(() => { sek = Math.floor((Date.now() - t0) / 1000); const r = $('.st-ring', a); if (!r) return clearInterval(vtTimer);
            r.style.setProperty('--p', Math.min(1, sek / x.mal)); $('[data-st-tid]', a).textContent = sek; if (sek === x.mal) { r.setAttribute('data-klar', ''); navigator.vibrate && navigator.vibrate([30, 60, 30]); } }, 200); }
        else { gar = false; clearInterval(vtTimer); k.innerHTML = `${ik('tid')} Igen`; const t = (st.sjalvtest = st.sjalvtest || {}), f = t[id] || {};
          if (x.sidor) { f[sida] = Math.max(f[sida] || 0, sek); f.dag = idag(); t[id] = f; } else if (!f.sek || sek > f.sek) t[id] = { sek, dag: idag() };
          spara(); toast(`${ik('bock')} ${sek} s${x.sidor ? (sida === 'h' ? ' höger' : ' vänster') : ''} sparat${sek >= x.mal ? ' – målet nått!' : ''}`);
          const tv = $('[data-sctester]'); if (tv) tv.innerHTML = scSjalv(); const rp = $('[data-scrapport]'); if (rp) { const n = document.createElement('div'); n.innerHTML = scRapport(); const k3 = $('[data-sc-kropp]', rp); rp.replaceWith(n.firstElementChild); scZoner(); } }
      }); });
  }

  // Jag som ryttarens profil (2026-12-04, användaren: "mer super unikt, smart, verktyg, snygg design, iOS, synkar med resten av appen"):
  // samma avsnittsväljare, hästkort och verktygsrutnät som Gården; veckomålet ringar in avataren; varje tal leder till sin flik; inställningar som iOS-reglage.
  const JAG_INST = [['ck', 'Påminn om incheckningen', 'hjarta', '#4f7f8c'], ['hjalm', 'Påminn om hjälmen', 'skold', '#e39b72'], ['vibra', 'Vibration i spelet', 'hopp', '#6d919b']];
  function jagUtm() {
    const ck = Object.keys(st.ck).length, egna = st.pass.filter((x) => !x.exempel).length, sj = Object.keys(st.sjalvtest || {}).length, sak = st.sakDag === idag() && (st.sak || []).length === SAK.length;
    return [['Första rundan', 'hopp', '#6d919b', st.rundor >= 1, 'Rid en runda i VM'], ['Felfri runda', 'pokal', '#e0b45a', st.felfri >= 1, 'Tolv hinder utan fel'], ['Incheckad', 'hjarta', '#4f7f8c', ck >= 1, 'Checka in en dag'],
      ['Loggat pass', 'kal', '#2f6270', egna >= 1, 'Logga ett eget pass'], ['Självtestad', 'balans', '#8f7cc4', sj >= 1, 'Gör ett självtest'], ['Säker start', 'skold', '#d4675c', sak, 'Bocka av säkerheten']];
  }
  function vyJag(s) {
    const pr = p(), alder = new Date().getFullYear() - pr.fodd, ck = Object.keys(st.ck).length, mal = st.malMin || 180, vecka = veckaMin(), utm = jagUtm(), klara = utm.filter((x) => x[3]).length;
    const sedan = pr.skapad ? new Date(pr.skapad).toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' }) : 'i dag';
    const inst = st.inst || {};
    // Ryttarpasset (2026-12-04, användaren: "snyggare, smartare och mer hästsport"): hjälten som en licens i glas – förbundets märke, gren,
    // avataren i en rosett (ringen = veckomålet), nästa steg i klartext och tre tal som leder vidare (hästarna, märkena, veckan)
    const kvar = Math.max(0, mal - vecka), gren = e(pr.gren || 'Ridsport');
    s.innerHTML = `<section class="jag-hjalte jag-pass"><div class="jp-kort"><i class="jp-glans" aria-hidden="true"></i>
        <div class="jp-topp"><span class="jp-marke">${hastsko()}</span><span class="jp-titel"><b>Ryttarpass</b><small>Uperformance × Ridsport · koncept</small></span><span class="jp-gren">${ik('hopp')}${gren}</span></div>
        <div class="jp-mitt"><span class="jp-rosett"><i class="jp-band jp-band-v" aria-hidden="true"></i><i class="jp-band jp-band-h" aria-hidden="true"></i><span class="jag-av" style="--p:${Math.min(1, vecka / mal).toFixed(3)}">${ring(Math.min(1, vecka / mal), 'jag-av-ring', 54, '')}<span class="avatar">${e(pr.namn[0] || 'A')}</span>${vecka >= mal ? `<i class="jag-av-bock">${ik('bock')}</i>` : ''}</span></span>
          <div class="jp-namn"><h1>${e(pr.namn)}</h1><p>${pr.niva === 'tavling' ? 'Tävling' : 'Fritid'} · ${alder} år · sedan ${sedan}</p>
            <span class="jp-nasta" data-klar="${vecka >= mal}">${ik(vecka >= mal ? 'bock' : 'tid')}${vecka >= mal ? 'Veckomålet är klart – snyggt ridet' : `${kvar} min kvar till veckomålet`}</span></div></div>
        <div class="jp-tal"><button type="button" data-jptill="hastar"><span class="jp-hastar">${HASTAR.slice(0, 3).map((h) => `<span class="hk-bild" style="--hf:${PALS[h.farg] || '#8a6a4a'}">${window.UPStall.hastSvg(h, { dorr: false })}</span>`).join('')}</span><b>${HASTAR.slice(0, 3).length}</b><small>hästar</small></button>
          <button type="button" data-jptill="oversikt"><span class="jp-ik">${ik('pokal')}</span><b>${klara}<em>/${utm.length}</em></b><small>märken</small></button>
          <button type="button" data-g="till-stall"><span class="jp-ik">${ik('kal')}</span><b>${vecka}<em> min</em></b><small>i sadeln · 7 d</small></button></div>
      </div></section>
      <nav class="gd-nav" aria-label="Gå till avsnitt"><div class="seg gd-seg" role="group">${[['oversikt', 'Översikt'], ['hastar', 'Hästar'], ['verktyg', 'Verktyg'], ['inst', 'Appen']].map(([id, t], i) => `<button type="button" data-gdtill="${id}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></nav>
      <div class="gdv">
        <section class="gd-sek" data-gdsek="oversikt" aria-labelledby="jag-h-ov"><h2 class="gd-rubrik" id="jag-h-ov">Din vecka <small>${vecka} av ${mal} min</small></h2>
          <div class="gd-grid">
            <section class="kort gd-bred jag-mal"><div class="jag-mal-topp"><div><small class="ogon">Veckomål i sadeln</small><b class="gd-tal">${vecka}<small> / ${mal} min</small></b></div><span class="jag-mal-pct">${Math.round(Math.min(1, vecka / mal) * 100)} %</span></div>
              <span class="jag-mal-mat"><i style="--p:${Math.min(1, vecka / mal).toFixed(3)}"></i></span>
              <div class="seg jag-mal-val" role="group" aria-label="Veckomål">${[120, 180, 240, 300].map((m) => `<button type="button" data-malmin="${m}" aria-pressed="${m === mal}">${m} min</button>`).join('')}</div></section>
            ${[['till-stall', 'I sadeln', veckaMin() + '<small> min</small>', 'Senaste 7 dagarna', 'kal', '#2f6270'], ['till-hopp', 'VM-poäng', st.poang + '<small> p</small>', `${st.upplast.length}/${SPONSORER.length} koder`, 'pokal', '#e0b45a'],
              ['checkin', 'Incheckningar', ck + '<small> dagar</small>', 'Dagens form', 'hjarta', '#4f7f8c'], ['till-screening', 'Självtest', Object.keys(st.sjalvtest || {}).length + '<small> / ' + SJALVTEST.length + '</small>', 'Balans och bål', 'balans', '#8f7cc4']]
              .map(([g, t, v, u, i, c], n) => `<button type="button" class="kort jag-tal" data-g="${g}" style="--c:${c};--i:${n}"><span class="vt-ik">${ik(i)}</span><small class="ogon">${t}</small><b class="gd-tal">${v}</b><span class="gd-sub">${u}</span></button>`).join('')}
            <section class="kort gd-bred"><small class="ogon">Märken · ${klara} av ${utm.length}</small><div class="jag-utm">${utm.map(([t, i, c, k, u], n) => `<div class="jag-m" ${k ? 'data-klar' : ''} style="--c:${c};--i:${n}"><span>${ik(k ? i : 'las')}</span><b>${t}</b><small>${k ? 'Upplåst' : u}</small></div>`).join('')}</div></section>
          </div></section>
        <section class="gd-sek" data-gdsek="hastar" aria-labelledby="jag-h-h"><h2 class="gd-rubrik" id="jag-h-h">Mina hästar <small>exempel</small></h2><div class="gd-hastar">${HASTAR.slice(0, 3).map(hastRuta).join('')}</div></section>
        <section class="gd-sek" data-gdsek="verktyg" aria-labelledby="jag-h-vt"><h2 class="gd-rubrik" id="jag-h-vt">Verktyg
          <span class="seg gd-grupp" role="group" aria-label="Verktyg för">${[['dig', 'För dig'], ['hast', 'För hästen']].map(([g, t]) => `<button type="button" data-gdgrupp="${g}" aria-pressed="${g === gdGrupp}">${t}</button>`).join('')}</span></h2>
          <div class="gd-verktyg" data-gdverktyg>${gdVerktyg()}</div></section>
        <section class="gd-sek" data-gdsek="inst" aria-labelledby="jag-h-in"><h2 class="gd-rubrik" id="jag-h-in">Inställningar</h2>
          <section class="kort"><ul class="jag-lista">${JAG_INST.map(([k, t, i, c]) => `<li><span class="vt-ik" style="--c:${c}">${ik(i)}</span><span>${t}</span><button type="button" class="jag-brytare" role="switch" data-jaginst="${k}" aria-checked="${!!inst[k]}" aria-label="${t}"><i></i></button></li>`).join('')}</ul></section>
          <section class="kort"><ul class="jag-lista">${[['inst', 'Apple Hälsa', 'hjarta', '#d4675c', 'Nästa version'], ['jag-data', 'Vem ser mina data?', 'las', '#4f7f8c', 'Bara du'], ['nollstall', 'Börja om med ny profil', 'bak', '#8e8ea0', '']]
            .map(([g, t, i, c, u]) => `<li><button type="button" data-g="${g}"><span class="vt-ik" style="--c:${c}">${ik(i)}</span><span>${t}</span><small>${u}</small>${ik('pil', 'pil')}</button></li>`).join('')}</ul></section>
</section>
      </div>`;
    gdFolj(s); $$('.jp-tal [data-jptill]', s).forEach((b) => b.addEventListener('click', () => $(`.gd-nav [data-gdtill="${b.dataset.jptill}"]`, s).click()));
  }

  // ---- arket (iOS-blad) ----
  function oppnaArk(titel, html, efter) {
    stangArk(true);
    const sl = document.createElement('div'); sl.className = 'ark-sloja'; sl.dataset.g = 'ark-stang';
    const a = document.createElement('section'); a.className = 'ark'; a.setAttribute('role', 'dialog'); a.setAttribute('aria-label', titel);
    a.innerHTML = `<i class="ark-grepp"></i><div class="ark-topp"><h2>${titel}</h2><button class="ik-knapp" type="button" data-g="ark-stang" aria-label="Stäng">${ik('x')}</button></div><div class="ark-inne">${html}</div>`;
    app.append(sl, a); [...a.querySelector('.ark-inne').children].forEach((c, n) => c.style.setProperty('--n', n));
    let y0 = null; a.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.ark-topp, .ark-grepp')) y0 = ev.clientY; });
    a.addEventListener('pointerup', (ev) => { if (y0 != null && ev.clientY - y0 > 60) stangArk(); y0 = null; });
    efter && efter(a);
  }
  function stangArk(direkt) {
    clearInterval(vtTimer); vtTimer = null;
    const a = $('.ark'), sl = $('.ark-sloja'); if (!a) return;
    if (direkt || lugn) { a.remove(); sl && sl.remove(); return; }
    a.dataset.stanger = ''; sl && (sl.dataset.stanger = ''); setTimeout(() => { a.remove(); sl && sl.remove(); }, 340);
  }

  function checkin() {
    const c = st.ck[idag()] || { somn: 7, energi: 6, ont: (p().ont || []).length ? 3 : 1 };
    const rad = (id, namn, min, max, v, enhet, c2, ett, tva) => `<div class="ck-rad" style="--c:${c2}"><label>${namn}<b data-ckv="${id}">${v}${enhet}</b></label><input type="range" min="${min}" max="${max}" value="${v}" data-ck="${id}" data-enhet="${enhet}"><div class="ck-skala"><span>${ett}</span><span>${tva}</span></div></div>`;
    oppnaArk('Dagens incheckning', `${rad('somn', 'Sömn i natt', 3, 10, c.somn, ' h', '#6d919b', '3 h', '10 h')}${rad('energi', 'Energi', 1, 10, c.energi, '/10', '#4f7f8c', 'Slut', 'Full fart')}${rad('ont', 'Ont någonstans', 0, 10, c.ont, '/10', '#d4675c', 'Inget', 'Mycket')}
      <button class="knapp-prim" type="button" data-g="ck-spara">Spara ${ik('bock')}</button><p class="not">Talet räknas fram i appen av sömn, energi och ont – ingen bedömning från vården.</p>`);
  }

  // ---- verktygen ----
  function verktyg(id) {
    const v = VERKTYG.find((x) => x.id === id); if (!v) return;
    const vrapp = (html) => { oppnaArk(v.namn, html, (a) => a.style.setProperty('--c', v.c)); if (id === 'vatska') vatskaUppdatera(); if (id === 'tacke') tackeUppdatera(); };
    if (id === 'sits') { vrapp(`<div class="seg sits-seg" role="group">${[['vanster', 'Vänster'], ['bak', 'Bakifrån'], ['hoger', 'Höger']].map(([k, t]) => `<button type="button" data-sitsvy="${k}" aria-pressed="${k === sitsVy}">${t}</button>`).join('')}</div><div data-sits>${sitsInne(sitsVy)}</div><p class="not">Koncept: i den riktiga appen filmar en kompis dig när du rider och appen mäter vinklarna. Värdena och snittet är exempel – ingen riktig videoanalys i prototypen. Målzonerna är allmänna riktvärden.</p>`); }
    else if (id === 'dagbok') vrapp(dbInne());
    else if (id === 'bana') vrapp(banaInne());
    else if (id === 'stretch') {
      vrapp(`<div class="vt-stor" style="--c:${v.c}">${ring(0, 'vt-ring', 52, '<b data-vt-tid>30</b><small data-vt-ovn>Redo?</small>')}<div class="vt-knappar"><button class="knapp-prim" type="button" data-g="vt-start" data-lista="stretch">${ik('pil')} Starta</button></div></div>
        <ol class="ovn-lista">${STRETCH.map(([n, u], i) => `<li data-ovn="${i}"><i>${i + 1}</i><div><b>${n}</b><small>${u}</small></div><em>30 s</em></li>`).join('')}</ol><p class="not">Efter passet när kroppen är varm. Stretcha lugnt, aldrig till smärta – allmänt råd.</p>`);
    } else if (id === 'puls') { vrapp(pulsInne()); }
    else if (id === 'intervall') { vrapp(intervallInne()); }
    else if (id === 'vatska') { vrapp(vatskaInne()); }
    else if (id === 'tacke') { vrapp(tackeInne()); }
    else if (id === 'hovslag') { vrapp(hovInne()); }
    else if (id === 'uppvarm') {
      vrapp(`<div class="vt-stor" style="--c:${v.c}">${ring(0, 'vt-ring', 52, '<b data-vt-tid>30</b><small data-vt-ovn>Redo?</small>')}<div class="vt-knappar"><button class="knapp-prim" type="button" data-g="vt-start">${ik('pil')} Starta</button></div></div>
        <ol class="ovn-lista">${UPPVARM.map(([n, u], i) => `<li data-ovn="${i}"><i>${i + 1}</i><div><b>${n}</b><small>${u}</small></div><em>30 s</em></li>`).join('')}</ol><p class="not">Värm upp din egen kropp innan du sitter upp – allmänt råd.</p>`);
    } else if (id === 'andning') {
      vrapp(`<div class="vt-stor"><div class="andning"><i class="ring2"></i><i class="cirkel"></i><b data-and>Tryck start</b></div><p data-and-rad>Andas in 4 s · håll 4 s · ut 4 s · håll 4 s. Fyra varv.</p>
        <div class="vt-knappar"><button class="knapp-prim" type="button" data-g="and-start" style="background:linear-gradient(180deg,#86b4d6,#4f7f8c);box-shadow:0 12px 26px -12px rgba(106,159,196,.8)">Starta</button></div></div>`);
    } else if (id === 'lyft') {
      vrapp(`<div class="vt-stor" style="--c:${v.c}"><div class="hink-vy" data-hinkar>${hinkSvg(8)}${hinkSvg(8)}</div>
        <div class="vt-rad"><label>Vänster hink <b data-lv="v">8 l</b></label><input type="range" min="0" max="15" value="8" data-lyft="v"></div>
        <div class="vt-rad"><label>Höger hink <b data-lv="h">8 l</b></label><input type="range" min="0" max="15" value="8" data-lyft="h"></div>
        <div class="vt-tal"><div><b data-lt="tot">16 kg</b><small>totalt</small></div><div><b data-lt="diff">0 kg</b><small>skillnad</small></div></div>
        <div class="vt-svar" data-lsvar></div></div><p class="not">En liter vatten väger ungefär ett kilo. Gränserna är tumregler från appen, inte ett medicinskt råd.</p>`);
      lyftUppdatera();
    } else if (id === 'pass') {
      vrapp(`<div class="vecka" data-vecka>${veckoStaplar()}</div>
        <div class="ck-rad" style="--c:#6d919b"><label>Nytt pass</label><div class="gren-val" data-passtyp>${PASSTYPER.map(([t, c], i) => `<button type="button" data-ptyp="${t}" style="--c:${c}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
          <label style="margin-top:6px">Längd <b data-pmin>45 min</b></label><input type="range" min="10" max="120" step="5" value="45" data-pass-min>
          <button class="knapp-prim" type="button" data-g="pass-spara" style="margin-top:6px">Logga passet</button></div>
        <ul class="logg-lista" data-plista>${passLista()}</ul><p class="not">Pass märkta exempel är påhittade så att veckan inte står tom.</p>`);
    } else if (id === 'hjalm') {
      vrapp(`<div class="vt-stor" style="--c:${v.c}"><span class="vt-ik" style="--c:${v.c};width:64px;height:64px;border-radius:20px">${ik('skold')}</span>
        <div class="vt-rad"><label>Köpte hjälmen <b data-hjalm-ar>${st.hjalm.ar}</b></label><input type="range" min="2010" max="${new Date().getFullYear()}" value="${st.hjalm.ar}" data-hjalm></div>
        <div class="vt-rad"><label>Har du ramlat med den?</label><div class="seg" role="group"><button type="button" data-hfall="0" aria-pressed="${!st.hjalm.fall}">Nej</button><button type="button" data-hfall="1" aria-pressed="${st.hjalm.fall}">Ja</button></div></div>
        <div class="vt-svar" data-hsvar></div></div><p class="not">Allmänt råd. Följ alltid tillverkarens anvisningar för din hjälm.</p>`);
      hjalmUppdatera();
    } else if (id === 'tavling') {
      vrapp(`<div class="ck-rad"><ul class="bock" style="margin:0">${TAVLING.map((t, i) => `<li data-tv="${i}" ${st.tavling.includes(i) ? 'data-klar' : ''}><i></i><span>${t}</span></li>`).join('')}</ul>
        <div class="bock-mat" data-tvmat><i style="--p:${st.tavling.length / TAVLING.length}"></i>${st.tavling.length}/${TAVLING.length}</div></div>
        <button class="knapp-sek" type="button" data-vt="andning">${ik('hjarta')} Andas före start</button>`);
    }
  }
  const hinkSvg = (l) => `<svg viewBox="0 0 84 110" aria-hidden="true"><path d="M14 30 Q42 -6 70 30" fill="none" stroke="#9aa3b5" stroke-width="3"/><path d="M10 32h64l-7 70H17z" fill="#e8eefb" stroke="#8fc9e8" stroke-width="3" stroke-linejoin="round"/>
    <g clip-path="inset(0)"><path class="vatten" style="--v:${l / 15}" d="M13 40h58l-6 60H19z" fill="#8fc9e8" opacity=".75"/></g><path d="M10 32h64" stroke="#6f9fc8" stroke-width="4" stroke-linecap="round"/></svg>`;
  function lyftUppdatera() {
    const v = +($('[data-lyft="v"]')?.value || 0), h = +($('[data-lyft="h"]')?.value || 0), tot = v + h, diff = Math.abs(v - h);
    $('[data-lv="v"]').textContent = v + ' l'; $('[data-lv="h"]').textContent = h + ' l';
    $$('[data-hinkar] .vatten').forEach((x, i) => x.style.setProperty('--v', (i ? h : v) / 15));
    $('[data-lt="tot"]').textContent = tot + ' kg'; $('[data-lt="diff"]').textContent = diff + ' kg';
    const s = $('[data-lsvar]'); let ton = 'ok', t = '<b>Bra balans.</b> Rak rygg, armarna raka och nära kroppen.';
    if (tot > 20) { ton = 'rod'; t = '<b>Tungt.</b> Gå två vändor i stället – ryggen tackar dig.'; } else if (diff > 3) { ton = 'gul'; t = '<b>Ojämnt.</b> Fördela vattnet lika i båda hinkarna.'; }
    s.dataset.ton = ton; s.innerHTML = t;
  }
  function hjalmUppdatera() {
    const ar = st.hjalm.ar, alder = new Date().getFullYear() - ar, s = $('[data-hsvar]'); $('[data-hjalm-ar]').textContent = ar;
    if (st.hjalm.fall) { s.dataset.ton = 'rod'; s.innerHTML = '<b>Byt hjälmen.</b> En hjälm som tagit emot ett fall kan vara skadad inuti även om den ser hel ut.'; }
    else { s.dataset.ton = alder >= 5 ? 'gul' : 'ok'; s.innerHTML = `<b>${alder} år gammal.</b> ${alder >= 5 ? 'Kolla tillverkarens råd om när den ska bytas.' : 'Ser bra ut – kolla spännen och passform före varje pass.'}`; }
  }
  const DAGAR = ['sön', 'mån', 'tis', 'ons', 'tor', 'fre', 'lör'];
  function veckoStaplar() {
    const d = new Date(), dagar = [];
    for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); const k = x.toISOString().slice(0, 10); dagar.push([DAGAR[x.getDay()], st.pass.filter((y) => y.dag === k).reduce((a, y) => a + y.min, 0), i === 0]); }
    const max = Math.max(60, ...dagar.map((x) => x[1]));
    return dagar.map(([n, m, i], k) => `<div ${i ? 'data-idag' : ''}><i style="--h:${m / max};--n:${k}"></i>${n}</div>`).join('');
  }
  const passLista = () => [...st.pass].sort((a, b) => b.dag.localeCompare(a.dag)).slice(0, 6).map((x) => { const c = (PASSTYPER.find((y) => y[0] === x.typ) || [0, '#6d919b'])[1];
    return `<li><span class="vt-ik" style="--c:${c}">${ik('hopp')}</span><div><b>${e(x.typ)}</b><small>${new Date(x.dag).toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'short' })}${x.exempel ? ' · exempel' : ''}</small></div><b>${x.min} min</b></li>`; }).join('');

  function uppvarmStart(LISTA = UPPVARM) {
    clearInterval(vtTimer); let i = 0, kvar = 30; const L = LISTA.length, UPPVARM = LISTA;
    const satt = () => { const r = $('.vt-ring'); if (!r) return clearInterval(vtTimer); r.style.setProperty('--p', 1 - kvar / 30); $('[data-vt-tid]').textContent = kvar; $('[data-vt-ovn]').textContent = UPPVARM[i] ? UPPVARM[i][0].split(' ')[0] : 'Klart!';
      $$('[data-ovn]').forEach((li, k) => { li.toggleAttribute('data-nu', k === i); li.toggleAttribute('data-klar', k < i); }); };
    satt();
    vtTimer = setInterval(() => { kvar--; if (kvar < 0) { i++; kvar = 30; if (i >= L) { clearInterval(vtTimer); $$('[data-ovn]').forEach((li) => { li.removeAttribute('data-nu'); li.setAttribute('data-klar', ''); }); $('[data-vt-tid]').textContent = '✓'; $('[data-vt-ovn]').textContent = 'Klart!'; toast('Uppvärmd – dags att sitta upp'); return; } } satt(); }, lugn ? 100 : 1000);
  }
  function andningStart() {
    clearInterval(vtTimer); const FAS = [['Andas in', 1], ['Håll', 1], ['Andas ut', .6], ['Håll', .6]]; let f = 0, varv = 0, sek = 4;
    const c = $('.andning .cirkel'), b = $('[data-and]'), r = $('[data-and-rad]');
    const steg = () => { if (!c) return; c.style.setProperty('--s', FAS[f][1]); b.textContent = `${FAS[f][0]} · ${sek}`; r.textContent = `Varv ${varv + 1} av 4`; };
    steg();
    vtTimer = setInterval(() => { sek--; if (sek === 0) { sek = 4; f = (f + 1) % 4; if (f === 0) varv++; if (varv >= 4) { clearInterval(vtTimer); b.textContent = 'Lugn och redo'; r.textContent = 'Fyra varv klara.'; c.style.setProperty('--s', .8); return; } } if (!$('.andning')) return clearInterval(vtTimer); steg(); }, lugn ? 200 : 1000);
  }

  // ---- sitsanalys (koncept, exempelvärden – ingen riktig videoanalys i prototypen) ----
  // Tre vyer: vänster och höger sida (spegelvänd) och bakifrån. Varje led har en mätbåge (färg efter avstånd till målzonen),
  // en markör för ditt värde och ett kort med Du/Mål. Skalan längst ned visar helheten och ett påhittat snitt.
  const SITS = {
    vanster: [
      { id: 'huvud', kort: 'Huvud', namn: 'Huvud', du: 12, mal: [-5, 5], skala: [-30, 30], led: 'nacke', R: 44, a: [-160, -40], kort: [2, 4] },
      { id: 'bal', namn: 'Överkropp', du: 8, mal: [-5, 5], skala: [-30, 30], led: 'hoft', R: 62, a: [-150, -100], kort: [2, 34] },
      { id: 'overarm', namn: 'Överarm', du: 30, mal: [0, 50], skala: [-20, 90], led: 'axel', R: 40, a: [20, 110], kort: [66, 6] },
      { id: 'underarm', namn: 'Underarm', du: 62, mal: [40, 90], skala: [0, 140], led: 'armb', R: 32, a: [-60, 60], kort: [66, 25] },
      { id: 'skankel', namn: 'Underskänkel', du: -18, mal: [-8, 8], skala: [-50, 40], led: 'kna', R: 34, a: [70, 170], kort: [2, 68] },
    ],
    hoger: [
      { id: 'huvud', kort: 'Huvud', namn: 'Huvud', du: 4, mal: [-5, 5], skala: [-30, 30], led: 'nacke', R: 44, a: [-160, -40], kort: [2, 4] },
      { id: 'bal', namn: 'Överkropp', du: 14, mal: [-5, 5], skala: [-30, 30], led: 'hoft', R: 62, a: [-150, -100], kort: [2, 34] },
      { id: 'overarm', namn: 'Överarm', du: 38, mal: [0, 50], skala: [-20, 90], led: 'axel', R: 40, a: [20, 110], kort: [66, 6] },
      { id: 'underarm', namn: 'Underarm', du: 104, mal: [40, 90], skala: [0, 140], led: 'armb', R: 32, a: [-60, 60], kort: [66, 25] },
      { id: 'skankel', namn: 'Underskänkel', du: -4, mal: [-8, 8], skala: [-50, 40], led: 'kna', R: 34, a: [70, 170], kort: [2, 68] },
    ],
    bak: [
      { id: 'axel', namn: 'Axellinje', du: 4, mal: [-2, 2], skala: [-10, 10], led: 'mitt', R: 74, a: [-150, -30], kort: [2, 4] },
      { id: 'hoftb', namn: 'Höftlinje', du: 1, mal: [-2, 2], skala: [-10, 10], led: 'hmitt', R: 58, a: [-150, -30], kort: [66, 30], enh: '°' },
      { id: 'sida', namn: 'Sitter åt sidan', du: 3, mal: [-2, 2], skala: [-8, 8], led: 'hmitt', R: 96, a: [30, 150], kort: [2, 70], enh: ' cm' },
    ],
  };
  const SITS_OVN = { huvud: ['Haktuck mot väggen', '3 × 10 – blicken framåt, nacken lång'], bal: ['Bålkontroll i plankan', '3 × 30 s – håller överkroppen upprätt'], underarm: ['Mjuka armbågar – gummiband', '3 × 12 – armbågen följer munnen'],
    skankel: ['Höftböjarsträck i utfall', '2 × 30 s per ben – skänkeln under kroppen'], axel: ['Sidoplanka', '3 × 20 s per sida – jämnar ut axlarna'], sida: ['Balans på ett ben', '3 × 30 s per ben, blunda sista varvet'] };
  const malText = ([a, b], enh) => a === -b ? `±${b}${enh}` : `${String(a).replace('-', '−')}–${String(b).replace('-', '−')}${enh}`;
  const SITS_SNITT = 58; // påhittat snitt för skalan (exempel)
  let sitsVy = 'vanster';
  const sitsTon = (x) => { const [a, b] = x.mal, sp = (x.skala[1] - x.skala[0]) / 6, d = x.du < a ? a - x.du : x.du > b ? x.du - b : 0; return d === 0 ? 'ok' : d <= sp ? 'gul' : 'rod'; };
  const TONFARG = { ok: '#3fa46a', gul: '#e0b45a', rod: '#d4675c' };
  // själva scenen (ryttaren, hästen, mätlagret, etiketterna och korten) ritas i sits.js ur samma värden
  const sitsScen = (vy) => window.UPSits.scen(vy, SITS[vy], { ton: sitsTon, farg: TONFARG, malText });
  function sitsInne(vy) {
    const lista = SITS[vy], ok = lista.filter((x) => sitsTon(x) === 'ok').length, poang = Math.round(100 * (ok + lista.filter((x) => sitsTon(x) === 'gul').length * .5) / lista.length);
    const avv = lista.filter((x) => sitsTon(x) !== 'ok' && SITS_OVN[x.id]);
    return `${sitsScen(vy)}
      <div class="sb-skala-kort"><div class="sb-skala"><i class="sb-pil snitt" style="--x:${SITS_SNITT}%"><span>Snitt · exempel</span></i><i class="sb-pil du" style="--x:${poang}%"><span>Du ${poang}</span></i></div>
        <div class="sb-skala-text"><span>Börja här</span><span><b>${ok} av ${lista.length}</b> leder i målzonen</span><span>Målsits</span></div></div>
      ${avv.length ? `<h4 class="sits-rub">Övningar för din sits – av hästen</h4><ul class="ovn-lista sits-ovn">${avv.map((x, i) => `<li><i>${i + 1}</i><div><b>${SITS_OVN[x.id][0]}</b><small>${SITS_OVN[x.id][1]} · för ${x.namn.toLowerCase()}</small></div><em>${ik('pil')}</em></li>`).join('')}</ul>` : ''}`;
  }

  // ---- hästdagboken ----
  const DB_TYP = [['Ridpass', '#2f6270', 'hopp'], ['Hovslagare', '#e0b45a', 'grep'], ['Veterinär', '#8fc9e8', 'hjarta'], ['Vila', '#3fa46a', 'tid'], ['Tävling', '#6d919b', 'pokal']];
  const dbTyp = (t) => DB_TYP.find((x) => x[0] === t) || DB_TYP[0];
  function exempelDagbok() {
    const d = new Date(), ut = [], add = (n, hast, typ, text, betyg) => { const x = new Date(d); x.setDate(d.getDate() + n); ut.push({ id: 'ex' + ut.length, dag: isoDag(x), hast, typ, text, betyg, jag: betyg ? Math.max(3, betyg - (ut.length % 2)) : 0, exempel: true }); };
    add(-1, 0, 'Ridpass', 'Dressyr – fin bjudning i traven', 4); add(-2, 1, 'Ridpass', 'Tur i skogen', 5); add(-3, 0, 'Vila', 'Hagen hela dagen', 0);
    add(-5, 2, 'Hovslagare', 'Skodd runt om', 0); add(-6, 0, 'Ridpass', 'Hoppning 80 cm – lite stressad', 3); add(-9, 1, 'Veterinär', 'Vaccination', 0);
    add(-11, 0, 'Tävling', 'Lokal dressyr LA – 66 %', 4); add(2, 0, 'Hovslagare', 'Verkning', 0); add(4, 1, 'Tävling', 'Klubbhoppning 90 cm', 0); add(8, 0, 'Veterinär', 'Tandkoll', 0);
    return ut;
  }
  if (!st.dagbok || st.dagbok.some((x) => x.exempel && x.jag === undefined)) st.dagbok = [...(st.dagbok || []).filter((x) => !x.exempel), ...exempelDagbok()];
  // Ryttardagboken (omgång 6, förebild: användarens skärmbild från Ridesum, i vår stil): sidhuvud med hästarna och två betyg,
  // Vecka | Månad, Statistik, kalendern med prickar (loggat/planerat) och stjärna för toppbetyg, listan per datum med bock, och + som flyter.
  const dbUi = { hast: 0, dag: idag(), man: idag().slice(0, 7), typ: 'Ridpass', betyg: 4, jag: 4, vy: 'manad', stat: false };
  function isoDag(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  const dbPeriod = () => {
    if (dbUi.vy === 'vecka') { const d = new Date(dbUi.dag + 'T12:00'), m = new Date(d); m.setDate(d.getDate() - (d.getDay() + 6) % 7); const s = new Date(m); s.setDate(m.getDate() + 6); return [isoDag(m), isoDag(s), m]; }
    const [ar, m] = dbUi.man.split('-').map(Number); return [isoDag(new Date(ar, m - 1, 1)), isoDag(new Date(ar, m, 0)), new Date(ar, m - 1, 1)];
  };
  const dbHast = () => st.dagbok.filter((x) => x.hast === dbUi.hast);
  const snitt = (l, f) => { const v = l.map(f).filter(Boolean); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1).replace('.', ',') : '–'; };
  // dagbokens huvud i iOS-stil (2026-12-04, användaren: "snyggare, mer elegant iOS"): vald häst stort med ras, betygen som två glaskapslar,
  // hästarna med pälsfärgens ring (samma PALS som hästkorten) och Lägg till sist som en streckad cirkel
  function dbHuvud() {
    const l = dbHast(), h = HASTAR[dbUi.hast], stj = '<svg class="ik" aria-hidden="true"><use href="#i-stj-fylld"/></svg>';
    return `<div class="db-huvud" style="--hf:${PALS[h.farg] || '#8a6a4a'}"><i class="db-sken" aria-hidden="true"></i>
      <div class="db-hrad"><div class="db-namn"><small>Vald häst</small><b>${e(h.namn)}</b><span>${e(h.ras)}</span></div>
        <div class="db-betyg2"><span>${stj}<b>${snitt(l, (x) => x.betyg)}</b><small>Hästen</small></span><span>${stj}<b>${snitt(l, (x) => x.jag)}</b><small>Du</small></span></div></div>
      <div class="db-hastar">${HASTAR.slice(0, 3).map((x, i) => `<button type="button" data-dbhast="${i}" aria-pressed="${i === dbUi.hast}" style="--hf:${PALS[x.farg] || '#8a6a4a'}"><span class="hk-bild">${window.UPStall.hastSvg(x, { dorr: false })}</span><b>${x.namn}</b></button>`).join('')}
        <button type="button" class="db-ny-hast" data-g="db-nyhast"><span class="hk-bild">${ik('plus')}</span><b>Lägg till</b></button></div></div>`;
  }
  function dbKalender() {
    const [fran, till, borjan] = dbPeriod(), l = dbHast();
    const dagar = []; const d0 = new Date(borjan);
    if (dbUi.vy === 'manad') { d0.setDate(1 - (borjan.getDay() + 6) % 7); }
    const antal = dbUi.vy === 'vecka' ? 7 : Math.ceil(((borjan.getDay() + 6) % 7 + new Date(borjan.getFullYear(), borjan.getMonth() + 1, 0).getDate()) / 7) * 7;
    for (let i = 0; i < antal; i++) { const x = new Date(d0); x.setDate(d0.getDate() + i); dagar.push(x); }
    const knappar = dagar.map((x) => { const k = isoDag(x), p = l.filter((y) => y.dag === k), utanfor = k < fran || k > till;
      const topp = p.some((y) => y.betyg === 5 || y.typ === 'Tävling');
      return `<button type="button" data-dbdag="${k}" ${utanfor ? 'data-utanfor' : ''} ${k === idag() ? 'data-idag' : ''} ${k === dbUi.dag ? 'aria-pressed="true"' : ''}><span>${x.getDate()}</span><span class="prickar">${topp ? `<i class="stj">${ik('stj-fylld')}</i>` : p.slice(0, 2).map((y) => `<i ${y.dag > idag() && !y.klar ? 'data-plan' : ''}></i>`).join('')}</span></button>`; }).join('');
    const titel = dbUi.vy === 'vecka' ? `Vecka ${veckonr(borjan)}` : borjan.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' });
    const nam = (n) => { const x = new Date(borjan); dbUi.vy === 'vecka' ? x.setDate(x.getDate() + n * 7) : x.setMonth(x.getMonth() + n); return dbUi.vy === 'vecka' ? 'v. ' + veckonr(x) : x.toLocaleDateString('sv-SE', { month: 'short' }).replace('.', ''); };
    return `<div class="db-man"><button type="button" data-dbman="-1">${ik('bak')}${nam(-1)}</button><b>${titel}</b><button type="button" data-dbman="1">${nam(1)}${ik('pil')}</button></div>
      <div class="db-kal">${['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'].map((x) => `<b>${x}</b>`).join('')}${knappar}</div>
      <div class="db-forkl"><span><i></i>Loggat</span><span><i data-plan></i>Planerat</span><span><i class="stj">${ik('stj-fylld')}</i>Toppass</span></div>`;
  }
  function veckonr(d) { const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - dn); const y = new Date(Date.UTC(x.getUTCFullYear(), 0, 1)); return Math.ceil(((x - y) / 864e5 + 1) / 7); }
  const stjarnor = (n) => n ? `<span class="db-stj">${[1, 2, 3, 4, 5].map((i) => `<i ${i <= n ? 'data-pa' : ''}>${ik(i <= n ? 'stj-fylld' : 'stjarna')}</i>`).join('')}</span>` : '';
  function dbLista() {
    const [fran, till] = dbPeriod(), l = dbHast().filter((x) => x.dag >= fran && x.dag <= till).sort((a, b) => a.dag.localeCompare(b.dag)), h = HASTAR[dbUi.hast];
    if (!l.length) return `<div class="db-tom">${ik('bok')}<b>Inget i dagboken ${dbUi.vy === 'vecka' ? 'den här veckan' : 'den här månaden'}</b><small>Tryck på plus för att logga ett pass eller planera hovslagaren.</small></div>`;
    const grupper = {}; l.forEach((x) => (grupper[x.dag] = grupper[x.dag] || []).push(x));
    return Object.entries(grupper).map(([dag, poster]) => `<div class="db-grupp" data-dbgrupp="${dag}" ${dag === dbUi.dag ? 'data-vald' : ''}><h5>${new Date(dag + 'T12:00').toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' })}${dag === idag() ? ' · idag' : ''}</h5>
      <ul>${poster.map((x) => { const [t, c, i] = dbTyp(x.typ), plan = x.dag > idag() && !x.klar;
        return `<li><button type="button" class="db-bock" data-dbklar="${x.id}" aria-pressed="${!plan}" aria-label="${plan ? 'Markera som gjort' : 'Gjort'}">${ik('bock')}</button><span class="vt-ik" style="--c:${c}">${ik(i)}</span>
          <div><b>${e(h.namn)}</b><small>${e(t)}${x.text && x.text !== t ? ' · ' + e(x.text) : ''}${x.exempel ? ' · exempel' : ''}</small></div>${plan ? '<em class="db-plan">Planerat</em>' : stjarnor(x.betyg)}</li>`; }).join('')}</ul></div>`).join('');
  }
  function dbStat() {
    if (!dbUi.stat) return '';
    const [fran, till] = dbPeriod(), p = dbHast().filter((x) => x.dag >= fran && x.dag <= till && x.dag <= idag());
    const rid = p.filter((x) => x.typ === 'Ridpass' || x.typ === 'Tävling'), max = Math.max(1, ...DB_TYP.map(([t]) => p.filter((x) => x.typ === t).length));
    return `<div class="db-statkort"><div class="vt-tal db-tal"><div><b>${rid.length}</b><small>pass</small></div><div><b>${p.filter((x) => x.typ === 'Vila').length}</b><small>vilodagar</small></div><div><b>${snitt(rid, (x) => x.betyg)}</b><small>hästens snitt</small></div></div>
      <ul class="db-fordel">${DB_TYP.map(([t, c]) => { const n = p.filter((x) => x.typ === t).length; return `<li><span>${t}</span><i style="--c:${c};--p:${n / max}"></i><b>${n}</b></li>`; }).join('')}</ul></div>`;
  }
  function dbInne() {
    return `<div class="db">${dbHuvud()}<div class="db-panel">
      <div class="db-verktyg"><div class="seg" role="group"><button type="button" data-dbvy="vecka" aria-pressed="${dbUi.vy === 'vecka'}">Vecka</button><button type="button" data-dbvy="manad" aria-pressed="${dbUi.vy === 'manad'}">Månad</button></div>
        <button type="button" class="db-statknapp" data-g="db-stat" aria-pressed="${dbUi.stat}">${ik('screen')} Statistik</button></div>
      <div data-dbstat>${dbStat()}</div><div data-dbkal>${dbKalender()}</div><div class="db-listan" data-dblista>${dbLista()}</div>
      <div class="ck-rad db-ny" id="db-ny"><label>Lägg till för <b data-dbnydag>${new Date(dbUi.dag + 'T12:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}</b></label>
        <div class="gren-val">${DB_TYP.map(([t, c]) => `<button type="button" data-dbtyp="${t}" style="--c:${c}" aria-pressed="${t === dbUi.typ}">${t}</button>`).join('')}</div>
        <input class="falt" data-dbtext placeholder="Anteckning, t.ex. fin form idag" maxlength="80">
        <div class="db-betyg"><span>Hästen</span><span class="db-stj stor">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-dbbetyg="${i}" ${i <= dbUi.betyg ? 'data-pa' : ''} aria-label="Hästen ${i} av 5">${ik(i <= dbUi.betyg ? 'stj-fylld' : 'stjarna')}</button>`).join('')}</span></div>
        <div class="db-betyg"><span>Jag</span><span class="db-stj stor">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-dbjag="${i}" ${i <= dbUi.jag ? 'data-pa' : ''} aria-label="Jag ${i} av 5">${ik(i <= dbUi.jag ? 'stj-fylld' : 'stjarna')}</button>`).join('')}</span></div>
        <button class="knapp-prim" type="button" data-g="db-spara">${ik('plus')} Spara i dagboken</button></div>
      <p class="not">Hästarna och posterna märkta exempel är påhittade. Betyg sätts bara på ridpass och tävlingar.</p></div>
      <button type="button" class="db-plus" data-g="db-till-ny" aria-label="Ny post">${ik('plus')}</button></div>`;
  }
  function dbRita(delar = ['kal', 'lista', 'stat', 'huvud']) {
    if (delar.includes('kal')) { const k = $('[data-dbkal]'); if (k) k.innerHTML = dbKalender(); }
    if (delar.includes('lista')) { const l = $('[data-dblista]'); if (l) l.innerHTML = dbLista(); }
    if (delar.includes('stat')) { const s = $('[data-dbstat]'); if (s) s.innerHTML = dbStat(); }
    if (delar.includes('huvud')) { const h = $('.db-huvud'); if (h) h.outerHTML = dbHuvud(); }
    const n = $('[data-dbnydag]'); if (n) n.textContent = new Date(dbUi.dag + 'T12:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' });
  }

  // ---- ridbanan (20 × 40 m, bokstäverna) ----
  const BANA = [
    { kort: 'Volt', namn: 'Volt 20 m vid C', niva: 'Lätt', tips: 'Rund volt – rör vid fyra punkter, inte hörnen.', d: 'M60 30A40 40 0 1 1 59.9 30' },
    { kort: 'Serpentin', namn: 'Serpentin, tre bågar', niva: 'Medel', tips: 'Rak häst när du passerar mittlinjen.', d: 'M24 30C24 80 96 50 96 104S24 128 24 178C24 210 96 210 96 238' },
    { kort: 'Diagonal', namn: 'Diagonal byte M–X–K', niva: 'Lätt', tips: 'Bestäm vart du ska innan du svänger av.', d: 'M100 52L60 140 20 228' },
    { kort: 'Åtta', namn: 'Åtta på mitten', niva: 'Svår', tips: 'Byt böjning över X – andas ut i bytet.', d: 'M60 140A32 32 0 1 1 60 76A32 32 0 1 1 60 140A32 32 0 1 0 60 204A32 32 0 1 0 60 140' },
  ];
  let banaVal = 0;
  function banaSvg(i) {
    const b = BANA[i], bok = [['A', 60, 272], ['K', 4, 228], ['E', 4, 140], ['H', 4, 52], ['C', 60, 8], ['M', 116, 52], ['B', 116, 140], ['F', 116, 228]];
    return `<svg class="bana-svg" viewBox="-8 -8 136 296" aria-label="Ridbanan med ${e(b.namn)}"><rect class="sand" x="0" y="0" width="120" height="280" rx="4"/><line class="mitt" x1="60" y1="0" x2="60" y2="280"/>
      ${bok.map(([t, x, y]) => `<g class="bok"><circle cx="${x}" cy="${y}" r="7"/><text x="${x}" y="${y + 3.2}">${t}</text></g>`).join('')}<circle class="x" cx="60" cy="140" r="2.5"/>
      <path class="spar-glod" d="${b.d}"/><path id="bana-spar" class="spar" d="${b.d}"/>
      <g class="ryttare"><circle r="6"/><circle r="2.4" fill="#fff"/>${lugn ? '' : `<animateMotion dur="7s" repeatCount="indefinite" rotate="auto"><mpath href="#bana-spar"/></animateMotion>`}</g></svg>`;
  }
  const banaInne = () => `<div class="seg bana-seg" role="group">${BANA.map((b, i) => `<button type="button" data-bana="${i}" aria-pressed="${i === banaVal}">${b.kort}</button>`).join('')}</div>
    <div class="bana-vy"><div data-banasvg>${banaSvg(banaVal)}</div><div class="bana-info" data-banainfo>${banaInfo(banaVal)}</div></div><p class="not">Ritade mönster i en 20 × 40-bana – allmänna tips, inte en träningsplan.</p>`;
  const banaInfo = (i) => `<span class="bana-niva" data-niva="${BANA[i].niva}">${BANA[i].niva}</span><b>${BANA[i].namn}</b><p>${BANA[i].tips}</p>`;

  // ---- pulszoner (Tanaka 208 − 0,7 × ålder, Karvonen med vilopulsen – samma som i hälsoappen) ----
  const maxPuls = () => Math.round(208 - .7 * (new Date().getFullYear() - (p().fodd || 1992)));
  function pulsZoner() {
    const mx = maxPuls(), vila = st.vilopuls || 60;
    return ZONER.map(([k, n, a, b, c], i) => `<li style="--c:${c};--n:${i}"><span class="pz-k">${k}</span><div><b>${n}</b><i style="--a:${a};--b:${b}"></i></div><em>${Math.round(vila + a * (mx - vila))}–${Math.round(vila + b * (mx - vila))}</em></li>`).join('');
  }
  // maxpulsen som en ring av de fem zonerna (I1–I5) med små glipor – samma färger som listan under
  const pulsRing = () => {
    const G = 0.018, bagar = ZONER.map(([k, , , , c], i) => `<circle class="pz-bage" cx="60" cy="60" r="51" pathLength="1" stroke="${c}" style="--n:${i}" stroke-dasharray="${(0.2 - G).toFixed(3)} 1" stroke-dashoffset="${(-(i * 0.2 + G / 2)).toFixed(3)}"><title>${k}</title></circle>`).join('');
    return `<span class="vt-ring pz-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="pz-spar" cx="60" cy="60" r="51"/>${bagar}<circle class="pz-inre" cx="60" cy="60" r="42"/></svg><small class="pz-ogon">Maxpuls</small><b>${maxPuls()}</b><small>slag/min</small></span>`;
  };
  const pulsInne = () => `<div class="vt-stor" style="--c:#d4675c">${pulsRing()}<p class="pz-om">Uppskattat ur din ålder (${new Date().getFullYear() - (p().fodd || 1992)} år)</p></div>
    <div class="ck-rad" style="--c:#d4675c"><label>Vilopuls <b data-vp>${st.vilopuls || 60} slag/min</b></label><input type="range" min="38" max="90" value="${st.vilopuls || 60}" data-vilopuls></div>
    <ul class="pz-lista" data-puls>${pulsZoner()}</ul><p class="not">Tanakas formel och Karvonens metod ger ungefärliga värden. Din riktiga maxpuls mäts säkrast i ett test – till exempel hos Uperformance.</p>`;

  // ---- intervaller i sadeln ----
  const intervallInne = () => `<div class="vt-stor" style="--c:#4f7f8c">${ring(0, 'vt-ring iv-ring', 52, '<b data-iv-tid>–</b><small data-iv-fas>Ställ in</small>')}
      <div class="vt-knappar"><button class="knapp-prim" type="button" data-g="iv-start">${ik('pil')} Starta</button><button class="knapp-sek" type="button" data-g="iv-stopp">Stoppa</button></div></div>
    <div class="ck-rad" style="--c:#4f7f8c"><label>Arbete – trav eller galopp <b data-ivv="arb">2 min</b></label><input type="range" min="1" max="5" value="2" data-iv="arb">
      <label>Vila – skritt <b data-ivv="vila">1 min</b></label><input type="range" min="1" max="3" value="1" data-iv="vila">
      <label>Antal <b data-ivv="varv">5 varv</b></label><input type="range" min="3" max="8" value="5" data-iv="varv"></div>
    <p class="not">Telefonen piper och vibrerar vid varje byte. Anpassa efter hästens form – passet loggas när det är klart.</p>`;
  function pip(hog) { try { const ac = pip.ac || (pip.ac = new (window.AudioContext || window.webkitAudioContext)()), o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = hog ? 880 : 620; gn.gain.setValueAtTime(.15, ac.currentTime); gn.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .25); o.connect(gn).connect(ac.destination); o.start(); o.stop(ac.currentTime + .26); } catch (x) {} if (navigator.vibrate && navigator.userActivation?.hasBeenActive) try { navigator.vibrate(hog ? [40, 40, 40] : 60); } catch (x) {} }
  function intervallStart() {
    clearInterval(vtTimer); const arb = +$('[data-iv="arb"]').value * 60, vila = +$('[data-iv="vila"]').value * 60, varv = +$('[data-iv="varv"]').value;
    let i = 0, fas = 'arb', kvar = arb; const steg = lugn ? 30 : 1;
    const visa = () => { const r2 = $('.iv-ring'); if (!r2) return clearInterval(vtTimer); const tot = fas === 'arb' ? arb : vila; r2.style.setProperty('--p', 1 - kvar / tot); r2.dataset.fas = fas;
      $('[data-iv-tid]').textContent = `${Math.floor(kvar / 60)}:${String(kvar % 60).padStart(2, '0')}`; $('[data-iv-fas]').textContent = `${fas === 'arb' ? 'Trav/galopp' : 'Skritt'} · ${i + 1}/${varv}`; };
    pip(true); visa();
    vtTimer = setInterval(() => { kvar = Math.max(0, kvar - steg); if (kvar === 0) {
      if (fas === 'arb' && i < varv - 1) { fas = 'vila'; kvar = vila; pip(false); } else if (fas === 'vila') { fas = 'arb'; kvar = arb; i++; pip(true); }
      else { clearInterval(vtTimer); const min = Math.round((arb * varv + vila * (varv - 1)) / 60); st.pass.push({ dag: idag(), typ: 'Intervaller', min, kansla: 2 }); spara(); $('[data-iv-tid]').textContent = '✓'; $('[data-iv-fas]').textContent = 'Klart!'; toast(`${ik('bock')} Intervaller · ${min} min loggat`); return; } } visa(); }, lugn ? 100 : 1000);
  }

  // ---- vätska (2 l + 0,5 l per timme i stallet och sadeln – samma tumregel som hälsoappen) ----
  const vatskaMal = () => 2000 + 500 * (st.vatskaTim ?? 2);
  const vatskaInne = () => `<div class="vt-stor"><div class="glas-vy"><svg viewBox="0 0 120 150" aria-hidden="true"><defs><clipPath id="glas-k"><path d="M18 10h84l-10 132H28z"/></clipPath></defs><g clip-path="url(#glas-k)"><rect class="glas-vatten" x="0" y="0" width="120" height="150"/><path class="glas-vag" d="M0 0q15-6 30 0t30 0 30 0 30 0v8H0z"/></g><path d="M18 10h84l-10 132H28z" fill="none" stroke="#8fc9e8" stroke-width="4" stroke-linejoin="round"/></svg><b data-vat-tal></b></div>
      <div class="vt-knappar"><button class="knapp-sek" type="button" data-g="vatska-minus" aria-label="Ta bort ett glas">−</button><button class="knapp-prim" type="button" data-g="vatska-plus" style="background:linear-gradient(180deg,#a7d2ff,#4f7f8c)">${ik('plus')} Ett glas · 25 cl</button></div></div>
    <div class="ck-rad" style="--c:#4f7f8c"><label>Timmar i stallet och sadeln idag <b data-vtim>${st.vatskaTim ?? 2} h</b></label><input type="range" min="0" max="8" value="${st.vatskaTim ?? 2}" data-timmar-idag></div><p class="not">Tumregel i appen: 2 liter om dagen och en halv liter till per timme i stallet eller sadeln. Mer när det är varmt.</p>`;
  function vatskaUppdatera() {
    const m = (st.vatska || {})[idag()] || 0, mal = vatskaMal(), v = $('.glas-vatten'); if (!v) return;
    v.closest('.glas-vy').style.setProperty('--v', Math.min(1, m / mal)); $('[data-vat-tal]').innerHTML = `${(m / 1000).toFixed(2).replace('.', ',')} l<small>av ${(mal / 1000).toFixed(1).replace('.', ',')} l</small>`;
    const t = $('[data-vtim]'); if (t) t.textContent = (st.vatskaTim ?? 2) + ' h';
  }

  // ---- täckesguiden (allmän tumregel, märkt) ----
  const tackeInne = () => `<div class="vt-stor tk-vy" data-tk-vy><div class="tk-bild">${window.UPStall.hastSvg(HASTAR[dbUi.hast], { dorr: false })}<i class="tk-tacke"></i></div><b class="tk-temp" data-tk-temp></b><div class="vt-svar" data-tk-svar></div></div>
    <div class="ck-rad" style="--c:#4f7f8c"><label>Temperatur ute <b data-tk-grad></b></label><input type="range" min="-25" max="25" value="${st.temp ?? 2}" data-temp>
      <div class="seg" role="group"><button type="button" data-klipp="0" aria-pressed="${!st.klippt}">Oklippt</button><button type="button" data-klipp="1" aria-pressed="${!!st.klippt}">Klippt</button></div></div>
    <p class="not">Tumregel i appen – hästar är olika. Ålder, hull, vind och regn spelar roll. Fråga stallet eller veterinären om du är osäker. Exempel, inte ett råd för just din häst.</p>`;
  function tackeUppdatera() {
    const t = st.temp ?? 2, k = !!st.klippt, s = $('[data-tk-svar]'); if (!s) return;
    const [namn, g, niva] = k ? (t > 15 ? ['Inget täcke', '', 0] : t > 10 ? ['Tunt täcke', '0–50 g', 1] : t > 5 ? ['Lätt täcke', '100–150 g', 2] : t > 0 ? ['Mellantäcke', '200–250 g', 3] : t > -10 ? ['Kraftigt täcke', '300 g+', 4] : ['Kraftigt täcke + halsdel', '300 g+', 5])
      : (t > 5 ? ['Inget täcke', '', 0] : t > 0 ? ['Regntäcke vid väta', '0 g', 1] : t > -10 ? ['Tunt täcke vid regn och blåst', '0–100 g', 2] : ['Mellantäcke', '150–250 g', 3]);
    $('[data-tk-grad]').textContent = (t > 0 ? '+' : '') + t + ' °C'; $('[data-tk-temp]').textContent = (t > 0 ? '+' : '') + t + '°';
    s.dataset.ton = niva >= 4 ? 'gul' : 'ok'; s.innerHTML = `<b>${namn}</b>${g ? ' · ' + g : ''}. ${k ? 'Klippt häst har tappat sin vinterpäls.' : 'Vinterpälsen värmer bra när den är torr.'}`;
    $('[data-tk-vy]').style.setProperty('--niva', niva / 5);
  }

  // ---- hovslagarkollen (läser dagboken) ----
  function hovNasta() {
    const l = st.dagbok.filter((x) => x.hast === dbUi.hast && x.typ === 'Hovslagare' && x.dag <= idag()).sort((a, b) => b.dag.localeCompare(a.dag))[0];
    const plan = st.dagbok.filter((x) => x.hast === dbUi.hast && x.typ === 'Hovslagare' && x.dag > idag()).sort((a, b) => a.dag.localeCompare(b.dag))[0];
    const int = st.hovInt || 7, dagar = l ? Math.round((new Date(idag()) - new Date(l.dag)) / 864e5) : null;
    const n = new Date(l ? l.dag : idag()); n.setDate(n.getDate() + int * 7);
    return { l, plan, int, dagar, datum: isoDag(n) };
  }
  function hovKort() {
    const n = hovNasta(), p2 = n.dagar == null ? 0 : Math.min(1, n.dagar / (n.int * 7)), ton = p2 >= 1 ? 'rod' : p2 > .8 ? 'gul' : 'ok';
    return `<div class="vt-stor" style="--c:${ton === 'rod' ? '#d4675c' : ton === 'gul' ? '#e0b45a' : '#3fa46a'}">${ring(p2, 'vt-ring', 52, `<b>${n.dagar == null ? '–' : Math.floor(n.dagar / 7)}</b><small>${n.dagar == null ? 'inget loggat' : 'veckor sedan'}</small>`)}</div>
      <div class="vt-svar" data-ton="${ton}">${n.plan ? `<b>Bokat ${new Date(n.plan.dag + 'T12:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' })}.</b> Det står i dagboken.` : `<b>Nästa ungefär ${new Date(n.datum + 'T12:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' })}</b> med ${n.int} veckors intervall.`}</div>
      ${n.plan ? '' : `<button class="knapp-prim" type="button" data-g="hov-planera">${ik('kal')} Planera i dagboken</button>`}`;
  }
  const hovInne = () => `<div class="db-hastar hov-hastar">${HASTAR.slice(0, 3).map((h, i) => `<button type="button" data-hovhast="${i}" aria-pressed="${i === dbUi.hast}"><span class="hk-bild">${window.UPStall.hastSvg(h, { dorr: false })}</span><b>${h.namn}</b></button>`).join('')}</div>
    <div class="seg" role="group" style="justify-self:center">${[6, 7, 8].map((w) => `<button type="button" data-hovint="${w}" aria-pressed="${(st.hovInt || 7) === w}">${w} veckor</button>`).join('')}</div>
    <div data-hov class="hov">${hovKort()}</div><p class="not">Läser hovslagarbesöken i Hästdagboken. Intervallet bestämmer du med din hovslagare – 6–8 veckor är vanligt.</p>`;

  // ---- klick ----
  document.addEventListener('click', (ev) => {
    const g = ev.target.closest('[data-g]'), v = ev.target.closest('[data-v]'), o = ev.target.closest('[data-ont]'), f = ev.target.closest('[data-flik]');
    if (f) { if (f.dataset.flik === flik) { $('.sida')?.scrollTo({ top: 0, behavior: 'smooth' }); return; } flik = f.dataset.flik; ritaFlik(); return; }
    if (v) { svar[v.dataset.v] = v.dataset.x; $$(`[data-v="${v.dataset.v}"]`).forEach((b) => b.setAttribute('aria-pressed', b === v)); return; }
    if (o) { const id = o.dataset.ont; svar.ont = svar.ont.includes(id) ? svar.ont.filter((x) => x !== id) : [...svar.ont, id]; o.setAttribute('aria-pressed', svar.ont.includes(id)); return; }
    const sv = ev.target.closest('[data-sitsvy]'); if (sv) { $$('[data-sitsvy]').forEach((b) => b.setAttribute('aria-pressed', b === sv)); sitsVy = sv.dataset.sitsvy; $('[data-sits]').innerHTML = sitsInne(sitsVy); return; }
    const sl = ev.target.closest('[data-sitsled]'); if (sl) { const led = sl.dataset.sitsled, pa = !sl.hasAttribute('data-vald'); $$('[data-sitsled]').forEach((b) => b.toggleAttribute('data-vald', pa && b.dataset.sitsled === led)); $$('.sb-bage, .sb-trad').forEach((b) => b.toggleAttribute('data-vald', pa && b.dataset.led === led)); $('.sb-scen')?.toggleAttribute('data-fokus', pa); return; }
    const dh = ev.target.closest('[data-dbhast]'); if (dh) { dbUi.hast = +dh.dataset.dbhast; dbRita(); return; }
    const dd = ev.target.closest('[data-dbdag]'); if (dd) { dbUi.dag = dd.dataset.dbdag; if (dd.hasAttribute('data-utanfor')) { dbUi.man = dbUi.dag.slice(0, 7); dbRita(['kal', 'lista', 'stat']); } else { $$('[data-dbdag]').forEach((b) => b.setAttribute('aria-pressed', b === dd)); $$('[data-dbgrupp]').forEach((x) => x.toggleAttribute('data-vald', x.dataset.dbgrupp === dbUi.dag)); dbRita([]); }
      $(`[data-dbgrupp="${dbUi.dag}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
    const dv = ev.target.closest('[data-dbvy]'); if (dv) { dbUi.vy = dv.dataset.dbvy; dbUi.man = dbUi.dag.slice(0, 7); $$('[data-dbvy]').forEach((b) => b.setAttribute('aria-pressed', b === dv)); dbRita(['kal', 'lista', 'stat']); return; }
    const dk = ev.target.closest('[data-dbklar]'); if (dk) { const x = st.dagbok.find((y) => y.id === dk.dataset.dbklar); if (x && x.dag > idag()) { x.klar = !x.klar; spara(); dbRita(['kal', 'lista']); toast(x.klar ? `${ik('bock')} Markerat som gjort` : 'Planerat igen'); } return; }
    const dj = ev.target.closest('[data-dbjag]'); if (dj) { dbUi.jag = +dj.dataset.dbjag; $$('[data-dbjag]').forEach((b) => { const pa = +b.dataset.dbjag <= dbUi.jag; b.toggleAttribute('data-pa', pa); b.innerHTML = ik(pa ? 'stj-fylld' : 'stjarna'); }); return; }
    const dm = ev.target.closest('[data-dbman]'); if (dm) { const n = +dm.dataset.dbman; if (dbUi.vy === 'vecka') { const x = new Date(dbUi.dag + 'T12:00'); x.setDate(x.getDate() + n * 7); dbUi.dag = isoDag(x); dbUi.man = dbUi.dag.slice(0, 7); }
      else { const [a, m] = dbUi.man.split('-').map(Number), x = new Date(a, m - 1 + n, 1); dbUi.man = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); } dbRita(['kal', 'lista', 'stat']); return; }
    const dt = ev.target.closest('[data-dbtyp]'); if (dt) { dbUi.typ = dt.dataset.dbtyp; $$('[data-dbtyp]').forEach((b) => b.setAttribute('aria-pressed', b === dt)); return; }
    const dbb = ev.target.closest('[data-dbbetyg]'); if (dbb) { dbUi.betyg = +dbb.dataset.dbbetyg; $$('[data-dbbetyg]').forEach((b) => { const pa = +b.dataset.dbbetyg <= dbUi.betyg; b.toggleAttribute('data-pa', pa); b.innerHTML = ik(pa ? 'stj-fylld' : 'stjarna'); }); return; }
    const bn = ev.target.closest('[data-bana]'); if (bn) { banaVal = +bn.dataset.bana; $$('[data-bana]').forEach((b) => b.setAttribute('aria-pressed', b === bn)); $('[data-banasvg]').innerHTML = banaSvg(banaVal); $('[data-banainfo]').innerHTML = banaInfo(banaVal); return; }
    const tk = ev.target.closest('[data-klipp]'); if (tk) { st.klippt = tk.dataset.klipp === '1'; spara(); $$('[data-klipp]').forEach((b) => b.setAttribute('aria-pressed', b === tk)); tackeUppdatera(); return; }
    const hi = ev.target.closest('[data-hovint]'); if (hi) { st.hovInt = +hi.dataset.hovint; spara(); $$('[data-hovint]').forEach((b) => b.setAttribute('aria-pressed', b === hi)); $('[data-hov]').innerHTML = hovKort(); return; }
    const hh = ev.target.closest('[data-hovhast]'); if (hh) { dbUi.hast = +hh.dataset.hovhast; $$('[data-hovhast]').forEach((b) => b.setAttribute('aria-pressed', b === hh)); $('[data-hov]').innerHTML = hovKort(); return; }
    const vt = ev.target.closest('[data-vt]'); if (vt) { verktyg(vt.dataset.vt); return; }
    const sk = ev.target.closest('[data-sak]'); if (sk) { if (st.sakDag !== idag()) { st.sakDag = idag(); st.sak = []; } const i = +sk.dataset.sak; st.sak = st.sak.includes(i) ? st.sak.filter((x) => x !== i) : [...st.sak, i]; spara();
      $('[data-sakkort]').innerHTML = `<small class="ogon">Säkerhet</small><h3>Före varje pass</h3>${sakHtml()}`; if (st.sak.length === SAK.length) toast(`${ik('bock')} Redo – säker ritt!`); return; }
    const tv = ev.target.closest('[data-tv]'); if (tv) { const i = +tv.dataset.tv; st.tavling = st.tavling.includes(i) ? st.tavling.filter((x) => x !== i) : [...st.tavling, i]; spara(); tv.toggleAttribute('data-klar', st.tavling.includes(i));
      const m = $('[data-tvmat]'); m.innerHTML = `<i style="--p:${st.tavling.length / TAVLING.length}"></i>${st.tavling.length}/${TAVLING.length}`; if (st.tavling.length === TAVLING.length) toast('Allt klart – lycka till!'); return; }
    const pt = ev.target.closest('[data-ptyp]'); if (pt) { $$('[data-ptyp]').forEach((b) => b.setAttribute('aria-pressed', b === pt)); return; }
    const hf = ev.target.closest('[data-hfall]'); if (hf) { st.hjalm.fall = hf.dataset.hfall === '1'; spara(); $$('[data-hfall]').forEach((b) => b.setAttribute('aria-pressed', b === hf)); hjalmUppdatera(); return; }
    const av = ev.target.closest('button[data-avatar]'); if (av) { bytAvatar(av.dataset.avatar); return; }
    const kh = ev.target.closest('[data-khast]'); if (kh) { kUi.hast = +kh.dataset.khast; $$('[data-khast]').forEach((b) => b.setAttribute('aria-pressed', b === kh)); hast3 && hast3.satFarg(HASTAR[kUi.hast].farg); ritaHastZoner(); $('[data-risklista]').innerHTML = hastLista(); hlRaknare(); return; }
    const hv = ev.target.closest('[data-hvy]'); if (hv) { kUi.hvy = hv.dataset.hvy; $$('[data-hvy]').forEach((b) => b.setAttribute('aria-pressed', b === hv)); $('[data-risklista]').innerHTML = hastLista(); ritaHastZoner(); return; }
    const ka = ev.target.closest('[data-kacc]'); if (ka) { const id = ka.dataset.kacc; kUi.oppen = kUi.oppen === id ? null : id; document.querySelectorAll('[data-rkkort]').forEach((k) => { const o = k.dataset.rkkort === kUi.oppen; k.toggleAttribute('data-oppen', o); k.querySelector('[data-kacc]').setAttribute('aria-expanded', o); }); return; }
    const hll = ev.target.closest('[data-hllogga]'); if (hll) { hlLogga(hll.dataset.hllogga); return; }
    const hrk = ev.target.closest('[data-hrk], [data-hlzon]'); if (hrk && hast3 && !ev.target.closest('[data-hlklar]')) { hast3.markera(hrk.dataset.hrk || hrk.dataset.hlzon); $('.kr-scen').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const hk = ev.target.closest('[data-hlklar]'); if (hk) { const x = (st.hlogg || []).find((y) => y.id === hk.dataset.hlklar); if (x) { x.klar = x.klar ? null : idag(); spara(); $('[data-risklista]').innerHTML = hastLista(); ritaHastZoner(); hlRaknare(); if (x.klar) toast(ik('bock') + ' Markerat som läkt'); } return; }
    const hz = ev.target.closest('[data-hlzon2]'); if (hz) { $$('[data-hlzon2]').forEach((b) => b.setAttribute('aria-pressed', b === hz)); $('[data-hlzonval]').dataset.hlzonval = hz.dataset.hlzon2; hast3 && hast3.markera(hz.dataset.hlzon2); return; }
    const ht = ev.target.closest('[data-hltyp]'); if (ht) { $$('[data-hltyp]').forEach((b) => b.setAttribute('aria-pressed', b === ht)); return; }
    const hn = ev.target.closest('[data-hlniva]'); if (hn) { $$('[data-hlniva]').forEach((b) => b.setAttribute('aria-pressed', b === hn)); return; }
    const kv = ev.target.closest('[data-kvy]'); if (kv) { kUi.vy = kv.dataset.kvy; $$('[data-kvy]').forEach((b) => b.setAttribute('aria-pressed', b === kv)); $('[data-risklista]').innerHTML = riskLista(kv.dataset.kvy);
      if (kropp) kropp.satZoner(kv.dataset.kvy === 'ont' ? (p().ont || []).map((id) => ({ id, niva: 5, text: (ONT.find((x) => x[0] === id) || [])[1] })) : riskZoner()); return; }
    const rk = ev.target.closest('[data-rk]'); if (rk && kropp) { const hv = rk.dataset.rk === 'huvud'; if (hv !== !!kUi.huvud) { kUi.huvud = hv; ritaRyttarZoner(); } kropp.markera(rk.dataset.rk); $('[data-kropp]').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const so = ev.target.closest('[data-scomr]'); if (so) { scMarkera(so.dataset.scomr); return; }
    const ss = ev.target.closest('[data-scstation]'); if (ss) { const i = +ss.dataset.scstation; scOppen = scOppen === i ? -1 : i; $$('[data-scst]').forEach((a) => { const o = +a.dataset.scst === scOppen; a.toggleAttribute('data-oppen', o); a.querySelector('[data-scstation]').setAttribute('aria-expanded', o); }); return; }
    const sj = ev.target.closest('[data-sjalvtest]'); if (sj) { sjalvtest(sj.dataset.sjalvtest); return; }
    const sy = ev.target.closest('[data-symtom]'); if (sy) { const i = +sy.dataset.symtom; scSymtom = scSymtom.includes(i) ? scSymtom.filter((x) => x !== i) : [...scSymtom, i]; $('[data-scsymtom]').innerHTML = scSymtomHtml(); return; }
    const mm = ev.target.closest('[data-malmin]'); if (mm) { st.malMin = +mm.dataset.malmin; spara(); const y = $('.sida').scrollTop; ritaFlik(); $('.sida').scrollTop = y; toast(`${ik('bock')} Veckomål ${st.malMin} min`); return; }
    const ji = ev.target.closest('[data-jaginst]'); if (ji) { const k = ji.dataset.jaginst, inst = (st.inst = st.inst || {}); inst[k] = !inst[k]; spara(); ji.setAttribute('aria-checked', inst[k]); if (k !== 'vibra' && inst[k]) toast('Sparat – själva påminnelsen kommer i nästa version'); navigator.vibrate && inst.vibra !== false && navigator.vibrate(10); return; }
    const gh = ev.target.closest('[data-gdhast]'); if (gh) { kUi.avatar = 'hast'; kUi.hast = +gh.dataset.gdhast; flik = 'kropp'; ritaFlik(); return; }
    const gg = ev.target.closest('[data-gdgrupp]'); if (gg) { gdGrupp = gg.dataset.gdgrupp; $$('[data-gdgrupp]').forEach((b) => b.setAttribute('aria-pressed', b === gg)); const v = $('[data-gdverktyg]'); if (v) v.innerHTML = gdVerktyg(); return; }
    const r = ev.target.closest('[data-risk]'); if (r) { flik = 'kropp'; ritaFlik(); setTimeout(() => kropp && kropp.markera(r.dataset.risk), 900); return; }
    const kod = ev.target.closest('[data-kod]'); if (kod) { navigator.clipboard?.writeText(kod.dataset.kod).catch(() => {}); toast('Koden är kopierad (exempel)'); return; }
    if (!g) return;
    const a = g.dataset.g;
    if (a === 'hl-ny') { hlLogga((HAST_RISKER[0]).id); return; }
    if (a === 'hl-spara') { const hi = +g.dataset.hasti; const zon = $('[data-hlzonval]').dataset.hlzonval, typ = ($('[data-hltyp][aria-pressed="true"]') || {}).dataset?.hltyp || 'annat', niva = +(($('[data-hlniva][aria-pressed="true"]') || {}).dataset?.hlniva || 0);
      (st.hlogg = st.hlogg || []).push({ id: 'h' + Date.now(), dag: idag(), hast: hi, zon, typ, niva, text: $('[data-hltext]').value.trim() }); spara(); stangArk();
      kUi.hvy = 'logg'; $$('[data-hvy]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.hvy === 'logg')); const l = $('[data-risklista]'); if (l) l.innerHTML = hastLista(); ritaHastZoner(); hlRaknare();
      toast(ik('bock') + ' Loggat på ' + e(HASTAR[hi].namn)); return; }
    if (a === 'starta') byt(() => fraga(0));
    else if (a === 'nasta') { const i = +app.dataset.fraga; const in1 = $('[data-f]'); if (in1) svar[in1.dataset.f] = in1.type === 'number' || in1.type === 'range' ? +in1.value : in1.value.trim() || 'Andreas'; fraga(i + 1); }
    else if (a === 'bak') { const i = +app.dataset.fraga; i > 0 ? fraga(i - 1) : valkommen(); }
    else if (a === 'till-hopp') { flik = 'hopp'; ritaFlik(); }
    else if (a === 'till-stall') { flik = 'stall'; ritaFlik(); }
    else if (a === 'till-screening') { flik = 'screening'; ritaFlik(); setTimeout(() => { const b = $('.gd-nav [data-gdtill="sjalvtest"]'); b && b.click(); }, 400); }
    else if (a === 'jag-data') oppnaArk('Vem ser mina data?', `<section class="kort"><ul class="jag-lista jag-data">${[['las', 'Bara du', 'Allt sparas på telefonen – inget konto, ingen server i konceptet.'], ['skold', 'Hälsa är känsligt', 'Symtomkollen efter fall sparas inte alls.'], ['bok', 'Ingen delning', 'Tränare och stall ser ingenting utan att du delar.'], ['bak', 'Radera när du vill', 'Börja om tar bort allt på telefonen.']].map(([i, t, u]) => `<li><span class="vt-ik" style="--c:#4f7f8c">${ik(i)}</span><div><b>${t}</b><small>${u}</small></div></li>`).join('')}</ul></section><p class="not">Koncept – i en skarp version gäller GDPR och ett personuppgiftsbiträdesavtal.</p>`);
    else if (a === 'sc-anmal') toast(`${ik('kal')} Anmälan till screeningen kommer i nästa version`);
    else if (a === 'gd-hastlogg') { kUi.avatar = 'hast'; kUi.hvy = 'logg'; flik = 'kropp'; ritaFlik(); }
    else if (a === 'hast-stang') { $('[data-hastkort]').hidden = true; gard && gard.tillbaka(); }
    else if (a === 'checkin') checkin();
    else if (a === 'ck-spara') { st.ck[idag()] = { somn: +$('[data-ck="somn"]').value, energi: +$('[data-ck="energi"]').value, ont: +$('[data-ck="ont"]').value }; spara(); stangArk();
      const k = $('[data-formkort]'); if (k) { const n = document.createElement('div'); n.innerHTML = formKort(); k.replaceWith(n.firstElementChild); } toast(`${ik('bock')} Incheckad – dagsform ${formNu().tal}`); }
    else if (a === 'ark-stang') stangArk();
    else if (a === 'vt-start') { g.hidden = true; uppvarmStart(g.dataset.lista === 'stretch' ? STRETCH : UPPVARM); }
    else if (a === 'iv-start') { g.hidden = true; intervallStart(); }
    else if (a === 'iv-stopp') { clearInterval(vtTimer); $('[data-g="iv-start"]').hidden = false; $('[data-iv-fas]').textContent = 'Stoppad'; }
    else if (a === 'vatska-plus' || a === 'vatska-minus') { const k = idag(); st.vatska = st.vatska || {}; st.vatska[k] = Math.max(0, (st.vatska[k] || 0) + (a === 'vatska-plus' ? 250 : -250)); spara(); vatskaUppdatera(); if (a === 'vatska-plus' && st.vatska[k] >= vatskaMal()) toast(`${ik('bock')} Dagens mål nått`); }
    else if (a === 'hov-planera') { const n = hovNasta(); st.dagbok.push({ id: 'p' + Date.now(), dag: n.datum, hast: dbUi.hast, typ: 'Hovslagare', text: 'Verkning/skoning', betyg: 0 }); spara(); toast(`${ik('bock')} Planerat i dagboken ${new Date(n.datum + 'T12:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' })}`); $('[data-hov]').innerHTML = hovKort(); }
    else if (a === 'and-start') { g.hidden = true; andningStart(); }
    else if (a === 'pass-spara') { const typ = $('[data-ptyp][aria-pressed="true"]').dataset.ptyp, min = +$('[data-pass-min]').value; st.pass.push({ dag: idag(), typ, min, kansla: 2 }); spara();
      $('[data-vecka]').innerHTML = veckoStaplar(); $('[data-plista]').innerHTML = passLista(); toast(`${ik('bock')} ${e(typ)} · ${min} min loggat`); }
    else if (a === 'db-spara') { const t = $('[data-dbtext]'), plan = dbUi.dag > idag(); st.dagbok.push({ id: 'p' + Date.now(), dag: dbUi.dag, hast: dbUi.hast, typ: dbUi.typ, text: t.value.trim() || dbUi.typ, betyg: plan || !['Ridpass', 'Tävling'].includes(dbUi.typ) ? 0 : dbUi.betyg, jag: plan || !['Ridpass', 'Tävling'].includes(dbUi.typ) ? 0 : dbUi.jag }); spara(); t.value = ''; dbRita(); toast(ik('bock') + ' ' + (plan ? 'Planerat' : 'Loggat') + ' för ' + e(HASTAR[dbUi.hast].namn)); }
    else if (a === 'db-stat') { dbUi.stat = !dbUi.stat; g.setAttribute('aria-pressed', dbUi.stat); dbRita(['stat']); }
    else if (a === 'db-till-ny') { $('#db-ny')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('[data-dbtext]')?.focus({ preventScroll: true }), 500); }
    else if (a === 'db-nyhast') toast('Lägg till häst kommer i nästa version');
    else if (a === 'inst') toast('Kommer i nästa version');
    else if (a === 'nollstall') { localStorage.removeItem(NYCKEL); st = { ...STANDARD, ck: {}, pass: exempelPass(), dagbok: exempelDagbok(), sak: [], tavling: [], hjalm: { ar: 2023, fall: false } }; intro(); }
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.f === 'timmar') { svar.timmar = +t.value; $('[data-timmar]').textContent = t.value + ' h'; }
    else if (t.dataset.ck) $(`[data-ckv="${t.dataset.ck}"]`).textContent = t.value + t.dataset.enhet;
    else if (t.dataset.lyft) lyftUppdatera();
    else if (t.hasAttribute('data-pass-min')) $('[data-pmin]').textContent = t.value + ' min';
    else if (t.hasAttribute('data-vilopuls')) { st.vilopuls = +t.value; spara(); $('[data-puls]').innerHTML = pulsZoner(); $('[data-vp]').textContent = t.value + ' slag/min'; }
    else if (t.dataset.iv) { $(`[data-ivv="${t.dataset.iv}"]`).textContent = t.value + (t.dataset.iv === 'varv' ? ' varv' : ' min'); }
    else if (t.hasAttribute('data-timmar-idag')) { st.vatskaTim = +t.value; spara(); vatskaUppdatera(); }
    else if (t.hasAttribute('data-temp')) { st.temp = +t.value; tackeUppdatera(); }
    else if (t.hasAttribute('data-hjalm')) { st.hjalm.ar = +t.value; spara(); hjalmUppdatera(); }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches('.falt')) $('[data-g="nasta"]')?.click(); if (ev.key === 'Escape') stangArk(); });
  addEventListener('resize', droppe);
  // visningssidan styr appen
  addEventListener('message', (ev) => {
    if (ev.origin !== location.origin || !ev.data || !ev.data.up) return;
    if (ev.data.up === 'om') intro();
    else if (ev.data.up === 'visning') intro(true);
    else if (ev.data.up === 'flik') { if (!st.profil) { st.profil = { ...svar, skapad: Date.now() }; spara(); } flik = ev.data.v; huvud(flik);
      // visningssidans knapp Hästen: Kroppen med 3D-hästen (Kroppen = ryttaren)
      if (flik === 'kropp' && ev.data.avatar) setTimeout(() => { const b = [...document.querySelectorAll('.kr-avatar button')].find((k) => (ev.data.avatar === 'hast' ? /Häst/ : /Ryttare/).test(k.textContent)); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }, 350); }
  });
  intro();
})();

/* Klientdata för rapportmallarna (UPerformance · UP Personal Best™).
   RIKTIGA personuppgifter och hälsodata: filen ligger bara lokalt, är undantagen i git (.gitignore) och publiceras aldrig.
   Mallarna läser bara window.UPRapportData – en ny klient = en ny datafil med samma form.

   Källor (Downloads, användarens filer):
   - UP-testet "Jesper Hemdarve UP test 2611.pdf" sida 1 (Rörlighet, Funktion, Styrka + Balans) – Dale Reese
   - samma fil sida 2 (InBody 380, kroppssammansättning, 2026-11-27, JOOL Group)
   - samma fil sida 3–7 (VALD-rapporten: hållning, antropometri, bålflexion, squat, sitt till stå)
   - "Jesper Hemdarve 27-Nov-2026.pdf" (Kinetikiq, overhead squat 27-Nov-2026 09:48)
   - "Jesper Hemdarve övningar.pdf" (träningsprogrammet, Dale Reese) och "JH funktionsövningar.pptx" (plyometrisk uppvärmning)

   betyg 1–4 = UP-testets skala. Satt bara där rapporten färgmarkerar värdet: grön ruta = 4, vit ruta (grön siffra utan fyllning) = 3,
   gul ruta = 2, röd ruta = 1. Övriga värden har inget betyg – mallarna jämför dem bara med normen som står i källan.
   Texterna är rapportens egna (stavfel rättade, innehållet oförändrat). Siffror med decimalkomma skrivs här som tal. */
window.UPRapportData = {
  klient: { namn: 'Jesper Hemdarve', fodd: '1980-09-16', alder: 46, kon: 'man', foretag: 'JOOL Group' },
  test: { datum: '2026-11-27', testledare: 'Dale Reese', titel: 'Rörlighet, Funktion, Styrka + Balans' },

  skala: [
    { betyg: 4, text: 'Bra – behåll', original: 'good maintain' },
    { betyg: 3, text: 'Bra – kan bli bättre', original: 'good can be better' },
    { betyg: 2, text: 'Behöver förbättras', original: 'improvement needed' },
    { betyg: 1, text: 'Direkt risk', original: 'direct risk' },
  ],

  syfte: 'Testet har för syfte att se var du eventuellt kan lägga ned mer arbete i förebyggande syfte, alternativt ett friskvärde som kan användas som målsättning vid rehabilitering. Styrka och kondition är färskvara: för att behålla eller förbättra dem ska den dagliga rutinen innehålla träning av såväl kroppen som hjärnan. En aktiv individ har många saker som måste stämma överens för att nå toppprestationer. Hoppas att vi tillsammans kan etablera både bra vanor och en skadefri träning.',

  // Testledarens bedömning (Dale Reese) – rapportens text, stavningen rättad
  bedomning: 'Du har en bra grundrörlighet att använda för aktivitet. I de funktionella testerna syns att du är stel i hamstrings (baksidan av låren), och i huksittning faller du utåt med höger fot – en löpanalys för rätt skor, eventuellt inlägg, rekommenderas (förslag: Löplabbet i Göteborg). Styrkemässigt finns en del att jobba med i musklerna kring bålen och bäcken/rygg. Överkroppen har fullgod funktion: god hållning, bra axelpress- och handstyrka. Balans och koordination utan anmärkning.',

  matt: {
    vikt: { v: 86.6, enh: 'kg' },
    langd: { v: 177.0, enh: 'cm' },
    bmi: { v: 27.6, norm: 'Män: normal 20–25, måttlig övervikt 26–30, överviktig > 30', lage: 'Måttlig övervikt' },
  },

  // UP-testet (sida 1)
  up: {
    fotDorsiflex: { namn: 'Fotledens dorsalflexion', hoger: { v: 39, betyg: 4 }, vanster: { v: 22, betyg: 3 }, enh: '°' },
    hallning: {
      golvTillHoft: { namn: 'Golv till höfthöjd', hoger: 99, vanster: 98, enh: 'cm' },
      golvTillAxel: { namn: 'Golv till axelhöjd', hoger: 150, vanster: 148, enh: 'cm' },
      backenlutning: { namn: 'Bäckenlutning', v: 10, enh: '°' },
      wingspan: { namn: 'Wingspan', v: 177, enh: 'cm', kvot: 1.00, text: 'Wingspan ≅ längd' },
    },
    balflexion: { namn: 'Bålflexion (trunk flexion)', v: 121, enh: '°', betyg: 3 },
    squat: {
      knaflexion: { namn: 'Knäflexion', hoger: { v: 132, betyg: 4 }, vanster: { v: 122, betyg: 4 }, enh: '°' },
      hoftflexion: { namn: 'Höftflexion', hoger: { v: 127, betyg: 4 }, vanster: { v: 140, betyg: 4 }, enh: '°' },
      ryggflexion: { namn: 'Ryggflexion', v: 55, enh: '°' },
    },
    imtp: { namn: 'Isometriskt lårdrag', kraft: 1655, kraftEnh: 'N', kg: 168.7, perKg: { v: 1.9, betyg: 2 }, norm: { min: 3.0, max: 3.6, text: 'Normalt lyft per kg kroppsvikt är 3,0–3,6' } },
    axelpress: {
      namn: 'Isometrisk axelpress',
      hoger: { kg: 31.8, perKg: 0.37, betyg: 4 },
      vanster: { kg: 33.5, perKg: 0.39, betyg: 4 },
      norm: { min: 0.15, max: 0.22, text: 'Normal kraft per kg kroppsvikt är 0,15–0,22' },
      lsi: { v: -5.1, text: 'Lem Symmetri Index (LSI). Minus = vänster sida är bättre än höger.' },
    },
    balans: {
      namn: 'Stående balans',
      ogonOppna: { v: 86, enh: 'mm²' },
      ogonStangda: { v: 30, enh: 'mm²' },
      svajindex: { v: 0.3, betyg: 4 },
      norm: 'Ett svajindex mellan 1,5 och 3,0 anses vara normalt. Högre värden tyder på ett behov av balansträning.',
    },
    handstyrka: {
      namn: 'Handstyrka', hoger: 50.4, vanster: 48.7, enh: 'kg',
      norm: { grupp: 'Män 45–49 år', svag: '< 34,8', normal: '34,8–54,6', stark: '> 54,7', normalMin: 34.8, normalMax: 54.6 },
    },
    sittTillStaende: { namn: 'Sitt till stående, 5 repetitioner', tid: { v: 6.4, enh: 's' }, centrumrorelse: { v: 29.4, enh: 'mm' } },
    cmj: { namn: 'Counter Movement Jump', effekt: { v: 42.1, enh: 'W/kg' }, hopphojd: { v: 28.9, enh: 'cm' }, placering: { v: 59, enh: '%', text: 'i din ålders- och könsgrupp' }, mal: 'Atleter ska ha över 75 %' },
  },

  // InBody 380 (sida 2)
  inbody: {
    modell: 'InBody 380', // källan: UP-testet sida 2 (rättat lokalt 2026-12-09 – fältet fanns inte; kopian före ändringen: data-klient.js.orig)
    datum: '2026-11-27',
    fettProcent: { v: 28.6, enh: '%', text: 'Fettvikt / kroppsvikt' },
    fettVikt: { v: 24.8, enh: 'kg', text: 'Kroppsfett: den totala vikten av både underhudsfett och fett runt inre organ.' },
    fettfriVikt: { v: 61.8, enh: 'kg', text: 'Den muskelmassa du kan påverka och bygga upp genom träning.' },
    skelettmuskel: { v: 34.9, enh: 'kg', text: 'Den muskelmassa du kan påverka och bygga upp genom träning.' },
    segment: { // fettfri vikt per kroppsdel (kg), bokstäverna som i rapportens kroppsbild
      hArm: { bokstav: 'A', namn: 'Höger arm', v: 3.46 },
      vArm: { bokstav: 'B', namn: 'Vänster arm', v: 3.47 },
      bal: { bokstav: 'C', namn: 'Bål och bröstkorg', v: 27.4 },
      hBen: { bokstav: 'D', namn: 'Höger ben', v: 9.58 },
      vBen: { bokstav: 'E', namn: 'Vänster ben', v: 9.67 },
    },
    visceralFett: { v: 10, mal: 10, text: 'Uppskattar mängden fett runt de inre organen i bukhålan. Ett lågt värde är fördelaktigt för hjärt- och kärlhälsan. 10 och under är målsättning.' },
    testvarde: {
      v: 69,
      skala: [ { fran: 0, till: 60, text: 'Risk' }, { fran: 60, till: 70, text: 'Bör förbättras' }, { fran: 70, till: 80, text: 'Normal' }, { fran: 80, till: 90, text: 'Hälsosam' }, { fran: 90, till: 100, text: 'Atletisk' } ],
    },
    kroppsvatska: { v: 45.3, enh: 'l', text: 'All vätska i kroppen, både inuti cellerna (ICW, främst i musklerna) och utanför cellerna (ECW).' },
    bmr: { v: 1705, enh: 'kcal', text: 'Hur många kilokalorier kroppen gör av med under 24 timmar i full vila. Står vanligtvis för cirka 60–75 % av det totala dagliga energibehovet.' },
  },

  // VALD-rapporten (sida 3–7)
  vald: {
    hallning: {
      axelfall: { namn: 'Axelfall', v: 2.0, enh: 'cm', sida: 'vänster' },
      hoftfall: { namn: 'Höftfall', v: 0.9, enh: 'cm', sida: 'vänster' },
      nackflexion: { namn: 'Nackflexion', v: 1, enh: '°' },
      backenFram: { namn: 'Bäckenets framåtlutning', v: 10, enh: '°' },
    },
    antropometri: {
      langd: { namn: 'Stående längd (max)', v: 171, enh: 'cm' },
      wingspan: { namn: 'Wingspan', v: 177, enh: 'cm' },
      wingspanMinusLangd: { namn: 'Wingspan minus längd', v: 5.4, enh: 'cm' },
      wingspanKvot: { namn: 'Wingspan / längd', v: 1.03 },
      bal: { namn: 'Bållängd', v: 55.3, enh: 'cm' },
      sidor: [ // vänster, höger, asymmetri %
        { namn: 'Armlängd', vanster: 53.3, hoger: 54.2, asym: 2 },
        { namn: 'Överarm', vanster: 29.0, hoger: 29.5, asym: 2 },
        { namn: 'Underarm', vanster: 24.3, hoger: 24.6, asym: 1 },
        { namn: 'Hand', vanster: 20.6, hoger: 21.0, asym: 2 },
        { namn: 'Benlängd', vanster: 82.1, hoger: 82.5, asym: 0 },
        { namn: 'Lår', vanster: 42.0, hoger: 42.0, asym: 0 },
        { namn: 'Underben', vanster: 40.1, hoger: 40.6, asym: 1 },
        { namn: 'Fot', vanster: 20.3, hoger: 19.9, asym: 2 },
      ],
      enh: 'cm',
    },
    balflexion: { namn: 'Bålflexion', topp: 121, snitt: 121, enh: '°', normalMin: 100, normalMax: 130, lage: 'Inom normalt' },
    squat: {
      knaflexionMax: { namn: 'Knäflexion (max)', vanster: 122, hoger: 132, enh: '°', normalMin: 99, normalMax: 133, text: 'Knäflexionen var 7,4 % större på höger sida', lage: 'Inom normalt' },
      sidor: [
        { namn: 'Höftflexion i botten', vanster: 140, hoger: 127, asym: 10 },
        { namn: 'Fotledens dorsalflexion i botten', vanster: 14, hoger: 39, asym: 65 },
        { namn: 'Knäflexion (snitt)', vanster: 103, hoger: 98, asym: 5 },
      ],
      enh: '°',
      ovrigt: [
        { namn: 'Ryggradsflexion i botten', v: '10°' },
        { namn: 'Bålflexion i botten', v: '52°' },
        { namn: 'Ryggradens sidoböjning i botten', v: '0° åt höger' },
        { namn: 'Bålens sidoböjning i botten', v: '9° åt vänster' },
        { namn: 'Knä–fotled-kvot i botten', v: '1,30' },
      ],
    },
    sittTillStaende: { namn: 'Sitt till stå, 5 repetitioner', tid: 6.4, snittPerRep: 1.3, sidledsrorelse: 29, enhTid: 's', enhRorelse: 'mm' },
  },

  // Kinetikiq – overhead squat (27-Nov-2026 09:48, vikt vid mätningen 84 kg)
  kinetikiq: {
    ovning: 'Overhead squat', tid: '09:48', viktVidMatning: 84,
    reps: [ // höft
      { rep: 1, minV: 73, minH: 89, maxV: 174, maxH: 178, romV: 101, romH: 89, romSnitt: 95, hastV: 27.6, hastH: 24.2, hastSnitt: 25.9, asym: '13 % vänster' },
      { rep: 2, minV: 74, minH: 85, maxV: 173, maxH: 178, romV: 99, romH: 93, romSnitt: 96, hastV: 43.3, hastH: 40.8, hastSnitt: 42.0, asym: '6 % vänster' },
    ],
    kontraktioner: [ // nyckelben: förflyttning (cm) och hastighet (m/s), snitt vänster/höger
      { namn: 'Rep 1 · kontraktion 1', cm: 71.1, ms: 0.35 },
      { namn: 'Rep 1 · kontraktion 2', cm: 72.4, ms: 0.43 },
      { namn: 'Rep 2 · kontraktion 1', cm: 70.8, ms: 0.44 },
      { namn: 'Rep 2 · kontraktion 2', cm: 42.9, ms: 0.63 },
    ],
    enh: { vinkel: '°', hast: '°/s' },
  },

  // Träningsprogrammet (Dale Reese) och funktionsövningarna
  program: {
    kondition: {
      namn: 'Cykelintervaller',
      syfte: 'Bygger upp konditionen och uthålligheten. Fyra alternativ att välja mellan – kan även göras på crosstrainer.',
      stretch: 'Framsida och baksida av låren, pinnövningar utfall, ljumsken och squats',
      pass: [
        { nr: 1, langd: '60 min + stretch', uppv: '8 min cykel', delar: ['10 × 15 s, 15 s vila', 'Återhämtning 5 min cykel', '8 × 70 s, 20 s vila'], nedv: '10 min cykel' },
        { nr: 2, langd: '62 min + stretch', uppv: '8 min cykel', delar: ['Fartlek: 3 × (60 s – 30 s vila + 90 s – 30 s vila + 2 min – 60 s vila + 2½ min)', '2 min vila mellan varje intervall'], nedv: '5 min cykel' },
        { nr: 3, langd: '60 min + stretch', uppv: '8 min cykel', delar: ['6 × 3 min, 60 s vila'], nedv: '8 min cykel' },
        { nr: 4, langd: '70 min + stretch', uppv: '8 min cykel', delar: ['10 × 60 s, 20 s vila', '5 × 2 min, 45 s vila', '10 × 15 s, 15 s vila (snabbt)'], nedv: '8 min cykel' },
      ],
    },
    ovningar: [
      { omrade: 'Funktion', namn: 'Stretch baksidan av låret, sittande med pinne', dos: '8 s × 6 per ben', text: 'Försök räta ut benet i positionen.' },
      { omrade: 'Funktion', namn: 'Stretch baksidan av låret, liggande', dos: '8 s × 6 per ben' },
      { omrade: 'Rörlighet', namn: 'Höftrotation sittande (HR15)', dos: '8 s press + 20 s töj, växla ben', text: 'Rak rygg. A: höger fot mot utsidan av vänster knä, pressa knät inåt–uppåt mot händerna. Slappna av. B: dra knät neråt med händerna.' },
      { omrade: 'Styrka', namn: 'Roddrag', dos: '15 ggr × 2', text: 'För musklerna som för skuldran bakåt.' },
      { omrade: 'Styrka', namn: 'Armbågsrullning på boll', dos: '20 s × 2', text: 'Knästående, rulla bollen framåt med spänd mage/rygg och dra tillbaka. Stegring: längre fram, längre tid. Avbryt innan muskulaturen inte klarar att stabilisera svanken.' },
      { omrade: 'Styrka', namn: 'Bäckenlyft med underben på kudde', dos: '8 s × 6 per ben', text: 'Ryggliggande, lyft ett ben och håll stabiliteten i mage/rygg. Stegring: bara hälen mot kudden, armarna i kors.' },
      { omrade: 'Styrka', namn: '”Fågelhunden” på boll', dos: '10 s × 6', text: 'Framliggande på boll, lyft växelvis motsatt arm och ben – sträva efter att bli så lång som möjligt. Stegring: längre tid, viktmanschetter.' },
    ],
    uppvarmning: {
      namn: 'Plyometrisk uppvärmning', dos: '20 s arbete, 10 s vila',
      ovningar: ['Hoppknäböj (squat jacks)', 'Utfall till knälyft'],
      kalla: 'JH funktionsövningar (övningarna tolkade ur bilderna)',
    },
  },
};

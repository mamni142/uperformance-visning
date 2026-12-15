/* Klientdatans form utan värden (rapportmallarna, 2026-12-09) – window.UPRapportStruktur.
   Används av "Tom mall" (laddas ner som data-ny-klient.js när ingen klient är laddad) och av kontrollen när en fil laddas
   (fel typ, okända nycklar, fält som inte är ifyllda). Innehåller INGA klientvärden: tal = null, texter = '', listor i
   programmet har ett tomt element. Kvar står bara etiketter som mätutrustningen själv skriver ut (namn, enheter,
   segmentens bokstäver), UP-testets skala 1–4 och InBody-testvärdets fem band.

   Fält som får saknas (mallarna klarar sig utan dem):
   - inbody.modell                 – vågens modell, t.ex. "InBody 380" (utan: "InBody")
   - test.uppfoljning              – datum för nästa test (rad i Rekordtrappan / sidfoten)
   - program.ovningar[].steg       – vilket steg i Ditt nästa steg övningen hör till (id: styrka, baksida, rorlighet, spanst, kondition)
   - program.steg[]                – egna steg { id, rubrik, regel, darfor } som ersätter de inbyggda reglerna
   - program.varning               – testledarens varning/råd som ska stå vid programmet
   - skala[].etikett               – kort etikett i skalbrickan (utan: betyget som siffra)
   - forra                         – förra testets värden i samma form (jämförelsen i mall 5; bara tal som finns i båda räknas)
   Allt annat i formen nedan ska finnas – saknas ett tal visas "–" och kontrollen räknar det som ej ifyllt. */
window.UPRapportStruktur = {
  klient: { namn: '', fodd: '', alder: null, kon: '', foretag: '' },
  test: { datum: '', testledare: '', titel: 'Rörlighet, Funktion, Styrka + Balans' },

  skala: [
    { betyg: 4, text: 'Bra – behåll', original: 'good maintain' },
    { betyg: 3, text: 'Bra – kan bli bättre', original: 'good can be better' },
    { betyg: 2, text: 'Behöver förbättras', original: 'improvement needed' },
    { betyg: 1, text: 'Direkt risk', original: 'direct risk' },
  ],

  syfte: '',
  bedomning: '',

  matt: {
    vikt: { v: null, enh: 'kg' },
    langd: { v: null, enh: 'cm' },
    bmi: { v: null, norm: '', lage: '' },
  },

  up: {
    fotDorsiflex: { namn: 'Fotledens dorsalflexion', hoger: { v: null, betyg: null }, vanster: { v: null, betyg: null }, enh: '°' },
    hallning: {
      golvTillHoft: { namn: 'Golv till höfthöjd', hoger: null, vanster: null, enh: 'cm' },
      golvTillAxel: { namn: 'Golv till axelhöjd', hoger: null, vanster: null, enh: 'cm' },
      backenlutning: { namn: 'Bäckenlutning', v: null, enh: '°' },
      wingspan: { namn: 'Wingspan', v: null, enh: 'cm', kvot: null, text: '' },
    },
    balflexion: { namn: 'Bålflexion (trunk flexion)', v: null, enh: '°', betyg: null },
    squat: {
      knaflexion: { namn: 'Knäflexion', hoger: { v: null, betyg: null }, vanster: { v: null, betyg: null }, enh: '°' },
      hoftflexion: { namn: 'Höftflexion', hoger: { v: null, betyg: null }, vanster: { v: null, betyg: null }, enh: '°' },
      ryggflexion: { namn: 'Ryggflexion', v: null, enh: '°' },
    },
    imtp: { namn: 'Isometriskt lårdrag', kraft: null, kraftEnh: 'N', kg: null, perKg: { v: null, betyg: null }, norm: { min: null, max: null, text: '' } },
    axelpress: {
      namn: 'Isometrisk axelpress',
      hoger: { kg: null, perKg: null, betyg: null },
      vanster: { kg: null, perKg: null, betyg: null },
      norm: { min: null, max: null, text: '' },
      lsi: { v: null, text: '' },
    },
    balans: {
      namn: 'Stående balans',
      ogonOppna: { v: null, enh: 'mm²' },
      ogonStangda: { v: null, enh: 'mm²' },
      svajindex: { v: null, betyg: null },
      // blanketten "Balans på ett ben" (höger och vänster var för sig) – när den är ifylld visar mallarna den i stället för stående balans
      ettBen: { hoger: { ogonOppna: null, ogonStangda: null, svajindex: null, betyg: null }, vanster: { ogonOppna: null, ogonStangda: null, svajindex: null, betyg: null } },
      norm: '',
    },
    handstyrka: {
      namn: 'Handstyrka', hoger: null, vanster: null, enh: 'kg',
      norm: { grupp: '', svag: '', normal: '', stark: '', normalMin: null, normalMax: null },
    },
    sittTillStaende: { namn: 'Sitt till stående, 5 repetitioner', tid: { v: null, enh: 's' }, centrumrorelse: { v: null, enh: 'mm' } },
    cmj: { namn: 'Counter Movement Jump', effekt: { v: null, enh: 'W/kg' }, hopphojd: { v: null, enh: 'cm' }, placering: { v: null, enh: '%', text: '' }, mal: '' },
  },

  inbody: {
    datum: '',
    fettProcent: { v: null, enh: '%', text: '' },
    fettVikt: { v: null, enh: 'kg', text: '' },
    fettfriVikt: { v: null, enh: 'kg', text: '' },
    skelettmuskel: { v: null, enh: 'kg', text: '' },
    segment: {
      hArm: { bokstav: 'A', namn: 'Höger arm', v: null },
      vArm: { bokstav: 'B', namn: 'Vänster arm', v: null },
      bal: { bokstav: 'C', namn: 'Bål och bröstkorg', v: null },
      hBen: { bokstav: 'D', namn: 'Höger ben', v: null },
      vBen: { bokstav: 'E', namn: 'Vänster ben', v: null },
    },
    visceralFett: { v: null, mal: null, text: '' },
    testvarde: {
      v: null,
      skala: [ { fran: 0, till: 60, text: 'Risk' }, { fran: 60, till: 70, text: 'Bör förbättras' }, { fran: 70, till: 80, text: 'Normal' }, { fran: 80, till: 90, text: 'Hälsosam' }, { fran: 90, till: 100, text: 'Atletisk' } ],
    },
    kroppsvatska: { v: null, enh: 'l', text: '' },
    bmr: { v: null, enh: 'kcal', text: '' },
  },

  vald: {
    hallning: {
      axelfall: { namn: 'Axelfall', v: null, enh: 'cm', sida: '' },
      hoftfall: { namn: 'Höftfall', v: null, enh: 'cm', sida: '' },
      nackflexion: { namn: 'Nackflexion', v: null, enh: '°' },
      backenFram: { namn: 'Bäckenets framåtlutning', v: null, enh: '°' },
    },
    antropometri: {
      langd: { namn: 'Stående längd (max)', v: null, enh: 'cm' },
      wingspan: { namn: 'Wingspan', v: null, enh: 'cm' },
      wingspanMinusLangd: { namn: 'Wingspan minus längd', v: null, enh: 'cm' },
      wingspanKvot: { namn: 'Wingspan / längd', v: null },
      bal: { namn: 'Bållängd', v: null, enh: 'cm' },
      sidor: [
        { namn: 'Armlängd', vanster: null, hoger: null, asym: null },
        { namn: 'Överarm', vanster: null, hoger: null, asym: null },
        { namn: 'Underarm', vanster: null, hoger: null, asym: null },
        { namn: 'Hand', vanster: null, hoger: null, asym: null },
        { namn: 'Benlängd', vanster: null, hoger: null, asym: null },
        { namn: 'Lår', vanster: null, hoger: null, asym: null },
        { namn: 'Underben', vanster: null, hoger: null, asym: null },
        { namn: 'Fot', vanster: null, hoger: null, asym: null },
      ],
      enh: 'cm',
    },
    balflexion: { namn: 'Bålflexion', topp: null, snitt: null, enh: '°', normalMin: null, normalMax: null, lage: '' },
    squat: {
      knaflexionMax: { namn: 'Knäflexion (max)', vanster: null, hoger: null, enh: '°', normalMin: null, normalMax: null, text: '', lage: '' },
      sidor: [
        { namn: 'Höftflexion i botten', vanster: null, hoger: null, asym: null },
        { namn: 'Fotledens dorsalflexion i botten', vanster: null, hoger: null, asym: null },
        { namn: 'Knäflexion (snitt)', vanster: null, hoger: null, asym: null },
      ],
      enh: '°',
      ovrigt: [
        { namn: 'Ryggradsflexion i botten', v: '' },
        { namn: 'Bålflexion i botten', v: '' },
        { namn: 'Ryggradens sidoböjning i botten', v: '' },
        { namn: 'Bålens sidoböjning i botten', v: '' },
        { namn: 'Knä–fotled-kvot i botten', v: '' },
      ],
    },
    sittTillStaende: { namn: 'Sitt till stå, 5 repetitioner', tid: null, snittPerRep: null, sidledsrorelse: null, enhTid: 's', enhRorelse: 'mm' },
  },

  kinetikiq: {
    ovning: 'Overhead squat', tid: '', viktVidMatning: null,
    reps: [
      { rep: null, minV: null, minH: null, maxV: null, maxH: null, romV: null, romH: null, romSnitt: null, hastV: null, hastH: null, hastSnitt: null, asym: '' },
    ],
    kontraktioner: [
      { namn: '', cm: null, ms: null },
    ],
    enh: { vinkel: '°', hast: '°/s' },
  },

  program: {
    kondition: {
      namn: '', syfte: '', stretch: '',
      pass: [ { nr: null, langd: '', uppv: '', delar: [''], nedv: '' } ],
    },
    ovningar: [ { omrade: '', namn: '', dos: '', text: '' } ],
    uppvarmning: { namn: '', dos: '', ovningar: [''], kalla: '' },
  },
};

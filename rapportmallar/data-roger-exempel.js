// Avidentifierad visningskopia: namn och företag borttagna.
window.UPRogerData = {
  "klient": {
    "namn": "Klient",
    "foretag": "",
    "alder": 64
  },
  "test": {
    "datum": "2026-11-26",
    "datumText": "26 november 2026",
    "kalla": "InBody 380 och funktionella tester 2026-11-26",
    "forbehall": "Underlag för träning och uppföljning, inte medicinsk diagnos"
  },
  "kropp": {
    "nyckeltal": [
      {
        "etikett": "Vikt",
        "varde": "105,0",
        "enhet": "kg",
        "under": "InBody 380, 26 nov 2026"
      },
      {
        "etikett": "Längd",
        "varde": "178",
        "enhet": "cm",
        "under": "Armspann 174,5 cm"
      },
      {
        "etikett": "BMI",
        "varde": "33,1",
        "enhet": "",
        "under": "Källgräns övervikt > 30"
      },
      {
        "etikett": "Ålder",
        "varde": "64",
        "enhet": "år",
        "under": "Referensgrupp män 60–64"
      }
    ],
    "sammansattning": {
      "under": "Kilogram · Fettandel 27,3 %",
      "max": 90,
      "rader": [
        {
          "namn": "Kroppsvätska",
          "v": 56.4
        },
        {
          "namn": "Skelettmuskel",
          "v": 42.9
        },
        {
          "namn": "Fettfri massa",
          "v": 76.3
        },
        {
          "namn": "Fettmassa",
          "v": 28.7
        }
      ],
      "not": "Fettfri massa rymmer mer än muskler, och kroppsvätskan ingår i den fettfria massan – delmåtten kan därför inte summeras."
    },
    "segment": {
      "under": "Kilogram",
      "delar": [
        {
          "id": "arm-h",
          "namn": "Arm H",
          "v": 5
        },
        {
          "id": "arm-v",
          "namn": "Arm V",
          "v": 4.9
        },
        {
          "id": "bal",
          "namn": "Bål",
          "v": 35.2
        },
        {
          "id": "ben-h",
          "namn": "Ben H",
          "v": 10.9
        },
        {
          "id": "ben-v",
          "namn": "Ben V",
          "v": 10.8
        }
      ]
    },
    "hallning": {
      "tal": [
        {
          "etikett": "Golv–höft, H / V",
          "varde": "91,7 / 92,2"
        },
        {
          "etikett": "Golv–axel, H / V",
          "varde": "141,3 / 139,3"
        },
        {
          "etikett": "Bäckenlutning",
          "varde": "11,7"
        }
      ],
      "rader": [
        "Armspann 174,5 cm mot kroppslängd 178,0 cm – nära ett-till-ett.",
        "Enheter för höjd- och vinkelmått anges inte i underlaget och har därför lämnats utan enhet här."
      ]
    }
  },
  "funktion": {
    "rorlighet": {
      "under": "Höger / vänster · grader enligt källan",
      "max": 110,
      "par": [
        {
          "namn": "Fotdorsalflexion",
          "h": 27,
          "v": 31,
          "lage": "godkant",
          "text": "Fotdorsalflexion 27 / 31 – godkänt"
        },
        {
          "namn": "Knäflexion",
          "h": 92.1,
          "v": 95.3,
          "lage": "godkant",
          "text": "Knäflexion 92,1 / 95,3 – godkänt"
        },
        {
          "namn": "Höftflexion",
          "h": 82.6,
          "v": 85.1,
          "lage": "prioriterat",
          "text": "Höftflexion 82,6 / 85,1 – prioriterat"
        }
      ],
      "rader": [
        {
          "text": "Ryggflexion 48,5 utan sidovärde"
        }
      ]
    },
    "styrka": {
      "under": "Lårdrag i kg per kroppsvikt",
      "max": 4,
      "varde": 1.6,
      "mal": 3,
      "malTill": 3.6,
      "malText": "Mål 3",
      "lage": "forbattra",
      "rader": [
        {
          "text": "1,6 mot källans 3,0–3,6 – förbättringsområde",
          "lage": "forbattra"
        },
        {
          "text": "Axelpress 19,5 / 18,1 kg – inom 0,15–0,22 per kg"
        },
        {
          "text": "Handstyrka 39,29 / 40,6 kg – normal 30,3–48,1"
        },
        {
          "text": "LSI 7,3 % avser sidodifferens, ej symmetrikvot"
        }
      ]
    },
    "balans": {
      "under": "Svajindex · källans norm 1,5–3,0",
      "max": 8,
      "h": 6.1,
      "v": 1.6,
      "normFran": 1.5,
      "normTill": 3,
      "lageH": "forbattra",
      "lageV": "godkant",
      "rader": [
        {
          "text": "Höger 6,1 över norm · vänster 1,6 inom norm",
          "lage": "forbattra"
        },
        {
          "text": "Svajarea 571 / 1 005 mm² öppna ögon, 3 500 / 1 598 mm² stängda"
        },
        {
          "text": "Sidodifferens 54,3 % (stängda ögon)",
          "lage": "prioriterat"
        },
        {
          "text": "−12,4 % (öppna ögon) bör kontrolleras mot råvärdena"
        }
      ]
    },
    "fokus": {
      "under": "Tre prioriteringar utifrån mätningarna",
      "steg": [
        {
          "rubrik": "Progressiv benstyrka",
          "text": "Lårdraget ligger under källans referens. Öka belastningen gradvis i ben- och höftstyrka med kontrollerad teknik och jämna mellanrum mellan passen."
        },
        {
          "rubrik": "Höftmobilitet och knäböjsteknik",
          "text": "Höftflexionen är rödmarkerad i underlaget. Arbeta med kontrollerad rörlighet i höft och en knäböjsteknik som du äger – källan anger inga gränsvärden."
        },
        {
          "rubrik": "Enbensbalans",
          "text": "Höger svajindex ligger över källans norm. Träna trygg enbensbalans nära stöd och öka svårighetsgraden stegvis."
        }
      ]
    },
    "sitt": {
      "tal": [
        {
          "varde": "12,87",
          "enhet": "s",
          "under": "5 repetitioner"
        },
        {
          "varde": "92,3",
          "enhet": "mm",
          "under": "Centrumrörelse"
        }
      ]
    },
    "farg": {
      "rader": [
        {
          "lage": "godkant",
          "text": "Godkänt – bibehåll"
        },
        {
          "lage": "forbattra",
          "text": "Förbättringsområde"
        },
        {
          "lage": "prioriterat",
          "text": "Prioriterat fokus"
        }
      ],
      "not": "Färgerna följer källans bedömningsskala 4–1. Underlaget är träningsstöd, inte diagnos."
    }
  },
  "enkelt": {
    "rubrik": "Vad betyder dina resultat?",
    "ingress": "Kort version på två sidor. Alla mätvärden finns i den fullständiga rapporten.",
    "kropp": {
      "rubrik": "Din kropp i två delar",
      "under": "105,0 kg totalt · längd 178 cm · BMI 33,1",
      "fettProc": 27.3,
      "fettfriProc": 72.7,
      "fettEtikett": "27,3 %",
      "fettfriEtikett": "72,7 % fettfri massa",
      "fettText": "Fett 28,7 kg",
      "fettfriText": "Fettfri 76,3 kg",
      "text": "Fettfri massa är allt som inte är fett: muskler, skelett, organ och vätska. Musklerna väger 42,9 kg och ingår i de 76,3 kilona."
    },
    "organ": {
      "rubrik": "Fett kring organen",
      "niva": 14,
      "mal": 10,
      "max": 20,
      "nivaText": "Nivå 14",
      "malText": "mål 10",
      "duText": "du 14",
      "under": "Skala 0–20, inte kilogram",
      "text": "Ett mått på fettet runt de inre organen, som påverkar hjärta och kärl. Originalets mål är 10 eller lägre."
    },
    "bra": {
      "rubrik": "Det som redan är bra",
      "rader": [
        {
          "fet": "Handgrepp 39,3 / 40,6 kg",
          "text": "inom originalets normalvärde för män 60–64 år."
        },
        {
          "fet": "Axelpress 0,19 / 0,17 per kg",
          "text": "inom originalets intervall 0,15–0,22."
        },
        {
          "fet": "Fot och knä",
          "text": "grönmarkerade i originalet. Behåll det du redan gör."
        }
      ]
    },
    "krut": {
      "rubrik": "Tre saker att lägga krut på",
      "kort": [
        {
          "rubrik": "Benstyrka",
          "ikon": "i-styrka",
          "betyder": "Benen orkar mindre än originalets referens när du reser dig, går i trappor eller bär. Styrka gör vardagen lättare – men inget resultat är garanterat.",
          "varde": "1,6 kg per kilo kroppsvikt",
          "under": "Originalets referens: 3,0–3,6",
          "gor": "res dig ur stolen utan händer"
        },
        {
          "rubrik": "Höftrörlighet",
          "ikon": "i-rorlighet",
          "betyder": "Höften är rödmarkerad i testet. Det är en träningssignal, inte en diagnos. Bättre rörlighet gör det lättare att böja sig och sätta sig.",
          "varde": "82,6° / 85,1° i squat",
          "under": "Höger / vänster enligt originalet",
          "gor": "små höftfällningar sittande"
        },
        {
          "rubrik": "Balans",
          "ikon": "i-svaj",
          "betyder": "Höger ben svajar mer än vänster i testet. Balans gör dig tryggare när du reser dig, tar trappan eller bär något.",
          "varde": "Svajindex 6,1 höger · 1,6 vänster",
          "under": "Högre tal = mer svaj i detta test",
          "gor": "stå på ett ben nära bänken"
        }
      ]
    },
    "fot": "Källa: InBody 380 och funktionella tester 2026-11-26. Färgerna visar träningsfokus, inte sjukdom. Underlag för träning – inte medicinsk diagnos."
  },
  "start": {
    "rubrik": "En enkel start – åtta veckor",
    "ingress": "Ett försiktigt förslag, inte ett prestationsprogram. Börja lättare om något känns fel.",
    "ovningar": {
      "rubrik": "Sex enkla övningar",
      "under": "Två pass i veckan, till exempel måndag och torsdag",
      "rader": [
        {
          "namn": "Uppresning från stol",
          "text": "Hög stabil stol. Använd händerna vid behov."
        },
        {
          "namn": "Ben bakåt med stöd",
          "text": "Stå med stöd, för ena benet lugnt bakåt."
        },
        {
          "namn": "Tåhävning",
          "text": "Håll i en stadig bänk, res dig på tå."
        },
        {
          "namn": "Armhävning mot vägg",
          "text": "Stå en armslängd från väggen, böj armbågarna."
        },
        {
          "namn": "Sittande rodd",
          "text": "Sätt bandet säkert, dra armbågarna bakåt."
        },
        {
          "namn": "Sittande axelpress",
          "text": "Lätt vikt, bekvämt rörelseomfång."
        }
      ],
      "not": "Värm upp fem minuter med lugn gång eller cykel innan du börjar."
    },
    "okning": {
      "rubrik": "Så ökar du lagom",
      "under": "En omgång = alla sex övningarna i följd",
      "veckor": [
        {
          "v": "Vecka 1–2",
          "text": "En omgång med 6–8 repetitioner per övning."
        },
        {
          "v": "Vecka 3–4",
          "text": "Upp till två omgångar med 8–10 repetitioner."
        },
        {
          "v": "Vecka 5–8",
          "text": "Upp till två omgångar med 10–12 repetitioner."
        }
      ],
      "rader": [
        "Vila 60–90 sekunder mellan omgångarna.",
        "Sluta när du hade klarat 3–4 repetitioner till."
      ],
      "viktigt": "Öka vikten först när tekniken hålls och det känns bra."
    },
    "dagligt": [
      {
        "rubrik": "Balans",
        "ikon": "i-svaj",
        "dos": "5 min · 3–5 dagar i veckan",
        "text": "Nära en stadig bänk, öppna ögon. Viktförskjutningar och ena foten lite framför."
      },
      {
        "rubrik": "Rörlighet",
        "ikon": "i-rorlighet",
        "dos": "5 min · varje dag",
        "text": "Lugna knäföringar, små höftfällningar sittande och vadsträckning."
      },
      {
        "rubrik": "Gång eller cykel",
        "ikon": "i-cykel",
        "dos": "5–10 min · 4–5 dagar i veckan",
        "text": "Öka mot 20–30 min om det känns bra. Du ska kunna prata medan du går."
      }
    ],
    "varning": "Din sjukdomshistorik och medicinering är okänd för oss – anpassa med vård eller handledare om du är osäker. Avbryt vid bröstsmärta, yrsel, ovanlig andnöd eller tilltagande smärta. Följ upp med samma test efter 8 veckor.",
    "kallor": "Källor: Folkhälsomyndigheten · NHS styrka · NHS balans. Dosering är ett eget försiktigt förslag."
  }
};

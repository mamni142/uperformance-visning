# -*- coding: utf-8 -*-
"""Blankettens fasta texter (samma i varje gammal rapport): originalet -> den språkgranskade versionen i de nya mallarna.
Bytet görs bara när den lästa texten är exakt originalet (jämfört utan skiljetecken och skiftläge). Inga klientuppgifter."""
GRANSKAD = {
    "up.imtp.norm.text": ("Normal lyft per kg kroppstyngd är 3,0–3,6",
        "Normalt lyft per kg kroppsvikt är 3,0–3,6"),
    "up.axelpress.norm.text": ("Normal kraft per kroppsvikt är 0,15–0,22",
        "Normal kraft per kg kroppsvikt är 0,15–0,22"),
    "up.axelpress.lsi.text": ("Lem Symmetri Index (LSI). Minus = vänster sidan är bättre än höger.",
        "Lem Symmetri Index (LSI). Minus = vänster sida är bättre än höger."),
    "up.cmj.placering.text": ("i din ålder och köns grupp",
        "i din ålders- och könsgrupp"),
    "syfte": ("Testet har för syfte att se eventuellt var någonstans man kan lägga ned mer arbete i förebyggande syftet, alternativt ett friskvärde som kan användas som målsättning vid rehabilitering. Styrka och kondition är färskvara, för att behålla eller förbättra innebär att den dagliga rutin ska inkludera träning av såväl kroppen som hjärnan. En aktiv individ har många saker som måste stämma överens för att uppnå topp prestationer. Arbete för att bli en atlet är krävande. Hoppas att vi kan tillsammans etablera både bra vanor och en skadefri träning.",
        "Testet har för syfte att se var du eventuellt kan lägga ned mer arbete i förebyggande syfte, alternativt ett friskvärde som kan användas som målsättning vid rehabilitering. Styrka och kondition är färskvara: för att behålla eller förbättra dem ska den dagliga rutinen innehålla träning av såväl kroppen som hjärnan. En aktiv individ har många saker som måste stämma överens för att nå toppprestationer. Hoppas att vi tillsammans kan etablera både bra vanor och en skadefri träning."),
    "inbody.fettProcent.text": ("Fett vikt / kroppsvikt",
        "Fettvikt / kroppsvikt"),
    "inbody.fettVikt.text": ("Kroppsfett: Den totala vikten av både underhudsfett och fett runt inre organ",
        "Kroppsfett: den totala vikten av både underhudsfett och fett runt inre organ."),
    "inbody.visceralFett.text": ("Uppskattar mängden fett som ligger runt de inre organen i bukhålan. Ett lågt värde är fördelaktigt för hjärt- och kärlhälsan. 10 och under är målsättning.",
        "Uppskattar mängden fett runt de inre organen i bukhålan. Ett lågt värde är fördelaktigt för hjärt- och kärlhälsan. 10 och under är målsättning."),
    "inbody.kroppsvatska.text": ("All vätska i kroppen. Bäde vätska inuti cellerna (ICW, finns främst i musklerna) och utanför cellerna (ECW)",
        "All vätska i kroppen, både inuti cellerna (ICW, främst i musklerna) och utanför cellerna (ECW)."),
    "inbody.bmr.text": ("En uppskattning av hur många kilokalorier kroppen gör av med under 24 timmar i full vila – bara för att hålla igång grundläggande funktioner som andning, blodcirkulation och kroppstemperatur. Den står vanligtvis för cirka 60–75 % av det totala dagliga energibehovet.",
        "Hur många kilokalorier kroppen gör av med under 24 timmar i full vila. Står vanligtvis för cirka 60–75 % av det totala dagliga energibehovet."),
}

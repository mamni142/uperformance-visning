# -*- coding: utf-8 -*-
"""Läser gamla rapporter (PDF) och plockar ut värdena till de nya rapportmallarna (2026-12-14).

    python -I generator/las_pdf.py <fil.pdf> [<fil.pdf> ...]   ->  JSON på stdout (ASCII, \\u-escape)

Känner igen tre sorters filer:
  - "up"         UP-testet (Dale Reese, Power PDF): sida 1 = Rörlighet, Funktion, Styrka + Balans, sida 2 = InBody,
                 sida 3– = VALD-exporten (hållning, antropometri, bålflexion, squat, sitt till stå)
  - "kinetikiq"  Kinetikiq-exporten (Overhead squat, Repetition Data / Contraction Data)
  - "okand"      allt annat (rapporteras, används inte)

Varje värde läses med en ankartext (rubriken i den gamla rapporten) och läget runt den – inget gissas: hittas inte ett
värde står det i "saknas", och värden som gick att läsa men där något är osäkert står i "osakra". Betyget 1–4 läses ur
rutans färg (grön = 4, gul = 2, röd = 1) och grön siffra utan fylld ruta = 3, som i den gamla rapportens skala.
Inga värden lämnar datorn: skriptet läser bara filerna det får och skriver till stdout.
"""
import json
import re
import sys

import pymupdf

import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from texter import GRANSKAD  # noqa: E402

TAL = re.compile(r'^[+-]?\d+(?:[.,]\d+)?%?$')


def tal(s):
    s = s.strip().replace('−', '-').rstrip('%').replace(',', '.')
    try:
        v = float(s)
    except ValueError:
        return None
    return int(v) if v == int(v) and '.' not in s else v


def ren(s):
    """Rensar text: ett mellanslag, bindestreck mellan tal blir tankstreck, typografiska rester bort."""
    s = s.replace('´', '').replace(' ', ' ')
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'(\d)\s*-\s*(\d)', r'\1–\2', s)
    s = re.sub(r'([<>])\s*(\d)', r'\1 \2', s)
    s = re.sub(r'(\d)%', r'\1 %', s)
    return s


class Sida:
    def __init__(self, page):
        self.p = page
        self.s = []  # (x0, y0, x1, y1, text, color, size)
        for b in page.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                for sp in l['spans']:
                    t = sp['text'].strip()
                    if t:
                        x0, y0, x1, y1 = sp['bbox']
                        self.s.append((x0, y0, x1, y1, t, sp['color'], sp['size']))
        self.fyll = []
        for d in page.get_drawings():
            f = d.get('fill')
            r = d['rect']
            if f and 6 < r.width < 140 and 6 < r.height < 40:
                self.fyll.append((r.x0, r.y0, r.x1, r.y1, f))
        self.text = page.get_text()
        self.ord = [w for w in page.get_text('words')]  # (x0, y0, x1, y1, ord, ...)

    def rader(self, x0=0, x1=1e9):
        """Orden i x-intervallet grupperade till rader (mittlinjen inom 4 pt), uppifrån och vänster till höger."""
        ws = sorted([w for w in self.ord if x0 <= w[0] <= x1], key=lambda w: (w[1] + w[3]) / 2)
        ut = []
        for w in ws:
            cy = (w[1] + w[3]) / 2
            if ut and abs(ut[-1]['cy'] - cy) <= 4:
                ut[-1]['w'].append(w)
            else:
                ut.append({'cy': cy, 'w': [w]})
        for r in ut:
            r['w'].sort(key=lambda w: w[0])
            r['x0'] = r['w'][0][0]
            r['text'] = ' '.join(w[4] for w in r['w'])
        return ut

    def stycke(self, start, x0=0, x1=1e9, glapp=16, max_rader=12):
        """Stycket som börjar på raden som matchar start: följande rader så länge avståndet är högst glapp pt."""
        rx = re.compile(start, re.I)
        rr = self.rader(x0, x1)
        for i, r in enumerate(rr):
            if rx.search(r['text']):
                ut, sista = [r['text']], r['cy']
                for r2 in rr[i + 1:i + max_rader]:
                    if r2['cy'] - sista > glapp:
                        break
                    ut.append(r2['text']); sista = r2['cy']
                return ren(' '.join(ut))
        return None

    def hitta(self, monster, efter=None):
        rx = re.compile(monster, re.I)
        kand = [s for s in self.s if rx.search(s[4])]
        if efter:
            kand = [s for s in kand if efter(s)]
        return kand[0] if kand else None

    def tal_i(self, x0, y0, x1, y1, ut=()):
        """Tal vars mittpunkt ligger i rutan, i läsordning (vänster till höger, uppifrån)."""
        r = []
        for s in self.s:
            cx, cy = (s[0] + s[2]) / 2, (s[1] + s[3]) / 2
            if x0 <= cx <= x1 and y0 <= cy <= y1 and TAL.match(s[4]) and s not in ut:
                r.append(s)
        return sorted(r, key=lambda s: (round(s[1] / 6), s[0]))

    def rad_till_hoger(self, ankare, bredd=260, tol=6):
        cy = (ankare[1] + ankare[3]) / 2
        return sorted([s for s in self.tal_i(ankare[2] - 1, cy - tol, ankare[2] + bredd, cy + tol)], key=lambda s: s[0])

    def betyg(self, s):
        cx, cy = (s[0] + s[2]) / 2, (s[1] + s[3]) / 2
        for x0, y0, x1, y1, f in self.fyll:
            if x0 - 1 <= cx <= x1 + 1 and y0 - 1 <= cy <= y1 + 1:
                r, g, b = f[:3]
                if r > .9 and g > .9 and b > .9:
                    continue  # vit ruta: se textens färg
                if g > r + .15 and g > b + .15:
                    return 4
                if r > .85 and g > .8 and b < .6:
                    return 2
                if r > .7 and g < .45 and b < .45:
                    return 1
        c = s[5]
        r, g, b = (c >> 16) & 255, (c >> 8) & 255, c & 255
        if g > r + 30 and g > b + 30:
            return 3
        return None


class Utdata:
    def __init__(self, fil, typ):
        self.d = {'fil': fil, 'typ': typ, 'data': {}, 'saknas': [], 'osakra': [], 'kalla': {}}

    def satt(self, nyckel, varde, kalla, osaker=None):
        if varde is None or varde == '':
            self.d['saknas'].append(nyckel)
            return
        self.d['data'][nyckel] = varde
        self.d['kalla'][nyckel] = kalla
        if osaker:
            self.d['osakra'].append({'falt': nyckel, 'varfor': osaker})


# ---------- UP-testet sida 1 ----------
def up_sida1(S, U):
    K = 'sida 1'
    # mått
    for lbl, nyckel in (('^Vikt$', 'matt.vikt.v'), ('^Längd$', 'matt.langd.v'), (r'^BMI\*?$', 'matt.bmi.v'), ('^(Age|Ålder)$', 'klient.alder')):
        a = S.hitta(lbl, lambda s: s[1] < 240)
        v = S.rad_till_hoger(a, 60) if a else []
        U.satt(nyckel, tal(v[0][4]) if v else None, K)
    a = S.hitta(r'^BMI\s+M(ä|a)n', lambda s: s[1] < 260) or S.hitta(r'^BMI\s+(Kvinnor|K)')
    if a:
        U.satt('matt.bmi.norm', ren(re.sub(r'^BMI\s*', '', a[4])), K)

    def sidor(ankare_monster, y_ned=60, x_v=20, x_h=120):
        a = S.hitta(ankare_monster)
        if not a:
            return None, None, None
        ho = S.hitta('^Hö$', lambda s: a[3] - 2 < s[1] < a[3] + 30 and a[0] - x_v < s[0] < a[2] + x_h)
        va = S.hitta('^Vä$', lambda s: a[3] - 2 < s[1] < a[3] + 30 and a[0] - x_v < s[0] < a[2] + x_h)
        vals = S.tal_i(a[0] - x_v, a[3], a[2] + x_h, a[3] + y_ned)
        if not (ho and va) or len(vals) < 2:
            return a, None, None
        def nara(lbl):
            mx = (lbl[0] + lbl[2]) / 2
            return min(vals, key=lambda s: abs((s[0] + s[2]) / 2 - mx))
        return a, nara(ho), nara(va)

    a, h, v = sidor('dorsifex|dorsiflex')
    for sida, s in (('hoger', h), ('vanster', v)):
        U.satt(f'up.fotDorsiflex.{sida}.v', tal(s[4]) if s else None, K)
        U.satt(f'up.fotDorsiflex.{sida}.betyg', S.betyg(s) if s else None, K)

    def rad(lbl, nycklar, betyg=False, bredd=120):
        a = S.hitta(lbl)
        v = S.rad_till_hoger(a, bredd) if a else []
        for i, n in enumerate(nycklar):
            s = v[i] if i < len(v) else None
            U.satt(n + ('.v' if betyg else ''), tal(s[4]) if s else None, K)
            if betyg:
                U.satt(n + '.betyg', S.betyg(s) if s else None, K)
        return a, v

    rad(r'^Golv till h(ö|o)ft', ['up.hallning.golvTillHoft.hoger', 'up.hallning.golvTillHoft.vanster'])
    rad(r'^Golv till axel', ['up.hallning.golvTillAxel.hoger', 'up.hallning.golvTillAxel.vanster'])
    rad(r'^B(ä|a)cken ?lutning', ['up.hallning.backenlutning.v'])
    a = S.hitta('^Wingspan$', lambda s: s[1] < 360)
    v = S.rad_till_hoger(a, 140) if a else []
    U.satt('up.hallning.wingspan.v', tal(v[0][4]) if v else None, K)
    U.satt('up.hallning.wingspan.kvot', tal(v[1][4]) if len(v) > 1 else None, K)
    b = S.hitta('^Wingspan$', lambda s: a and s[1] > a[3] + 4 and s[1] < a[3] + 30)
    if b:
        rest = [s for s in S.s if abs(s[1] - b[1]) < 4 and s[0] > b[2] and s[0] < b[2] + 80]
        U.satt('up.hallning.wingspan.text', ren('Wingspan ≅ ' + ' '.join(s[4] for s in sorted(rest, key=lambda s: s[0])).replace('≅', '').strip().lower()), K)

    # bålflexion (trunk flexion): talet i bilden under rubriken
    a = S.hitta('^Trunk ?flexion')
    v = S.tal_i(a[0] - 30, a[3], a[2] + 60, a[3] + 130) if a else []
    U.satt('up.balflexion.v', tal(v[0][4]) if v else None, K, None if len(v) == 1 else 'flera tal under rubriken')
    U.satt('up.balflexion.betyg', S.betyg(v[0]) if v else None, K)

    rad(r'^Kn(ä|a)\s?flexion', ['up.squat.knaflexion.hoger', 'up.squat.knaflexion.vanster'], True)
    rad(r'^H(ö|o)ft\s?flexion', ['up.squat.hoftflexion.hoger', 'up.squat.hoftflexion.vanster'], True)
    rad(r'^Rygg\s?flexion', ['up.squat.ryggflexion.v'])

    # isometriskt lårdrag
    a = S.hitta(r'L(å|a)r ?drag')
    if a:
        omr = lambda s: a[0] - 40 < s[0] < a[0] + 230 and a[3] < s[1] < a[3] + 120
        n = S.hitta('^N$', omr)
        kg = S.hitta('^kg$', omr)
        lift = S.hitta(r'^Lift', omr)
        def vanster_om(lbl):
            if not lbl:
                return None
            cy = (lbl[1] + lbl[3]) / 2
            c = [s for s in S.tal_i(lbl[0] - 120, cy - 8, lbl[0], cy + 8)]
            return max(c, key=lambda s: s[2]) if c else None
        s = vanster_om(n); U.satt('up.imtp.kraft', tal(s[4]) if s else None, K)
        s = vanster_om(kg); U.satt('up.imtp.kg', tal(s[4]) if s else None, K)
        s = vanster_om(lift); U.satt('up.imtp.perKg.v', tal(s[4]) if s else None, K); U.satt('up.imtp.perKg.betyg', S.betyg(s) if s else None, K)
    else:
        for k in ('kraft', 'kg', 'perKg.v', 'perKg.betyg'):
            U.satt('up.imtp.' + k, None, K)
    a = S.hitta(r'^Normal lyft per kg')
    norm(U, a, 'up.imtp.norm', K)

    # axelpress
    a = S.hitta(r'Shoulder ?Press|Axel ?press')
    if a:
        for lbl, sida in (('^Hö$', 'hoger'), ('^Vä$', 'vanster')):
            l = S.hitta(lbl, lambda s: a[3] < s[1] < a[3] + 70 and a[0] - 20 < s[0] < a[0] + 80)
            v = S.rad_till_hoger(l, 200) if l else []
            U.satt(f'up.axelpress.{sida}.kg', tal(v[0][4]) if v else None, K)
            U.satt(f'up.axelpress.{sida}.perKg', tal(v[1][4]) if len(v) > 1 else None, K)
            U.satt(f'up.axelpress.{sida}.betyg', S.betyg(v[1]) if len(v) > 1 else None, K)
    b = S.hitta(r'^Normal kraft per')
    norm(U, b, 'up.axelpress.norm', K)
    l = S.hitta(r'^LSI%?$')
    v = [s for s in S.tal_i(l[0] - 10, l[3] - 2, l[2] + 30, l[3] + 25)] if l else []
    U.satt('up.axelpress.lsi.v', tal(v[0][4]) if v else None, K)
    t1 = S.hitta(r'Symmetri ?Index')
    t2 = S.hitta(r'^=\s*V(ä|a)nster|^- ?=')
    if t1:
        txt = re.sub(r'\s*LSI%\s*$', '', t1[4]).strip() + '.'
        if t2:
            txt += ' Minus = ' + re.sub(r'^-?\s*=\s*', '', t2[4]).strip().rstrip('.').lower() + '.'
        U.satt('up.axelpress.lsi.text', ren(txt), K)

    # stående balans
    a = S.hitta(r'St(å|a)ende ?balan')
    if a:
        omr = lambda s: a[3] < s[1] < a[3] + 60 and a[0] - 40 < s[0] < a[0] + 200
        oppna = S.hitta('^(öppna|oppna)$', omr)
        stangda = S.hitta('^(stängda|stangda)$', omr)
        svaj = S.hitta('svaj ?index', omr)
        vals = S.tal_i(a[0] - 40, a[3] + 20, a[0] + 220, a[3] + 80)
        def under(lbl):
            if not lbl or not vals:
                return None
            mx = (lbl[0] + lbl[2]) / 2
            c = min(vals, key=lambda s: abs((s[0] + s[2]) / 2 - mx))
            return c if abs((c[0] + c[2]) / 2 - mx) < 40 else None
        s = under(oppna); U.satt('up.balans.ogonOppna.v', tal(s[4]) if s else None, K)
        s = under(stangda); U.satt('up.balans.ogonStangda.v', tal(s[4]) if s else None, K)
        s = under(svaj); U.satt('up.balans.svajindex.v', tal(s[4]) if s else None, K); U.satt('up.balans.svajindex.betyg', S.betyg(s) if s else None, K)
    else:
        # en annan blankett: balans på ett ben, höger och vänster var för sig (rader Hö/Vä, kolumner ögon öppna,
        # ögon stängda och svajindex) – läggs i up.balans.ettBen, som mallarna visar i stället för stående balans
        eb = S.hitta(r'Balans p(å|a) ett ben')
        if eb:
            omr = lambda s: eb[3] - 4 < s[1] < eb[3] + 90 and s[0] < eb[0] + 230
            kolumner = {'ogonOppna': S.hitta(r'(ö|o)gon (ö|o)ppna', omr), 'ogonStangda': S.hitta(r'(ö|o)gon st(ä|a)ngda', omr), 'svajindex': S.hitta('svaj ?index', omr)}
            ebrader = {'hoger': S.hitta(r'^H(ö|o)\.?$', omr), 'vanster': S.hitta(r'^V(ä|a)\.?$', omr)}
            U.satt('up.balans.namn', 'Balans på ett ben', K)
            for sida, lbl in ebrader.items():
                for falt, kl in kolumner.items():
                    v = None
                    if lbl and kl:
                        cy, mx = (lbl[1] + lbl[3]) / 2, (kl[0] + kl[2]) / 2
                        kand = [t for t in S.s if TAL.match(t[4]) and abs((t[1] + t[3]) / 2 - cy) < 6 and abs((t[0] + t[2]) / 2 - mx) < 40]
                        v = min(kand, key=lambda t: abs((t[0] + t[2]) / 2 - mx)) if kand else None
                    U.satt(f'up.balans.ettBen.{sida}.{falt}', tal(v[4]) if v else None, K)
                    if falt == 'svajindex':
                        U.satt(f'up.balans.ettBen.{sida}.betyg', S.betyg(v) if v else None, K)
            blk = next((b[4] for b in S.p.get_text('blocks') if re.search(r'svajindex mellan', b[4], re.I)), None)
            U.satt('up.balans.norm', ren(blk) if blk else None, K)
    if 'up.balans.norm' not in U.d['data']:
        U.satt('up.balans.norm', S.stycke(r'svajindex mellan', x1=280, glapp=14, max_rader=3), K)

    # handstyrka
    a = S.hitta(r'^Hand ?Styrka')
    if a:
        omr = lambda s: a[1] - 20 < s[1] < a[3] + 10 and a[2] < s[0] < a[2] + 220
        ho = S.hitta('^Hö$', omr); va = S.hitta('^Vä$', omr)
        vals = S.tal_i(a[2], a[1] - 5, a[2] + 230, a[3] + 12)
        def under(lbl):
            if not lbl or not vals:
                return None
            mx = (lbl[0] + lbl[2]) / 2
            c = min(vals, key=lambda s: abs(s[0] - mx + 2))
            return c
        s = under(ho); U.satt('up.handstyrka.hoger', tal(s[4]) if s else None, K)
        s = under(va); U.satt('up.handstyrka.vanster', tal(s[4]) if s else None, K)
    n = S.hitta(r'^(M|K|F)\s+\d+\s*-\s*\d+')
    if n:
        m = re.match(r'^(M|K|F)\s+(\d+)\s*-\s*(\d+)\s+<\s*([\d,]+)\s+([\d,]+)\s*-\s*([\d,]+)\s+>?\s*([\d,]+)', n[4])
        if m:
            kon = 'Män' if m.group(1) == 'M' else 'Kvinnor'
            U.satt('up.handstyrka.norm.grupp', f'{kon} {m.group(2)}–{m.group(3)} år', K)
            U.satt('up.handstyrka.norm.svag', '< ' + m.group(4), K)
            U.satt('up.handstyrka.norm.normal', f'{m.group(5)}–{m.group(6)}', K)
            U.satt('up.handstyrka.norm.stark', '> ' + m.group(7), K)
            U.satt('up.handstyrka.norm.normalMin', tal(m.group(5)), K)
            U.satt('up.handstyrka.norm.normalMax', tal(m.group(6)), K)
            U.satt('klient.kon', 'man' if m.group(1) == 'M' else 'kvinna', K)
        else:
            U.d['osakra'].append({'falt': 'up.handstyrka.norm', 'varfor': 'normraden gick inte att tolka: ' + n[4]})

    # sitt till stående
    rad(r'^Tid$', ['up.sittTillStaende.tid.v'], bredd=60)
    rad(r'^Centrum ?r(ö|o)relse', ['up.sittTillStaende.centrumrorelse.v'], bredd=60)

    # CMJ
    a = S.hitta(r'Counter ?Movement')
    if a:
        omr = lambda s: a[1] - 5 < s[1] < a[3] + 90
        def vanster_om(monster):
            l = S.hitta(monster, omr)
            if not l:
                return None
            cy = (l[1] + l[3]) / 2
            c = S.tal_i(l[0] - 90, cy - 8, l[0], cy + 8)
            return max(c, key=lambda s: s[2]) if c else None
        s = vanster_om('^W/kg$'); U.satt('up.cmj.effekt.v', tal(s[4]) if s else None, K)
        s = vanster_om(r'hopp ?h(ö|o)jd'); U.satt('up.cmj.hopphojd.v', tal(s[4]) if s else None, K)
        s = vanster_om('^%$'); U.satt('up.cmj.placering.v', tal(s[4]) if s else None, K)
        t = S.hitta(r'^i din (å|a)lder', omr)
        U.satt('up.cmj.placering.text', ren(t[4]) if t else None, K)
        t = S.hitta(r'^Atleter', omr)
        U.satt('up.cmj.mal', ren(t[4]) if t else None, K)

    # syfte och bedömning: stycken i full bredd
    U.satt('syfte', S.stycke(r'^Testet har f(ö|o)r syfte'), K)
    U.satt('bedomning', S.stycke(r'^(Man fann|Du har|Vi fann|Hej\b)'), K, 'testledarens egen text – läs igenom stavningen')
    t = [s for s in S.s if s[1] < 165 and s[0] > 120 and len(s[4]) > 12 and re.search(r'R(ö|o)rlighet|Styrka|Balans', s[4])]
    if t:
        U.satt('test.titel', ren(t[0][4]), K)


def norm(U, a, nyckel, K):
    if not a:
        U.satt(nyckel + '.text', None, K)
        return
    t = ren(a[4])
    U.satt(nyckel + '.text', t, K)
    m = re.search(r'([\d,]+)\s*–\s*([\d,]+)\s*$', t)
    U.satt(nyckel + '.min', tal(m.group(1)) if m else None, K)
    U.satt(nyckel + '.max', tal(m.group(2)) if m else None, K)


# ---------- InBody ----------
def inbody(S, U):
    K = 'sida 2 (InBody)'
    t = S.hitta(r'^InBody\s*\d+')
    if t:
        U.satt('inbody.modell', ren(t[4]), K)
    a = S.hitta(r'^Datum')
    v = [s for s in S.s if a and abs(s[1] - a[1]) < 8 and s[0] > a[2] and re.match(r'\d{4}-\d\d-\d\d', s[4])] if a else []
    U.satt('inbody.datum', v[0][4] if v else None, K)

    def hoger(lbl, nyckel, bredd=120, filt=None):
        a = S.hitta(lbl, filt)
        v = S.rad_till_hoger(a, bredd, 10) if a else []
        U.satt(nyckel, tal(v[0][4]) if v else None, K)
        return a

    hoger(r'^Fett ?%$', 'inbody.fettProcent.v')
    hoger(r'^Fett ?vikt$', 'inbody.fettVikt.v')
    hoger(r'^Fettfri vikt$', 'inbody.fettfriVikt.v', filt=lambda s: s[0] < 200 and s[1] > 440)
    hoger(r'^Skeletal', 'inbody.skelettmuskel.v')
    hoger(r'^Test\s*v(ä|a)rde', 'inbody.testvarde.v', 60)
    a = S.hitta(r'^Level\s*\d+')
    U.satt('inbody.visceralFett.v', tal(re.sub(r'^Level\s*', '', a[4])) if a else None, K)
    under = lambda lbl, nyckel: (lambda a: U.satt(nyckel, (lambda v: tal(v[0][4]) if v else None)(S.tal_i(a[0] - 10, a[3], a[0] + 120, a[3] + 35)) if a else None, K))(S.hitta(lbl))
    under(r'^Kroppsv(ä|a)tska', 'inbody.kroppsvatska.v')
    under(r'^Ber(ä|a)knad basal', 'inbody.bmr.v')

    # segmenten: varje etikett "Fettfri vikt H arm" osv. paras med närmaste tal med decimal (minsta avstånd först)
    etik = {'hArm': r'H arm', 'vArm': r'V arm', 'hBen': r'H ben', 'vBen': r'V ben'}
    lbl = {k: S.hitta(r'Fettfri vikt\s+' + m) for k, m in etik.items()}
    lbl['bal'] = S.hitta(r'^Fettfri vikt$', lambda s: s[0] > 300 and s[1] < 440)
    kand = [s for s in S.s if re.match(r'^\d+,\d+$', s[4]) and 300 < s[1] < 470]
    par = []
    for k, l in lbl.items():
        if not l:
            continue
        lx, ly = (l[0] + l[2]) / 2, (l[1] + l[3]) / 2
        for s in kand:
            sx, sy = (s[0] + s[2]) / 2, (s[1] + s[3]) / 2
            par.append(((sx - lx) ** 2 + (sy - ly) ** 2, k, s))
    tagna, klara = set(), {}
    for dist, k, s in sorted(par, key=lambda p: p[0]):
        if k in klara or id(s) in tagna or dist > 110 ** 2:
            continue
        klara[k] = s; tagna.add(id(s))
    for k in ('hArm', 'vArm', 'bal', 'hBen', 'vBen'):
        U.satt(f'inbody.segment.{k}.v', tal(klara[k][4]) if k in klara else None, K)

    # förklaringarna under rubrikerna (de gamla texterna, oförändrade)
    mitt = S.p.rect.width * .37  # spaltgränsen: vänsterspalten slutar före ~220 pt, högerspalten börjar efter
    def text_under(lbl, xbredd=None, hojd=70, filt=None):
        a = S.hitta(lbl, filt)
        if not a:
            return None
        vx0, vx1 = (0, mitt) if a[0] < mitt else (mitt, 1e9)
        rr = [r for r in S.rader(vx0, vx1) if a[3] + 1 < r['cy'] < a[3] + hojd and not TAL.match(r['text'])]
        rr = [r for r in rr if all(w[3] - w[1] < 13 for w in r['w'])]  # bara brödtext, inga rubriker
        return ren(' '.join(r['text'] for r in rr)) or None
    U.satt('inbody.fettProcent.text', (lambda t: ren(re.sub(r'^Fett%\s*', '', t)) if t else None)(text_under(r'^Fett ?%$', hojd=28)), K)
    U.satt('inbody.fettVikt.text', text_under(r'^Fett ?vikt$', hojd=50), K)
    U.satt('inbody.fettfriVikt.text', text_under(r'^Fettfri vikt$', filt=lambda s: s[0] < 200 and s[1] > 440, hojd=50), K)
    U.satt('inbody.skelettmuskel.text', text_under(r'^Skeletal', hojd=50), K)
    t = text_under(r'^Visceral fett', hojd=70) or ''
    U.satt('inbody.visceralFett.text', ren(re.sub(r'^Visceralt fett \(Visceral Fat Level\):\s*', '', t)) or None, K)
    m = re.search(r'(\d+) och under (ä|a)r m(å|a)ls(ä|a)ttning', t)
    U.satt('inbody.visceralFett.mal', int(m.group(1)) if m else None, K)
    U.satt('inbody.kroppsvatska.text', text_under(r'^Kroppsv(ä|a)tska', hojd=95), K)
    U.satt('inbody.bmr.text', text_under(r'^Ber(ä|a)knad basal', hojd=110), K)

    # namn, ålder, företag ur sidhuvudet
    d = S.hitta(r'^Datum')
    if d:
        namn = sorted([s for s in S.s if d[3] - 2 < s[1] < d[3] + 30 and s[0] < 200 and not TAL.match(s[4]) and s[5] != 0xffffff], key=lambda s: s[1])
        if namn:
            U.satt('klient.namn', ren(namn[0][4]), K)
            ftg = sorted([s for s in S.s if namn[0][3] - 2 < s[1] < namn[0][3] + 25 and s[0] < 200 and s[5] != 0xffffff and s is not namn[0]], key=lambda s: s[1])
            if ftg:
                U.satt('klient.foretag', ren(ftg[0][4]), K)


# ---------- VALD ----------
def g(rx, t, f=float):
    m = re.search(rx, t, re.I | re.S)
    return f(m.group(1)) if m else None


def num(s):
    return tal(s) if s is not None else None


def vald(text, U):
    K = 'VALD-rapporten'
    t = text.replace('°', '°')
    nr = lambda x: num(x)
    # personuppgifter
    m = re.search(r'DOB:\s*(\d{1,2}) (\w+) (\d{4})\s*\((\d+) years\)', t)
    if m:
        man = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
        mi = man.index(m.group(2).lower()) + 1 if m.group(2).lower() in man else 0
        if mi:
            U.satt('klient.fodd', f'{m.group(3)}-{mi:02d}-{int(m.group(1)):02d}', K)
    m = re.search(r'Practitioner:\s*([^\n]+)', t)
    if m:
        U.satt('test.testledare', ren(m.group(1)), K)
    m = re.search(r'Last test:\s*(\d{1,2}) (\w+) (\d{4})', t)
    if m:
        man = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
        if m.group(2).lower() in man:
            U.satt('test.datum', f'{m.group(3)}-{man.index(m.group(2).lower()) + 1:02d}-{int(m.group(1)):02d}', K)

    sida = lambda s: {'left': 'vänster', 'right': 'höger'}.get((s or '').lower(), s)
    m = re.search(r'Shoulder drop was\s+([\d.]+)\s*cm to the (left|right)', t, re.I)
    U.satt('vald.hallning.axelfall.v', nr(m.group(1)) if m else None, K); U.satt('vald.hallning.axelfall.sida', sida(m.group(2)) if m else None, K)
    m = re.search(r'Hip Drop\s+([\d.]+)\s*cm to the (left|right)', t, re.I)
    U.satt('vald.hallning.hoftfall.v', nr(m.group(1)) if m else None, K); U.satt('vald.hallning.hoftfall.sida', sida(m.group(2)) if m else None, K)
    U.satt('vald.hallning.nackflexion.v', nr(g(r'Neck Flexion\s+(-?[\d.]+)\s*°', t, str)), K)
    U.satt('vald.hallning.backenFram.v', nr(g(r'Pelvis Anterior Tilt\s+(-?[\d.]+)\s*°', t, str)), K)

    U.satt('vald.antropometri.langd.v', nr(g(r'Standing height was ([\d.]+)\s*cm', t, str)), K)
    U.satt('vald.antropometri.wingspan.v', nr(g(r'\nWingspan\s+([\d.]+)\s*cm', t, str)), K)
    U.satt('vald.antropometri.wingspanMinusLangd.v', nr(g(r'Wingspan Minus Height\s+(-?[\d.]+)\s*cm', t, str)), K)
    U.satt('vald.antropometri.wingspanKvot.v', nr(g(r'Wingspan-to-Height Ratio\s+([\d.]+)', t, str)), K)
    U.satt('vald.antropometri.bal.v', nr(g(r'Torso Length - Max\s+([\d.]+)\s*cm', t, str)), K)
    for i, eng in enumerate(['Arm Length', 'Upper Arm Length', 'Forearm Length', 'Hand Length', 'Leg Length', 'Thigh Length', 'Lower Leg Length', 'Foot Length']):
        m = re.search(r'(?:^|\n)' + eng + r' - Max\s+([\d.]+)\s*cm\s+([\d.]+)\s*cm\s+([\d.]+)%', t)
        for j, k in enumerate(('vanster', 'hoger', 'asym')):
            U.satt(f'vald.antropometri.sidor.{i}.{k}', nr(m.group(j + 1)) if m else None, K)

    m = re.search(r'Trunk Flexion\s+Peak\s+([\d.]+)°\s+Average\s+([\d.]+)°\s+(Within Normal|Above Normal|Below Normal)?\s*([\d.]+)°\s+([\d.]+)°\s+([\d.]+)°\s+([\d.]+)°', t)
    lage = lambda s: {'within normal': 'Inom normalt', 'above normal': 'Över normalt', 'below normal': 'Under normalt'}.get((s or '').lower())
    U.satt('vald.balflexion.topp', nr(m.group(1)) if m else None, K)
    U.satt('vald.balflexion.snitt', nr(m.group(2)) if m else None, K)
    U.satt('vald.balflexion.lage', lage(m.group(3)) if m else None, K)
    U.satt('vald.balflexion.normalMin', nr(m.group(5)) if m else None, K)
    U.satt('vald.balflexion.normalMax', nr(m.group(6)) if m else None, K)

    m = re.search(r'Knee Flexion - Max\s+Left\s+([\d.]+)°\s+Right\s+([\d.]+)°', t)
    U.satt('vald.squat.knaflexionMax.vanster', nr(m.group(1)) if m else None, K)
    U.satt('vald.squat.knaflexionMax.hoger', nr(m.group(2)) if m else None, K)
    m = re.search(r'Knee flexion was ([\d.]+)% (greater|less) on the (left|right) side', t, re.I)
    if m:
        U.satt('vald.squat.knaflexionMax.text', f"Knäflexionen var {m.group(1).replace('.', ',')} % {'större' if m.group(2).lower() == 'greater' else 'mindre'} på {sida(m.group(3))} sida", K)
    else:
        U.satt('vald.squat.knaflexionMax.text', None, K)
    m = re.search(r'Knee Flexion - Max.*?(Within Normal|Above Normal|Below Normal)\s+(?:(?:Within|Above|Below) Normal\s+)?([\d.]+)°\s+([\d.]+)°\s+([\d.]+)°\s+([\d.]+)°', t, re.S)
    U.satt('vald.squat.knaflexionMax.lage', lage(m.group(1)) if m else None, K, 'VALD visar ett läge per sida – det första används' if m else None)
    U.satt('vald.squat.knaflexionMax.normalMin', nr(m.group(3)) if m else None, K)
    U.satt('vald.squat.knaflexionMax.normalMax', nr(m.group(4)) if m else None, K)
    for i, eng in enumerate(['Hip Flexion at Peak', 'Ankle Dorsiflexion at Peak', 'Knee Flexion - Average']):
        m = re.search(eng + r'\s+([\d.]+)°\s+([\d.]+)°\s+([\d.]+)%', t)
        for j, k in enumerate(('vanster', 'hoger', 'asym')):
            U.satt(f'vald.squat.sidor.{i}.{k}', nr(m.group(j + 1)) if m else None, K)
    def vinkel(eng, i):
        m = re.search(eng + r'\s+(-?[\d.]+)°(?:\s+to the (left|right))?', t)
        U.satt(f'vald.squat.ovrigt.{i}.v', (m.group(1).replace('.', ',') + '°' + (' åt ' + sida(m.group(2)) if m.group(2) else '')) if m else None, K)
    vinkel('Spinal Flexion at Peak', 0)
    vinkel('Trunk Flexion at Peak', 1)
    vinkel('Spinal Lateral Flexion at Peak', 2)
    vinkel('Trunk Lateral Flexion at Peak', 3)
    m = re.search(r'Knee-Ankle Separation Ratio at Peak\s+([\d.]+)', t)
    U.satt('vald.squat.ovrigt.4.v', m.group(1).replace('.', ',') if m else None, K)

    U.satt('vald.sittTillStaende.tid', nr(g(r'Test Duration\s+([\d.]+)\s*s', t, str)), K)
    U.satt('vald.sittTillStaende.snittPerRep', nr(g(r'Mean Sit to Stand Duration\s+([\d.]+)\s*s', t, str)), K)
    U.satt('vald.sittTillStaende.sidledsrorelse', nr(g(r'Mediolateral Centre of Mass Excursion\s+([\d.]+)\s*mm', t, str)), K)


# ---------- Kinetikiq ----------
def kinetikiq(text, U):
    K = 'Kinetikiq'
    t = text.replace('°', '°')
    m = re.search(r'Athlete:\s*\n?(?:Exercise:\s*\n?)?(?:Assessment Date:\s*Assessment Time:\s*\n)?([^\n]+)\n([^\n]+)\n(\d{2}-\w{3}-\d{4})\n(\d{1,2}:\d{2})', t)
    if m:
        U.satt('klient.namn', ren(m.group(1)), K)
        ov = ren(m.group(2)); U.satt('kinetikiq.ovning', ov[:1].upper() + ov[1:].lower(), K)
        U.satt('kinetikiq.tid', m.group(4), K)
    U.satt('klient.fodd', g(r'DOB:\s*(\d{4}-\d\d-\d\d)', t, str), K)
    m2 = re.search(r'Assessment Date:\s*(\d{1,2})-(\w{3})-(\d{4})', t)
    man = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
    if m2 and m2.group(2).lower() in man:
        U.satt('kinetikiq.datum', f'{m2.group(3)}-{man.index(m2.group(2).lower()) + 1:02d}-{int(m2.group(1)):02d}', K)
    U.satt('kinetikiq.viktVidMatning', num(g(r'Weight:\s*([\d.]+)\s*kg', t, str)), K)
    reps = re.findall(r'\nRep (\d+)(?=\n)', t.split('Contraction Data')[0])
    n = len(reps)
    if not n:
        U.satt('kinetikiq.reps', None, K)
        return
    def rad(metric, joint, enh=r'°'):
        m = re.search(metric + r'\s*\n\s*' + joint + r'\s*\n' + r'\s*\n'.join([r'\s*(-?[\d.]+)\s*' + enh] * n), t)
        return [num(x) for x in m.groups()] if m else [None] * n
    fält = {
        'minV': rad('Min Angle', 'left hip'), 'minH': rad('Min Angle', 'right hip'),
        'maxV': rad('Max Angle', 'left hip'), 'maxH': rad('Max Angle', 'right hip'),
        'romV': rad('Angular ROM', 'left hip'), 'romH': rad('Angular ROM', 'right hip'), 'romSnitt': rad('Mean ROM', 'hip'),
        'hastV': rad('Angular Velocity', 'left hip', r'°/s'), 'hastH': rad('Angular Velocity', 'right hip', r'°/s'),
        'hastSnitt': rad('Mean Angular Velocity', 'hip', r'°/s'),
    }
    m = re.search(r'Asymmetry\s*\n\s*hip\s*\n' + r'\s*\n'.join([r'\s*([\d.]+)% (left|right)'] * n), t)
    for i in range(n):
        U.satt(f'kinetikiq.reps.{i}.rep', i + 1, K)
        for k, v in fält.items():
            U.satt(f'kinetikiq.reps.{i}.{k}', v[i], K)
        U.satt(f'kinetikiq.reps.{i}.asym', (m.group(2 * i + 1) + ' % ' + {'left': 'vänster', 'right': 'höger'}[m.group(2 * i + 2)]) if m else None, K)
    cd = t.split('Contraction Data', 1)[1] if 'Contraction Data' in t else ''
    kol = re.findall(r'Rep (\d+) \|\s*\n?\s*Contraction (\d+)', cd)
    c = len(kol)
    disp = re.search(r'lin_disp \(mean\)\s*\n\s*clavicle\s*\n' + r'\s*\n'.join([r'\s*([\d.]+)\s*cm'] * c), cd) if c else None
    vel = re.search(r'Mean Linear\s*\n?\s*Velocity\s*\n\s*clavicle\s*\n' + r'\s*\n'.join([r'\s*([\d.]+)\s*m/s'] * c), cd) if c else None
    for i, (r, k) in enumerate(kol):
        U.satt(f'kinetikiq.kontraktioner.{i}.namn', f'Rep {r} · kontraktion {k}', K)
        U.satt(f'kinetikiq.kontraktioner.{i}.cm', num(disp.group(i + 1)) if disp else None, K)
        U.satt(f'kinetikiq.kontraktioner.{i}.ms', num(vel.group(i + 1)) if vel else None, K)


def jamn(t):
    return re.sub(r'[^0-9a-zåäöé]+', '', (t or '').lower())


def efterarbeta(U):
    d = U.d['data']
    # blankettens fasta texter -> den granskade versionen, bara vid exakt samma ordalydelse
    for k, (orig, granskad) in GRANSKAD.items():
        if k in d:
            if jamn(d[k]) == jamn(orig):
                d[k] = granskad
            elif jamn(d[k]) != jamn(granskad):
                U.d['osakra'].append({'falt': k, 'varfor': 'blankettens text skiljer sig från den vanliga – läs igenom'})
    # BMI-läget ur normraden i samma rapport (t.ex. "normal 20–25, måttlig övervikt 26–30, överviktig > 30")
    v, norm = d.get('matt.bmi.v'), d.get('matt.bmi.norm', '')
    if isinstance(v, (int, float)) and norm:
        band = [(m.group(1).strip(), float(m.group(2).replace(',', '.')), float(m.group(3).replace(',', '.')))
                for m in re.finditer(r'([a-zåäö ]+?)\s*(\d+(?:,\d+)?)\s*–\s*(\d+(?:,\d+)?)', norm.split(':')[-1], re.I)]
        over = re.search(r'([a-zåäö ]+?)\s*>\s*(\d+(?:,\d+)?)', norm, re.I)
        lage = next((n for n, a, b in band if a <= v <= b), None)
        if not lage and over and v > float(over.group(2).replace(',', '.')):
            lage = over.group(1).strip()
        if lage:
            d['matt.bmi.lage'] = lage[:1].upper() + lage[1:]
            U.d['kalla']['matt.bmi.lage'] = 'räknat ur BMI-normen i rapporten'
        else:
            U.d['saknas'].append('matt.bmi.lage')
            U.d['osakra'].append({'falt': 'matt.bmi.lage', 'varfor': 'BMI ligger mellan normens band – välj läge själv'})
    if 'kinetikiq.datum' in d:
        U.d['datum'] = d.pop('kinetikiq.datum')
    U.d['saknas'] = sorted(set(U.d['saknas']) - set(d))
    return U.d


def las(fil):
    doc = pymupdf.open(fil)
    alltext = '\n'.join(p.get_text() for p in doc)
    if 'Repetition Data' in alltext and ('Kinetikiq' in alltext or 'Contraction Data' in alltext):
        U = Utdata(fil, 'kinetikiq')
        kinetikiq(alltext, U)
        return efterarbeta(U)
    # UP-testets blad står oftast först, men sidorna kan ligga i annan ordning (t.ex. InBody först) – leta bland alla
    upsida = next((p for p in doc if re.search(r'dorsifex|dorsiflex', p.get_text(), re.I) and re.search(r'Scale', p.get_text())), None)
    if upsida is not None:
        U = Utdata(fil, 'up')
        up_sida1(Sida(upsida), U)
        ib = next((p for p in doc if re.search(r'InBody', p.get_text()) and re.search(r'Fettfri', p.get_text())), None)
        if ib:
            inbody(Sida(ib), U)
        else:
            U.d['saknas'].append('inbody (ingen InBody-sida i filen)')
        vt = '\n'.join(p.get_text() for p in doc if 'powered by' in p.get_text() and ('Detailed results' in p.get_text() or 'Patient:' in p.get_text()))
        if vt:
            vald(vt, U)
        else:
            U.d['saknas'].append('vald (inga VALD-sidor i filen)')
        U.d['datum'] = U.d['data'].get('test.datum') or U.d['data'].get('inbody.datum')
        return efterarbeta(U)
    return Utdata(fil, 'okand').d


if __name__ == '__main__':
    ut = []
    for f in sys.argv[1:]:
        try:
            ut.append(las(f))
        except Exception as e:  # en trasig fil stoppar inte de andra
            ut.append({'fil': f, 'typ': 'fel', 'fel': f'{type(e).__name__}: {e}'})
    sys.stdout.write(json.dumps(ut, ensure_ascii=True, indent=1))

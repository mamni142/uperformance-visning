/* Uperformance × Ridsport – spelet "VM i hoppning" i 32-bitarsstil (canvas 2D, inga beroenden, inga externa filer).
   window.UPHopp.montera(rot, { sponsorer, onPoang(poang, { fel, ren }), onBeloning }) → { stoppa(), omstart() }

   Allt ritas i låg upplösning (~185 × 175 bildpunkter) och skalas upp skarpt med ett heltal enhetspixlar per spelpixel
   (image-rendering: pixelated). Begränsad palett, Bayer-dithering, parallaxlager (himmel, moln, trädrand, läktare med publik
   som vinkar, flaggor, banderoll, häck, sponsorskyltar, sanden som rullar i olika fart per rad, häcken längst fram).
   Hästen och ryttaren byggs bildpunkt för bildpunkt ur handritade mallar (kroppen och ryttarens tre lägen) + benen som
   pixellinjer i galoppens takt; bildrutorna (galopp ×8, avsprång/luft ×12, landning, rivning, vägran ×2, stå) ritas en gång.
   Mekaniken som förut: tryck Hoppa / mellanslag / på bilden vid den gula markeringen; perfekt avsprång (±0,55 m) ger +50 och
   kombo, nedriven bom eller vägran = 4 fel, felfri runda +500. Sponsorerna är PÅHITTADE EXEMPEL (står på skyltarna).
   Ljud (WebAudio, chiptune) är av från början – knappen nere till vänster, valet sparas i up-ridsport-ljud.
   Pausar när spelet inte syns (IntersectionObserver, dold flik, öppet ark). Reducerad rörelse: ingen nedräkning (tryck för att
   starta), ingen skakning, konfetti, fyrverkerier eller blinkande – publiken och flaggorna står still. */
(() => {
  'use strict';
  if (window.UPHopp) return;

  // ---------- 01 Banan (samma tolv hinder som förut) ----------
  const HINDER = [
    { typ: 'rak', h: 1.0, farg: ['#1f7a5c', '#f6f4ef'] }, { typ: 'oxer', h: 1.05, farg: ['#5b8fd0', '#f6f4ef'] }, { typ: 'rak', h: 1.1, farg: ['#e0b45a', '#f6f4ef'] },
    { typ: 'vatten', h: .55, farg: ['#d4675c', '#f6f4ef'] }, { typ: 'oxer', h: 1.15, farg: ['#4a6fa5', '#f6f4ef'] }, { typ: 'mur', h: 1.1, farg: ['#c9876f', '#f1e6d6'] },
    { typ: 'rak', h: 1.2, farg: ['#5b8fd0', '#e0b45a'] }, { typ: 'oxer', h: 1.2, farg: ['#d4675c', '#f6f4ef'] }, { typ: 'trippel', h: 1.15, farg: ['#4a6fa5', '#f6f4ef'] },
    { typ: 'rak', h: 1.25, farg: ['#1f7a5c', '#f6f4ef'] }, { typ: 'oxer', h: 1.3, farg: ['#5b8fd0', '#f6f4ef'] }, { typ: 'mur', h: 1.3, farg: ['#c9876f', '#f1e6d6'] },
  ];
  const PPM = 12;          // spelpixlar per meter
  const IDEAL = 3.8;       // avsprång så här många meter före hindret
  const PERFEKT = .55;     // ± meter för perfekt avsprång
  const HSKALA = 1.2;      // hindren ritas lite högre än skalan så att de syns bredvid hästen (fysiken räknar i meter)
  const LJUD_NYCKEL = 'up-ridsport-ljud';

  // ---------- 02 Paletten ----------
  const F = {
    natt: '#0d2131', natt2: '#16324a', navy: '#183653', navy2: '#2f5d8a', navy3: '#4a7bb0', is: '#a7d2ff',
    gron: '#1f7a5c', gron2: '#2b9271', gron3: '#155d46', mint: '#7ee0c3', guld: '#e0b45a', guld2: '#f6d98e', guld3: '#b98a3e',
    rod: '#d4675c', rod2: '#ff8a7a', vit: '#f6f4ef', vit2: '#d9dcd3', gra: '#a7aba2', gra2: '#7b7f78', svart: '#1a1420',
  };
  const HIMMEL = ['#4a7bb0', '#5b8fd0', '#78a8e0', '#9cc4ec', '#c2dcf2', '#e4eef2'];
  const KVALL = ['#5a5f9e', '#8579b8', '#c98fa2', '#eba98a', '#f5c78f', '#fbe2b8'];
  const SAND = ['#ecdbbb', '#e2cba5', '#d6bb90', '#c6a77a', '#b39466'];
  const PUBLIK = ['#1f7a5c', '#5b8fd0', '#e0b45a', '#d4675c', '#f6f4ef', '#183653', '#7ee0c3', '#a7d2ff', '#e39b72', '#4a6fa5', '#2b9271'];
  const HUD_ = ['#f0c8a0', '#d9a87c', '#a8714a', '#6e4a2e'];
  const KONF = ['#e0b45a', '#f6d98e', '#7ee0c3', '#5b8fd0', '#d4675c', '#f6f4ef', '#a7d2ff', '#2b9271'];
  const CYKEL = ['#ffffff', '#f6d98e', '#e0b45a', '#7ee0c3', '#a7d2ff', '#f6d98e'];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
  const bayer = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const blanda = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const duk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

  // ---------- 03 Pixeltypsnittet (3–5 × 5, versaler; Å Ä Ö har accent i två rader ovanför) ----------
  const T = {
    A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
    E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'], G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
    I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
    M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
    Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
    U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
    'Å': ['.#.', '...', '.#.', '#.#', '###', '#.#', '#.#'], 'Ä': ['#.#', '...', '.#.', '#.#', '###', '#.#', '#.#'], 'Ö': ['#.#', '...', '.#.', '#.#', '#.#', '#.#', '.#.'],
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'],
    4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'], 6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
    8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.'],
    ' ': ['..', '..', '..', '..', '..'], '.': ['.', '.', '.', '.', '#'], ',': ['.', '.', '.', '#', '#'], ':': ['.', '#', '.', '#', '.'], '!': ['#', '#', '#', '.', '#'],
    '?': ['##.', '..#', '.#.', '...', '.#.'], '/': ['..#', '..#', '.#.', '#..', '#..'], '-': ['...', '...', '###', '...', '...'], '+': ['...', '.#.', '###', '.#.', '...'],
    '×': ['...', '#.#', '.#.', '#.#', '...'], '·': ['.', '.', '#', '.', '.'], '%': ['#.#', '..#', '.#.', '#..', '#.#'], '(': ['.#', '#.', '#.', '#.', '.#'], ')': ['#.', '.#', '.#', '.#', '#.'],
    "'": ['#', '#', '.', '.', '.'], '–': ['...', '...', '###', '...', '...'], '=': ['...', '###', '...', '###', '...'], '&': ['.#.', '#.#', '.#.', '#.#', '.##'],
    '★': ['..#..', '.###.', '#####', '.#.#.', '#...#'], '▼': ['#####', '.###.', '..#..', '.....', '.....'], '♪': ['..##', '..#.', '..#.', '###.', '##..'],
  };
  const glyf = (ch) => { const r = T[ch] || T[String(ch).toUpperCase()] || T['?']; return r.length === 7 ? r : ['', ''].map(() => '.'.repeat(r[0].length)).concat(r); };
  const glyfCache = new Map();
  function glyfBild(ch, farg, kant, s) {
    const k = ch + '|' + farg + '|' + kant + '|' + s; let c = glyfCache.get(k); if (c) return c;
    const r = glyf(ch), w = r[0].length, pad = kant ? 1 : 0;
    let g; [c, g] = duk(w * s + pad * 2, 7 * s + pad * 3);
    const pixel = (col, ox, oy) => { g.fillStyle = col; r.forEach((rad, y) => [...rad].forEach((p, x) => { if (p === '#') g.fillRect(x * s + pad + ox, y * s + pad + oy, s, s); })); };
    if (kant) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [1, 2]]) pixel(kant, dx, dy);
    pixel(farg, 0, 0); glyfCache.set(k, c); return c;
  }
  const bredd = (str, s = 1) => [...String(str)].reduce((a, ch) => a + (glyf(ch)[0].length + 1) * s, 0) - s;
  /** skriv(g, text, x, y, färg, { s, kant, just: 'v' | 'm' | 'h' }) – y = versalens överkant; kanten är alltid 1 spelpixel */
  function skriv(g, str, x, y, farg, o = {}) {
    const s = o.s || 1, kant = o.kant || null, pad = kant ? 1 : 0; str = String(str).toUpperCase();
    let cx = Math.round(o.just === 'm' ? x - bredd(str, s) / 2 : o.just === 'h' ? x - bredd(str, s) : x);
    for (const ch of str) { const b = glyfBild(ch, farg, kant, s); g.drawImage(b, cx - pad, Math.round(y) - 2 * s - pad); cx += (glyf(ch)[0].length + 1) * s; }
  }
  function textBild(str, farg, s, kant) { const p = kant ? 1 : 0, [c, g] = duk(bredd(str.toUpperCase(), s) + 2 * p, 7 * s + 3 * p); skriv(g, str, p, 2 * s + p, farg, { s, kant }); return c; }

  // ---------- 04 Hästen och ryttaren (handritade mallar → bildrutor) ----------
  const SP = ['', '#1a1420', '#6b3418', '#9a5228', '#c4733a', '#e0975a', '#2b160a', '#f4efe6', '#241814', '#0a0605', '#1f7a5c', '#2fae84', '#4a2a14',
    '#183653', '#2f5d8a', '#efe8dc', '#141a26', '#1c2433', '#6a7d98', '#e8c09a', '#e0b45a', '#55290f', '#7a3f1e', '#cfc6b8', '#3a2414'];
  const FW = 56, FH = 50, BX = 14, BY = 16, HOV = BY + 25; // bildrutans mått, mallens origo, hovarnas rad
  // kroppen, halsen och huvudet: spann [från, till] per rad (mallens koordinater, mot höger)
  const KROPP = [[[23, 23], [25, 25]], [[22, 25]], [[21, 26]], [[20, 27]], [[19, 28]], [[18, 29]], [[17, 29]], [[16, 23], [26, 30]], [[2, 7], [15, 23], [27, 30]],
    [[1, 23]], [[0, 24]], [[0, 24]], [[0, 24]], [[1, 23]], [[2, 22]], [[3, 8], [17, 22]]];
  const KW = 32, KH = KROPP.length;
  const MASK = new Uint8Array(KW * KH); KROPP.forEach((rad, y) => rad.forEach(([a, b]) => { for (let x = a; x <= b; x++) MASK[y * KW + x] = 1; }));
  const iKropp = (x, y) => x >= 0 && y >= 0 && x < KW && y < KH && MASK[y * KW + x];
  // ryttarens tre lägen: h hjälm, H hjälmens glans, s hud, j kavaj, J kavajens ljus, c krage, g handske, w ridbyxor, k stövel
  const RFARG = { h: 17, H: 18, s: 19, j: 13, J: 14, c: 7, g: 15, w: 15, k: 16 };
  const RYTTARE = {
    sitt: { x: 9, y: -1, r: ['.hhH.', '.hhhh', '..ss.', '.jcj.', '.jjJg', '.jjj.', 'wwww.', '..wk.', '..kk.', '..kk.', '..kk.'] },
    hopp: { x: 9, y: 1, r: ['....hH', '...hhhh', '...jss.', '.jjjJJg', 'wwwj...', '..wk...', '..kk...', '..kk...', '..kk...'] },
    bak: { x: 8, y: -2, r: ['hH...', 'hhhh.', '.ss..', 'jcj..', 'jjjJg', '.jjj.', '.wwww', '...wk', '...kk', '...kk', '...kk'] },
  };
  function byggRuta(o) {
    const b = new Uint8Array(FW * FH), bob = o.bob || 0;
    const satt = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < FW && y < FH) b[y * FW + x] = c; };
    const linje = (x0, y0, x1, y1, c, tj = 1) => {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
      for (;;) { for (let t = 0; t < tj; t++) satt(x0 + t - (tj > 2 ? 1 : 0), y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    };
    const X = (x) => BX + x, Y = (y) => BY + y + bob;
    const ben = (ax, ay, v, nara, bak) => {
      const L = [5, 5, 2]; let a = v[0], x = X(ax), y = Y(ay);
      const p1 = [x - Math.sin(a) * L[0], y + Math.cos(a) * L[0]]; a += v[1];
      const p2 = [p1[0] - Math.sin(a) * L[1], p1[1] + Math.cos(a) * L[1]]; a += v[2];
      const p3 = [p2[0] - Math.sin(a) * L[2], p2[1] + Math.cos(a) * L[2]];
      linje(x, y, p1[0], p1[1], nara ? 3 : 22, nara ? 3 : 2); linje(p1[0], p1[1], p2[0], p2[1], nara ? 2 : 21, 2);
      linje(p2[0], p2[1], p3[0], p3[1], bak ? (nara ? 7 : 23) : (nara ? 2 : 21), 2); satt(p3[0], p3[1] + 1, 8); satt(p3[0] + 1, p3[1] + 1, 8);
    };
    const [fv, fh, bv, bh] = o.ben;
    // bortre benen, svansen
    ben(18, 13, fh, false, false); ben(3, 12, bh, false, true);
    const sv = o.svans || 0;
    if (o.luft) { linje(X(1), Y(9), X(-3), Y(10), 6, 2); linje(X(-3), Y(10), X(-6), Y(12 + sv), 6, 2); linje(X(-6), Y(12 + sv), X(-8), Y(13 + sv), 6); }
    else { linje(X(1), Y(9), X(-2), Y(11), 6, 2); linje(X(-2), Y(11), X(-3 + sv), Y(15), 6, 2); linje(X(-3 + sv), Y(15), X(-3 + sv * 1.6), Y(18), 6); }
    // kroppen med ljus ovanifrån och skugga nedtill
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) {
      if (!iKropp(x, y)) continue;
      let c = 3; if (!iKropp(x, y - 1)) c = (x >= 3 && x <= 6) || (x >= 17 && x <= 21 && y < 8) ? 5 : 4; else if (!iKropp(x, y + 1) || y >= 13 || x <= 1) c = 2;
      satt(X(x), Y(y), c);
    }
    [[19, 10], [20, 10], [20, 11], [4, 10], [5, 10], [5, 11]].forEach(([x, y]) => satt(X(x), Y(y), 4));
    satt(X(23), Y(0), 2); satt(X(25), Y(0), 2); satt(X(24), Y(1), 6);
    for (let y = 1; y <= 8; y++) { const seg = y === 8 ? KROPP[8][1] : KROPP[y][0]; satt(X(seg[0]), Y(y), 6); if (y % 2 === 0 && y > 1) satt(X(seg[0] + 1), Y(y), 6); }
    satt(X(25), Y(3), 9); [[26, 3], [27, 4], [28, 5], [28, 6], [29, 7], [29, 8]].forEach(([x, y]) => satt(X(x), Y(y), 7));
    satt(X(30), Y(7), 2); satt(X(30), Y(8), 2); satt(X(27), Y(8), 2);
    // schabraket (Uperformance-grönt med vit kant), sadeln och sadelgjorden
    for (let y = 9; y <= 12; y++) for (let x = 9; x <= 14; x++) satt(X(x), Y(y), x === 14 ? 11 : 10);
    for (let x = 9; x <= 14; x++) satt(X(x), Y(13), 7);
    for (let x = 9; x <= 13; x++) satt(X(x), Y(8), 12); satt(X(9), Y(7), 12); satt(X(13), Y(7), 12);
    satt(X(15), Y(13), 12); satt(X(15), Y(14), 12);
    // närmre benen
    ben(20, 13, fv, true, false); ben(5, 12, bv, true, true);
    // ryttaren och tyglarna
    const R = RYTTARE[o.pose || 'sitt']; let hand = null;
    R.r.forEach((rad, y) => [...rad].forEach((ch, x) => { if (ch === '.') return; satt(X(R.x + x), Y(R.y + y), RFARG[ch]); if (ch === 'g') hand = [X(R.x + x), Y(R.y + y)]; }));
    if (hand) linje(hand[0] + 1, hand[1], X(27), Y(7), 24);
    // lutning (närmaste granne – pixelkonstens egen rotation), sedan kontur runt allt
    let ut = b;
    if (o.lut) {
      ut = new Uint8Array(b.length); const c = Math.cos(o.lut), s = Math.sin(o.lut), cx = o.pivot ? o.pivot[0] : X(12), cy = o.pivot ? o.pivot[1] : Y(12);
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const dx = x - cx, dy = y - cy, sx = Math.round(cx + dx * c + dy * s), sy = Math.round(cy - dx * s + dy * c); if (sx >= 0 && sy >= 0 && sx < FW && sy < FH) ut[y * FW + x] = b[sy * FW + sx]; }
    }
    const k = ut.slice();
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; if (ut[i]) continue; if ((x > 0 && ut[i - 1]) || (x < FW - 1 && ut[i + 1]) || (y > 0 && ut[i - FW]) || (y < FH - 1 && ut[i + FW])) k[i] = 1; }
    const [cv, g] = duk(FW, FH), id = g.createImageData(FW, FH);
    for (let i = 0; i < k.length; i++) if (k[i]) { const [r, gg, bb] = rgb(SP[k[i]]); id.data[i * 4] = r; id.data[i * 4 + 1] = gg; id.data[i * 4 + 2] = bb; id.data[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); return cv;
  }
  // galoppens benvinklar (samma rörelse som förra versionen): stödfas bakåt under kroppen, svängfas böjt framåt
  function benVinkel(c, fas, fram) {
    const t = ((c + fas) % 1 + 1) % 1;
    if (t < .45) { const s = t / .45; return [fram ? -.45 + s * .9 : -.3 + s * .8, 0, -.1]; }
    const s = (t - .45) / .55, b = Math.sin(s * Math.PI);
    return [fram ? .45 - s * .9 - b * .25 : .5 - s * .8, fram ? b * 1.7 : -b * 1.3, fram ? b * .6 : -b * .3];
  }
  const luftBen = (k, fram) => fram ? [-1.3 * k + .2, 2.2 * k, .6 * k] : [.95 * k, .4 * k, .2];
  let RUTOR = null;
  function rutor() {
    if (RUTOR) return RUTOR;
    const galopp = [], luft = [];
    for (let i = 0; i < 12; i++) { const c = i / 12; galopp.push(byggRuta({ ben: [benVinkel(c, .40, 1), benVinkel(c, .52, 1), benVinkel(c, 0, 0), benVinkel(c, .12, 0)], bob: Math.sin(c * Math.PI * 4 - 1) > .2 ? -1 : 0, svans: Math.round(Math.sin(c * Math.PI * 2)), pose: 'sitt' })); }
    for (const k of [.3, .55, .8, 1]) luft.push([-.24, 0, .2].map((lut, j) => byggRuta({ ben: [luftBen(k, 1), luftBen(k * .9, 1), luftBen(k, 0), luftBen(k * .9, 0)], lut, luft: true, pose: 'hopp', svans: [2, 1, -1][j] })));
    const pivBak = [BX + 4, HOV];
    RUTOR = {
      galopp, luft,
      // eftervåg efter landningen: svansen slår ned och sedan upp innan galoppen tar över
      efter: [byggRuta({ ben: [benVinkel(0, .40, 1), benVinkel(0, .52, 1), benVinkel(0, 0, 0), benVinkel(0, .12, 0)], bob: 1, svans: 3, pose: 'sitt' }),
        byggRuta({ ben: [benVinkel(.08, .40, 1), benVinkel(.08, .52, 1), benVinkel(.08, 0, 0), benVinkel(.08, .12, 0)], svans: -1, pose: 'sitt' })],
      land: byggRuta({ ben: [[-.35, .1, 0], [-.2, .1, 0], [.55, -.2, -.1], [.45, -.2, -.1]], lut: .14, pose: 'sitt' }),
      riv: byggRuta({ ben: [[-.7, 1.3, .4], [-.5, 1.1, .3], [.15, -.05, 0], [.05, 0, 0]], lut: .2, luft: true, pose: 'hopp', svans: 2 }),
      vagran: [byggRuta({ ben: [[-.4, 1.6, .4], [-.1, 1.2, .3], [.5, -.1, 0], [.45, -.05, 0]], lut: -.5, pivot: pivBak, pose: 'bak', svans: -1 }),
        byggRuta({ ben: [[-.1, 1.2, .3], [-.5, 1.7, .4], [.5, -.1, 0], [.45, -.05, 0]], lut: -.44, pivot: pivBak, pose: 'bak', svans: 1 })],
      sta: byggRuta({ ben: [[-.06, 0, 0], [.04, 0, 0], [.06, 0, 0], [-.04, 0, 0]], pose: 'sitt' }),
    };
    return RUTOR;
  }

  // ---------- 05 Hindren (förritade: bakre lagret före hästen, främre efter) ----------
  const OX = 36, OY = 40, OW = 76, OH = 52;
  function hinderBild(h, ned) {
    const [bak, gb] = duk(OW, OH), [fram, gf] = duk(OW, OH), hp = Math.round(h.h * PPM * HSKALA);
    const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const rekt = (g, x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, hh); };
    const standard = (g, x, bas, hh, farg, sida) => {
      rekt(g, x, bas - hh - 4, 2, hh + 4, F.vit); rekt(g, x + 1, bas - hh - 4, 1, hh + 4, F.vit2); rekt(g, x - 1, bas - 1, 4, 1, F.gra2);
      rekt(g, x, bas - hh - 5, 2, 2, farg[0]);
      for (let j = 1; j <= 4; j++) { const wx = x + (sida > 0 ? 1 + j : -j), wb = bas - sida * j, top = wb - hh - 1;
        for (let y = top; y < wb - 1; y++) px(g, wx, y, (y + j * sida) % 4 === 0 ? F.vit : farg[0]); }
      const ex = x + (sida > 0 ? 6 : -5), eb = bas - sida * 5; rekt(g, ex, eb - hh - 2, 1, hh + 2, F.vit);
    };
    const bom = (x, hh, farg, delad = true) => {
      const n = 14; for (let i = 0; i <= n; i++) {
        const bx = x - 7 + i, by = OY + 7 - i - hh, g = !delad || i > n / 2 ? gb : gf, c = Math.floor(i / 3) % 2 ? farg[1] : farg[0];
        px(g, bx, by, c); px(g, bx, by + 1, blanda(c, '#000000', .28));
      }
    };
    const blom = (x) => { for (let i = 0; i <= 14; i++) { const g = i > 7 ? gb : gf, bx = x - 7 + i, by = OY + 7 - i; rekt(g, bx, by - 2, 1, 3, i % 2 ? '#3f8a4c' : '#4f9d55'); if (i % 3 === 1) px(g, bx, by - 3, ['#d4675c', '#e0b45a', '#f6f4ef'][i % 3]); } };
    const stang = (x, hh, farg, utanTopp, medBlom) => {
      standard(gb, x + 6, OY - 7, hh, farg, 1);
      if (medBlom) blom(x);
      bom(x, Math.round(hh * .55), [farg[1], farg[0]]);
      if (!utanTopp) bom(x, hh, farg);
      standard(gf, x - 8, OY + 7, hh, farg, -1);
    };
    if (h.typ === 'vatten') {
      for (let d = -7; d <= 7; d++) { const y = OY + d, x0 = OX - 16 - d, x1 = OX + 16 - d;
        for (let x = x0; x <= x1; x++) { const kant = d === -7 || d === 7 || x === x0 || x === x1; px(gb, x, y, kant ? (d === 7 ? '#c6a77a' : F.vit) : (bayer(x, y) < .35 + d * .03 ? '#3f8fc8' : '#5ab0dc')); } }
      stang(OX - 24, 6, h.farg, ned, false);
    } else if (h.typ === 'mur') {
      for (let d = -7; d <= 7; d++) {
        const g = d < 0 ? gb : gf, x = OX - 3 - d, bas = OY + d;
        for (let y = bas - hp; y < bas; y++) { const fran = bas - y; rekt(g, x, y, 6, 1, d === 7 ? (fran % 4 === 0 ? '#a5664f' : '#c9876f') : (fran % 4 === 0 ? '#8f5644' : '#b3735d')); }
        if (d === 7) for (let y = bas - hp; y < bas; y++) { const r = Math.floor((bas - y) / 4); px(g, x + (r % 2 ? 2 : 4), y, '#a5664f'); }
        if (!(ned && d > -3 && d < 4)) { rekt(g, x - 1, bas - hp - 2, 8, 2, h.farg[1]); px(g, x + 6, bas - hp - 1, '#c9bfae'); }
        else rekt(g, x, bas - hp, 6, 1, '#8f5644');
      }
    } else {
      const n = h.typ === 'oxer' ? 2 : h.typ === 'trippel' ? 3 : 1, djup = h.typ === 'oxer' ? 9 : h.typ === 'trippel' ? 12 : 0;
      for (let k = 0; k < n; k++) {
        const x = Math.round(OX - djup / 2 + (n > 1 ? k * djup / (n - 1) : 0));
        const hh = h.typ === 'trippel' ? Math.round(hp * (.78 + .11 * k)) : h.typ === 'oxer' && k === 1 ? hp + 1 : hp;
        stang(x, hh, h.farg, ned && k === n - 1, k === 0);
      }
    }
    return { bak, fram };
  }
  // målportalen
  function malBild() {
    const [c, g] = duk(60, 60), r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    r(36, 4, 3, 46, F.vit); r(38, 4, 1, 46, F.vit2); r(14, 18, 3, 40, F.vit); r(16, 18, 1, 40, F.vit2);
    for (let i = 0; i < 24; i++) for (let y = 0; y < 10; y++) { const bx = 15 + i, by = 6 + y + Math.round((24 - i) * .55); r(bx, by, 1, 1, ((i >> 1) + (y >> 1)) % 2 ? F.navy : F.vit); }
    r(14, 4, 26, 1, F.guld);
    const t = textBild('MÅL', F.guld2, 1, F.svart); g.drawImage(t, 21, 12);
    return c;
  }

  // ---------- 05b Riktiga loggor som pixelgrafik ----------
  // Nedskalning i steg, sedan 6 nivåer per kanal (216 färger, som 90-talets säkra palett) och hård alfa → ser ut som en handpixlad logga.
  function pixla(im, maxW, maxH, nivaer = 6) {
    const nw = im.naturalWidth || 300, nh = im.naturalHeight || 150, k = Math.min(maxW / nw, maxH / nh);
    const w = Math.max(1, Math.round(nw * k)), h = Math.max(1, Math.round(nh * k));
    let src = im, sw = nw, sh = nh;
    while (sw / 2 > w * 1.4) { const [c, g] = duk(Math.round(sw / 2), Math.round(sh / 2)); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); src = c; sw = c.width; sh = c.height; }
    const [c, g] = duk(w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data, q = (v) => Math.round(v / 255 * (nivaer - 1)) * 255 / (nivaer - 1);
    let lum = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) { d[i + 3] = 0; continue; } d[i + 3] = 255; d[i] = q(d[i]); d[i + 1] = q(d[i + 1]); d[i + 2] = q(d[i + 2]); lum += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; n++; }
    g.putImageData(id, 0, 0);
    const hornet = [d[0], d[1], d[2], d[3]];
    return { c, w, h, genomskinlig: hornet[3] === 0, bg: hornet[3] ? '#' + hornet.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') : null, ljus: n ? lum / n > 150 : true };
  }
  // hästens skugga: bildrutan tillplattad till en dithrad siluett på marken
  const skuggor = new Map();
  function skuggaAv(bild) {
    let c = skuggor.get(bild); if (c) return c; const hh = 8; let g; [c, g] = duk(FW, hh);
    const [t, tg] = duk(FW, FH); tg.drawImage(bild, 0, 0); const d = tg.getImageData(0, 0, FW, FH).data;
    g.fillStyle = '#8f744c';
    for (let y = 0; y < hh; y++) for (let x = 0; x < FW; x++) { const sy = Math.floor((y + .5) / hh * HOV); let fylld = false; for (let k = sy; k < Math.min(HOV + 1, sy + 6); k++) if (d[(k * FW + x) * 4 + 3]) { fylld = true; break; } if (fylld && (x + y) % 2 === 0) g.fillRect(x, y, 1, 1); }
    skuggor.set(bild, c); return c;
  }

  // ---------- 06 Ljudet (chiptune, av från början) ----------
  let ac = null, ljud = false; try { ljud = localStorage.getItem(LJUD_NYCKEL) === '1'; } catch (e) {}
  const sakra = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  function ton(f, d, o = {}) {
    if (!ljud) return; const a = sakra(); if (!a) return; const t = a.currentTime + (o.t0 || 0);
    const osc = a.createOscillator(), v = a.createGain(); osc.type = o.typ || 'square'; osc.frequency.setValueAtTime(f, t); if (o.till) osc.frequency.exponentialRampToValueAtTime(o.till, t + d);
    v.gain.setValueAtTime(o.vol || .04, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); osc.connect(v).connect(a.destination); osc.start(t); osc.stop(t + d + .03);
  }
  function brus(d, vol = .06) {
    if (!ljud) return; const a = sakra(); if (!a) return; const n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    f.type = 'lowpass'; f.frequency.value = 900; v.gain.value = vol; s.buffer = buf; s.connect(f).connect(v).connect(a.destination); s.start();
  }
  const LJUD = {
    hopp: () => ton(260, .14, { till: 640 }), perfekt: () => { ton(988, .08); ton(1319, .14, { t0: .08 }); },
    klar: () => [523, 659, 784].forEach((f, i) => ton(f, .08, { typ: 'triangle', t0: i * .06, vol: .05 })),
    riv: () => { brus(.28, .07); ton(190, .28, { till: 70, typ: 'sawtooth', vol: .03 }); }, vagran: () => ton(230, .32, { till: 110, typ: 'sawtooth', vol: .035 }),
    pip: () => ton(440, .1), kor: () => ton(880, .28), plask: () => brus(.4, .05),
    fanfar: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => ton(f, i === 6 ? .5 : .13, { t0: i * .13, vol: .035 })),
    slut: () => [392, 330, 262].forEach((f, i) => ton(f, .16, { t0: i * .15, typ: 'triangle', vol: .05 })),
  };

  // ---------- 07 Montera ----------
  function montera(rot, opts = {}) {
    const sponsorer = (opts.sponsorer || []).map((x) => ({ namn: String(x.namn || 'Sponsor'), farg: x.farg || F.navy }));
    // arenareklamen: Sweden International Horse Shows partners (riktiga loggor på sargen och läktaren). Belöningarna och koderna finns i
    // appens belöningslista, där korten med partnerloggor är märkta "Exempel – inget riktigt erbjudande" och koderna heter …-EXEMPEL
    const reklam = (opts.reklam || []).map((x) => ({ namn: String(x.namn || ''), src: x.src, px: null }));
    let huvud = opts.huvudlogga ? { src: opts.huvudlogga, px: null, liten: null } : null, rekord = Math.max(0, opts.rekord || 0);
    const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rot.classList.add('hp');
    rot.innerHTML = `<canvas class="hp-duk" role="img" aria-label="VM i hoppning i pixelstil: hästen galopperar mot tolv hinder i arenan"></canvas>
      <button type="button" class="hp-knapp hp-ljud" data-hp-ljud aria-pressed="${ljud}" aria-label="Ljud"></button>
      <button type="button" class="hp-knapp hp-hoppa" data-hp-hoppa aria-label="Hoppa"><span class="hp-matare" aria-hidden="true">${'<i></i>'.repeat(8)}</span></button>
      <div class="hp-knappar" data-hp-knappar hidden><button type="button" class="hp-knapp" data-hp-igen aria-label="Rid igen"></button><button type="button" class="hp-knapp hp-knapp-sek" data-hp-pris aria-label="Belöningar"></button></div>
      <p class="hp-sr" aria-live="polite" data-hp-sr></p>`;
    const $ = (s) => rot.querySelector(s);
    const cv = $('.hp-duk'), g = cv.getContext('2d', { alpha: false }), hoppaKnapp = $('[data-hp-hoppa]'), ljudKnapp = $('[data-hp-ljud]'), knappar = $('[data-hp-knappar]'), sr = $('[data-hp-sr]');
    const matare = [...hoppaKnapp.querySelectorAll('.hp-matare i')];
    const etikett = (knapp, text, s) => { const t = textBild(text, F.vit, 1, F.svart); t.className = 'hp-etikett'; t.style.width = t.width * s + 'px'; t.style.height = t.height * s + 'px'; t.setAttribute('aria-hidden', 'true'); knapp.querySelector('.hp-etikett')?.remove(); knapp.append(t); };
    etikett(hoppaKnapp, 'HOPPA', 3); etikett($('[data-hp-igen]'), 'RID IGEN', 2); etikett($('[data-hp-pris]'), 'BELÖNINGAR', 2);
    const ljudEtikett = () => { etikett(ljudKnapp, ljud ? '♪ PÅ' : '♪ AV', 2); ljudKnapp.setAttribute('aria-pressed', String(ljud)); ljudKnapp.setAttribute('aria-label', ljud ? 'Ljud på' : 'Ljud av'); };
    ljudEtikett();
    const R = rutor();
    const meddela = (t) => { sr.textContent = t; };

    // ---- storleken: heltal enhetspixlar per spelpixel ----
    let W = 185, H = 175, L = null, cssPx = 2;
    function storlek() {
      const r = rot.getBoundingClientRect(); if (!r.width || !r.height) return;
      const dpr = window.devicePixelRatio || 1, mal = Math.max(2, Math.floor(r.height / 170)), k = Math.max(1, Math.round(mal * dpr));
      cssPx = k / dpr; const nyW = Math.ceil(r.width / cssPx), nyH = Math.ceil(r.height / cssPx);
      cv.style.width = nyW * cssPx + 'px'; cv.style.height = nyH * cssPx + 'px'; cv.style.left = Math.floor((r.width - nyW * cssPx) / 2) + 'px'; cv.style.top = Math.floor((r.height - nyH * cssPx) / 2) + 'px';
      if (nyW === W && nyH === H && L) return; W = nyW; H = nyH; cv.width = W; cv.height = H; g.imageSmoothingEnabled = false; L = lager();
    }

    // ---- lagren (ritas om bara när storleken ändras) ----
    function lager() {
      const G = H - 34, sand = G - 30, skylt = sand - 16, hack = skylt - 6, fasad = hack - 10, publikTopp = Math.max(36, Math.round(H * .2)), tak = publikTopp - 9;
      const Lg = { G, sand, skylt, hack, fasad, publikTopp, tak };
      // himlen med dithering i fem paletter – dagsljus som glider mot gyllene timmen under rundan (paletten byts som på en SNES)
      Lg.himlar = [0, .25, .5, .75, 1].map((kv) => { const [c, gg] = duk(W, fasad), id = gg.createImageData(W, fasad), n = HIMMEL.length - 1, cols = HIMMEL.map((h, i) => rgb(blanda(h, KVALL[i], kv)));
        for (let y = 0; y < fasad; y++) for (let x = 0; x < W; x++) { const t = y / Math.max(1, tak + 4) * n; let i = Math.min(n, Math.floor(t + bayer(x, y) - .0)); i = Math.max(0, i); const [r, gr, b] = cols[i], o = (y * W + x) * 4; id.data[o] = r; id.data[o + 1] = gr; id.data[o + 2] = b; id.data[o + 3] = 255; }
        gg.putImageData(id, 0, 0);
        // solen sjunker och blir varmare
        const sx = Math.round(W * (.64 + kv * .14)), sy = Math.round(tak * (.42 + kv * .35)), kar = blanda('#fffbe8', '#ffd08a', kv), rand = blanda('#ffeaa8', '#ff9f5a', kv), sken = blanda('#fff4cf', '#ffc98f', kv);
        for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const d = Math.hypot(x, y); if (d < 5.5) { gg.fillStyle = d < 3.5 ? kar : rand; gg.fillRect(sx + x, sy + y, 1, 1); } else if (d < 11 && bayer(x + 40, y + 40) < (11 - d) / 12) { gg.fillStyle = sken; gg.fillRect(sx + x, sy + y, 1, 1); } }
        return c; });
      Lg.himmel = Lg.himlar[0];
      // molnen (två lager)
      const molnLager = (tw, hh, n, fro, skala) => { const [c, gg] = duk(tw, hh);
        for (let k = 0; k < n; k++) { const cx = Math.round(hash(k, fro) * tw), cy = Math.round(hh * .55 + (hash(k, fro + 1) - .5) * hh * .4), rr = Math.round((4 + hash(k, fro + 2) * 5) * skala);
          for (const [ox, oy, rf] of [[0, 0, 1], [-rr * .9, rr * .25, .7], [rr * .9, rr * .2, .75], [rr * .35, -rr * .35, .7]]) {
            const r2 = rr * rf; for (let y = -r2; y <= r2; y++) for (let x = -r2 * 1.6; x <= r2 * 1.6; x++) { if ((x * x) / 2.56 + y * y > r2 * r2) continue; const X = ((Math.round(cx + ox + x) % tw) + tw) % tw, Y = Math.round(cy + oy + y); gg.fillStyle = y > r2 * .35 ? '#d6e4f0' : '#ffffff'; gg.fillRect(X, Y, 1, 1); } } }
        return c; };
      Lg.moln1 = molnLager(220, Math.max(10, tak), 4, 7, 1); Lg.moln2 = molnLager(160, Math.max(10, tak), 3, 19, .7);
      // trädranden bakom läktaren
      { const tw = 96, [c, gg] = duk(tw, 12); for (let x = 0; x < tw; x++) { const hh = 4 + Math.round(3 * Math.sin(x * .21) + 2 * Math.sin(x * .57 + 1) + hash(x, 3) * 2); for (let y = 12 - hh; y < 12; y++) { gg.fillStyle = y < 12 - hh + 2 ? '#5f9a7a' : bayer(x, y) < .5 ? '#4a8466' : '#3a6f55'; gg.fillRect(x, y, 1, 1); } } Lg.trad = c; }
      // läktaren: tak, publiken i fyra bildrutor (vinkar, jublar), fasaden
      { const tw = 96, hh = fasad - tak, rader = Math.max(3, Math.floor((fasad - publikTopp) / 6)); Lg.publik = [];
        for (let f = 0; f < 4; f++) {
          const [c, gg] = duk(tw, hh), r = (x, y, w, h2, col) => { gg.fillStyle = col; gg.fillRect(x, y, w, h2); };
          r(0, 0, tw, hh, '#b4b8af');
          for (let rad = 0; rad < rader; rad++) { const y0 = publikTopp - tak + rad * 6; r(0, y0 + 4, tw, 1, '#d6d9d1'); r(0, y0 + 5, tw, 1, '#9aa09a');
            for (let col = 0; col < tw / 4; col++) { const hsh = hash(col, rad + 11); if (hsh < .08) continue; const x = col * 4 + (rad % 2) * 2, kropp = PUBLIK[Math.floor(hash(col, rad + 31) * PUBLIK.length)], hy = HUD_[Math.floor(hash(col, rad + 51) * HUD_.length)];
              const jubel = f >= 2, upp = jubel ? hsh > .25 : f === 0 ? hsh % .14 < .02 : (hsh + .5) % .14 < .02, hopp = jubel && (col + f) % 2 ? -1 : 0, y = y0 + hopp;
              r(x, y + 2, 3, 2, kropp); r(x + 1, y, 2, 2, hy); if (upp) { r(x - (jubel ? 0 : 0), y - 1 + (col % 3 === 0 ? 0 : 1), 1, 2, kropp); r(x + 2, y - 1, 1, 2, kropp); if (jubel && hsh > .85) r(x + 2, y - 3, 2, 2, ['#e0b45a', '#5b8fd0', '#f6f4ef'][col % 3]); } } }
          // taket och pelarna
          r(0, 0, tw, 2, '#eef0ea'); r(0, 2, tw, 4, '#7f8a86'); r(0, 6, tw, 1, '#5f6a67'); for (let x = 6; x < tw; x += 12) r(x, 4, 2, 1, '#fff3b0');
          r(0, 0, 2, hh, '#8d948e'); r(48, 0, 2, hh, '#8d948e');
          Lg.publik.push(c);
        } }
      Lg.fasadBild = ritaFasad(); Lg.skyltBild = ritaSkyltar();
      // häcken framför läktaren
      { const tw = 64, [c, gg] = duk(tw, 6); for (let x = 0; x < tw; x++) { const top = 1 + Math.round(1 + Math.sin(x * .7) * 1); for (let y = top; y < 6; y++) { gg.fillStyle = y === top ? '#86c06a' : bayer(x, y) < .5 ? '#4f9d55' : '#2f7a3e'; gg.fillRect(x, y, 1, 1); } if (x % 5 === 2) { gg.fillStyle = ['#d4675c', '#e0b45a', '#f6f4ef'][x % 3]; gg.fillRect(x, top, 1, 1); } } Lg.hackBild = c; }
      // LED-sargen när hoppet var perfekt
      { const txt = ' PERFEKT! ★ PERFEKT! ★', tw = bredd(txt) + 6, [c, gg] = duk(tw, 16); gg.fillStyle = F.svart; gg.fillRect(0, 0, tw, 16); gg.fillStyle = '#7a5a1c'; gg.fillRect(0, 1, tw, 14);
        for (let y = 1; y < 15; y += 2) { gg.fillStyle = 'rgba(0,0,0,.18)'; gg.fillRect(0, y, tw, 1); } skriv(gg, txt, 3, 6, F.guld2, { kant: '#3a2a0a' }); Lg.ledBild = c; }
      // sanden (rullar per rad i olika fart – SNES-djup)
      { const tw = 128, hh = H - sand, [c, gg] = duk(tw, hh), id = gg.createImageData(tw, hh), cols = SAND.map(rgb);
        for (let y = 0; y < hh; y++) for (let x = 0; x < tw; x++) { const djup = y / hh, n = hash(x, y * 3) * .6 + bayer(x, y) * .4; let i = n < .55 ? 1 : n < .8 ? 0 : 2; if (y === 0) i = 4; else if (y === 1) i = 3; if (djup > .82 && bayer(x, y) < (djup - .82) * 4) i = 3;
          if ((y + 3) % 7 === 0 && hash(x >> 2, y) < .7 && x % 4 !== 0) i = 0; if (hash(x, y + 999) < .012) i = 3; const [r, gr, b] = cols[i], o = (y * tw + x) * 4; id.data[o] = r; id.data[o + 1] = gr; id.data[o + 2] = b; id.data[o + 3] = 255; }
        gg.putImageData(id, 0, 0); Lg.sandBild = c; }
      // häcken längst fram
      { const tw = 80, [c, gg] = duk(tw, 9); for (let x = 0; x < tw; x++) { const top = Math.round(2 + Math.sin(x * .45) * 1.5 + hash(x, 8) * 1.2); for (let y = top; y < 9; y++) { gg.fillStyle = y === top ? '#6fae5c' : bayer(x, y) < .5 ? '#3f8a4c' : '#2a6a38'; gg.fillRect(x, y, 1, 1); } if (x % 6 === 3) { gg.fillStyle = ['#e0b45a', '#f6f4ef', '#d4675c'][x % 3]; gg.fillRect(x, top - 1, 2, 2); } } Lg.framHack = c; }
      // ditheringens mönster för övergången (17 nivåer)
      Lg.toning = []; for (let n = 0; n <= 16; n++) { const [c, gg] = duk(16, 16); gg.fillStyle = F.natt; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (B4[y * 4 + x] * 16 < n) gg.fillRect(x * 4, y * 4, 4, 4); Lg.toning.push(g.createPattern(c, 'repeat')); }
      Lg.skugga = new Map();
      { const [c, gg] = duk(4, 4); gg.fillStyle = '#c3a274'; gg.fillRect(0, 0, 1, 1); gg.fillRect(2, 2, 1, 1); Lg.molnskugga = g.createPattern(c, 'repeat'); }
      { const [c, gg] = duk(4, 4); gg.fillStyle = F.natt; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2 === 0 || (x % 2 === 0 && y % 2 === 0)) gg.fillRect(x, y, 1, 1); Lg.dimma = g.createPattern(c, 'repeat'); }
      // dammoln: dithrade bollar i sex storlekar
      Lg.puff = [2, 3, 4, 5, 6, 8].map((r) => { const [c, gg] = duk(r * 2 + 1, r * 2 + 1); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d > 1) continue; if (d > .6 && bayer(x + 8, y + 8) > (1 - d) * 2.2) continue; gg.fillStyle = y < -r * .2 ? '#f3e6cc' : y > r * .4 ? '#cdb084' : '#e6d2ae'; gg.fillRect(x + r, y + r, 1, 1); } return c; });
      return Lg;
    }
    const skuggBild = (w) => { w = Math.max(6, Math.min(26, Math.round(w / 2) * 2)); let c = L.skugga.get(w); if (c) return c; let gg; [c, gg] = duk(w, 3); gg.fillStyle = '#a88a5c'; for (let y = 0; y < 3; y++) { const in_ = y === 1 ? 0 : 3; for (let x = in_; x < w - in_; x++) if ((x + y) % 2 === 0 || y === 1) gg.fillRect(x, y, 1, 1); } L.skugga.set(w, c); return c; };
    const ruta = (bild, off, y, tw = bild.width) => { let x = -(((Math.round(off) % tw) + tw) % tw); for (; x < W; x += tw) g.drawImage(bild, x, y); };
    // läktarbanderollen: Horse Show-loggan + konceptmärkningen
    function ritaFasad() {
      const bitar = [], txt1 = ' SWEDEN INTERNATIONAL HORSE SHOW · ', txt2 = 'KONCEPT AV UPERFORMANCE – INTE EN OFFICIELL APP FRÅN SIHS · ';
      const logga = huvud && huvud.liten; const tw = (logga ? logga.w + 6 : 0) + bredd(txt1) + bredd(txt2) + 8, [c, gg] = duk(tw, 10);
      gg.fillStyle = F.navy2; gg.fillRect(0, 0, tw, 10); gg.fillStyle = F.navy; gg.fillRect(0, 8, tw, 2); gg.fillStyle = F.navy3; gg.fillRect(0, 0, tw, 1);
      let x = 3; if (logga) { gg.drawImage(logga.c, x, Math.round(5 - logga.h / 2)); x += logga.w + 3; }
      skriv(gg, txt1, x, 2, F.vit); x += bredd(txt1) + 1; skriv(gg, txt2, x, 2, F.is); return c;
    }
    // reklamsargen: en LED-skylt per partner (logga i pixelgrafik + namnet när loggan är hög och smal)
    function ritaSkyltar() {
      const lista = reklam.length ? reklam : sponsorer.map((x) => ({ namn: x.namn, farg: x.farg, exempel: true }));
      const bitar = lista.map((s) => {
        const px = s.px, smal = px && px.w / px.h < 1.3, text = !px || smal ? s.namn.toUpperCase() : '';
        const bg = s.exempel ? s.farg : px && px.bg ? px.bg : px && !px.ljus ? '#ffffff' : px ? F.navy : F.navy;
        const ljusBg = (() => { const [r, gr, b] = rgb(bg); return r * .3 + gr * .59 + b * .11 > 140; })();
        const w = Math.max(40, (px ? px.w : 0) + (text ? bredd(text) + (px ? 5 : 0) : 0) + 10);
        return { ...s, px, text, bg, ljusBg, w };
      });
      const tw = bitar.reduce((a, b) => a + b.w + 2, 0), [c, gg] = duk(tw, 16); let x = 0;
      for (const b of bitar) {
        gg.fillStyle = F.svart; gg.fillRect(x, 0, b.w + 2, 16); gg.fillStyle = b.bg; gg.fillRect(x + 1, 1, b.w, 14);
        gg.fillStyle = blanda(b.bg, '#ffffff', .4); gg.fillRect(x + 1, 1, b.w, 1);
        let ix = x + 1 + Math.round((b.w - ((b.px ? b.px.w : 0) + (b.text ? bredd(b.text) + (b.px ? 5 : 0) : 0))) / 2);
        if (b.px) { gg.drawImage(b.px.c, ix, 1 + Math.round((14 - b.px.h) / 2)); ix += b.px.w + 5; }
        if (b.text) { const tc = b.ljusBg ? F.navy : '#ffffff'; skriv(gg, b.text, ix, b.exempel ? 3 : 6, tc); if (b.exempel) skriv(gg, 'EXEMPEL', x + 1 + b.w / 2, 9, blanda(b.bg, '#ffffff', .6), { just: 'm' }); }
        // LED-rader
        gg.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 2; y < 15; y += 2) gg.fillRect(x + 1, y, b.w, 1);
        x += b.w + 2;
      }
      return c;
    }
    let laddade = 0;
    let omT = 0; const omLaddad = () => { clearTimeout(omT); omT = setTimeout(() => { if (L) { L.skyltBild = ritaSkyltar(); L.fasadBild = ritaFasad(); } }, 120); };
    const ladda = (src, fn) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { try { fn(im); } catch (e) {} laddade++; omLaddad(); }; im.src = src; };
    reklam.forEach((s) => ladda(s.src, (im) => { const r = (im.naturalWidth || 3) / (im.naturalHeight || 1); s.px = r > 6 ? pixla(im, 80, 8) : r < 1.3 ? pixla(im, 16, 13) : pixla(im, 52, 12); }));
    if (huvud) ladda(huvud.src, (im) => { huvud.px = pixla(im, 50, 20); huvud.liten = pixla(im, 26, 8); });
    const ro = new ResizeObserver(storlek); ro.observe(rot); storlek();

    // ---- läget ----
    const hinderSprite = new Map(), MAL = malBild();
    let st;
    function nytt(direkt) {
      st = { x: 0, v: 0, y: 0, vy: 0, luft: false, fas: 0, hinder: HINDER.map((h, i) => ({ ...h, i, x: 30 + i * 26 + (i % 3) * 4, klar: false, ned: false })),
        poang: 0, fel: 0, i: 0, kombo: 0, bastaKombo: 0, perfekta: 0, slut: false, slutT: 0, tid: 0, skak: 0, publik: 0, blixt: 0,
        pops: [], damm: [], konf: [], fall: [], block: [], fyr: [], landT: 9, rivT: 9, landX: -99, vagran: null, toning: null, auto: null,
        rakna: 0, ridT: 9, ryck: 0, svep: 9, vag: -60, titel: !direkt, t: 0, res: null, puffar: [], blixtar: [], led: 0, skarm: null, malT: -1, tidKlar: false, nyttRekord: false };
      hinderSprite.clear(); knappar.hidden = true; hoppaKnapp.hidden = false; ljudKnapp.hidden = false;
      if (direkt) startaRunda(); else { etikett(hoppaKnapp, 'START', 3); hoppaKnapp.setAttribute('aria-label', 'Start'); meddela('Titelskärm: tryck Start eller mellanslag för att börja.'); }
    }
    function startaRunda() { st.titel = false; st.rakna = lugn ? 0 : 3.2; if (lugn) { st.ridT = 0; } etikett(hoppaKnapp, 'HOPPA', 3); hoppaKnapp.setAttribute('aria-label', 'Hoppa'); meddela(lugn ? 'Rundan har startat.' : 'Rundan startar om tre sekunder.'); }
    nytt();
    rot._hpLage = () => st; // för testskript (läser bara)
    const djupM = (h) => h.typ === 'oxer' ? .7 : h.typ === 'trippel' ? 1 : 0;
    const framkant = (h) => h.typ === 'vatten' ? h.x - 1.6 : h.x - djupM(h) * .5;
    const nasta = () => st.hinder.find((h) => !h.klar);
    const HX = () => Math.round(W * .3);
    const vib = (m) => { if (navigator.vibrate && navigator.userActivation?.hasBeenActive) try { navigator.vibrate(m); } catch (e) {} };
    const pop = (s, c, o = {}) => st.pops.push({ s, c, t: 0, y: o.y || 64, sk: o.s || 1, liv: o.liv || 1.1 });
    const puff = (x, n, stor = 1) => { if (!L) return; for (let i = 0; i < n; i++) st.puffar.push({ x: x + (Math.random() - .5) * 14 * stor, y: L.G - 1 - Math.random() * 3, vx: (Math.random() - .5) * 14, vy: -3 - Math.random() * 6, r: .4 * stor + Math.random() * .6, liv: 1 }); };
    const fotoblixt = (n) => { if (!L) return; for (let i = 0; i < n; i++) st.blixtar.push({ x: Math.floor(Math.random() * W), y: L.publikTopp + 2 + Math.floor(Math.random() * (L.fasad - L.publikTopp - 6)), t: -Math.random() * .5 }); };
    const gnistor = (x, y, n) => { if (lugn || !L) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (.1 + Math.random() * .8), v = 30 + Math.random() * 50; st.fyr.push({ x, y, vx: Math.cos(a) * v - 10, vy: Math.sin(a) * v, liv: .5 + Math.random() * .4, c: i % 3 ? F.guld2 : '#ffffff' }); } };
    const skarm = (typ, text) => { st.skarm = { typ, text, t: 0 }; };
    const damm = (x, y, n, kraft = 1, farg = null) => { for (let i = 0; i < n; i++) st.damm.push({ x, y, vx: (Math.random() - .6) * 40 * kraft, vy: -(10 + Math.random() * 30) * kraft, liv: .5 + Math.random() * .5, c: farg || (Math.random() < .5 ? SAND[2] : SAND[0]), mark: true }); };

    function hoppa() {
      if (ljud) sakra();
      if (st.slut) return;
      if (st.titel) { startaRunda(); LJUD.kor(); return; }
      if (st.rakna > 0 || st.vagran || st.toning || st.luft) return;
      st.luft = true; st.vy = 7.6; st.rivT = 9; st.ryck = lugn ? 0 : -1; LJUD.hopp(); vib(12);
      const n = nasta();
      if (n && n !== st.auto) { const d = Math.abs(n.x - IDEAL - st.x); if (d < PERFEKT) { n.perfekt = true; st.blixt = lugn ? 0 : .12; st.led = 1; st.skak = lugn ? 0 : .35; skarm('perfekt'); fotoblixt(10); st.svep = lugn ? 9 : 0; gnistor(HX() + 2, L.G - 18, 26);
        pop('PERFEKT!', null, { s: 3, y: 74, liv: 1.1 }); LJUD.perfekt(); } }
      damm(HX() - 6, L.G, 8, 1.2); puff(HX() - 10, 3);
    }
    hoppaKnapp.addEventListener('pointerdown', (e) => { e.preventDefault(); hoppaKnapp.setAttribute('data-tryckt', ''); hoppa(); });
    for (const h of ['pointerup', 'pointercancel', 'pointerleave']) hoppaKnapp.addEventListener(h, () => hoppaKnapp.removeAttribute('data-tryckt'));
    hoppaKnapp.addEventListener('click', (e) => { if (e.detail === 0) hoppa(); }); // tangentbord (Enter på knappen)
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); hoppa(); });
    ljudKnapp.addEventListener('click', () => { ljud = !ljud; try { localStorage.setItem(LJUD_NYCKEL, ljud ? '1' : '0'); } catch (e) {} if (ljud) { sakra(); LJUD.klar(); } ljudEtikett(); });
    $('[data-hp-igen]').addEventListener('click', () => { nytt(true); hoppaKnapp.focus({ preventScroll: true }); });
    $('[data-hp-pris]').addEventListener('click', () => opts.onBeloning && opts.onBeloning());
    const syns = () => rot.isConnected && rot.offsetParent && !document.hidden && !document.querySelector('.ark');
    const tangent = (e) => {
      if (!(e.code === 'Space' || e.key === 'ArrowUp') || !syns() || e.repeat) return;
      const m = e.target; if (m && m !== document.body && m.closest && m.closest('input, textarea, select, [contenteditable], button:not([data-hp-hoppa])')) return;
      e.preventDefault(); hoppa();
    };
    addEventListener('keydown', tangent);

    // ---- uppdateringen ----
    function rivning(h, iLuften) {
      h.ned = true; hinderSprite.delete(h.i); st.fel += 4; st.kombo = 0; st.skak = lugn ? 0 : 1; vib([30, 40, 30]);
      const X = (h.x - st.x) * PPM + HX();
      if (h.typ === 'vatten') { pop('I VATTNET – 4 FEL', F.rod2); LJUD.plask(); for (let i = 0; i < 26; i++) st.damm.push({ x: X + (Math.random() - .5) * 26, y: L.G, vx: (Math.random() - .5) * 70, vy: -30 - Math.random() * 70, liv: .7 + Math.random() * .4, c: i % 3 ? '#8fd0ee' : '#ffffff', mark: true }); }
      else if (h.typ === 'mur') { pop('MUREN RASAR – 4 FEL', F.rod2); LJUD.riv(); const hp = Math.round(h.h * PPM * HSKALA);
        for (let d = -2; d < 4; d += 2) st.block.push({ wx: h.x, dx: -3 - d + (Math.random() - .5) * 3, d, h: hp + 1, vy: -20 - Math.random() * 30, vx: 20 + Math.random() * 30, liv: 3 }); }
      else { pop('BOMMEN NED – 4 FEL', F.rod2); LJUD.riv(); const n = h.typ === 'oxer' ? 2 : h.typ === 'trippel' ? 3 : 1, djup = h.typ === 'oxer' ? 9 : h.typ === 'trippel' ? 12 : 0;
        const hp = Math.round(h.h * PPM * HSKALA), hh = h.typ === 'trippel' ? Math.round(hp * (.78 + .11 * (n - 1))) : h.typ === 'oxer' ? hp + 1 : hp, bx = n > 1 ? djup / 2 : 0;
        st.fall.push({ wx: h.x, bx, farg: h.farg, a: { h: hh, vy: 0, fordrojd: 0 }, b: { h: hh, vy: 0, fordrojd: .07 }, glid: 26 }); }
      if (iLuften) st.rivT = 0; skarm('riv');
      meddela(`Hinder ${st.i} av ${HINDER.length}: 4 fel.`);
    }
    function uppdatera(dt) {
      st.t += dt;
      if (st.rakna > 0) { const fore = Math.ceil(st.rakna); st.rakna -= dt; const efter = Math.ceil(st.rakna); if (efter !== fore && efter > 0 && efter <= 3) LJUD.pip(); if (st.rakna <= 0) { st.rakna = 0; st.ridT = 0; LJUD.kor(); meddela('Rid!'); } }
      const kor = !st.slut && st.rakna <= 0 && !st.titel;
      st.ridT += dt; st.landT += dt; st.svep += dt; st.ryck *= Math.pow(.004, dt); st.vag += dt * (st.publik > .2 ? 150 : 70); if (st.vag > W + 60) st.vag = -60 - Math.random() * 120; st.rivT += dt; st.blixt = Math.max(0, st.blixt - dt); st.skak = Math.max(0, st.skak - dt * 3); st.publik = Math.max(0, st.publik - dt * .7);
      // vägran och övergången tillbaka
      if (st.vagran) { st.vagran.t += dt; st.v = 0; if (st.vagran.t > .95 && !st.toning) st.toning = { t: 0, h: st.vagran.h }; }
      if (st.toning) { const tt = st.toning; tt.t += dt; if (tt.t >= .32 && !tt.klar) { tt.klar = true; st.x = tt.h.x - 9; st.v = 7; st.vagran = null; st.auto = tt.h; st.luft = false; st.y = 0; } if (tt.t >= (lugn ? .33 : .64)) st.toning = null; }
      if (kor && !st.vagran) st.v = Math.min(9, st.v + dt * 14);
      if (st.slut) st.v = Math.max(0, st.v - dt * 6);
      st.x += st.v * dt; st.fas += dt * 2.4 * (st.v / 9);
      if (kor && !st.tidKlar) st.tid += dt;
      if (st.luft) { st.y += st.vy * dt; st.vy -= 18 * dt; if (st.y <= 0) { st.y = 0; st.vy = 0; st.luft = false; st.landT = 0; st.landX = st.x; st.ryck = lugn ? 0 : 1.6; damm(HX(), L.G, 12, 1.4); puff(HX() + 4, 5, 1.3); } }
      if (st.auto && !st.luft && st.x >= st.auto.x - IDEAL) { st.luft = true; st.vy = 7.6; st.auto = null; damm(HX() - 6, L.G, 6); }
      if (!st.luft && st.v > 4 && Math.random() < dt * 16) damm(HX() - 10, L.G, 1, .6);
      if (kor) {
        for (const h of st.hinder) {
          if (h.klar) continue;
          const fk = framkant(h);
          if (!st.luft && st.x >= fk - 1.3) {
            if (st.landX >= fk - 1.3) { h.klar = true; st.i++; rivning(h, false); continue; }
            h.klar = true; h.vagrat = true; st.i++; st.fel += 4; st.kombo = 0; st.v = 0; st.vagran = { t: 0, h }; st.skak = lugn ? 0 : .4; LJUD.vagran(); vib([40, 60]);
            pop('VÄGRAN – 4 FEL', F.rod2); skarm('vagran'); meddela(`Hinder ${st.i} av ${HINDER.length}: vägran, 4 fel.`); continue;
          }
          if (st.x >= h.x + djupM(h) * .5) {
            h.klar = true; st.i++;
            const behovs = h.typ === 'vatten' ? .35 : h.h * .95;
            if (st.y >= behovs) {
              st.kombo++; st.bastaKombo = Math.max(st.bastaKombo, st.kombo); if (h.perfekt) st.perfekta++;
              const p = 100 + Math.round(st.y * 40) + (st.kombo - 1) * 25 + (h.perfekt ? 50 : 0); st.poang += p; st.publik = 1;
              pop(`+${p}` + (st.kombo > 1 ? `  KOMBO ×${st.kombo}` : ''), h.perfekt ? F.guld2 : F.mint, { y: h.perfekt ? 98 : 66 }); LJUD.klar();
              if (!h.perfekt) skarm('poang', `+${p}`); fotoblixt(4);
              meddela(`Hinder ${st.i} av ${HINDER.length}: felfritt, ${p} poäng.`);
            } else rivning(h, st.luft);
          }
        }
        const sista = st.hinder[st.hinder.length - 1];
        if (st.i >= st.hinder.length && st.x >= sista.x + 6 && !st.tidKlar && !st.vagran && !st.toning) {
          st.tidKlar = true; st.malT = 0; skarm('mal'); fotoblixt(16); st.publik = 1; pop('MÅL!', null, { s: 4, y: 72, liv: 1.3 }); LJUD.klar();
          const gx = Math.round((sista.x + 6 - st.x) * PPM + HX()); if (!lugn) for (let i = 0; i < 40; i++) st.konf.push({ x: gx + (i % 2 ? -12 : 12), y: L.G - 44, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 40, f: Math.random() * 4, c: KONF[i % KONF.length] });
        }
        if (st.i >= st.hinder.length && st.x > sista.x + 8 && !st.vagran && !st.toning) avsluta();
      }
      // partiklarna
      const glid = st.v * PPM;
      for (const p of st.damm) { p.x += (p.vx - (p.mark ? glid * .85 : 0)) * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.liv -= dt * 1.3; if (p.y > L.G + 4 && p.vy > 0) { p.y = L.G + 4; p.vy *= -.2; } }
      st.damm = st.damm.filter((p) => p.liv > 0).slice(-140);
      for (const p of st.konf) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy = Math.min(40, p.vy + 60 * dt); p.vx *= .985; p.f += dt * 8; }
      st.konf = st.konf.filter((p) => p.y < H + 4);
      for (const p of st.fyr) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; p.vx *= .97; p.liv -= dt * .9; } st.fyr = st.fyr.filter((p) => p.liv > 0);
      for (const f of st.fall) { for (const e of [f.a, f.b]) { if (e.fordrojd > 0) { e.fordrojd -= dt; continue; } e.vy += 320 * dt; e.h -= e.vy * dt; if (e.h <= 1) { e.h = 1; e.vy = e.vy > 50 ? -e.vy * .3 : 0; } } f.bx += f.glid * dt; f.glid *= Math.pow(.15, dt); }
      for (const b of st.block) { b.vy += 300 * dt; b.h -= b.vy * dt; b.dx += b.vx * dt; b.vx *= Math.pow(.2, dt); if (b.h <= 0) { b.h = 0; b.vy = b.vy > 40 ? -b.vy * .25 : 0; } }
      for (const p of st.puffar) { p.x += (p.vx - glid * .9) * dt; p.y += p.vy * dt; p.vy *= Math.pow(.3, dt); p.r += dt * 3.2; p.liv -= dt * 1.1; } st.puffar = st.puffar.filter((p) => p.liv > 0 && p.r < 6).slice(-40);
      if (!lugn && Math.random() < dt * (st.titel ? 1.4 : .7)) fotoblixt(1);
      for (const b of st.blixtar) b.t += dt; st.blixtar = st.blixtar.filter((b) => b.t < .16);
      st.led = Math.max(0, st.led - dt * 1.1); if (st.skarm) { st.skarm.t += dt; if (st.skarm.t > (st.skarm.typ === 'mal' ? 6 : 1.6)) st.skarm = null; } if (st.malT >= 0) st.malT += dt;
      for (const p of st.pops) p.t += dt; st.pops = st.pops.filter((p) => p.t < p.liv);
      // slutet: fyrverkerier och konfetti vid felfri runda
      if (st.slut) { st.slutT += dt; if (st.res) st.res.t += dt;
        if (st.res && st.res.ren && !lugn && st.slutT < 6 && Math.random() < dt * 2.2) { const x = 20 + Math.random() * (W - 40), y = 14 + Math.random() * (L.tak + 10), c = KONF[Math.floor(Math.random() * KONF.length)];
          for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, v = 26 + Math.random() * 14; st.fyr.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, liv: .8 + Math.random() * .4, c }); } }
        if (st.slutT > 1.5 && knappar.hidden) { knappar.hidden = false; } }
      // ringen på knappen: fylls mot markeringen
      const n = nasta(); let p = 0, nu = false;
      if (n && kor && !st.vagran && !st.toning && n !== st.auto) { const d = n.x - IDEAL - st.x; p = d > 4 || d < -1 ? 0 : 1 - Math.min(1, Math.abs(d) / 4); nu = Math.abs(d) < PERFEKT; }
      const tand = Math.round(p * 8); if (tand !== st.tand) { st.tand = tand; matare.forEach((m, i) => m.toggleAttribute('data-pa', i < tand)); }
      if (nu !== st.nu) { st.nu = nu; hoppaKnapp.toggleAttribute('data-nu', nu); }
    }

    // ---- ritningen ----
    function ritaHinder(h, lagerNamn) {
      const X = Math.round((h.x - st.x) * PPM + HX()); if (X < -50 || X > W + 50) return;
      let s = hinderSprite.get(h.i); if (!s) { s = hinderBild(h, h.ned); hinderSprite.set(h.i, s); }
      g.drawImage(s[lagerNamn], X - OX, L.G - OY);
      if (lagerNamn === 'bak' && h.typ === 'vatten' && !lugn) { g.fillStyle = '#d8f2fb'; for (let k = 0; k < 5; k++) { const d = -5 + k * 2.5, ph = (st.t * 9 + k * 7) % 24; g.fillRect(Math.round(X - 12 + ph - d), Math.round(L.G + d), 3, 1); } }
    }
    function ritaFall(f) {
      const X = (f.wx - st.x) * PPM + HX() + f.bx; if (X < -40 || X > W + 40) return;
      const x0 = X - 7, y0 = L.G + 7 - f.a.h, x1 = X + 7, y1 = L.G - 7 - f.b.h, n = 14;
      for (let i = 0; i <= n; i++) { const c = Math.floor(i / 3) % 2 ? f.farg[1] : f.farg[0], x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); g.fillStyle = c; g.fillRect(x, y, 1, 1); g.fillStyle = blanda(c, '#000000', .28); g.fillRect(x, y + 1, 1, 1); }
    }
    function ritaMarkering() {
      const n = nasta(); if (!n || n === st.auto || st.slut) return;
      const x = Math.round((n.x - IDEAL - st.x) * PPM + HX()); if (x < -10 || x > W + 10) return;
      const d = Math.abs(n.x - IDEAL - st.x), nara = d < PERFEKT, blink = lugn ? 0 : Math.floor(st.t * (nara ? 12 : 4)) % 2;
      const a = nara ? (blink ? '#ffffff' : F.guld2) : (blink ? F.guld : F.guld2), b = nara ? F.guld : F.guld3, y = L.G + 1;
      g.fillStyle = b; g.fillRect(x - 4, y + 1, 9, 1); g.fillRect(x - 3, y, 7, 3); g.fillStyle = a; g.fillRect(x - 3, y + 1, 7, 1); g.fillRect(x - 1, y, 3, 3);
      const bob = lugn ? 0 : Math.round(Math.sin(st.t * 6) * 1.5); skriv(g, '▼', x, y - 13 + bob, nara ? '#ffffff' : F.guld2, { just: 'm', kant: F.svart });
    }
    function hastBild() {
      if (st.vagran) return st.vagran.t < .85 ? R.vagran[Math.floor(st.vagran.t * 7) % 2] : R.sta;
      if (st.luft) { if (st.rivT < 1) return R.riv; const k = Math.min(3, Math.floor(Math.min(1, st.y / 1.2) * 4)), p = st.vy > 2.5 ? 0 : st.vy < -2.5 ? 2 : 1; return R.luft[k][p]; }
      if (st.landT < .12) return R.land;
      if (st.landT < .22 && st.v > .5) return R.efter[0];
      if (st.landT < .32 && st.v > .5) return R.efter[1];
      if (st.v < .5) return R.sta;
      const c = ((st.fas % 1) + 1) % 1, n = R.galopp.length; return R.galopp[Math.floor(c * n) % n];
    }
    function ritaHast() {
      const x = HX(), yPx = Math.round(st.y * PPM), bild = hastBild();
      const sil = skuggaAv(bild), krymp = Math.max(.45, 1 - yPx / 60), sw = Math.round(sil.width * krymp);
      if (yPx < 30 || Math.floor(st.t * 30) % 2) g.drawImage(sil, Math.round(x - (BX + 12) + (sil.width - sw) / 2 + yPx * .25), L.G - 2, sw, sil.height);
      g.drawImage(bild, x - (BX + 12), L.G - HOV - yPx);
    }
    function panel(x, y, w, h, kant = F.navy2) { g.fillStyle = F.svart; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); g.fillStyle = F.natt; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = kant; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillStyle = F.natt2; g.fillRect(x + 2, y + h - 2, w - 4, 1); }
    function ritaHud() {
      const pz = String(st.poang).padStart(5, '0'), tid = st.tid.toFixed(1);
      let x = 3; const y = 3;
      let w = bredd('POÄNG ' + pz) + 8; panel(x, y, w, 11); skriv(g, 'POÄNG', x + 4, y + 4, F.is); skriv(g, pz, x + 4 + bredd('POÄNG '), y + 4, F.guld2); x += w + 2;
      w = bredd('TID ' + tid) + 8; panel(x, y, w, 11); skriv(g, 'TID', x + 4, y + 4, F.is); skriv(g, tid, x + 4 + bredd('TID '), y + 4, F.vit);
      const hin = `${st.i}/${HINDER.length}`; let xr = W - 3; w = bredd(hin) + 14; xr -= w; panel(xr, y, w, 11);
      g.fillStyle = F.vit; g.fillRect(xr + 4, y + 4, 1, 5); g.fillRect(xr + 8, y + 4, 1, 5); g.fillStyle = F.rod; g.fillRect(xr + 4, y + 5, 5, 1); g.fillRect(xr + 4, y + 7, 5, 1); skriv(g, hin, xr + 11, y + 4, F.vit);
      const fel = `FEL ${st.fel}`; w = bredd(fel) + 8; xr -= w + 2; panel(xr, y, w, 11, st.fel ? '#7a2e2a' : F.navy2); skriv(g, fel, xr + 4, y + 4, st.fel ? F.rod2 : F.mint);
      if (!st.titel && !st.slut) { const k = Math.min(6, st.kombo), t = `KOMBO ×${st.kombo}`, b = st.kombo > 1 && Math.floor(st.t * 4) % 2 && !lugn; w = Math.max(bredd(t) + 8, 46); panel(3, 16, w, 16, st.kombo > 1 ? F.guld3 : F.navy2);
        skriv(g, st.kombo > 1 ? t : 'KOMBO', 7, 19, st.kombo > 1 ? (b ? '#ffffff' : F.guld2) : F.gra);
        const sw = Math.floor((w - 10) / 6); for (let i = 0; i < 6; i++) { const c = i < 2 ? F.mint : i < 4 ? F.guld2 : F.rod2; g.fillStyle = i < k ? c : F.natt2; g.fillRect(5 + i * sw, 27, sw - 1, 2); if (i < k) { g.fillStyle = '#ffffff'; g.fillRect(5 + i * sw, 27, 1, 1); } } }
    }
    function ritaTips() {
      if (st.slut) return;
      if (st.titel) return;
      if (st.i > 0 || st.rakna > 0 || st.x > 18) return;
      if (!lugn && Math.floor(st.t * 2.2) % 4 === 3) return;
      const y = Math.round(L.publikTopp + 30), w = Math.min(W - 10, 160); panel(Math.round(W / 2 - w / 2), y, w, 22, F.gron);
      skriv(g, 'HOPPA PÅ GULA MARKERINGEN', W / 2, y + 5, F.vit, { just: 'm' }); skriv(g, 'MITT PÅ = PERFEKT AVSPRÅNG', W / 2, y + 13, F.guld2, { just: 'm' });
    }
    function ritaRakning() {
      const mitt = Math.round(L.publikTopp + 40);
      if (st.rakna > 0) { const n = Math.ceil(st.rakna), f = st.rakna - Math.floor(st.rakna), s = !lugn && f > .82 ? 6 : 5; if (n <= 3) skriv(g, String(n), W / 2, mitt - s * 2.5, n === 1 ? F.guld2 : '#ffffff', { s, kant: F.svart, just: 'm' }); }
      else if (st.ridT < .7) skriv(g, 'RID!', W / 2, mitt - 8, F.mint, { s: 3, kant: F.svart, just: 'm' });
    }
    function ritaPops() {
      for (const p of st.pops) { if (!lugn && p.t > p.liv - .3 && Math.floor(p.t * 20) % 2) continue; const y = Math.round(p.y - (lugn ? 0 : p.t * 12)); skriv(g, p.s, W / 2, y, p.c || (lugn ? F.guld2 : CYKEL[Math.floor(p.t * 14) % CYKEL.length]), { s: p.sk, kant: F.svart, just: 'm' }); }
    }
    function ritaResultat() {
      const r = st.res; if (!r) return;
      const w = Math.min(W - 14, 168), x = Math.round(W / 2 - w / 2), top = 18, h = Math.max(96, H - 18 - 40);
      g.fillStyle = F.svart; g.fillRect(x - 1, top + 2, w + 2, h - 4); g.fillRect(x + 1, top, w - 2, h);
      g.fillStyle = r.ren ? F.guld : F.navy2; g.fillRect(x, top + 1, w, h - 2);
      g.fillStyle = F.natt; g.fillRect(x + 2, top + 3, w - 4, h - 6);
      g.fillStyle = F.natt2; for (let yy = top + 3; yy < top + 18; yy++) for (let xx = x + 2 + (yy % 2); xx < x + w - 2; xx += 2) g.fillRect(xx, yy, 1, 1);
      const tal = (v, fran = 0, langd = .9) => lugn ? v : Math.round(v * Math.min(1, Math.max(0, (r.t - fran) / langd)));
      let y = top + 7;
      skriv(g, 'VM I HOPPNING · KONCEPT', W / 2, y, F.is, { just: 'm' }); y += 10;
      skriv(g, r.ren ? 'FELFRI RUNDA!' : `${st.fel} FEL`, W / 2, y, r.ren ? F.guld2 : F.rod2, { s: 2, kant: F.svart, just: 'm' }); y += 17;
      if (r.ren) { const blink = !lugn && Math.floor(r.t * 3) % 2; skriv(g, '★', x + 8, top + 27, blink ? '#ffffff' : F.guld2); skriv(g, '★', x + w - 13, top + 27, blink ? F.guld2 : '#ffffff'); }
      const rad = (etikett, varde, farg = F.vit) => { skriv(g, etikett, x + 8, y, F.is); const vb = bredd(varde); for (let px = x + 10 + bredd(etikett); px < x + w - 10 - vb; px += 2) { g.fillStyle = F.navy2; g.fillRect(px, y + 4, 1, 1); } skriv(g, varde, x + w - 8, y, farg, { just: 'h' }); y += 9; };
      rad('HINDERPOÄNG', String(tal(r.bas, .2)), F.vit);
      rad('FELFRITT', r.ren ? '+' + tal(500, .9, .5) : '–', r.ren ? F.mint : F.gra);
      rad('PERFEKTA', `${st.perfekta}/${HINDER.length}`, F.guld2);
      rad('BÄSTA KOMBO', String(st.bastaKombo), F.vit);
      rad('TID', `${st.tid.toFixed(1)} S`, F.vit);
      y += 2; g.fillStyle = F.navy2; g.fillRect(x + 8, y - 2, w - 16, 1);
      skriv(g, 'TOTALT', x + 8, y + 2, F.is); skriv(g, String(tal(st.poang, .2, 1.4)), x + w - 8, y, F.guld2, { s: 2, kant: F.svart, just: 'h' }); y += 15;
      if (y + 7 < top + h - 2) { skriv(g, 'BETYG', x + 8, y, F.is); skriv(g, r.betyg, x + 8 + bredd('BETYG '), y, r.betyg === 'S' ? F.guld2 : F.mint); }
      if (st.nyttRekord && y + 7 < top + h - 2 && (lugn || Math.floor(r.t * 4) % 2 === 0)) skriv(g, 'NYTT REKORD!', x + w - 8, y, F.guld2, { just: 'h' });
    }
    // loggan som LED: mörka delar blir ljusa (vitt/is), färgerna lyser starkare, bakgrunden släcks – ingen vit ruta
    const ledMinne = new Map();
    function ledAv(px) {
      if (!px) return null; let c = ledMinne.get(px); if (c) return c;
      const [k, gg] = duk(px.w, px.h); gg.drawImage(px.c, 0, 0); const id = gg.getImageData(0, 0, px.w, px.h), d = id.data, bg = px.bg ? rgb(px.bg) : null;
      for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], gr = d[i + 1], b = d[i + 2];
        if (bg && Math.abs(r - bg[0]) + Math.abs(gr - bg[1]) + Math.abs(b - bg[2]) < 40) { d[i + 3] = 0; continue; }
        const lum = r * .3 + gr * .59 + b * .11, mx = Math.max(r, gr, b), mn = Math.min(r, gr, b);
        if (mx - mn < 40) { const v = lum < 150 ? 238 : 255; d[i] = v - 14; d[i + 1] = v - 6; d[i + 2] = 255; } else { const f = 255 / Math.max(1, mx); d[i] = Math.min(255, r * f); d[i + 1] = Math.min(255, gr * f); d[i + 2] = Math.min(255, b * f); } }
      gg.putImageData(id, 0, 0); ledMinne.set(px, k); return k;
    }
    // storbildsskärmen under taket: Horse Show-loggan, LIVE, och vad som händer
    function ritaJumbo() {
      const w = 64, h = 26, x = Math.round(W / 2 - w / 2), y = L.tak + 4;
      g.fillStyle = F.gra2; g.fillRect(x + 12, y + h, 2, L.fasad - y - h); g.fillRect(x + w - 14, y + h, 2, L.fasad - y - h); g.fillStyle = 'rgba(26,20,32,.35)'; g.fillRect(x + 2, y + h, w - 4, 2);
      g.fillStyle = F.svart; g.fillRect(x, y, w, h); g.fillStyle = '#2a3440'; g.fillRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = '#071019'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#0c1c2b'; g.fillRect(x + 2, y + 2, w - 4, Math.round(h / 2) - 2);
      const s = st.skarm, t = s ? s.t : 0, blink = !lugn && Math.floor(st.t * 6) % 2;
      const mitt = (txt, c, yy, sk = 1) => skriv(g, txt, W / 2, yy, c, { s: sk, just: 'm' });
      if (!s || s.typ === 'poang' && t > 1.2) {
        const ld = huvud && ledAv(huvud.px); if (ld) { const sc = Math.min(1, (w - 8) / ld.width, (h - 11) / ld.height), pw = Math.round(ld.width * sc), ph = Math.round(ld.height * sc); g.drawImage(ld, Math.round(W / 2 - pw / 2), y + 3 + Math.round((h - 11 - ph) / 2), pw, ph); }
        else mitt('SIHS', F.vit, y + 6, 2);
        g.fillStyle = blink ? F.rod2 : F.rod; g.fillRect(x + 4, y + h - 6, 2, 2); skriv(g, 'LIVE', x + 8, y + h - 7, F.vit); skriv(g, `${st.i}/${HINDER.length}`, x + w - 4, y + h - 7, F.guld2, { just: 'h' });
      } else if (s.typ === 'perfekt') { const c = lugn ? F.guld2 : CYKEL[Math.floor(t * 14) % CYKEL.length]; mitt('PERFEKT', c, y + 5, 2); mitt('+50', F.vit, y + 17); }
      else if (s.typ === 'poang') { mitt(s.text || '', F.mint, y + 5, 2); mitt('REN RUNDA', F.is, y + 17); }
      else if (s.typ === 'riv') { if (lugn || blink) mitt('RIV!', F.rod2, y + 5, 2); mitt('+4 FEL', F.vit, y + 17); }
      else if (s.typ === 'vagran') { mitt('VÄGRAN', F.rod2, y + 6, 1); mitt('+4 FEL', F.vit, y + 15); }
      else if (s.typ === 'mal') { mitt('MÅL!', lugn ? F.guld2 : CYKEL[Math.floor(t * 10) % CYKEL.length], y + 5, 2); mitt(`${st.tid.toFixed(1)} S`, F.vit, y + 17); }
      g.fillStyle = 'rgba(0,0,0,.34)'; for (let yy = y + 3; yy < y + h - 2; yy += 2) g.fillRect(x + 2, yy, w - 4, 1); for (let xx = x + 3; xx < x + w - 2; xx += 2) g.fillRect(xx, y + 2, 1, h - 4);
      if (!lugn) { const sv = Math.round((st.t * 26) % (w + 20)) - 10; g.fillStyle = 'rgba(167,210,255,.16)'; g.fillRect(x + 2 + Math.max(0, sv), y + 2, Math.max(0, Math.min(6, w - 4 - sv)), h - 4); }
      g.fillStyle = 'rgba(126,224,195,.35)'; g.fillRect(x + 1, y, w - 2, 1);
    }
    // titelskärmen i arkadstil
    function ritaTitel() {
      g.fillStyle = L.dimma; g.fillRect(0, 0, W, H);
      const t = st.t, pw = Math.min(W - 12, 176), px = Math.round(W / 2 - pw / 2), top = 5, ph = Math.max(100, H - 58 - top);
      panel(px, top, pw, ph, F.guld3);
      g.fillStyle = F.natt2; for (let yy = top + 3; yy < top + ph - 3; yy += 2) g.fillRect(px + 2, yy, pw - 4, 1);
      let y = top + 5;
      const ll = huvud && ledAv(huvud.liten); if (ll) { const lx = Math.round(W / 2 - ll.width / 2); g.drawImage(ll, lx, y); y += ll.height + 5; }
      skriv(g, 'VM I', W / 2, y, F.is, { s: 2, kant: F.svart, just: 'm' }); y += 15;
      const tt = textBild('HOPPNING', F.guld2, 3, F.svart), tx = Math.round(W / 2 - tt.width / 2); g.drawImage(tt, tx, y - 6);
      if (!lugn) { const sv = ((t * 70) % (tt.width + 80)) - 40; g.save(); g.beginPath(); g.rect(tx, y - 6, tt.width, tt.height); g.clip(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(tx + Math.round(sv), y - 6, 4, tt.height); g.fillRect(tx + Math.round(sv) + 6, y - 6, 2, tt.height); g.restore(); }
      y += tt.height - 4; g.fillStyle = F.guld3; g.fillRect(tx, y, tt.width, 1); y += 4;
      y += 2;
      if (lugn || Math.floor(t * 2.4) % 2 === 0) skriv(g, 'TRYCK START', W / 2, y, '#ffffff', { s: 2, kant: F.svart, just: 'm' }); y += 16;
      skriv(g, `REKORD ${String(rekord).padStart(5, '0')}`, W / 2, y, F.mint, { just: 'm' });
      skriv(g, 'KONCEPT AV UPERFORMANCE', W / 2, top + ph - 16, F.is, { just: 'm' });
      skriv(g, 'INTE EN OFFICIELL APP FRÅN SIHS', W / 2, top + ph - 9, F.gra, { just: 'm' });
    }
    function rita() {
      const sk = st.skak > 0 ? Math.round((Math.random() - .5) * 4 * st.skak) : 0, sky = st.skak > 0 ? Math.round((Math.random() - .5) * 2 * st.skak) : 0;
      const ry = Math.round(st.ryck); g.setTransform(1, 0, 0, 1, sk, sky + ry);
      const kam = st.x * PPM;
      const sista0 = st.hinder[st.hinder.length - 1], fram = Math.max(0, Math.min(1, st.x / (sista0.x + 6)));
      g.drawImage(L.himlar[Math.min(4, Math.round(fram * 4))], 0, 0);
      ruta(L.moln2, kam * .04 + st.t * (lugn ? 0 : 2), 4); ruta(L.moln1, kam * .07 + st.t * (lugn ? 0 : 3.5), 0);
      ruta(L.trad, kam * .12, L.tak - 10);
      const jubel = st.publik > .25 || (st.res && st.res.ren);
      const pf = lugn ? 0 : jubel ? 2 + (Math.floor(st.t * 8) % 2) : Math.floor(st.t * 2.2) % 2;
      ruta(L.publik[pf], kam * .3, L.tak);
      if (!lugn) { // vågen: en strimma av publiken står upp och jublar, i bitar om 4 px
        const tw = L.publik[0].width, off = Math.round(kam * .3), hh = L.publik[0].height;
        for (let sx = Math.floor((st.vag - 14) / 4) * 4; sx < st.vag + 14; sx += 4) { if (sx < -4 || sx >= W) continue; const d = Math.abs(sx + 2 - st.vag); if (d > 13) continue;
          const src = ((sx + off) % tw + tw) % tw, w = Math.min(4, tw - src), bild = L.publik[d < 7 ? 2 + (Math.floor(st.t * 10) % 2) : 2];
          g.drawImage(bild, src, 0, w, hh, sx, L.tak - (d < 7 ? 1 : 0), w, hh); }
        // flaggor som viftas i publiken
        const fo = kam * .3; for (let k = 0; k < 9; k++) { const wx = k * 53 + 17, x = Math.round(((wx - fo) % (W + 60) + W + 60) % (W + 60)) - 30, y = L.publikTopp + 4 + (k % 3) * 9;
          const c = [F.guld2, '#5b8fd0', '#f6f4ef', F.rod, '#2b9271'][k % 5], v = Math.sin(st.t * 5 + k * 1.7);
          g.fillStyle = F.gra2; g.fillRect(x, y - 1, 1, 7); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? c : blanda(c, '#000000', .18); g.fillRect(x + 1 + i, y - 1 + Math.round(v * (i / 4) * 1.3), 1, 3); } } }
      for (const b of st.blixtar) { if (b.t < 0) continue; g.fillStyle = '#ffffff'; g.fillRect(b.x, b.y, 1, 1); if (b.t < .07) { g.fillRect(b.x - 1, b.y, 3, 1); g.fillRect(b.x, b.y - 1, 1, 3); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(b.x - 2, b.y, 1, 1); g.fillRect(b.x + 2, b.y, 1, 1); g.fillRect(b.x, b.y - 2, 1, 1); g.fillRect(b.x, b.y + 2, 1, 1); } }
      // flaggorna på taket
      for (let k = -1; k < W / 24 + 1; k++) { const fx = Math.round(k * 24 - ((kam * .3) % 24)) + 6, fy = L.tak - 9, c = PUBLIK[(k + 100 + Math.floor(kam * .3 / 24)) % PUBLIK.length];
        g.fillStyle = F.gra2; g.fillRect(fx, fy, 1, 10); for (let i = 0; i < 6; i++) { const v = lugn ? 0 : Math.round(Math.sin(st.t * 7 + i * .9 + k) * .8); g.fillStyle = i % 2 ? c : blanda(c, '#000000', .15); g.fillRect(fx + 1 + i, fy + v, 1, 4); } }
      ruta(L.fasadBild, kam * .3 + st.t * (lugn ? 0 : 6), L.fasad);
      ruta(L.hackBild, kam * .6, L.hack);
      if (st.led > 0 && (lugn || Math.floor(st.led * 12) % 2 === 0)) ruta(L.ledBild, kam * .5 + st.t * (lugn ? 0 : 40), L.skylt); else ruta(L.skyltBild, kam, L.skylt);
      if (!lugn) { const sv = ((st.t * 90) % (W + 160)) - 40; g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(Math.round(sv), L.skylt + 1, 3, 14); g.fillRect(Math.round(sv) + 5, L.skylt + 1, 1, 14); }
      // sanden, rad för rad (längre bort = långsammare)
      const hs = H - L.sand; for (let r = 0; r < hs; r += 2) { const y = L.sand + r, f = 1 + (y - L.G) * .006, off = (((kam * f) % 128) + 128) % 128; for (let x = -off; x < W; x += 128) g.drawImage(L.sandBild, 0, r, 128, 2, Math.round(x), y, 128, 2); }
      if (!lugn) { const sx = Math.round(((st.t * 7 - kam * .9) % (W * 2) + W * 2) % (W * 2)) - 70; g.fillStyle = L.molnskugga; g.fillRect(sx, L.sand + 2, 70, L.G - L.sand + 8); g.fillRect(sx + 10, L.sand, 50, 2); }
      // målportalen
      const sista = st.hinder[st.hinder.length - 1], mx = Math.round((sista.x + 6 - st.x) * PPM + HX());
      if (mx > -40 && mx < W + 40) g.drawImage(MAL, mx - 26, L.G - 50);
      for (const h of st.hinder) ritaHinder(h, 'bak');
      for (const f of st.fall) ritaFall(f);
      for (const p of st.damm) { if (p.liv < .35 && (Math.round(p.x) + Math.round(p.y)) % 2) continue; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.liv > .7 ? 2 : 1, p.liv > .7 ? 2 : 1); }
      for (const p of st.puffar) { const b = L.puff[Math.max(0, Math.min(5, Math.floor(p.r)))]; if (p.liv < .35 && Math.floor(st.t * 30) % 2) continue; g.drawImage(b, Math.round(p.x - b.width / 2), Math.round(p.y - b.height / 2)); }
      ritaHast();
      ritaMarkering();
      for (const h of st.hinder) ritaHinder(h, 'fram');
      for (const b of st.block) { const X = Math.round((b.wx - st.x) * PPM + HX() + b.dx); g.fillStyle = '#f1e6d6'; g.fillRect(X, Math.round(L.G + b.d - b.h - 2), 4, 2); g.fillStyle = '#c9bfae'; g.fillRect(X, Math.round(L.G + b.d - b.h), 4, 1); }
      ruta(L.framHack, kam * 1.45, H - 9);
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const p of st.fyr) { if (p.liv < .3 && (Math.round(p.x) + Math.round(p.y)) % 2) continue; g.fillStyle = p.liv > .6 ? '#ffffff' : p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      if (st.blixt > 0) { g.fillStyle = 'rgba(255,248,220,.35)'; g.fillRect(0, 0, W, H); }
      if (st.svep < .55) { const p = st.svep / .55, sx = Math.round(-40 + p * (W + 80)); g.save(); g.globalAlpha = .22 * Math.sin(p * Math.PI); g.fillStyle = '#fff6d8'; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 18, 0); g.lineTo(sx - 22, H); g.lineTo(sx - 40, H); g.fill(); g.globalAlpha *= .6; g.beginPath(); g.moveTo(sx + 24, 0); g.lineTo(sx + 28, 0); g.lineTo(sx - 12, H); g.lineTo(sx - 16, H); g.fill(); g.restore(); }
      if (!st.titel) { ritaJumbo(); ritaHud(); } ritaTips(); ritaRakning();
      if (st.malT >= 0 && !lugn && st.malT < .25) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 0, W, H); }
      if (st.titel) ritaTitel();
      if (st.slutT > 1.1) ritaResultat();
      for (const p of st.konf) { g.fillStyle = p.c; const v = Math.floor(p.f) % 2; g.fillRect(Math.round(p.x), Math.round(p.y), v ? 2 : 1, v ? 1 : 2); }
      if (!st.res || st.slutT <= 1.1) ritaPops();
      if (st.toning) { const t = st.toning.t, p = lugn ? 16 : Math.round(16 * (t < .32 ? t / .32 : Math.max(0, 1 - (t - .32) / .32))); if (p > 0) { g.fillStyle = L.toning[Math.min(16, p)]; g.fillRect(0, 0, W, H); } if (t > .1 && t < .55) skriv(g, 'OMHOPP', W / 2, H / 2 - 4, F.guld2, { s: 2, kant: F.svart, just: 'm' }); }
    }
    function avsluta() {
      if (st.slut) return; st.slut = true; st.slutT = 0;
      const ren = st.fel === 0, bas = st.poang; if (ren) st.poang += 500;
      const betyg = ren && st.perfekta >= 9 ? 'S' : ren ? 'A' : st.fel <= 4 ? 'B' : 'C';
      st.res = { t: 0, ren, bas, betyg }; st.nyttRekord = st.poang > rekord && rekord > 0 || (rekord === 0 && st.poang > 0); rekord = Math.max(rekord, st.poang);
      if (ren) { st.publik = 1; LJUD.fanfar(); if (!lugn) for (let i = 0; i < 70; i++) st.konf.push({ x: Math.random() * W, y: -Math.random() * 60, vx: (Math.random() - .5) * 30, vy: 10 + Math.random() * 30, f: Math.random() * 4, c: KONF[i % KONF.length] }); }
      else LJUD.slut();
      hoppaKnapp.hidden = true; ljudKnapp.hidden = true; hoppaKnapp.removeAttribute('data-nu');
      meddela(`${ren ? 'Felfri runda!' : st.fel + ' fel.'} ${st.poang} poäng${ren ? ' med 500 extra för felfritt' : ''}. Tid ${st.tid.toFixed(1)} sekunder. Betyg ${betyg}.`);
      opts.onPoang && opts.onPoang(st.poang, { fel: st.fel, ren });
    }

    // ---- slingan: pausar när spelet inte syns ----
    let raf = 0, forra = performance.now(), synligt = true, igang = true;
    function steg(nu) {
      raf = 0; if (!igang) return;
      const dt = Math.max(0, Math.min(.05, (nu - forra) / 1000)); forra = Math.max(forra, nu);
      if (syns()) { uppdatera(dt); rita(); }
      raf = requestAnimationFrame(steg);
    }
    const starta = () => { if (raf || !igang) return; forra = performance.now(); raf = requestAnimationFrame(steg); };
    const vila = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([x]) => { synligt = x.isIntersecting; synligt && !document.hidden ? starta() : vila(); });
    io.observe(rot);
    const synlighet = () => { document.hidden || !synligt ? vila() : starta(); };
    document.addEventListener('visibilitychange', synlighet);
    starta();

    return {
      stoppa() { igang = false; vila(); io.disconnect(); ro.disconnect(); removeEventListener('keydown', tangent); document.removeEventListener('visibilitychange', synlighet); },
      omstart() { nytt(); },
    };
  }
  // pixeltext för Hoppa-fliken (samma typsnitt som spelet): <img> i skarp uppskalning, alt = texten
  const pxMinne = new Map();
  function pixel(text, o = {}) {
    const t = String(text), farg = o.farg || F.vit, kant = o.kant === false ? null : (o.kant || F.svart), s = o.s || 2, nyckel = [t, farg, kant].join('|');
    let m = pxMinne.get(nyckel); if (!m) { const c = textBild(t, farg, 1, kant); m = { url: c.toDataURL(), w: c.width, h: c.height }; pxMinne.set(nyckel, m); }
    const alt = String(o.alt ?? t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return `<img class="ha-px" src="${m.url}" width="${m.w * s}" height="${m.h * s}" alt="${alt}"${o.alt === '' ? ' aria-hidden="true"' : ''} draggable="false">`;
  }
  window.UPHopp = { montera, pixel, _rutor: () => rutor(), _hinder: (i, ned) => hinderBild(HINDER[i], ned) }; // _rutor/_hinder bara för testskript
})();

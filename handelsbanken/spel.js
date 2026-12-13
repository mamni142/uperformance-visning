/* Kontorsrundan – arkadspelet i Handelsbanken-konceptet (2026-12-13, användaren: "bygg spelet", sedan "bättre grafik, större skärm,
   tydligare, mer detaljer och effekter, roligare").
   64-bitarskänsla (användaren: "fixa 64-bitars istället"): kontoret är lågpolygon-3D (lådor med platt skuggning, dimma över staden,
   kamera som svajar), banan är en väg i perspektiv där pauserna kommer emot en; duken ritas i full pixeltäthet med mjuk glöd. En arbetsdag går
   från 08 till 17 på 75 sekunder. Pauserna glider in i tre banor – RES DIG, AXLAR, TITTA BORT – och tas när de når ringen. Träff sänker
   stelheten och bygger kombo (×2 … ×4), 20 i rad ger FEVER (dubbla poäng, regnbågsbanor). Kaffekoppen ger slow motion, stjärnan en
   high five från kollegan (+300). Lunch kl. 12 = bonus, kvartalsbokslutet kl. 15 = chefen kommer och takten ökar.
   Koncept av Uperformance – inte ett spel från Handelsbanken. Ingen data lämnar enheten (bara rekordet i localStorage).
   API: UPHBSpel.montera(rot) → { stoppa }, UPHBSpel.pixel(text, { farg, s }) → dataURL. */
(() => {
  const W = 216, H = 300, LUGN = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = { natt: '#050d18', bg: '#0a1626', marin: '#002d4d', marin2: '#0a3a62', bla: '#005fa5', ljus: '#3cadff', is: '#a8dcff', vit: '#f6f5ee', gra: '#7f93a8', mork: '#13263d',
    gul: '#ffd24a', rod: '#ff4d5e', gron: '#45e07a', rosa: '#ff7ad9', lila: '#9d7bff', orange: '#ff9b45', hud: '#eabf9a', hud2: '#c99a76', har: '#3a2a1e', skjorta: '#eef2f7',
    byxa: '#2a3846', tra: '#b08a52', tra2: '#7d6138' };
  const REGN = [F.rod, F.orange, F.gul, F.gron, F.ljus, F.lila];

  /* ---- pixeltypsnittet 3 × 5 ---- */
  const G = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
    I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
    Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 'Å': '010000010101111', 'Ä': '101000010101111', 'Ö': '101000010101010',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010',
    8: '111101111101111', 9: '111101111001110', ':': '000010000010000', '!': '010010010000010', '.': '000000000000010', '-': '000000111000000', '–': '000000111000000', '+': '000010111010000', '×': '000101010101000',
    '/': '001001010100100', '%': '101001010100101', '?': '110001010000010', ' ': '000000000000000', "'": '010010000000000', ',': '000000000010100', '@': '010101111100011', '=': '000111000111000' };
  function skriv(g, text, x, y, farg, s = 1, mitt = false, skugga = true) {
    text = String(text).toUpperCase(); const b = text.length * 4 * s - s; if (mitt) x = Math.round(x - b / 2);
    for (const [dx, dy, f] of skugga ? [[s, s, 'rgba(0,0,0,.6)'], [0, 0, farg]] : [[0, 0, farg]]) { g.fillStyle = f;
      [...text].forEach((ch, i) => { const m = G[ch] || G['?']; for (let k = 0; k < 15; k++) if (m[k] === '1') g.fillRect(x + dx + (i * 4 + (k % 3)) * s, y + dy + Math.floor(k / 3) * s, s, s); }); }
    return b;
  }
  function pixel(text, { farg = F.vit, s = 2 } = {}) { const c = document.createElement('canvas'); c.width = String(text).length * 4 * s + s; c.height = 6 * s;
    skriv(c.getContext('2d'), text, 0, 0, farg, s); return c.toDataURL(); }
  // pixelikonen för en bana (samma som noterna), som bild till knapparna
  function ikonBild(b, s = 3) { const c = document.createElement('canvas'); c.width = 13 * s; c.height = 11 * s; const x = c.getContext('2d'), r = (a, y, w, h) => x.fillRect(a * s, y * s, w * s, h * s);
    x.fillStyle = '#fff'; const o = 6, m = 5;
    if (b === 0) { r(o - 1, m - 4, 2, 9); r(o - 4, m - 1, 8, 2); r(o - 3, m - 2, 6, 1); r(o - 2, m - 3, 4, 1); }
    else if (b === 1) { r(o - 1, m - 5, 2, 3); r(o - 5, m - 1, 10, 2); r(o - 6, m + 1, 2, 3); r(o + 4, m + 1, 2, 3); }
    else { r(o - 5, m - 1, 10, 3); r(o - 4, m - 2, 8, 1); r(o - 4, m + 2, 8, 1); x.clearRect((o - 1) * s, (m - 1) * s, 3 * s, 3 * s); r(o, m, 1, 1); }
    return c.toDataURL(); }
  const rek = () => { try { return JSON.parse(localStorage.getItem('up-hb-spel-v1')) || { rekord: 0 }; } catch (e) { return { rekord: 0 }; } };
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const ease = (k) => 1 - (1 - k) * (1 - k);

  const BANOR = [{ namn: 'RES DIG', farg: F.ljus, tang: ['ArrowLeft', '1', 'a'] }, { namn: 'AXLAR', farg: F.gul, tang: ['ArrowDown', 'ArrowUp', '2', 's'] }, { namn: 'TITTA BORT', farg: F.gron, tang: ['ArrowRight', '3', 'd'] }];
  const DAG = 75, MX = 32, BY = [214, 244, 274], TOPP = 196;

  /* ---- förritade lager ---- */
  function lager(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x); return c; }

  function montera(rot, { demo = false } = {}) {
    rot.innerHTML = demo ? `<canvas class="sp-duk" width="${W}" height="${H}" aria-hidden="true"></canvas>` : `<div class="sp-ram"><canvas class="sp-duk" width="${W}" height="${H}" aria-label="Kontorsrundan – arkadspel"></canvas></div>
      <div class="sp-knappar">${BANOR.map((b, i) => `<button type="button" data-bana="${i}" style="--f:${b.farg}" aria-label="${b.namn}"><span class="sp-k-topp"><img class="sp-k-ik" alt="" src="${ikonBild(i)}"></span><img class="sp-k-namn" alt="" src="${pixel(b.namn, { farg: '#fff', s: 2 })}"><small>${['←', '↓', '→'][i]}</small></button>`).join('')}</div>`;
    const cv = rot.querySelector('canvas'), ram = rot.querySelector('.sp-ram') || rot; let g = cv.getContext('2d');
    const anpassa = () => {}; // storleken sätts i CSS (bredd 100 %, höjd efter bildförhållandet) – skärmen hamnar aldrig utanför ramen
    anpassa(); const ro = new ResizeObserver(anpassa); ro.observe(ram);

        let st, last = 0, raf = 0;
    const nytt = (lage = 'titel') => ({ lage, t: 0, poang: 0, visPoang: 0, kombo: 0, basta: 0, perf: 0, bra: 0, miss: 0, stel: 15, visStel: 15, noter: [], nasta: 1.4,
      gnistor: [], ringar: [], texter: [], mejl: [], skak: 0, blixt: 0, akt: -1, aktT: 9, stelT: 0, slutT: 0, rek: rek().rekord, nyttRek: false, puls: [0, 0, 0], tryckt: [-9, -9, -9],
      tona: lage === 'spel' ? 1 : 0, fever: 0, slow: 0, high: 0, lunch: 0, kollega: { x: -20, v: 14 }, chef: 0, komboPop: 0, bubbla: null, handelser: {} });
    st = nytt(demo ? 'spel' : 'titel'); if (demo) { st.tona = 0; st.t = 4; }

    const timme = () => 8 + 9 * Math.min(1, st.t / DAG), boss = () => { const h = timme(); return h >= 15 && h < 15.9; };
    const mult = () => Math.min(4, 1 + Math.floor(st.kombo / 8)) * (st.fever > 0 ? 2 : 1) * (st.lunch > 0 ? 2 : 1);
    const text = (x, y, txt, f, s = 1) => st.texter.push({ x, y, t: 0, txt, f, s });
    const brak = (x, y, f, n, kraft = 70) => { if (LUGN) n = Math.ceil(n / 3); for (let k = 0; k < n; k++) { const a = rnd() * 6.28, v = kraft * (.4 + rnd() * .8);
      st.gnistor.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0, liv: .5 + rnd() * .4, f: Array.isArray(f) ? f[k % f.length] : f, s: rnd() < .3 ? 2 : 1 }); } };

    function tryck(i) {
      if (st.lage === 'titel') { st = nytt('spel'); return; }
      if (st.lage === 'slut') { if (st.slutT > 1.4) st = nytt('spel'); return; }
      st.tryckt[i] = performance.now(); st.puls[i] = 1;
      const kn = rot.querySelector(`[data-bana="${i}"]`); if (kn) { kn.dataset.tryck = ''; clearTimeout(kn._t); kn._t = setTimeout(() => delete kn.dataset.tryck, 110); }
      const n = st.noter.filter((x) => x.b === i && !x.klar).sort((a, b) => Math.abs(a.x - MX) - Math.abs(b.x - MX))[0], d = n ? Math.abs(n.x - MX) : 99;
      if (n && d < 14) { n.klar = true; const perf = d < 5, [lx, y] = laneP(i); st.kombo++; st.basta = Math.max(st.basta, st.kombo); st.komboPop = 1;
        const p = (perf ? 100 : 50) * mult(); st.poang += p; st[perf ? 'perf' : 'bra']++; st.stel = Math.max(0, st.stel - (perf ? 9 : 5)); st.akt = i; st.aktT = 0;
        st.ringar.push({ x: lx, y, t: 0, f: BANOR[i].farg }); brak(lx, y, [BANOR[i].farg, '#fff', F.gul], perf ? 18 : 9);
        text(lx, y - 20, perf ? 'PERFEKT!' : 'BRA!', perf ? F.gul : F.is); text(lx, y - 10, '+' + p, '#fff');
        if (perf) st.blixt = .35;
        if (n.typ === 'kaffe') { st.slow = 4; text(108, 120, 'KAFFE! SLOW MOTION', F.orange, 1); brak(lx, y, [F.orange, F.tra, '#fff'], 20); }
        if (n.typ === 'stjarna') { st.high = 1.4; st.poang += 300; text(108, 112, 'HIGH FIVE! +300', F.gul, 1); brak(lx, y, REGN, 26, 110); st.blixt = .6; }
        if (st.kombo % 20 === 0) { st.fever = 8; text(108, 96, 'FEVER ×2', F.rosa, 2); brak(108, 150, REGN, 40, 140); st.skak = LUGN ? 0 : .5; }
      } else { st.kombo = 0; st.stel = Math.min(100, st.stel + 3); }
    }
    const tangent = (ev) => { if (!rot.isConnected || rot.closest('[hidden]')) return; const i = BANOR.findIndex((b) => b.tang.includes(ev.key)); if (i >= 0) { ev.preventDefault(); tryck(i); }
      else if ((ev.key === 'Enter' || ev.key === ' ') && st.lage !== 'spel') { ev.preventDefault(); tryck(0); } };
    if (!demo) addEventListener('keydown', tangent);
    rot.querySelectorAll('[data-bana]').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); tryck(+b.dataset.bana); }));
    cv.addEventListener('pointerdown', (ev) => { const r = cv.getBoundingClientRect(), y = (ev.clientY - r.top) / r.height * H; if (st.lage !== 'spel') return tryck(0);
      if (y > TOPP) { const x = (ev.clientX - r.left) / r.width * W; tryck(x < 72 ? 0 : x < 144 ? 1 : 2); } });

    function uppdatera(dtR) {
      const dt = dtR * (st.slow > 0 ? .55 : 1);
      for (const x of st.texter) x.t += dtR; st.texter = st.texter.filter((x) => x.t < 1);
      for (const p of st.gnistor) { p.t += dtR; p.x += p.vx * dtR; p.y += p.vy * dtR; p.vy += 170 * dtR; p.vx *= .985; } st.gnistor = st.gnistor.filter((p) => p.t < p.liv);
      for (const r of st.ringar) r.t += dtR; st.ringar = st.ringar.filter((r) => r.t < .45);
      for (const m of st.mejl) { m.t += dtR; m.x += m.vx * dtR; m.y += m.vy * dtR; m.vy += 40 * dtR; } st.mejl = st.mejl.filter((m) => m.t < 1.6);
      st.skak = Math.max(0, st.skak - dtR * 2.5); st.blixt = Math.max(0, st.blixt - dtR * 2.2); st.aktT += dtR; st.komboPop = Math.max(0, st.komboPop - dtR * 5);
      st.visStel += (st.stel - st.visStel) * (1 - Math.exp(-dtR * 8)); st.visPoang += (st.poang - st.visPoang) * (1 - Math.exp(-dtR * 10));
      st.puls = st.puls.map((v) => Math.max(0, v - dtR * 3)); st.tona = Math.max(0, st.tona - dtR * 2);
      const k = st.kollega; if (st.high > 0) { st.high -= dtR; k.x += (86 - k.x) * Math.min(1, dtR * 6); } else { k.x += k.v * dtR; if (k.x > 230) k.v = -Math.abs(k.v); if (k.x < -20) k.v = Math.abs(k.v); }
      if (demo) { for (const n of st.noter) if (!n.klar && Math.abs(n.x - MX) < 2.5 && rnd() < .9) tryck(n.b); if (st.lage === 'slut') { st = nytt('spel'); st.tona = 0; } }
      if (st.lage === 'slut') { st.slutT += dtR; return; }
      if (st.lage !== 'spel') return;
      st.t += dt; st.fever = Math.max(0, st.fever - dtR); st.slow = Math.max(0, st.slow - dtR); st.lunch = Math.max(0, st.lunch - dtR);
      const h = timme(), p = Math.min(1, st.t / DAG), b = boss(), fart = (66 + 44 * p) * (b ? 1.3 : 1);
      if (h >= 10 && !st.handelser.fika) { st.handelser.fika = 1; st.bubbla = { txt: 'FIKA KL 3?', t: 0, vem: 'k' }; }
      if (h >= 12 && !st.handelser.lunch) { st.handelser.lunch = 1; st.lunch = 6; text(108, 100, 'LUNCH! ×2', F.gron, 2); st.bubbla = { txt: 'LUNCH?', t: 0, vem: 'k' }; }
      if (h >= 15 && !st.handelser.chef) { st.handelser.chef = 1; st.bubbla = { txt: 'BOKSLUT NU!', t: 0, vem: 'c' }; st.skak = LUGN ? 0 : .6; }
      if (st.bubbla) { st.bubbla.t += dtR; if (st.bubbla.t > 2.6) st.bubbla = null; }
      st.chef += ((b ? 1 : 0) - st.chef) * Math.min(1, dtR * 3);
      st.nasta -= dt;
      if (st.nasta <= 0 && st.t < DAG - 3) { const bana = Math.floor(rnd() * 3), r = rnd();
        st.noter.push({ b: bana, x: W + 8, klar: false, typ: r < .045 ? 'kaffe' : r < .08 ? 'stjarna' : 'paus', f: rnd() * 6 });
        if (rnd() < .1 + p * .18) st.noter.push({ b: (bana + 1 + Math.floor(rnd() * 2)) % 3, x: W + 8, klar: false, typ: 'paus', f: rnd() * 6 });
        st.nasta = (1.0 - .42 * p) * (b ? .6 : 1) * (st.lunch > 0 ? .7 : 1) * (.8 + rnd() * .4); }
      for (const n of st.noter) { n.x -= fart * dt; if (!n.klar && n.x < MX - 14) { n.klar = 'miss'; st.miss++; st.kombo = 0; st.stel = Math.min(100, st.stel + 7); text(laneP(n.b)[0], laneP(n.b)[1] - 18, 'MISS', F.rod);
        st.mejl.push({ x: 150, y: 110, vx: -20 + rnd() * 40, vy: -50, t: 0 }); } }
      st.noter = st.noter.filter((n) => n.x > -12 && n.klar !== true);
      st.stel = Math.min(100, st.stel + dt * (b ? 4 : 2.4));
      if (st.stel >= 100) { st.stel = 55; st.poang = Math.max(0, st.poang - 150); st.skak = LUGN ? 0 : 1; st.stelT = 1.4; st.kombo = 0; st.fever = 0; text(108, 110, 'STEL! -150', F.rod, 2); }
      st.stelT = Math.max(0, st.stelT - dtR);
      if (st.t >= DAG) { st.lage = 'slut'; st.slutT = 0; const R = rek();
        // demon (miniatyren på Idag) spelar själv – den räknas aldrig. Riktiga rundor: rekordet + de tio bästa rundorna (topplistan i arket)
        if (!demo) { if (st.poang > R.rekord) { st.nyttRek = true; R.rekord = st.poang; }
          R.rundor = [...(R.rundor || []), { p: st.poang, dag: new Date().toISOString().slice(0, 10), kombo: st.basta || 0 }].sort((a, b) => b.p - a.p).slice(0, 10);
          try { localStorage.setItem('up-hb-spel-v1', JSON.stringify(R)); } catch (e) {}
          rot.dispatchEvent(new CustomEvent('hb-spel-slut', { bubbles: true, detail: { poang: st.poang, nyttRek: st.nyttRek } })); }
        st.rek = Math.max(st.rek, st.poang); brak(108, 120, REGN, 50, 150); }
    }

    /* ---- 64-bitarsmotorn: lågpolygon-3D på canvas 2D – platt skuggning per yta, dimma över staden, mjuk bild ---- */
    const HIMMEL = [[8, '#f7b48a', '#ffd9b0', '#9cc6f0'], [10, '#6fb0ef', '#a9d6ff', '#dff1ff'], [14, '#4f9fe6', '#94caff', '#d6ecff'], [16, '#e9805e', '#f5b27a', '#7a5a9e'], [17, '#2a2660', '#55407e', '#1b2350']];
    const A = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), blanda = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    function himmel(h) { for (let i = 0; i < HIMMEL.length - 1; i++) { const [h0, ...a] = HIMMEL[i], [h1, ...b] = HIMMEL[i + 1]; if (h <= h1) { const k = Math.max(0, (h - h0) / (h1 - h0)); return a.map((c, j) => blanda(A(c), A(b[j]), k)); } } return HIMMEL[4].slice(1).map(A); }
    const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, LJUS = norm([-.35, .8, .55]);
    function vrid(p, rx, ry, rz) { let [x, y, z] = p, c, s;
      if (rx) { c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c]; }
      if (rz) { c = Math.cos(rz); s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c]; }
      if (ry) { c = Math.cos(ry); s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c]; }
      return [x, y, z]; }
    const YTOR = [[0, 1, 3, 2, [-1, 0, 0]], [4, 5, 7, 6, [1, 0, 0]], [0, 1, 5, 4, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [0, 0, -1]], [1, 3, 7, 5, [0, 0, 1]]];
    // låda: hörnen kring c (lokalt), vrids r1 kring den lokala leden, flyttas off, vrids r2 (kroppen) och flyttas t (världen)
    function lada(ut, c, s, farg, o = {}) {
      const [ax = 0, ay = 0, az = 0] = o.r1 || [], [bx2 = 0, by2 = 0, bz = 0] = o.r2 || [], off = o.off || [0, 0, 0], t = o.t || [0, 0, 0], f = typeof farg === 'string' ? A(farg) : farg;
      const tf = (p) => { let q = vrid(p, ax, ay, az); q = [q[0] + off[0], q[1] + off[1], q[2] + off[2]]; q = vrid(q, bx2, by2, bz); return [q[0] + t[0], q[1] + t[1], q[2] + t[2]]; };
      const v = []; for (let i = 0; i < 8; i++) v.push(tf([c[0] + (i & 4 ? .5 : -.5) * s[0], c[1] + (i & 2 ? .5 : -.5) * s[1], c[2] + (i & 1 ? .5 : -.5) * s[2]]));
      for (const [a, b, cc, d, n] of YTOR) { if (o.bara && !o.bara.includes(n.join())) continue; ut.push({ v: [v[a], v[b], v[cc], v[d]], n: vrid(vrid(n, ax, ay, az), bx2, by2, bz), f, e: o.e || 0, bias: o.bias || 0 }); } }
    const yta = (ut, v, n, farg, e = 0) => ut.push({ v, n, f: typeof farg === 'string' ? A(farg) : farg, e });
    const kam = { x: 0, y: 1.5, z: 3.3, yaw: 0, pitch: .1, f: 240 }, CX = 108, CY = 110;
    function proj(p) { let x = p[0] - kam.x, y = p[1] - kam.y, z = p[2] - kam.z, c = Math.cos(kam.yaw), s = Math.sin(kam.yaw);
      [x, z] = [x * c - z * s, x * s + z * c]; c = Math.cos(kam.pitch); s = Math.sin(kam.pitch); [y, z] = [y * c - z * s, y * s + z * c];
      const d = -z; return [CX + x / d * kam.f, CY - y / d * kam.f, d]; }
    let ton = [1, 1, 1], dimma = [200, 220, 240];
    function rendera(lista, { dim0 = 99, dim1 = 100 } = {}) {
      const P = []; for (const q of lista) { const v0 = q.v[0], v2 = q.v[2]; if ((kam.x - (v0[0] + v2[0]) / 2) * q.n[0] + (kam.y - (v0[1] + v2[1]) / 2) * q.n[1] + (kam.z - (v0[2] + v2[2]) / 2) * q.n[2] < 0) continue; const pp = q.v.map(proj); if (pp.some((p) => p[2] < .2)) continue; P.push([(pp[0][2] + pp[1][2] + pp[2][2] + pp[3][2]) / 4 + (q.bias || 0), pp, q]); }
      P.sort((a, b) => b[0] - a[0]); g.lineWidth = .45; g.lineJoin = 'round';
      for (const [dz, pp, q] of P) { let c;
        if (q.e) c = q.f; else { const n = q.n, d = Math.max(0, n[0] * LJUS[0] + n[1] * LJUS[1] + n[2] * LJUS[2]), k = .38 + .72 * d; c = [q.f[0] * k * ton[0], q.f[1] * k * ton[1], q.f[2] * k * ton[2]]; }
        const fk = Math.min(1, Math.max(0, (dz - dim0) / (dim1 - dim0))); if (fk > 0) c = blanda(c, dimma, fk * .75);
        const s = rgb(c); g.fillStyle = s; g.strokeStyle = s; g.beginPath(); g.moveTo(pp[0][0], pp[0][1]); for (let i = 1; i < 4; i++) g.lineTo(pp[i][0], pp[i][1]); g.closePath(); g.fill(); g.stroke(); } }

    // statisk värld: staden utanför, rummet och möblerna (byggs en gång)
    const STAD3 = [], LJUSRUTOR = [], RUM = [], MOBEL = [];
    for (let i = 0; i < 46; i++) { const x = -22 + rnd() * 44, z = -9 - rnd() * 26, w = 1.6 + rnd() * 3, d = 1.6 + rnd() * 3, h = 8 + rnd() * 22, f = ['#5d7fa6', '#4a6b92', '#6f8fb3', '#3f5c80', '#7d9cbd'][i % 5];
      lada(STAD3, [x, -24 + h / 2, z], [w, h, d], f, { bara: ['0,0,1', '-1,0,0', '1,0,0', '0,1,0'] });
      for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) { const yy = -24 + h - 1.2 - r * 1.3, xx = x - w / 2 + (k + .5) * w / 3; if (yy < -6) continue; LJUSRUTOR.push({ v: [[xx - .22, yy - .3, z + d / 2 + .02], [xx + .22, yy - .3, z + d / 2 + .02], [xx + .22, yy + .3, z + d / 2 + .02], [xx - .22, yy + .3, z + d / 2 + .02]], n: [0, 0, 1], f: A(rnd() < .5 ? '#ffd889' : '#ffe9b8'), e: 1, tr: rnd() }); } }
    // rummet: golv i rutor, väggar, tak, fönster med karm och spröjsar
    for (let i = 0; i < 15; i++) { const x = -3 + i * .4; for (let z = -3; z < 3; z += 1.5) { const o = (i % 3) * .5; yta(RUM, [[x, 0, z], [x + .4, 0, z], [x + .4, 0, z + 1.5], [x, 0, z + 1.5]], [0, 1, 0], ['#d8c2a0', '#cfb792', '#dcc8a8', '#d3bc99'][(i + Math.round(z + o)) & 3]); } }
    yta(RUM, [[-3, 0, -3], [-3, 3.3, -3], [-3, 3.3, 3], [-3, 0, 3]], [1, 0, 0], '#005fa5'); yta(RUM, [[3, 0, -3], [3, 0, 3], [3, 3.3, 3], [3, 3.3, -3]], [-1, 0, 0], '#efece3');
    yta(RUM, [[-3, 3.3, -3], [3, 3.3, -3], [3, 3.3, 3], [-3, 3.3, 3]], [0, -1, 0], '#f7f6f1');
    lada(RUM, [-2.65, 1.65, -3.05], [.7, 3.3, .2], '#f3f1ea'); lada(RUM, [2.65, 1.65, -3.05], [.7, 3.3, .2], '#f3f1ea');
    lada(RUM, [0, .45, -3.05], [6, .9, .2], '#e8e4d9'); lada(RUM, [0, 3.0, -3.05], [6, .6, .2], '#005fa5'); // bankens blå band ovanför fönstret, ordmärket ritas på det
    lada(RUM, [-2.97, .06, 0], [.06, .12, 6], '#c9a979'); lada(RUM, [2.97, .06, 0], [.06, .12, 6], '#c9a979');
    lada(RUM, [0, .93, -2.88], [4.6, .07, .32], '#c9a979'); // fönsterbräda
    for (const x of [-.75, .75]) lada(RUM, [x, 1.8, -3.0], [.06, 1.8, .1], '#2a3442');
    lada(RUM, [0, 2.06, -3.0], [4.4, .05, .1], '#2a3442');
    for (const x of [-1.6, 0, 1.6]) yta(RUM, [[x - .5, 3.29, -1.4], [x + .5, 3.29, -1.4], [x + .5, 3.29, -.8], [x - .5, 3.29, -.8]], [0, -1, 0], '#fdfbf2', 1); // taklampor
    // skrivbordet, stolen, skärmen, lampan, koppen, växten
    lada(MOBEL, [0, .76, -1.0], [2.1, .06, .82], '#dcc39a'); lada(MOBEL, [0, .42, -.63], [1.95, .64, .05], '#c7a97c', { bias: -.3 });
    for (const x of [-1.0, 1.0]) lada(MOBEL, [x, .38, -1.0], [.06, .74, .74], '#b9996b');
    lada(MOBEL, [0, 1.12, -2.05], [.56, .62, .1], '#0b2b4a'); lada(MOBEL, [0, .5, -2.0], [.08, .6, .08], '#1a2a40');
    lada(MOBEL, [.82, .84, -1.12], [.24, .04, .18], '#2a3442'); lada(MOBEL, [.82, .95, -1.12], [.05, .2, .05], '#2a3442');
    lada(MOBEL, [0, 0, 0], [.78, .46, .05], '#141c26', { r1: [0, -1.05, 0], t: [.82, 1.27, -1.12] });
    lada(MOBEL, [0, 0, .03], [.7, .38, .01], '#2f8ce0', { r1: [0, -1.05, 0], t: [.82, 1.27, -1.12], e: 1, bara: ['0,0,1'] });
    lada(MOBEL, [-.1, .8, -.95], [.5, .03, .16], '#1c2430');
    lada(MOBEL, [-.62, .85, -.82], [.1, .12, .1], '#f3efe6'); lada(MOBEL, [-.62, .91, -.82], [.08, .01, .08], '#5b3a22', { e: 1 });
    lada(MOBEL, [-.85, .8, -1.25], [.18, .03, .18], '#8fa3b6'); lada(MOBEL, [-.85, 1.0, -1.25], [.03, .4, .03], '#8fa3b6'); lada(MOBEL, [-.75, 1.2, -1.2], [.22, .1, .14], '#ffd24a', { e: 1 });
    lada(MOBEL, [2.2, .22, -2.3], [.42, .44, .42], '#b55d3a'); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; lada(MOBEL, [0, .3, 0], [.12, .6, .05], i % 2 ? '#4f9a4f' : '#6cc46c', { r1: [Math.cos(a) * .45, a, Math.sin(a) * .45], t: [2.2, .44, -2.3] }); }
    // mattan i bankens blå framför skrivbordet, en kontorsstol och en papperskorg
    yta(MOBEL, [[-1.5, .005, -.4], [1.5, .005, -.4], [1.5, .005, 1.3], [-1.5, .005, 1.3]], [0, 1, 0], '#0b5a9c');
    yta(MOBEL, [[-1.3, .008, -.25], [1.3, .008, -.25], [1.3, .008, 1.15], [-1.3, .008, 1.15]], [0, 1, 0], '#1572bd');
    for (const z of [.1, .45, .8]) yta(MOBEL, [[-1.3, .01, z], [1.3, .01, z], [1.3, .01, z + .06], [-1.3, .01, z + .06]], [0, 1, 0], '#f6f5ee');
    lada(MOBEL, [-1.9, .2, .2], [.3, .4, .3], '#c9d3de'); lada(MOBEL, [-1.9, .41, .2], [.32, .03, .32], '#9aa8b6');
    lada(MOBEL, [1.75, .35, .55], [.6, .06, .6], '#005fa5'); lada(MOBEL, [1.75, .18, .55], [.07, .34, .07], '#56626f'); lada(MOBEL, [1.75, .63, .28], [.56, .5, .08], '#005fa5');
    lada(MOBEL, [.35, .82, -.85], [.34, .04, .24], '#f2efe6'); lada(MOBEL, [.35, .86, -.85], [.3, .04, .22], '#e7e1d2');

    // en figur av lådor: höften i världen (h), vridning (vy), posen
    function figur(ut, h, vy, fg, pose, bias = 0) {
      const o = (extra) => Object.assign({ r2: [0, vy, 0], t: h, bias }, extra), L = pose.lyft || 0, hud = '#eabf9a';
      if (pose.ben !== undefined) for (const s of [-1, 1]) { lada(ut, [0, -.23, 0], [.15, .46, .17], fg.byxa, o({ r1: [pose.ben * s, 0, 0], off: [s * .11, 0, 0] })); lada(ut, [0, -.48, .04], [.16, .06, .24], '#141b24', o({ r1: [pose.ben * s, 0, 0], off: [s * .11, 0, 0] })); }
      lada(ut, [0, .3, 0], [.44, .56, .26], fg.skjorta, o({ r1: pose.bal || [0, 0, 0], off: [0, L, 0] }));
      if (fg.kavaj) for (const s of [-1, 1]) lada(ut, [s * .15, .3, .01], [.14, .56, .27], fg.kavaj, o({ r1: pose.bal || [0, 0, 0], off: [0, L, 0] }));
      lada(ut, [0, .34, .135], [.07, .34, .012], fg.slips, o({ r1: pose.bal || [0, 0, 0], off: [0, L, 0], bara: ['0,0,1'] }));
      for (const [s, arm] of [[-1, pose.armV], [1, pose.armH]]) { const r1 = [arm[0], 0, arm[1]], off = [s * .29, .53 + L + (pose.axel || 0), 0];
        lada(ut, [0, -.22, 0], [.12, .46, .13], fg.kavaj || fg.skjorta, o({ r1, off })); lada(ut, [0, -.5, 0], [.11, .11, .11], hud, o({ r1, off })); }
      const hr = [pose.huvud?.[0] || 0, pose.huvud?.[1] || 0, pose.huvud?.[2] || 0], ho = o({ r1: hr, off: [0, .62 + L, 0] });
      lada(ut, [0, .02, 0], [.12, .08, .12], hud, ho); lada(ut, [0, .2, 0], [.3, .3, .28], hud, ho);
      lada(ut, [0, .37, -.01], [.33, .09, .32], fg.har, ho); lada(ut, [0, .25, -.13], [.33, .22, .06], fg.har, ho);
      const blink = pose.blink ? .008 : .05; for (const s of [-1, 1]) lada(ut, [s * .07, .21, .142], [.05, blink, .01], '#14202c', Object.assign({}, ho, { bara: ['0,0,1'] }));
      lada(ut, [0, .11, .142], [pose.mun || .08, .02, .01], '#9a4a3a', Object.assign({}, ho, { bara: ['0,0,1'] }));
    }
    const LXW = [-75, 0, 75], HZ = 1.25, HY = 196 + 100 / HZ, laneP = (i) => [108 + LXW[i] / HZ, HY];
    const IKON = BANOR.map((b, i) => { const im = new Image(); im.src = ikonBild(i, 4); return im; });
    const LOGGA = new Image(); LOGGA.src = 'partner/handelsbanken/handelsbanken-vit.svg';
    function txt(s, x, y, px, farg, { al = 'center', kant = true, vikt = 800 } = {}) { g.font = `${vikt} ${px}px Inter, "SF Pro Display", system-ui, sans-serif`; g.textAlign = al; g.textBaseline = 'middle';
      if (kant) { g.lineJoin = 'round'; g.lineWidth = Math.max(1.6, px * .24); g.strokeStyle = 'rgba(2,10,24,.85)'; g.strokeText(s, x, y); } g.fillStyle = farg; g.fillText(s, x, y); }
    function rundRekt(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    let skala = 1;
    function storlek() { const b = cv.clientWidth || 216, d = Math.min(2, devicePixelRatio || 1), pw = Math.max(demo ? 320 : 432, Math.round(b * d)); if (pw !== cv.width) { cv.width = pw; cv.height = Math.round(pw * H / W); } skala = cv.width / W; }

    /* förritade lager – rummet ritas bara om när tiden på dagen ändras, så varje bildruta bara ritar figurerna och banan (inget hack) */
    const iBak = (q) => q.v.every((p) => p[1] < .02) || q.v.reduce((a, p) => a + p[2], 0) / 4 < -1.75;
    const MBAK = MOBEL.filter(iBak), MFRAM = MOBEL.filter((q) => !iBak(q));
    const lag = {}; let lagNyckel = '';
    function iLager(namn, fn) { let c = lag[namn]; if (!c || c.width !== cv.width) { c = lag[namn] = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; }
      const g0 = g; g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(skala, 0, 0, skala, 0, 0); fn(); g = g0; }
    function vaggBild(img, iw, ih, a, b, c) { // lägger en bild på en vägg: a = övre vänstra, b = övre högra, c = nedre vänstra hörnet (affin, räcker för en liten skylt)
      const [p0, p1, p2] = [a, b, c].map(proj); g.save(); g.transform((p1[0] - p0[0]) / iw, (p1[1] - p0[1]) / iw, (p2[0] - p0[0]) / ih, (p2[1] - p0[1]) / ih, p0[0], p0[1]); g.drawImage(img, 0, 0, iw, ih); g.restore(); }
    function byggLager(h, kvall, natt) { const t0 = performance.now(); queueMicrotask(() => { rot._byggMs = performance.now() - t0; });
      iLager('b', () => { g.save(); g.beginPath(); g.rect(0, 14, W, 182); g.clip();
        rendera(STAD3.concat(LJUSRUTOR.filter((q) => q.tr < kvall * 1.2)), { dim0: 6, dim1: 70 });
        const fV = proj([-2.3, .96, -2.95]), fH = proj([2.3, 2.7, -2.95]); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(fV[0], fH[1]); g.lineTo(fV[0] + 34, fH[1]); g.lineTo(fV[0] + 6, fV[1]); g.lineTo(fV[0] - 22, fV[1]); g.fill();
        rendera(RUM.concat(MBAK));
        if (LOGGA.complete) vaggBild(LOGGA, 376, 40, [-.8, 3.085, -2.94], [.8, 3.085, -2.94], [-.8, 3.085 - 1.6 * 40 / 376, -2.94]);
        if (!natt) { const a = proj([-2, .95, -2.9]), b = proj([2, .95, -2.9]), c2 = proj([2.6, 0, -.6]), d2 = proj([-1.4, 0, -.6]); g.globalCompositeOperation = 'lighter';
          const lg = g.createLinearGradient(0, a[1], 0, c2[1]); lg.addColorStop(0, `rgba(255,236,190,${.16 - kvall * .1})`); lg.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = lg;
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c2[0], c2[1]); g.lineTo(d2[0], d2[1]); g.fill(); g.globalCompositeOperation = 'source-over'; }
        g.restore(); });
      iLager('f', () => { g.save(); g.beginPath(); g.rect(0, 14, W, 182); g.clip(); rendera(MFRAM);
        const vg = g.createRadialGradient(108, 105, 60, 108, 105, 150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,8,20,.3)'); g.fillStyle = vg; g.fillRect(0, 14, W, 182); g.restore(); });
    }
    function byggBana() { iLager('t', () => {
      const hud = g.createLinearGradient(0, 0, 0, 14); hud.addColorStop(0, '#0b1d33'); hud.addColorStop(1, '#06101d'); g.fillStyle = hud; g.fillRect(0, 0, W, 14); g.fillStyle = 'rgba(120,190,255,.25)'; g.fillRect(0, 13.5, W, .5);
      const bg = g.createLinearGradient(0, 196, 0, H); bg.addColorStop(0, '#0b1b31'); bg.addColorStop(1, '#030912'); g.fillStyle = bg; g.fillRect(0, 196, W, H - 196);
      const hor = g.createLinearGradient(0, 196, 0, 206); hor.addColorStop(0, 'rgba(60,173,255,.6)'); hor.addColorStop(1, 'rgba(60,173,255,0)'); g.fillStyle = hor; g.fillRect(0, 196, W, 10);
      g.fillStyle = 'rgba(16,40,74,.9)'; g.beginPath(); g.moveTo(zX(-112, 9), zY(9)); g.lineTo(zX(112, 9), zY(9)); g.lineTo(zX(112, .95), H + 2); g.lineTo(zX(-112, .95), H + 2); g.fill();
      for (let i = 0; i < 3; i++) { const lg2 = g.createLinearGradient(0, 200, 0, H); lg2.addColorStop(0, 'rgba(0,0,0,0)'); lg2.addColorStop(1, BANOR[i].farg); g.globalAlpha = .12; g.fillStyle = lg2;
        g.beginPath(); g.moveTo(zX(LXW[i] - 34, 9), zY(9)); g.lineTo(zX(LXW[i] + 34, 9), zY(9)); g.lineTo(zX(LXW[i] + 34, .95), H + 2); g.lineTo(zX(LXW[i] - 34, .95), H + 2); g.fill(); } g.globalAlpha = 1;
      for (const [lx, f, bred] of [[-112, '#3cadff', 1], [112, '#3cadff', 1], [-37.5, 'rgba(140,200,255,.5)', 0], [37.5, 'rgba(140,200,255,.5)', 0]]) { // neonkanter
        if (bred) { g.strokeStyle = 'rgba(60,173,255,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(zX(lx, 9), zY(9)); g.lineTo(zX(lx, .95), H + 2); g.stroke(); }
        g.strokeStyle = f; g.lineWidth = bred ? .9 : .6; g.beginPath(); g.moveTo(zX(lx, 9), zY(9)); g.lineTo(zX(lx, .95), H + 2); g.stroke(); } }); }
    const zY = (z) => 196 + 100 / z, zX = (lx, z) => 108 + lx / z;

    // sprites (förritade med glöd) för pauserna och ringarna – ritas skalade, inga skuggor per bildruta
    const SPR = new Map(), SK = 4;
    function sprite(nyckel, w, h, fn, spara = true) { let c = SPR.get(nyckel); if (c) return c; c = document.createElement('canvas'); c.width = w * SK; c.height = h * SK; const x = c.getContext('2d'); x.scale(SK, SK); fn(x); if (spara) SPR.set(nyckel, c); return c; }
    function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
    function notSprite(f, typ, bana) { const klar = typ !== 'paus' || IKON[bana].complete;
      return sprite(`n${f}${typ}${bana}`, 44, 38, (x) => { const s = 30, bh = s * .78, cx = 22, cy = 19;
        x.shadowColor = f; x.shadowBlur = 8; x.fillStyle = rgb(blanda(A(f), [0, 0, 0], .55)); rr(x, cx - s / 2, cy - bh / 2 + 3, s, bh, 6.6); x.fill(); x.shadowBlur = 0;
        const gr = x.createLinearGradient(0, cy - bh / 2, 0, cy + bh / 2); gr.addColorStop(0, rgb(blanda(A(f), [255, 255, 255], .5))); gr.addColorStop(.5, f); gr.addColorStop(1, rgb(blanda(A(f), [0, 0, 0], .35)));
        x.fillStyle = gr; rr(x, cx - s / 2, cy - bh / 2, s, bh, 6.6); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; rr(x, cx - s / 2 + 3, cy - bh / 2 + 1.8, s - 6, bh * .22, 3); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = .8; rr(x, cx - s / 2 + .4, cy - bh / 2 + .4, s - .8, bh - .8, 6.2); x.stroke();
        if (typ === 'kaffe') { x.fillStyle = '#fff'; rr(x, cx - 6, cy - 5.4, 9.6, 10.2, 1.5); x.fill(); x.lineWidth = 1.8; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx + 4.2, cy - .3, 2.4, -1.4, 1.4); x.stroke(); }
        else if (typ === 'stjarna') { x.fillStyle = '#fff'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3.6 : 8.1, an = -Math.PI / 2 + k * Math.PI / 5; x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } x.fill(); }
        else if (IKON[bana].complete) { x.imageSmoothingEnabled = false; x.drawImage(IKON[bana], cx - 9, cy - 7.8, 18, 15.3); } }, klar); }
    function ringSprite(f) { return sprite('r' + f, 56, 24, (x) => { x.shadowColor = f; x.shadowBlur = 6; x.strokeStyle = f; x.lineWidth = 2.2; x.beginPath(); x.ellipse(28, 12, 22, 8, 0, 0, 7); x.stroke(); x.stroke();
      x.shadowBlur = 0; x.globalAlpha = .16; x.fillStyle = f; x.fill(); x.globalAlpha = .9; x.strokeStyle = '#fff'; x.lineWidth = .5; x.beginPath(); x.ellipse(28, 12, 22, 8, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }); }
    const GLOD = sprite('glod', 32, 32, (x) => { const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); });

    function rita(nu) {
      storlek(); const t = nu / 1000, h = timme(), [h0, h1, h2] = himmel(h), dagK = Math.min(1, st.t / DAG), kvall = Math.max(0, Math.min(1, (h - 15.6) / 1.2)), natt = h > 16.4;
      ton = blanda(blanda([1.06, .97, .9], [1, 1, 1], Math.min(1, (h - 8) / 2)), [1.05, .86, .78], kvall * .6); if (natt) ton = blanda(ton, [.72, .78, 1], Math.min(1, (h - 16.4) / .6));
      dimma = h2;
      const nyck = cv.width + '|' + Math.floor(h * 3) + '|' + (LOGGA.complete ? 1 : 0); if (nyck !== lagNyckel) { lagNyckel = nyck; byggLager(h, kvall, natt); if (!lag.t || lag.t.width !== cv.width) byggBana(); }
      const sk = st.skak > 0 && !LUGN ? (rnd() - .5) * 4 * st.skak : 0;
      g.setTransform(skala, 0, 0, skala, 0, 0); g.translate(sk, sk * .5); g.clearRect(-8, -8, W + 16, H + 16);
      // scenen: fast 3D-kamera, mjuk svajning och puff som 2D-rörelse (gratis)
      const rolig = st.lage === 'titel' || demo, swx = LUGN ? 0 : Math.sin(t * (rolig ? .4 : .23)) * (rolig ? 4 : 2), swy = LUGN ? 0 : Math.sin(t * .31) * 1.1, zoom = 1.04 + st.blixt * .05 + st.komboPop * .012;
      g.save(); g.beginPath(); g.rect(0, 14, W, 182); g.clip();
      g.translate(108 + swx, 105 + swy); g.scale(zoom, zoom); g.translate(-108, -105);
      const fV = proj([-2.3, .96, -2.95]), fH = proj([2.3, 2.7, -2.95]);
      const hg = g.createLinearGradient(0, fH[1], 0, fV[1]); hg.addColorStop(0, rgb(h0)); hg.addColorStop(.55, rgb(h1)); hg.addColorStop(1, rgb(h2)); g.fillStyle = hg; g.fillRect(-10, 0, W + 20, 200);
      const sx = fV[0] + (fH[0] - fV[0]) * (.12 + .76 * dagK), sy = fV[1] + (fH[1] - fV[1]) * (.2 + .7 * Math.sin(dagK * Math.PI));
      if (natt) for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(255,255,255,${(.4 + .4 * Math.sin(t * 2 + i)) * Math.min(1, (h - 16.4) * 2)})`; g.fillRect(fV[0] + (i * 53.3) % (fH[0] - fV[0]), fH[1] + (i * 29.7) % 30, .8, .8); }
      g.globalAlpha = natt ? .45 : .8; g.drawImage(GLOD, sx - 30, sy - 30, 60, 60); g.globalAlpha = 1; g.fillStyle = natt ? '#eef2ff' : '#fff3c4'; g.beginPath(); g.arc(sx, sy, 6, 0, 7); g.fill();
      for (let i = 0; i < 4; i++) { const cx = fV[0] - 30 + ((t * (3 + i) + i * 61) % (fH[0] - fV[0] + 70)), cy = fH[1] + 8 + i * 6; g.fillStyle = `rgba(255,255,255,${natt ? .08 : .5 - i * .06})`;
        g.beginPath(); g.ellipse(cx, cy, 16 - i, 3.4, 0, 0, 7); g.ellipse(cx + 7, cy - 2, 9, 3.4, 0, 0, 7); g.fill(); }
      g.drawImage(lag.b, 0, 0, W, H);
      // figurerna ritas live (bara ytorna som vänder sig mot kameran)
      const ut = [], ak = st.aktT < .8 ? st.akt : -1, k0 = Math.min(1, st.aktT / .8), b = Math.sin(k0 * Math.PI), fi = k0 * Math.PI * 4;
      const tangent2 = Math.sin(t * 15) * .07, pose = { lyft: Math.sin(t * 2.2) * .008, armV: [-.72 + tangent2, -.14], armH: [-.72 - tangent2, .14], huvud: [.14, 0, 0], blink: Math.floor(t * 4) % 17 === 0 };
      if (ak === 0) Object.assign(pose, { lyft: b * .4, armV: [-.15 * b, -2.75 * b - .14 * (1 - b)], armH: [-.15 * b, 2.75 * b + .14 * (1 - b)], huvud: [-.3 * b, 0, 0], blink: b > .6, mun: .1 });
      if (ak === 1) Object.assign(pose, { axel: Math.sin(fi) * .06 * b, armV: [Math.sin(fi) * .5 * b, -.2 - Math.cos(fi) * .2 * b], armH: [Math.sin(fi + 1) * .5 * b, .2 + Math.cos(fi) * .2 * b], huvud: [0, 0, Math.sin(fi) * .12 * b] });
      if (ak === 2) Object.assign(pose, { huvud: [-.15 * b, -1.05 * b, 0], bal: [0, -.25 * b, 0], armV: [-.3, -.1], armH: [-.3, .1] });
      if (st.stelT > 0) Object.assign(pose, { huvud: [.25, Math.sin(t * 22) * .12, .15], bal: [.18, 0, .06], mun: .04 });
      figur(ut, [0, .62, -1.62], 0, { skjorta: '#f4f6f9', slips: '#005fa5', har: '#3a2a1e', byxa: '#1f2c3a', kavaj: '#1d3550' }, pose);
      const kx = (st.kollega.x - 108) / 108 * 2.3, gang = st.high > 0 ? 0 : Math.sin(t * 8.5) * .5, kv = st.high > 0 ? .5 : st.kollega.v > 0 ? Math.PI / 2 : -Math.PI / 2;
      figur(ut, [kx, .92, -2.5], kv, { skjorta: '#dfe9f4', slips: '#3cadff', har: '#6a4228', byxa: '#2b3a4c', kavaj: '#8a9aab' }, { ben: gang, armV: st.high > 0 ? [0, -2.8] : [-gang * .8, -.08], armH: [gang * .8, .08], huvud: [0, 0, 0], blink: Math.floor(t * 3 + 2) % 13 === 0 });
      if (st.chef > .02) figur(ut, [3.4 - st.chef * 1.9, .92, -2.2], -Math.PI / 2 - .5, { skjorta: '#e6ecf2', kavaj: '#14243a', slips: '#c8283c', har: '#9aa3ad', byxa: '#14243a' }, { ben: 0, armV: [-1.3, .5], armH: [-1.3, -.5], huvud: [0, .3, 0], mun: .12 });
      rendera(ut);
      g.drawImage(lag.f, 0, 0, W, H);
      if (st.bubbla) { const bb = st.bubbla, hp = proj(bb.vem === 'c' ? [3.4 - st.chef * 1.9, 2.15, -2.2] : [kx, 2.15, -2.5]), k = Math.min(1, bb.t * 4), a = Math.max(0, Math.min(k, (2.6 - bb.t) * 3));
        g.globalAlpha = a; g.font = '800 8px Inter, system-ui, sans-serif'; const bw = g.measureText(bb.txt).width + 12, bx = Math.max(4, Math.min(W - bw - 4, hp[0] - bw / 2)), by = hp[1] - 16 - (1 - k) * 5;
        g.fillStyle = '#fff'; rundRekt(bx, by, bw, 14, 7); g.fill(); g.beginPath(); g.moveTo(hp[0] - 3, by + 13); g.lineTo(hp[0] + 3, by + 13); g.lineTo(hp[0], by + 18); g.fill();
        txt(bb.txt, bx + bw / 2, by + 7.5, 8, bb.vem === 'c' ? '#c8283c' : '#002d4d', { kant: false }); g.globalAlpha = 1; }
      for (const m of st.mejl) { g.globalAlpha = 1 - m.t / 1.6; g.fillStyle = '#fff'; rundRekt(m.x, m.y, 10, 7, 1.5); g.fill(); g.strokeStyle = '#ff4d5e'; g.lineWidth = 1; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x + 5, m.y + 4); g.lineTo(m.x + 10, m.y); g.stroke(); } g.globalAlpha = 1;
      g.restore();
      if (st.fever > 0) { g.globalAlpha = .1 + .05 * Math.sin(t * 8); g.fillStyle = REGN[Math.floor(t * 6) % 6]; g.fillRect(0, 14, W, 182); g.globalAlpha = 1; }
      if (st.slow > 0) { g.fillStyle = 'rgba(255,155,69,.12)'; g.fillRect(0, 14, W, 182); }

      // HUD och banan (bakgrunden förritad)
      g.drawImage(lag.t, 0, 0, W, H);
      txt(String(Math.round(st.visPoang)).padStart(7, '0'), 5, 7.4, 8.5, '#fff', { al: 'left' });
      const hh = Math.floor(h), mm = Math.floor((h - hh) * 4) * 15; g.fillStyle = boss() ? 'rgba(200,40,60,.5)' : 'rgba(60,173,255,.18)'; rundRekt(84, 2.5, 38, 9.5, 4.75); g.fill();
      txt(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 103, 7.5, 7.5, boss() ? '#ffd0d6' : '#a8dcff', { kant: false });
      const sv2 = st.visStel / 100, sf = sv2 > .75 ? '#ff4d5e' : sv2 > .45 ? '#ffd24a' : '#45e07a'; txt('STEL', 146, 7.6, 6.5, '#cfe3f5', { kant: false, vikt: 700 });
      g.fillStyle = 'rgba(255,255,255,.12)'; rundRekt(158, 4, 54, 7, 3.5); g.fill(); g.fillStyle = sf; rundRekt(158, 4, Math.max(7, 54 * sv2), 7, 3.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(160, 4.6, Math.max(3, 54 * sv2 - 4), 1.2);
      if (st.kombo >= 3) { const px = 13 + st.komboPop * 6, fk = st.fever > 0 ? REGN[Math.floor(t * 8) % 6] : '#ffd24a'; txt(String(st.kombo), 206, 26, px, fk, { al: 'right' }); txt('KOMBO ×' + mult(), 206, 38, 6.5, '#fff', { al: 'right' }); }
      if (st.lunch > 0) txt('LUNCH ×2', 6, 22, 7, '#45e07a', { al: 'left' }); if (st.slow > 0) txt('SLOW ' + Math.ceil(st.slow), 6, 31, 7, '#ff9b45', { al: 'left' });
      for (let i = 0; i < 3; i++) { const lys = Math.max(0, 1 - (performance.now() - st.tryckt[i]) / 220) + (st.fever > 0 ? .25 : 0); if (lys <= 0) continue;
        g.globalAlpha = Math.min(1, lys) * .35; g.fillStyle = st.fever > 0 ? REGN[(i * 2 + Math.floor(t * 6)) % 6] : BANOR[i].farg;
        g.beginPath(); g.moveTo(zX(LXW[i] - 34, 9), zY(9)); g.lineTo(zX(LXW[i] + 34, 9), zY(9)); g.lineTo(zX(LXW[i] + 34, .95), H + 2); g.lineTo(zX(LXW[i] - 34, .95), H + 2); g.fill(); g.globalAlpha = 1; }
      const fas = (st.lage === 'spel' ? st.t : t) * 1.4; for (let k = 0; k < 9; k++) { const z = 1 + ((k - fas % 1) + 9) % 9; g.fillStyle = `rgba(140,200,255,${.16 * Math.min(1, (9 - z) / 3)})`; g.fillRect(zX(-112, z), zY(z), 224 / z, .6); }
      for (let i = 0; i < 3; i++) { const [px, py] = laneP(i), f = st.fever > 0 ? REGN[(i * 2 + Math.floor(t * 6)) % 6] : BANOR[i].farg, pv = st.puls[i], sc = 1 + pv * .08;
        g.drawImage(ringSprite(f), px - 28 * sc, py - 12 * sc, 56 * sc, 24 * sc);
        if (pv > 0) { g.globalAlpha = pv * pv; g.strokeStyle = f; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, py, 22 + (1 - pv) * 12, 8 + (1 - pv) * 4.5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } }
      const not = st.noter.filter((n) => n.klar !== true).map((n) => ({ n, z: HZ + (n.x - MX) / (W + 8 - MX) * 7.5 })).filter((o) => o.z > .9).sort((a, b) => b.z - a.z); // förbi ringen glider brickan ut nedtill och försvinner
      for (const { n, z } of not) { const miss = n.klar === 'miss', x = zX(LXW[n.b], z), y = zY(z) - 6 / z * HZ, s = HZ / z, a = Math.min(1, (8.6 - z) / 1.4, (z - .9) / (HZ - .9)) * (miss ? .4 : 1); if (a <= 0) continue;
        const f = miss ? '#7f93a8' : n.typ === 'kaffe' ? '#ff9b45' : n.typ === 'stjarna' ? '#ffd24a' : st.fever > 0 ? REGN[(Math.floor(t * 8) + n.b) % 6] : BANOR[n.b].farg;
        g.globalAlpha = a * .3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, zY(z) + 2 / z, 15 * s, 4.8 * s, 0, 0, 7); g.fill();
        g.globalAlpha = a; g.drawImage(notSprite(f, n.typ, n.b), x - 22 * s, y - 19 * s, 44 * s, 38 * s); g.globalAlpha = 1; }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const r of st.ringar) { const k = r.t / .45; g.globalAlpha = 1 - k; g.strokeStyle = r.f; g.lineWidth = 2.5 * (1 - k) + .5; g.beginPath(); g.ellipse(r.x, r.y, 22 + ease(k) * 26, 8 + ease(k) * 12, 0, 0, 7); g.stroke();
        g.globalAlpha = (1 - k) * .7; g.drawImage(GLOD, r.x - 24, r.y - 24, 48, 48); }
      for (const p of st.gnistor) { const a = Math.max(0, 1 - p.t / p.liv); g.globalAlpha = a; g.fillStyle = p.f; g.fillRect(p.x - p.s * .6, p.y - p.s * .6, p.s * 1.2 + .4, p.s * 1.2 + .4); }
      g.restore(); g.globalAlpha = 1;
      for (const x of st.texter) { g.globalAlpha = Math.max(0, 1 - x.t * x.t); txt(x.txt, x.x, x.y - ease(Math.min(1, x.t * 1.4)) * 12, x.s > 1 ? 14 : 8, x.f); } g.globalAlpha = 1;
      if (boss() && st.lage === 'spel') { g.globalAlpha = LUGN ? 1 : .7 + .3 * Math.sin(t * 8); g.fillStyle = '#c8283c'; g.fillRect(0, 184, W, 12); txt('KVARTALSBOKSLUT – TEMPOT ÖKAR!', 108, 190.5, 7, '#fff', { kant: false }); g.globalAlpha = 1; }
      if (st.blixt > 0 && !LUGN) { g.globalAlpha = st.blixt * .3; g.fillStyle = '#fff'; g.fillRect(-8, -8, W + 16, H + 16); g.globalAlpha = 1; }
      // titel och slut
      const panel = (a) => { const pg = g.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, `rgba(2,12,28,${.55 * a})`); pg.addColorStop(.5, `rgba(2,12,28,${.8 * a})`); pg.addColorStop(1, `rgba(2,12,28,${.92 * a})`); g.fillStyle = pg; g.fillRect(-8, -8, W + 16, H + 16); };
      const logga = (y) => { for (const [ord, yy, f1, f2] of [['KONTORS', y, '#bfe6ff', '#3cadff'], ['RUNDAN', y + 30, '#fff7d0', '#ffb84a']]) { g.font = '900 28px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let d = 5; d > 0; d--) { g.fillStyle = `rgb(${10 + d * 4},${30 + d * 8},${60 + d * 10})`; g.fillText(ord, 108 + d * .6, yy + d * .9); }
        const lg3 = g.createLinearGradient(0, yy - 13, 0, yy + 13); lg3.addColorStop(0, f1); lg3.addColorStop(1, f2); g.lineWidth = 3; g.strokeStyle = '#02101f'; g.strokeText(ord, 108, yy); g.fillStyle = lg3; g.fillText(ord, 108, yy); } };
      if (st.lage === 'titel') { panel(1); const by = 58 + (LUGN ? 0 : Math.sin(t * 1.6) * 2.5); logga(by);
        txt('EN ARBETSDAG 08–17 · TA PAUSERNA I TAKT', 108, by + 54, 6.5, '#a8dcff', { kant: false, vikt: 700 });
        if (LUGN || Math.sin(t * 4) > -.4) { g.fillStyle = 'rgba(0,95,165,.95)'; rundRekt(58, by + 70, 100, 20, 10); g.fill(); g.strokeStyle = 'rgba(120,200,255,.7)'; g.lineWidth = .8; g.stroke(); txt('TRYCK FÖR ATT STARTA', 108, by + 80.5, 7.5, '#fff', { kant: false }); }
        txt(`REKORD ${String(st.rek).padStart(7, '0')}`, 108, by + 104, 7.5, '#fff');
        [['#ff9b45', 'KAFFE = SLOW MOTION'], ['#ffd24a', 'STJÄRNA = HIGH FIVE +300'], ['#ff7ad9', '20 I RAD = FEVER ×2']].forEach(([f, x], i) => { g.fillStyle = f; g.beginPath(); g.arc(52, by + 126 + i * 12, 3, 0, 7); g.fill(); txt(x, 60, by + 126.5 + i * 12, 6.5, '#fff', { al: 'left', kant: false, vikt: 700 }); });
        txt('KONCEPT AV UPERFORMANCE', 108, H - 10, 6, 'rgba(160,185,210,.8)', { kant: false, vikt: 700 }); }
      if (st.lage === 'slut') { panel(Math.min(1, st.slutT * 2));
        if (st.slutT > .3) { const k = Math.min(1, (st.slutT - .3) * 1.5); txt('ARBETSDAGEN ÄR SLUT!', 108, 40, 12, '#bfe6ff'); txt(String(Math.round(st.poang * ease(k))).padStart(7, '0'), 108, 68, 24, '#ffd24a');
          const tot = st.perf + st.bra + st.miss || 1, andel = (st.perf + st.bra) / tot, betyg = andel > .95 && st.perf / tot > .6 ? 'S' : andel > .85 ? 'A' : andel > .65 ? 'B' : 'C';
          [['Perfekta', st.perf], ['Bra', st.bra], ['Missar', st.miss], ['Bästa kombo', st.basta]].forEach(([n, v], i) => { if (st.slutT > .6 + i * .15) { txt(n, 52, 100 + i * 13, 8, '#a8dcff', { al: 'left', kant: false, vikt: 700 }); txt(String(v), 164, 100 + i * 13, 8, '#fff', { al: 'right', kant: false }); } });
          if (st.slutT > 1.3) { const sc = st.slutT < 1.5 ? 1.4 : 1; txt('BETYG', 108, 160, 7, '#7f93a8', { kant: false }); txt(betyg, 108, 182, 30 * sc, betyg === 'S' ? '#ffd24a' : betyg === 'A' ? '#45e07a' : '#3cadff'); }
          if (st.nyttRek && (LUGN || Math.sin(t * 6) > 0)) txt('NYTT REKORD!', 108, 214, 12, '#ff7ad9');
          if (st.slutT > 1.4) { g.fillStyle = 'rgba(0,95,165,.95)'; rundRekt(62, 232, 92, 20, 10); g.fill(); txt('NY ARBETSDAG', 108, 242.5, 7.5, '#fff', { kant: false }); }
          txt('KONCEPT AV UPERFORMANCE', 108, H - 10, 6, 'rgba(160,185,210,.8)', { kant: false, vikt: 700 }); }
        g.save(); g.globalCompositeOperation = 'lighter'; for (const p of st.gnistor) { g.globalAlpha = Math.max(0, 1 - p.t / p.liv); g.fillStyle = p.f; g.fillRect(p.x - 1, p.y - 1, 2, 2); } g.restore(); g.globalAlpha = 1;
        if (!LUGN && st.slutT < 4 && Math.floor(st.slutT * 3) !== Math.floor((st.slutT - .02) * 3)) brak(30 + rnd() * 156, 40 + rnd() * 80, REGN, 16, 90); }
      if (st.lage === 'spel' && st.tona > 0) { g.globalAlpha = .9 * st.tona * st.tona; g.fillStyle = '#020c1c'; g.fillRect(-8, -8, W + 16, H + 16); g.globalAlpha = 1; }
    }
    function loop(nu) { raf = 0; if (!rot.isConnected) return stoppa();
      raf = requestAnimationFrame(loop); // nästa bild beställs först – ett fel i en bild kan aldrig stoppa spelet
      if (demo && last && nu - last < 30) return; // miniatyren på Idag: 30 bilder/s räcker och lämnar tid åt stadsscenen
      const dt = Math.min(.05, last ? (nu - last) / 1000 : 0); last = nu;
      if (!document.hidden && !rot.closest('[hidden]') && rot._syns !== false && !(demo && !rot.closest('.ark') && document.querySelector('[data-ark-oppet]'))) { try { uppdatera(dt); rita(nu); } catch (e) { if (g.reset) g.reset(); else g.setTransform(1, 0, 0, 1, 0, 0); console.error('Kontorsrundan', e); } } }
    function stoppa() { if (raf) cancelAnimationFrame(raf); raf = 0; removeEventListener('keydown', tangent); ro.disconnect(); }
    if (demo) { const io = new IntersectionObserver(([e]) => { rot._syns = e.isIntersecting; }); io.observe(rot); }
    raf = requestAnimationFrame(loop);
    rot._spel = () => st;
    return { stoppa };
  }
  // levande miniatyrer: varje [data-hb-spel-mini] får ett spel som spelar sig självt
  const mini = () => document.querySelectorAll('[data-hb-spel-mini]:not([data-monterad])').forEach((el) => { el.dataset.monterad = ''; if (!LUGN) montera(el, { demo: true }); });
  new MutationObserver(mini).observe(document.documentElement, { childList: true, subtree: true }); mini();
  window.UPHBSpel = { montera, pixel };
})();

/* Handelsbanken × Uperformance – scenerna (2026-12-13). window.UPHBScen.
   Idén ur bankens egna sidor: "Grundades 1871", "byggd för att fatta beslut lokalt, nära kunden" (handelsbanken.com/sv/om-koncernen) och
   "Alla affärsbeslut tas nära dig" (handelsbanken.se/sv/om-oss). Berättelsen i bilder – inga påståenden i appen:
   lokala ljus tänds över landet → de knyts ihop till ett nät → nätet blir ordmärket → staden där medarbetarna arbetar, med samma nät
   av ljus mellan taken. Samma stad står bakom hälsningen på Idag och utanför panoramafönstret bakom kroppen i Kropp.
   Canvas 2D: lagren förritas en gång, per bild ritas bara fönster, pulser, moln och partiklar. Ritningen pausar när duken inte syns.
   01 hjälp · 02 staden (byggs en gång, delas av alla scener) · 03 introt · 04 staden på Idag · 05 kontoret i Kropp · 06 loopen */
(() => {
  'use strict';
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- 01 hjälp ---- */
  const slump = (fro) => { let s = fro >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const ut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
  const fas01 = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const dpr = () => Math.min(3, window.devicePixelRatio || 1); // full skärpa på iPhone (3×) – användaren: "4k"
  const duk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function passa(cv) {
    const W = cv.clientWidth, H = cv.clientHeight, k = dpr();
    if (!W || !H) return null;
    if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return { g, W, H, k };
  }
  const PRICK = (() => { const c = duk(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.14, 'rgba(255,255,255,.9)'); r.addColorStop(.36, 'rgba(255,255,255,.26)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })();
  const tonad = (farg) => { const c = duk(64, 64), g = c.getContext('2d'); g.drawImage(PRICK, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = farg; g.fillRect(0, 0, 64, 64); return c; };
  const HB_ORD = new Image(); HB_ORD.src = 'partner/handelsbanken/handelsbanken-vit.svg';
  const PRICK_VARM = tonad('#ffe2a8'), PRICK_BLA = tonad('#9fd8ff'), PRICK_VIT = tonad('#eaf6ff'), PRICK_ROD = tonad('#ff5a5f');
  const fasNu = () => { const q = new URLSearchParams(location.search).get('fas'); if (/^(morgon|dag|kvall|natt)$/.test(q || '')) return q; const h = new Date().getHours(); return h >= 5 && h < 10 ? 'morgon' : h >= 10 && h < 16 ? 'dag' : h >= 16 && h < 21 ? 'kvall' : 'natt'; };
  // filmkorn: en liten brusbild som CSS lägger över introt (stilla – ingen ommålning)
  try { const c = duk(120, 120), g = c.getContext('2d'), d = g.createImageData(120, 120), r = slump(7);
    for (let i = 0; i < d.data.length; i += 4) { const v = 110 + r() * 145; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); document.documentElement.style.setProperty('--hb-korn', `url(${c.toDataURL()})`); } catch (err) { /* inget korn */ }

  /* ---- 02 staden ----
     Paletten följer läget (Aktiv = mörk, Bas = ljus) och dygnet. Tre lager hus (dis långt bort, mellan, nära) med kantljus från himlen,
     fasadlinjer, terrasser, spiror och antenner. Fönstren har tre ljus: varmt, vitt och svalt skärmblått. Taken bär nätets noder. */
  const PALETT = {
    elit: {
      natt: { himmel: ['#020c17', '#06233d', '#0d3d63'], glod: 'rgba(60, 150, 230, .30)', ljus: .64 },
      kvall: { himmel: ['#06162c', '#123761', '#2f5f93'], glod: 'rgba(255, 196, 150, .24)', ljus: .6 },
      dag: { himmel: ['#08304f', '#124b77', '#2a6e9f'], glod: 'rgba(159, 216, 255, .26)', ljus: .26 },
      morgon: { himmel: ['#14264a', '#33497a', '#8c7590'], glod: 'rgba(255, 190, 160, .30)', ljus: .42 },
      lager: [['rgba(40, 104, 156, .7)', 'rgba(22, 74, 118, .75)'], ['#0e4370', '#0a3459'], ['#072c4c', '#041f38']],
      kant: 'rgba(159, 216, 255, .42)', linjer: 'rgba(159, 216, 255, .05)', dis: null, vatten: '#021a2d',
      fonster: ['#ffd58a', '#f3efe2', '#8fd0ff'], fonsterA: 1, nat: 'rgba(159, 216, 255, ', puls: PRICK_VARM, stjarnor: true, moln: 'rgba(150, 200, 245, .09)',
      golv: ['#02182a', '#011220'], ram: '#01111e', ramKant: 'rgba(159, 216, 255, .16)', mitt: 'rgba(0, 25, 44, .62)',
    },
    motionar: {
      natt: { himmel: ['#6c80b7', '#a8b5d9', '#e8eaea'], glod: 'rgba(255, 236, 210, .45)', ljus: .62 },
      kvall: { himmel: ['#a9b4df', '#d6d0e8', '#f2efea'], glod: 'rgba(255, 214, 180, .55)', ljus: .5 },
      dag: { himmel: ['#c3e0f8', '#e1eef8', '#f6f5ee'], glod: 'rgba(255, 255, 255, .7)', ljus: .14 },
      morgon: { himmel: ['#f2d2c0', '#f1e4da', '#f6f5ee'], glod: 'rgba(255, 224, 196, .65)', ljus: .3 },
      lager: [['rgba(200, 218, 234, .7)', 'rgba(214, 228, 239, .7)'], ['#c3d6e6', '#d3e1ec'], ['#aec5d9', '#c5d6e4']],
      kant: 'rgba(255, 255, 255, .95)', linjer: 'rgba(255, 255, 255, .22)', dis: null, vatten: '#e3ecf1',
      fonster: ['#f2b94e', '#ffffff', '#5aaef0'], fonsterA: .75, nat: 'rgba(0, 95, 165, ', puls: PRICK_BLA, stjarnor: false, moln: 'rgba(255, 255, 255, .8)',
      golv: ['#efeee6', '#e6e4d9'], ram: '#d9dde0', ramKant: 'rgba(255, 255, 255, .9)', mitt: 'rgba(246, 245, 238, .6)',
    },
  };
  const palett = (niva, fas) => { const p = PALETT[niva] || PALETT.elit; return { ...p, ...p[fas] }; };

  function byggStad(W, H, o) {
    const r = slump(o.seed || 59), k = dpr(), M = o.M || 0, P = o.p, fonster = [], toppar = [];
    const spec = [{ b: [22, 46], h: [.34, .62], fx: 0, glipa: 0 }, { b: [16, 34], h: [.3, .8], fx: 5, fy: 7, fw: 2, fh: 3, glipa: 1.5 }, { b: [18, 40], h: [.16, 1], fx: 5.5, fy: 7.5, fw: 2.4, fh: 3.4, glipa: 2 }];
    const lager = spec.map((L, li) => {
      const c = duk((W + 2 * M) * k, H * k), g = c.getContext('2d'); g.scale(k, k);
      const [f0, f1] = P.lager[li]; let x = -6;
      while (x < W + 2 * M + 6) {
        const w = L.b[0] + r() * (L.b[1] - L.b[0]), xf = (x - M + w / 2) / W, h = Math.max(8, o.maxH * (L.h[0] + r() * (L.h[1] - L.h[0])) * o.profil(xf)), y = o.bas - h;
        const gr = g.createLinearGradient(0, y, 0, o.bas); gr.addColorStop(0, f0); gr.addColorStop(1, f1); g.fillStyle = gr;
        g.fillRect(x, y, w - L.glipa, h + 2);
        let topp = y; const typ = r();
        if (typ < .2 && h > 44) { const sw = w * (.42 + r() * .2), sh = 6 + r() * 16; g.fillRect(x + (w - sw) / 2, y - sh, sw - L.glipa, sh + 1); g.fillStyle = P.kant; g.globalAlpha = .7; g.fillRect(x + (w - sw) / 2, y - sh, sw - L.glipa, .8); g.globalAlpha = 1; topp = y - sh; }
        else if (typ < .28 && h > 50 && li > 0) { g.beginPath(); const sp = 18 + r() * 18; g.moveTo(x + w / 2 - .5, y - sp); g.lineTo(x + w / 2 + 2.6, y); g.lineTo(x + w / 2 - 3.6, y); g.closePath(); g.fill(); topp = y - sp; }
        else if (typ < .38 && li > 0) { g.fillRect(x + w * .68, y - 12, 1, 12); topp = y - 12; }
        g.fillStyle = P.kant; g.globalAlpha = li ? .8 : .45; g.fillRect(x, y, w - L.glipa, .9); g.globalAlpha = li ? .35 : .2; g.fillRect(x, y, .8, h); g.globalAlpha = 1;
        if (li) { g.fillStyle = P.linjer; for (let lx = x + 3; lx < x + w - 3; lx += 3 + li) g.fillRect(lx, y + 2, .6, h - 2); }
        if (L.fx) for (let fy = y + 5; fy < o.bas - 5; fy += L.fy) for (let fx = x + 2.5; fx < x + w - L.glipa - 3; fx += L.fx) if (r() < .8) {
          const v = r(); fonster.push({ x: fx - M, y: fy, w: L.fw, h: L.fh, c: v < .58 ? 0 : v < .84 ? 1 : 2, fas: r() * 6.28, takt: 5 + r() * 16, bias: r(), l: li }); }
        if (li === 2 && h > o.maxH * .45) toppar.push([x + w / 2 - M, topp, typ < .38 && typ >= .28]);
        x += w + (li === 2 ? r() * 3 : 0);
      }
      if (li === 0 && P.dis) { const dg = g.createLinearGradient(0, o.bas - o.maxH * .5, 0, o.bas); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, P.dis); g.fillStyle = dg; g.fillRect(0, o.bas - o.maxH * .5, W + 2 * M, o.maxH * .5 + 2); }
      return c;
    });
    // nätet mellan taken: noder minst 36 px isär, kanter till grannen och ibland ett steg till, som mjuka bågar
    const noder = []; toppar.sort((a, b) => a[0] - b[0]).forEach((t) => { if (t[0] > -10 && t[0] < W + 10 && (!noder.length || t[0] - noder[noder.length - 1][0] > 36)) noder.push(t); });
    const kanter = []; noder.forEach((n, i) => { if (i) kanter.push([i - 1, i]); if (i > 1 && r() < .45) kanter.push([i - 2, i]); });
    return { lager, fonster, noder, kanter, M };
  }
  // fönstren per bild: andelen tända följer dygnet, varje fönster har en egen långsam takt och tonar in/ut
  function ritaFonster(g, s, P, t, ljus, dx, alfa = 1, bara = -1) {
    for (let c = 0; c < 3; c++) { g.fillStyle = P.fonster[c];
      for (const f of s.fonster) { if (f.c !== c || (bara >= 0 && f.l !== bara)) continue; const v = Math.sin(t * 6.28 / f.takt / 4 + f.fas) * .5 + .5 + (f.bias - .5) * .7;
        const a = Math.min(1, Math.max(0, (v - (1 - ljus)) * 5)); if (a < .04) continue; g.globalAlpha = a * P.fonsterA * alfa * (f.l === 1 ? .7 : 1); g.fillRect(f.x + dx[f.l], f.y, f.w, f.h); } }
    g.globalAlpha = 1;
  }
  // nätet: tunna bågar mellan taken, en ljuspuls i taget glider längs en båge och tänder noden den når
  function ritaNat(g, s, P, t, dx, alfa = 1) {
    const q = (a, b, u) => { const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - Math.abs(b[0] - a[0]) * .22; const v = 1 - u;
      return [v * v * a[0] + 2 * v * u * mx + u * u * b[0], v * v * a[1] + 2 * v * u * my + u * u * b[1], mx, my]; };
    const N = s.noder.map(([x, y]) => [x + dx, y]); if (N.length < 2) return;
    g.lineWidth = .7; g.strokeStyle = `${P.nat}${(.16 * alfa).toFixed(3)})`;
    for (const [a, b] of s.kanter) { const [, , mx, my] = q(N[a], N[b], 0); g.beginPath(); g.moveTo(N[a][0], N[a][1]); g.quadraticCurveTo(mx, my, N[b][0], N[b][1]); g.stroke(); }
    const per = 1.9, i = Math.floor(t / per) % s.kanter.length, u = ease(Math.min(1, (t % per) / 1.3)), [a, b] = s.kanter[i] || [0, 1];
    const [px, py] = q(N[a], N[b], u); g.globalAlpha = alfa * Math.sin(Math.PI * Math.min(1, u * 1.05)); g.drawImage(P.puls, px - 7, py - 7, 14, 14);
    N.forEach(([x, y], n) => { const nar = n === b ? fas01(u, .85, 1) * (1 - fas01((t % per), 1.3, per)) : 0; g.globalAlpha = alfa * (.45 + .2 * Math.sin(t * 1.1 + n) + nar * .55);
      const sz = 8 + nar * 10; g.drawImage(P.puls, x - sz / 2, y - sz / 2, sz, sz); });
    g.globalAlpha = 1;
  }
  const molnBank = (P, r, k, n) => Array.from({ length: n }, (_, i) => { const w = 170 + i * 46, h = 40, c = duk(w * k, h * k), mg = c.getContext('2d'); mg.scale(k, k);
    for (let m = 0; m < 9; m++) { const cx = 20 + r() * (w - 40), cy = h * .62 - r() * 12, rr = 9 + r() * 16, rg = mg.createRadialGradient(cx, cy, 0, cx, cy, rr);
      rg.addColorStop(0, P.moln); rg.addColorStop(1, 'rgba(255,255,255,0)'); mg.fillStyle = rg; mg.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    return { c, w, h, i, v: 2.2 + i * 1.7, x0: r() * 400 }; });
  function himmel(W, H, P, k, bas, { sol = true } = {}) {
    const c = duk(W * k, H * k), g = c.getContext('2d'); g.scale(k, k);
    const gr = g.createLinearGradient(0, 0, 0, bas); gr.addColorStop(0, P.himmel[0]); gr.addColorStop(.6, P.himmel[1]); gr.addColorStop(1, P.himmel[2]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (sol) { const dag = P.himmel === PALETT.elit.dag.himmel || P.himmel === PALETT.motionar.dag.himmel || P.himmel === PALETT.elit.morgon.himmel || P.himmel === PALETT.motionar.morgon.himmel;
      const sx = W * .84, sy = bas * .42, sg = g.createRadialGradient(sx, sy, 0, sx, sy, 110); sg.addColorStop(0, dag ? 'rgba(255, 244, 214, .6)' : 'rgba(220, 236, 255, .34)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(sx - 110, sy - 110, 220, 220);
      g.fillStyle = dag ? 'rgba(255, 248, 228, .95)' : 'rgba(236, 245, 255, .9)'; g.beginPath(); g.arc(sx, sy, dag ? 10 : 7.5, 0, 7); g.fill();
      if (!dag) { g.fillStyle = P.himmel[0]; g.globalAlpha = .9; g.beginPath(); g.arc(sx + 3.6, sy - 2.4, 6.6, 0, 7); g.fill(); g.globalAlpha = 1; } }
    return c;
  }
  const horisontGlod = (W, P, k) => { const c = duk(W * k, 160 * k), g = c.getContext('2d'); g.scale(k, k); const rg = g.createRadialGradient(W * .62, 160, 0, W * .62, 160, W * .8);
    rg.addColorStop(0, P.glod); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, 160); return c; };

  /* ---- 03 introt ----
     Akt 1 (0–1 s): kusten ritas fram av en ljuspunkt. Akt 2 (0,3–2,6 s): de lokala ljusen tänds söderifrån, var och ett med en ring som växer
     och tonar – "Lokalt". Akt 3 (1,5–3 s): grannarna knyts ihop, ljuspulser löper längs trådarna – "Tillsammans". Akt 4 (3–4 s): nätet drar
     sig samman till en ljuslinje som sveper fram ordmärket. Akt 5 (4–6,5 s): staden stiger fram nedtill, fönstren tänds och samma nät
     knyts mellan taken – friskvården för medarbetarna. */
  // Sveriges kust och gräns (lon, lat) – medsols från Smygehuk, utjämnas med Chaikin (kustRund) så att linjen blir mjuk
  const KUST_RA = [[13.36, 55.34], [13.82, 55.43], [14.35, 55.55], [14.3, 55.93], [14.6, 56.05], [14.86, 56.16], [15.59, 56.16], [16.0, 56.25], [16.36, 56.66],
    [16.5, 57.0], [16.45, 57.26], [16.64, 57.76], [16.7, 58.1], [16.9, 58.5], [17.0, 58.75], [17.6, 58.85], [18.0, 59.02], [18.4, 59.2], [18.9, 59.42],
    [18.95, 59.75], [18.6, 60.1], [18.45, 60.34], [17.9, 60.6], [17.2, 60.7], [17.3, 61.0], [17.1, 61.3], [17.15, 61.73], [17.4, 62.0], [17.35, 62.4],
    [17.95, 62.63], [18.3, 62.9], [18.7, 63.29], [19.6, 63.55], [20.26, 63.83], [20.8, 64.05], [21.0, 64.75], [21.5, 65.3], [22.15, 65.58], [22.8, 65.75],
    [24.15, 65.83], [23.65, 66.45], [23.9, 67.0], [23.45, 67.4], [23.6, 67.95], [22.4, 68.45], [21.2, 68.82], [20.55, 69.06], [20.0, 68.5], [19.0, 68.4],
    [18.1, 68.2], [17.9, 67.95], [16.7, 67.4], [16.1, 67.1], [15.4, 66.3], [14.6, 65.9], [14.4, 65.2], [14.1, 64.6], [13.7, 64.05], [12.7, 63.6],
    [12.1, 63.3], [12.15, 62.9], [12.3, 62.3], [12.85, 61.35], [12.45, 60.95], [12.6, 60.4], [12.4, 60.0], [11.85, 59.85], [11.75, 59.4], [11.4, 59.1],
    [11.17, 58.94], [11.5, 58.3], [11.9, 57.7], [12.2, 57.25], [12.85, 56.67], [12.7, 56.05], [12.95, 55.6]];
  const kustRund = (p, n = 2) => { for (let k = 0; k < n; k++) { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }); p = q; } return p; };
  const KUST = kustRund(KUST_RA);
  const ORTER = [[18.07, 59.33], [11.97, 57.71], [13.0, 55.6], [17.64, 59.86], [16.55, 59.61], [15.2, 59.27], [15.62, 58.41], [16.19, 58.59], [14.16, 57.78],
    [17.31, 62.39], [20.26, 63.83], [22.15, 65.58], [14.64, 63.18], [17.14, 60.67], [13.5, 59.38], [12.86, 56.67], [16.36, 56.66], [14.81, 56.88], [20.22, 67.86], [15.6, 56.16]];
  function inne(p, [x, y]) { let in_ = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) in_ = !in_; } return in_; }

  function intro(cv, { mal } = {}) {
    const m = passa(cv); if (!m) return { stoppa() {} };
    const { W, H, k } = m, r = slump(1871);
    const kx0 = 11 * .4617, kx1 = 24.2 * .4617, ky0 = 55.3, ky1 = 69.1;
    const hoj = H * .7, skala = hoj / (ky1 - ky0), bred = (kx1 - kx0) * skala, ox = (W - bred) / 2 + W * .02, oy = H * .13;
    const P = ([lon, lat]) => [ox + (lon * .4617 - kx0) * skala, oy + (ky1 - lat) * skala];
    // 3D: kartan ligger först som på ett bord (norr bort från oss) och reser sig sakta medan ljusen tänds; ljuspelare står upp ur varje ort
    const cxm = ox + bred / 2, cym = oy + hoj / 2, D = H * 1.5;
    const vinkel = (t) => (lugn ? .28 : .28 + .78 * (1 - ease(fas01(t, 0, 3000))));
    const pr = (x, y, a, h = 0) => { const u = x - cxm, v = y - cym, Y = v * Math.cos(a) - h * Math.sin(a), Z = -v * Math.sin(a) - h * Math.cos(a), sk = D / (D + Z); return [cxm + u * sk, cym + Y * sk + H * .03 * (a - .28)]; };
    const kust = KUST.map(P), kustLangd = []; let L0 = 0; kust.forEach((p, i) => { const q = kust[(i + 1) % kust.length]; kustLangd.push(L0); L0 += Math.hypot(q[0] - p[0], q[1] - p[1]); });
    const pkt = []; const fritt = (q, d) => pkt.every((o) => (o.x - q[0]) ** 2 + (o.y - q[1]) ** 2 > d * d);
    ORTER.forEach((o) => { const q = P(o); pkt.push({ x: q[0], y: q[1], ort: 1 }); });
    for (let f = 0; f < 4000 && pkt.length < 80; f++) { const lon = 11 + r() * 13.2, lat = 55.3 + r() * 13.8;
      if (lat > 61 && r() > .38) continue; const q = P([lon, lat]); if (inne(kust, q) && fritt(q, 14 * skala / 21)) pkt.push({ x: q[0], y: q[1] }); }
    const ordn = pkt.map((p, i) => i).sort((a, b) => (pkt[b].y + r() * 90) - (pkt[a].y + r() * 90));
    ordn.forEach((i, n) => { pkt[i].tand = 300 + n * (2100 / ordn.length); }); pkt[0].tand = 2500; pkt[0].stark = 1;
    const kanter = new Map();
    pkt.forEach((p, i) => pkt.map((q, j) => [j, (q.x - p.x) ** 2 + (q.y - p.y) ** 2]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, r() < .35 ? 2 : 1)
      .forEach(([j]) => { const kk = i < j ? `${i}-${j}` : `${j}-${i}`; if (!kanter.has(kk)) kanter.set(kk, [Math.min(i, j), Math.max(i, j), 1500 + r() * 1200, r()]); }));
    const kantLista = [...kanter.values()];
    const cr = cv.getBoundingClientRect(), mr = mal?.getBoundingClientRect?.();
    const mx0 = mr ? mr.left - cr.left : W * .15, mw = mr ? mr.width : W * .7, my = mr ? mr.top - cr.top + mr.height * .55 : H * .3;
    pkt.map((p, i) => i).sort((a, b) => pkt[a].x - pkt[b].x).forEach((i, n, l) => { const p = pkt[i]; p.mx = mx0 + mw * (.04 + .92 * n / (l.length - 1)); p.my = my + (r() - .5) * 5; p.fore = (1 - p.y / H) * 260; });
    // staden nedtill (akt 5) och stoft som svävar
    const SP = palett('elit', 'kvall'), sBas = H + 2, stadS = byggStad(W, H, { p: SP, bas: sBas, maxH: H * .14, profil: (x) => .55 + .45 * Math.abs(x - .5) * 2, seed: 1871 });
    const glod = horisontGlod(W, SP, k);
    const stoft = Array.from({ length: 34 }, () => ({ x: r() * W, y: r() * H, s: .6 + r() * 1.4, v: 4 + r() * 9, f: r() * 6.28 }));
    const t0 = performance.now(); let id = 0, stopp = false;
    function bild(nu) {
      if (stopp) return; const t = lugn ? 2900 : nu - t0, { g } = m;
      g.clearRect(0, 0, W, H);
      // stoftet i ljuset
      for (const s of stoft) { const y = ((s.y - t / 1000 * s.v) % H + H) % H; g.globalAlpha = .18 + .14 * Math.sin(t / 900 + s.f); g.fillStyle = '#cfe8ff'; g.fillRect(s.x + Math.sin(t / 2400 + s.f) * 6, y, s.s, s.s); }
      g.globalAlpha = 1;
      const samman = (p) => ease(fas01(t, 3000 + p.fore, 3800 + p.fore)), ut_ = 1 - fas01(t, 3700, 4300), av = vinkel(t);
      // kusten ritas av en ljuspunkt
      const kp = ut(fas01(t, 0, 1100)), ka = .36 * (1 - fas01(t, 2900, 3500));
      if (ka > 0 && kp > 0) { const mal_ = kp * L0, kp3 = kust.map(([x, y]) => pr(x, y, av)); g.save(); g.strokeStyle = `rgba(159, 216, 255, ${ka})`; g.lineWidth = .9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(kp3[0][0], kp3[0][1]);
        let hx = kp3[0][0], hy = kp3[0][1];
        for (let i = 0; i < kust.length; i++) { const a = kp3[i], b = kp3[(i + 1) % kust.length], l0 = kustLangd[i], l1 = kustLangd[i + 1] ?? L0;
          if (mal_ >= l1) { g.lineTo(b[0], b[1]); hx = b[0]; hy = b[1]; } else { const u = (mal_ - l0) / (l1 - l0); hx = a[0] + (b[0] - a[0]) * u; hy = a[1] + (b[1] - a[1]) * u; g.lineTo(hx, hy); break; } }
        g.stroke(); if (kp >= 1) { const fy = g.createLinearGradient(0, kp3[0][1], 0, cym - hoj / 2); fy.addColorStop(0, `rgba(60, 173, 255, ${(ka * .2).toFixed(3)})`); fy.addColorStop(1, `rgba(60, 173, 255, ${(ka * .06).toFixed(3)})`); g.fillStyle = fy; g.fill(); }
        g.restore(); if (kp < 1) { g.globalAlpha = .9; g.drawImage(PRICK_VIT, hx - 11, hy - 11, 22, 22); g.globalAlpha = 1; } }
      const pos = (p) => { const s = samman(p), [bx, by] = pr(p.x, p.y, av); return [bx + (p.mx - bx) * s, by + (p.my - by) * s]; };
      // trådarna och pulserna
      g.lineWidth = .8;
      for (const [a, b, start, ph] of kantLista) { const d = ut(fas01(t, start, start + 600)); if (!d) continue;
        const pa = pkt[a], pb = pkt[b]; if (t < pa.tand || t < pb.tand) continue; const sa = Math.max(samman(pa), samman(pb)); if (sa > .9) continue;
        const [x1, y1] = pos(pa), [x2, y2] = pos(pb), al = ut_ * (1 - sa / .9);
        g.strokeStyle = `rgba(159, 216, 255, ${(.32 * al).toFixed(3)})`; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + (x2 - x1) * d, y1 + (y2 - y1) * d); g.stroke();
        const u = ((t - start) / 900 + ph) % 1; if (d >= 1 && t < 3300) { g.globalAlpha = al * .8 * Math.sin(Math.PI * u); g.drawImage(PRICK_VARM, x1 + (x2 - x1) * u - 5, y1 + (y2 - y1) * u - 5, 10, 10); g.globalAlpha = 1; } }
      // ljusen
      for (const p of pkt) { if (t < p.tand) continue; const a = ut(fas01(t, p.tand, p.tand + 350)) * ut_; const [x, y] = pos(p);
        const ring = fas01(t, p.tand, p.tand + 1600); if ((p.ort || p.stark) && ring < 1 && ut_ > 0) { g.strokeStyle = `rgba(255, 226, 168, ${(.26 * (1 - ring) * (1 - samman(p))).toFixed(3)})`; g.lineWidth = .8; g.beginPath(); g.arc(x, y, 3 + ut(ring) * (p.stark ? 30 : 13), 0, 7); g.stroke(); }
        { const hp = (p.stark ? 46 : p.ort ? 26 : 12) * ut(fas01(t, p.tand, p.tand + 900)) * (1 - samman(p)) * Math.sin(av), tx = x, ty = y - hp; // ljuspelaren står rakt upp i bild
          if (hp > 1) { const pl = g.createLinearGradient(x, y, tx, ty); pl.addColorStop(0, `rgba(255, 230, 180, ${(.55 * a).toFixed(3)})`); pl.addColorStop(1, 'rgba(255, 230, 180, 0)');
            g.strokeStyle = pl; g.lineWidth = p.stark ? 1.6 : 1; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke(); } }
        const and = 1 + .12 * Math.sin(t / 420 + p.x), s = (p.stark ? 30 : p.ort ? 18 : 12) * (1 + .3 * samman(p)) * and;
        g.globalAlpha = a; g.drawImage(p.stark || !p.ort ? PRICK_VARM : PRICK_BLA, x - s / 2, y - s / 2, s, s); g.fillStyle = '#fff'; g.fillRect(x - .7, y - .7, 1.4, 1.4); g.globalAlpha = 1; }
      // ljuslinjen som sveper fram ordmärket
      const lj = fas01(t, 3300, 3700) * (1 - fas01(t, 4000, 4700));
      if (lj > 0) { const gr = g.createLinearGradient(mx0, 0, mx0 + mw, 0); gr.addColorStop(0, 'rgba(159,216,255,0)'); gr.addColorStop(.5, `rgba(230,244,255,${(.85 * lj).toFixed(3)})`); gr.addColorStop(1, 'rgba(159,216,255,0)');
        g.fillStyle = gr; g.fillRect(mx0 - 10, my - .8, mw + 20, 1.6); const sw = fas01(t, 3450, 4550), sx = mx0 + mw * ease(sw);
        g.globalAlpha = lj * (1 - sw * .6); g.drawImage(PRICK_VIT, sx - 40, my - 40, 80, 80); g.drawImage(PRICK_VIT, sx - 120, my - 6, 240, 12); g.globalAlpha = 1; }
      // staden stiger fram nedtill och fönstren tänds – samma nät mellan taken
      const st = ut(fas01(t, 4000, 5600));
      if (st > 0) { const lyft = (1 - st) * 26; g.save(); g.translate(0, lyft); g.globalAlpha = st; stadS.lager.forEach((c) => g.drawImage(c, 0, 0, W, H)); g.globalAlpha = 1;
        ritaFonster(g, stadS, SP, t / 1000, .62 * ut(fas01(t, 4400, 6400)), [0, 0, 0], st);
        if (t > 5000) ritaNat(g, stadS, SP, (t - 5000) / 1000, 0, ut(fas01(t, 5000, 5900)) * .9);
        g.restore(); }
      if (lugn) return;
      if (t > 12000 || !cv.isConnected) return;
      id = requestAnimationFrame(bild);
    }
    // reducerad rörelse: en stillbild – kartan med ljusen och nätet (t = 2,9 s), svagare via CSS
    if (lugn) { cv.dataset.still = ''; bild(t0); } else id = requestAnimationFrame(bild);
    return { stoppa() { stopp = true; cancelAnimationFrame(id); } };
  }

  // Hjälten på Idag: bankens marin i alla lägen, himlen följer dygnet (vit text står alltid fritt). Aktiv = ett steg mörkare.
  const HIMMEL_H = { dag: ['#0a4f82', '#2a7cbd', '#8cc0e6'], morgon: ['#0a2c50', '#2e5786', '#c2998e'], kvall: ['#001f38', '#0d3e68', '#a06f83'], natt: ['#00111f', '#002d4d', '#0b4c7c'] };
  const LJUS_H = { dag: .24, morgon: .42, kvall: .62, natt: .68 };
  const hjaltePalett = (fas, aktiv) => { const P = palett('elit', fas), h = HIMMEL_H[fas];
    return { ...P, himmel: aktiv ? h.map((c) => c) : h, ljus: LJUS_H[fas], aktiv, glod: fas === 'dag' ? 'rgba(255, 238, 205, .32)' : P.glod,
      lager: [['rgba(40, 112, 172, .5)', 'rgba(22, 80, 130, .55)'], ['#0a3b63', '#062f51'], ['#03243f', '#011a2e']] }; };
  /* ---- 04b solen eller månen uppe till höger i Idag-hjälten (2026-12-13, användaren: "lägg solen eller månen … animeras bra och reflektera ljus mot staden") ----
     Morgon/dag = solen (varm skiva, mjuka strålar som vrids långsamt), kväll/natt = månen (skiva med kratrar och en mjuk skuggsida).
     Glorian andas, kroppen svävar några pixlar. Ljuset mot staden: en förritad ton i husens form (gradient från himlakroppen, maskad med
     husen) som läggs på med 'screen' och andas i takt med glorian – fasaderna närmast får mest ljus, fönstren tänds inte om. */
  function himlakropp(W, H, k, s, fas, cyFast) {
    const sol = fas === 'morgon' || fas === 'dag', cx = W / 2, cy = cyFast ?? (H - 40) - 58, R = sol ? 17 : 15;
    const fg = sol ? [255, 214, 158] : [196, 222, 255];
    // skivan som sprite
    const S = Math.ceil(R * 2 + 4), sp = duk(S * k, S * k), sg = sp.getContext('2d'); sg.scale(k, k); const m = S / 2;
    const d = sg.createRadialGradient(m - R * .3, m - R * .35, R * .1, m, m, R);
    if (sol) { d.addColorStop(0, '#fffdf4'); d.addColorStop(.55, '#ffeec4'); d.addColorStop(1, '#ffcf86'); }
    else { d.addColorStop(0, '#fbfdff'); d.addColorStop(.6, '#e4eefa'); d.addColorStop(1, '#bccde3'); }
    sg.fillStyle = d; sg.beginPath(); sg.arc(m, m, R, 0, 7); sg.fill();
    if (!sol) { sg.save(); sg.beginPath(); sg.arc(m, m, R, 0, 7); sg.clip();
      [[-.35, -.2, .22], [.3, .25, .17], [-.1, .45, .12], [.4, -.35, .1], [.05, -.05, .08]].forEach(([x, y, r]) => {
        const c = sg.createRadialGradient(m + x * R, m + y * R, 0, m + x * R, m + y * R, r * R); c.addColorStop(0, 'rgba(120,145,180,.28)'); c.addColorStop(1, 'rgba(120,145,180,0)');
        sg.fillStyle = c; sg.fillRect(0, 0, S, S); });
      const sk = sg.createLinearGradient(m - R, 0, m + R, 0); sk.addColorStop(0, 'rgba(10,30,60,0)'); sk.addColorStop(.62, 'rgba(10,30,60,0)'); sk.addColorStop(1, 'rgba(10,30,60,.38)');
      sg.fillStyle = sk; sg.fillRect(0, 0, S, S); sg.restore(); }
    // ljuset mot staden: gradient från himlakroppen, maskad med husen
    const lj = duk(W * k, H * k), lg = lj.getContext('2d'); lg.scale(k, k);
    s.lager.forEach((c) => lg.drawImage(c, 0, 0, W, H));
    lg.globalCompositeOperation = 'source-in';
    const rg = lg.createRadialGradient(cx, cy, 0, cx, cy, W * 1.05), c = (a) => `rgba(${fg[0]}, ${fg[1]}, ${fg[2]}, ${a})`;
    rg.addColorStop(0, c(sol ? .5 : .4)); rg.addColorStop(.3, c(sol ? .26 : .2)); rg.addColorStop(.65, c(.07)); rg.addColorStop(1, c(0));
    lg.fillStyle = rg; lg.fillRect(0, 0, W, H);
    return { sol, cx, cy, R, fg, sp, S, lj, W, H };
  }
  function ritaKropp(g, kr, t, lager) {
    const { sol, cx, R, fg, S } = kr, andas = .5 + .5 * Math.sin(t * .7), cy = kr.cy + Math.sin(t * .45) * 2.2, c = (a) => `rgba(${fg[0]}, ${fg[1]}, ${fg[2]}, ${a})`;
    if (lager === 'ljus') { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .75 + .25 * andas; g.drawImage(kr.lj, 0, 0, kr.W, kr.H); g.restore(); return; }
    g.save(); g.globalCompositeOperation = 'lighter';
    // glorian i två lager som andas
    const G = R * (6.2 + andas * .9), gl = g.createRadialGradient(cx, cy, R * .6, cx, cy, G);
    gl.addColorStop(0, c(sol ? .42 : .3)); gl.addColorStop(.25, c(sol ? .16 : .11)); gl.addColorStop(1, c(0));
    g.fillStyle = gl; g.fillRect(cx - G, cy - G, G * 2, G * 2);
    const G2 = R * (2 + andas * .25), gl2 = g.createRadialGradient(cx, cy, R * .9, cx, cy, G2);
    gl2.addColorStop(0, c(.35)); gl2.addColorStop(1, c(0)); g.fillStyle = gl2; g.fillRect(cx - G2, cy - G2, G2 * 2, G2 * 2);
    if (sol) { // mjuka strålar som vrids långsamt
      g.translate(cx, cy); g.rotate(t * .04);
      for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); const L = R * (3.4 + (i % 2) * 1.4) * (.9 + .1 * Math.sin(t * .8 + i));
        const st = g.createLinearGradient(0, 0, L, 0); st.addColorStop(0, c(.22)); st.addColorStop(1, c(0));
        g.fillStyle = st; g.beginPath(); g.moveTo(R * .8, -R * .16); g.lineTo(L, 0); g.lineTo(R * .8, R * .16); g.closePath(); g.fill(); }
    }
    g.restore();
    g.drawImage(kr.sp, cx - S / 2, cy - S / 2, S, S);
  }

  /* ---- 04c avenyn i 3D (Idag-hjälten, 2026-12-13, användaren: "bakgrunden bättre … animering, kvalitet, detaljer, 3d") ----
     En riktig perspektivscen på canvas 2D: kameran står på en bred stadsgata och glider sakta framåt (slinga, 240 m), husen på båda
     sidor är lådor med fasad mot gatan och gavel mot kameran, fönster i perspektiv som tänds och släcks, gatlyktor, bilarnas ljus
     (strålkastare mot oss, baklyktor bort), mittlinjen som rör sig och månen/solen i flyktpunkten som lyser upp fasaderna och speglas
     i gatan. Långt bort står den låga silhuetten (byggStad). Pekaren flyttar kameran lite i sidled – parallax. Symmetriskt: samma
     husrad speglad på båda sidor. Reducerad rörelse = stillbild. */
  function aveny(cv) {
    let b = null, nyckel = '', mus = 0, musMal = 0;
    const hj = cv.closest('.hbh') || cv.parentElement;
    if (hj && !lugn) { hj.addEventListener('pointermove', (ev) => { const r = hj.getBoundingClientRect(); musMal = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width - .5) * 2)); }, { passive: true });
      hj.addEventListener('pointerleave', () => { musMal = 0; }); }
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, c, u) => a.map((v, i) => Math.round(v + (c[i] - v) * u));
    const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
    const L = 240, GATA = 19, DJUP = 12;
    function bygga(W, H, fas) {
      const P = hjaltePalett(fas, true), k = dpr(), r = slump(1871), hy = Math.round(H - 82), dag = fas === 'dag' || fas === 'morgon';
      // husraden (samma på båda sidor – symmetri), med gränder emellan
      const hus = []; let z = 0;
      while (z < L - 8) { const lang = 14 + r() * 18, h = 14 + r() * 22 + (r() < .25 ? 14 : 0); hus.push({ z0: z, z1: z + lang, h, krona: r() < .3, fr: Array.from({ length: 400 }, () => r()) }); z += lang + 2.5 + r() * 4; }
      const lyktor = Array.from({ length: 8 }, (_, i) => i * (L / 8) + 6);
      const bilar = Array.from({ length: 7 }, (_, i) => ({ z: r() * L, v: 9 + r() * 7, mot: i % 2 === 0, fil: 2.2 + r() * 2.6 }));
      const fjarran = byggStad(W, H, { p: P, bas: hy + 1, maxH: 34, profil: (x) => .45 + .55 * Math.min(1, Math.abs(x - .5) * 2.4), seed: 7 });
      const kr = himlakropp(W, H, k, fjarran, fas, hy - 30);
      const horis = hex(HIMMEL_H[fas][2]), toppen = hex(HIMMEL_H[fas][1]);
      const fasad = dag ? [44, 88, 128] : [9, 38, 64], gavel = dag ? [30, 66, 102] : [5, 25, 44], asfalt = dag ? [38, 60, 82] : [4, 18, 32];
      const ljusF = dag ? [255, 226, 180] : [190, 216, 255];
      const stj = fas === 'natt' || fas === 'kvall' ? Array.from({ length: 60 }, () => [r() * W, r() * hy * .7, .5 + r() * 1.1, r() * 6.28]) : [];
      return { P, k, hy, W, H, hus, lyktor, bilar, fjarran, kr, horis, toppen, fasad, gavel, asfalt, ljusF, dag, stj, him: himmel(W, H, P, k, hy, { sol: false }) };
    }
    function rita(nu) {
      const m = passa(cv); if (!m) return; const { g, W, H } = m;
      const fas = fasNu(), ny = `${W}x${H}${fas}${dpr()}`;
      if (ny !== nyckel) { b = bygga(W, H, fas); nyckel = ny; }
      const t = lugn ? 6 : nu / 1000; mus += (musMal - mus) * .05;
      const { hy, P } = b, f = W * .5, cx = W / 2;
      const kamZ = lugn ? 0 : t * 2.4, kamX = Math.sin(t * .09) * .7 + mus * 1.8, kamY = 7 + Math.sin(t * .15) * .25;
      const proj = (x, y, dz) => [cx + f * (x - kamX) / dz, hy - f * (y - kamY) / dz];
      // himlen, stjärnorna, månen/solen och silhuetten långt bort
      g.clearRect(0, 0, W, H); g.drawImage(b.him, 0, 0, W, H);
      for (const [x, y, z, fz] of b.stj) { g.globalAlpha = .2 + .5 * (Math.sin(t * .9 + fz) * .5 + .5); g.fillStyle = '#fff'; g.fillRect(x, y, z, z); }
      g.globalAlpha = 1;
      ritaKropp(g, b.kr, t, 'bak');
      g.drawImage(b.fjarran.lager[0], -mus * 3, 0, W, H); g.drawImage(b.fjarran.lager[1], -mus * 5, 0, W, H);
      ritaKropp(g, b.kr, t, 'ljus');
      // gatan: asfalt med månens spegling och mittlinjen
      const ag = g.createLinearGradient(0, hy, 0, H); ag.addColorStop(0, rgb(mix(b.asfalt, b.horis, .35))); ag.addColorStop(1, rgb(b.asfalt));
      g.fillStyle = ag; g.fillRect(0, hy, W, H - hy);
      const sp = g.createRadialGradient(cx, hy, 0, cx, hy, (H - hy) * 1.25); sp.addColorStop(0, rgb(b.ljusF, b.dag ? .3 : .26)); sp.addColorStop(1, rgb(b.ljusF, 0));
      g.save(); g.translate(cx, hy); g.scale(.32, 1); g.translate(-cx, -hy); g.fillStyle = sp; g.fillRect(cx - (H - hy) * 1.3, hy, (H - hy) * 2.6, H - hy); g.restore();
      g.fillStyle = rgb(b.ljusF, .5);
      for (let zz = 3 - (kamZ % 9); zz < 230; zz += 9) { const dz0 = zz, dz1 = zz + 4; if (dz0 < 1.5) continue;
        const [x0, y0] = proj(0, 0, dz0), [x1, y1] = proj(0, 0, dz1), w0 = f * .14 / dz0; g.globalAlpha = Math.min(1, (230 - zz) / 60) * .7;
        g.beginPath(); g.moveTo(x0 - w0, y0); g.lineTo(x0 + w0, y0); g.lineTo(x1 + w0 * dz0 / dz1, y1); g.lineTo(x1 - w0 * dz0 / dz1, y1); g.fill(); }
      g.globalAlpha = 1;
      // trottoarkanterna
      g.strokeStyle = rgb(b.ljusF, .16); g.lineWidth = 1;
      for (const sx of [-GATA + 1.6, GATA - 1.6]) { const [x0, y0] = proj(sx, 0, 1.4), [x1, y1] = proj(sx, 0, 260); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      // husen: längst bort först, båda sidorna
      const lista = [];
      for (const h of b.hus) { let z0 = h.z0 - (kamZ % L); if (z0 + (h.z1 - h.z0) < 1) z0 += L; lista.push({ h, z0, z1: z0 + (h.z1 - h.z0) }); if (z0 + L < 260) lista.push({ h, z0: z0 + L, z1: z0 + L + (h.z1 - h.z0) }); }
      lista.sort((a, c) => c.z0 - a.z0);
      const fonsterF = P.fonster.map(hex), ljus = P.ljus;
      for (const { h, z0, z1 } of lista) {
        if (z0 > 255) continue; const dzA = Math.max(1.2, z0), dzB = Math.max(1.3, z1);
        const dimma = Math.min(1, Math.pow(dzA / 255, 1.3)), in_ = Math.min(1, (255 - z0) / 40, Math.max(0, (z0 - 4) / 8)); // husen tonas bort först precis innan kameran (de är då redan utanför bild)
        const fasF = mix(b.fasad, b.horis, dimma * .75), gavF = mix(b.gavel, b.horis, dimma * .7);
        for (const sid of [-1, 1]) {
          const xi = sid * GATA, xo = sid * (GATA + DJUP);
          const A = proj(xi, 0, dzA), B = proj(xi, h.h, dzA), C = proj(xi, h.h, dzB), D = proj(xi, 0, dzB);
          g.globalAlpha = in_;
          // fasaden mot gatan – ljusare längre in (mot månen/solen)
          const fg = g.createLinearGradient(A[0], 0, D[0], 0); fg.addColorStop(0, rgb(fasF)); fg.addColorStop(1, rgb(mix(fasF, b.ljusF, b.dag ? .16 : .1)));
          g.fillStyle = fg; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.lineTo(D[0], D[1]); g.closePath(); g.fill();
          // takkanten och våningslinjer
          g.strokeStyle = rgb(mix(fasF, b.ljusF, .45), .7); g.lineWidth = Math.min(1.4, f * .08 / dzA); g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.stroke();
          // gaveln mot kameran
          if (z0 > 1.2) { const E = proj(xo, 0, dzA), F = proj(xo, h.h, dzA); g.fillStyle = rgb(gavF); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(F[0], F[1]); g.lineTo(E[0], E[1]); g.closePath(); g.fill();
            g.fillStyle = rgb(mix(gavF, b.ljusF, .35), .6); g.fillRect(Math.min(B[0], F[0]), B[1], Math.abs(F[0] - B[0]), Math.max(.6, f * .05 / dzA)); }
          // kröns: en lägre överbyggnad på taket
          if (h.krona) { const k0 = h.z0 * 0, zz0 = dzA + (z1 - z0) * .25, zz1 = dzA + (z1 - z0) * .7, xk = sid * (GATA + 3), hk = h.h + 5;
            const Q = [proj(xk, h.h, zz0), proj(xk, hk, zz0), proj(xk, hk, zz1), proj(xk, h.h, zz1)]; g.fillStyle = rgb(mix(fasF, gavF, .5));
            g.beginPath(); Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); void k0; }
          // fönstren i perspektiv
          const vaningar = Math.floor((h.h - 3) / 3.2), kol = Math.floor((z1 - z0 - 2) / 2.6); let n = 0;
          for (let c = 0; c < kol; c++) { const za = z0 + 1.3 + c * 2.6, zb = za + 1.15; if (za < 1.4) { n += vaningar; continue; }
            const xa = proj(xi, 0, za)[0], xb = proj(xi, 0, zb)[0], bw = xb - xa; if (Math.abs(bw) < .35) { n += vaningar; continue; }
            for (let v = 0; v < vaningar; v++, n++) { const fr = h.fr[n % 400], ya = 2.4 + v * 3.2;
              const tand = Math.sin(t * .12 + fr * 40) * .5 + .5 + (fr - .5) * .9; const a = Math.min(1, Math.max(0, (tand - (1 - ljus)) * 4));
              const [, y1] = proj(xi, ya + 1.5, za), [, y0] = proj(xi, ya, za);
              if (a < .05) { g.fillStyle = rgb(mix(fasF, [0, 0, 0], .25), .55 * in_); g.fillRect(xa, y1, bw, y0 - y1); continue; }
              g.fillStyle = rgb(mix(fonsterF[(fr * 3) | 0], b.horis, dimma * .5), a * in_ * (b.dag ? .55 : .95)); g.fillRect(xa, y1, bw, y0 - y1); } }
          g.globalAlpha = 1;
        }
      }
      // gatlyktorna och deras ljus
      for (const lz of b.lyktor) { let dz = lz - (kamZ % L); if (dz < 1.5) dz += L; if (dz > 240) continue;
        for (const sid of [-1, 1]) { const [px, py] = proj(sid * (GATA - 1.2), 0, dz), [qx, qy] = proj(sid * (GATA - 1.2), 7.5, dz), [lx, ly] = proj(sid * (GATA - 3), 7.4, dz);
          g.strokeStyle = rgb(b.dag ? [40, 60, 80] : [20, 40, 60], .9); g.lineWidth = Math.max(.6, f * .14 / dz); g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.lineTo(lx, ly); g.stroke();
          if (!b.dag) { const s2 = Math.min(60, f * 3.2 / dz); g.globalAlpha = Math.min(1, (240 - dz) / 50); g.drawImage(PRICK_VARM, lx - s2 / 2, ly - s2 / 2, s2, s2);
            const [rx, ry] = proj(sid * (GATA - 3), 0, dz), s3 = Math.min(140, f * 7 / dz); g.globalAlpha *= .35; g.drawImage(PRICK_VARM, rx - s3 / 2, ry - s3 * .15, s3, s3 * .3); g.globalAlpha = 1; } } }
      // bilarnas ljus: strålkastare mot oss (vänster körfält), baklyktor bort (höger)
      for (const bil of b.bilar) { const fart = bil.mot ? -bil.v : bil.v; let dz = ((bil.z + fart * t - kamZ) % L + L) % L; if (dz < 2 || dz > 235) continue;
        const sid = bil.mot ? -1 : 1, x = sid * bil.fil, tex = bil.mot ? PRICK_VIT : PRICK_ROD, s2 = Math.min(26, f * 1.1 / dz);
        g.globalAlpha = Math.min(1, (235 - dz) / 40);
        for (const dx of [-.75, .75]) { const [px, py] = proj(x + dx, .7, dz); g.drawImage(tex, px - s2 / 2, py - s2 / 2, s2, s2); }
        if (bil.mot) { const [px, py] = proj(x, 0, dz), s3 = Math.min(90, f * 5 / dz); g.globalAlpha *= .3; g.drawImage(PRICK_VIT, px - s3 / 2, py - s3 * .1, s3, s3 * .22); }
        g.globalAlpha = 1; }
    }
    return registrera(cv, rita, 30);
  }

  /* ---- 04d Göteborg: vyn mot Handelsbankens stora kontor (Idag-hjälten, 2026-12-13) ----
     Användaren: "en vy mot Handelsbankens stora kontor i Göteborg … man ser i de stora fönstren hur folk jobbar och går runt",
     "använd hela rutan för 3D-animeringen", "symmetrisk". Kontoret står med hörnet mot oss mitt i bild och fyller hjälten; kameran
     svänger mycket lite runt hörnet. Ordmärket på krönet är hjältens logga. Bakom: stjärnhimmel och en rad Göteborgshus speglade
     åt båda sidor, framför kajens räcke med två lyktor och snö i två djup. En tecknad tolkning – inte en avbildning av det riktiga huset. */
  function goteborg(cv) {
    let b = null, nyckel = '', mus = 0, musMal = 0;
    const hj = cv.closest('.hbh') || cv.parentElement;
    if (false) { hj.addEventListener('pointermove', (ev) => { const r = hj.getBoundingClientRect(); musMal = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width - .5) * 2)); }, { passive: true });
      hj.addEventListener('pointerleave', () => { musMal = 0; }); }
    const mix = (a, c, u) => a.map((v, i) => Math.round(v + (c[i] - v) * u));
    const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
    // Kontoret i 3D: ett hus med hörnet mot oss (två glasfasader i tvåpunktsperspektiv). Kameran svänger långsamt runt hörnet (och lite med
    // pekaren), så att våningarna, skrivborden och människorna glider i djup. Varje våning: varmt inomhusljus, taklampor, skrivbord med
    // skärmar, folk som sitter och arbetar och folk som går längs fasaden; posterna och bjälklagen ovanpå. Ordmärket sitter på krönet
    // och följer fasaden i perspektiv.
    const KS = 76, KV = 5, KH = 1 + KV * 4 + 3, KK = Math.round(KS / 4);
    // jullamporna (användaren: "jullampor i olika färger … sätts på på ett animerat coolt sätt"): en ljusslinga under takkronan
    // på båda fasaderna. När scenen visas rusar en gnista ut från hörnet längs sladden och tänder lamporna en efter en (med en
    // liten blixt), sedan glittrar de mjukt och en ljusvåg går genom slingan med jämna mellanrum. Reducerad rörelse: alla tända.
    const JUL_F = ['#ff4d5e', '#ffd24a', '#45e07a', '#4fb3ff', '#ff7ad9'], JUL_P = JUL_F.map((f) => tonad(f));
    function ritaJul(g, b, t) { if (!b.jul || !b.jul[0] || !b.jul[1]) return;
      if (b.julT0 == null) b.julT0 = t; const tid = lugn ? 99 : t - b.julT0, start = .5, takt = .045, natt = b.natt, gl = natt ? 1 : .55;
      g.save(); g.lineCap = 'round';
      for (const L of b.jul) { // sladden
        g.strokeStyle = natt ? 'rgba(10, 16, 24, .9)' : 'rgba(30, 40, 50, .7)'; g.lineWidth = .7; g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); }
      for (const L of b.jul) L.forEach((p, i) => { if (p.kant && i) return; const pa = start + p.u * takt, sen = tid - pa;
        const f = i % JUL_F.length, x = p.x, y = p.y + 1.1;
        g.fillStyle = '#2a333d'; g.fillRect(x - .45, p.y, .9, 1); // hållaren
        if (sen < 0) { g.globalAlpha = .55; g.fillStyle = '#5b6672'; g.beginPath(); g.arc(x, y, .9, 0, 7); g.fill(); g.globalAlpha = 1; return; }
        const blixt = Math.max(0, 1 - sen / .35), vag = Math.max(0, Math.cos((p.u * .09 - (tid - 6) * 1.6) % 6.28)) ** 12 * (tid > 6 ? 1 : 0),
          glitter = .75 + .25 * Math.sin(t * (2 + (i % 5) * .7) + i * 1.9), a = Math.min(1, sen * 6) * glitter;
        const rr = (5 + blixt * 9 + vag * 5) * (natt ? 1 : .8);
        g.globalAlpha = (a * .7 + blixt * .5 + vag * .4) * gl; g.drawImage(JUL_P[f], x - rr, y - rr, rr * 2, rr * 2);
        g.globalAlpha = 1; g.fillStyle = JUL_F[f]; g.beginPath(); g.ellipse(x, y, .95, 1.25, 0, 0, 7); g.fill();
        g.globalAlpha = Math.min(1, a + blixt); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - .25, y - .3, .4, 0, 7); g.fill(); g.globalAlpha = 1; });
      // gnistan som springer före och tänder
      if (tid < start + 76 * takt + .3) for (const L of b.jul) { const u = (tid - start) / takt; if (u < 0) continue;
        const j = L.findIndex((p) => p.u >= u); if (j < 1) continue; const p0 = L[j - 1], p1 = L[j], k = (u - p0.u) / Math.max(.01, p1.u - p0.u), x = p0.x + (p1.x - p0.x) * k, y = p0.y + (p1.y - p0.y) * k;
        g.globalAlpha = .95; g.drawImage(PRICK_VIT, x - 9, y - 9, 18, 18); g.drawImage(PRICK_VARM, x - 4, y - 4, 8, 8);
        for (let n = 1; n < 6; n++) { g.globalAlpha = .5 - n * .08; const kx = x + (p0.x - x) * n * .5, ky = y + (p0.y - y) * n * .5 + Math.sin(t * 30 + n) * .8; g.drawImage(PRICK_VARM, kx - 2, ky - 2, 4, 4); } }
      g.globalAlpha = 1; g.restore(); }
    function ritaKontor(g, b, t, dx) {
      const W = b.W, natt = !b.dag, th = Math.PI / 4; // står still – rör sig inte med musen (användaren)
      const R = 120, camH = 9, cX = R * Math.sin(th), cZ = R * Math.cos(th), f = W * 1.5, cxs = W / 2 + dx * .4;
      const raw = (X, Y, Z) => { const ddx = X - cX, ddz = Z - cZ, xr = ddx * Math.cos(th) - ddz * Math.sin(th), zf = -(ddx * Math.sin(th) + ddz * Math.cos(th)); return [xr * f / zf, -(Y - camH) * f / zf, zf]; };
      // passa in huset mellan texten och kajen (räknas vid 45°, samma skala hela tiden)
      if (!b.kPass) { const th0 = th; void th0; const hb = raw(KS / 2, 0, KS / 2)[1], ht = raw(-KS / 2, KH, KS / 2)[1], ht2 = raw(KS / 2, KH, KS / 2)[1];
        const topp = Math.min(ht, ht2); b.kPass = { s: (b.hy - b.kontorG.topp) / (hb - topp), bas: hb }; }
      const { s: sk, bas } = b.kPass;
      const P3 = (X, Y, Z) => { const [x, y, z] = raw(X, Y, Z); return [cxs + x * sk, b.hy - (bas - y) * sk, z]; };
      const yta = (fn, pts) => { g.beginPath(); pts.forEach(([u, y], i) => { const [x, yy] = P3(...fn(u, y)); i ? g.lineTo(x, yy) : g.moveTo(x, yy); }); g.closePath(); };
      const FA = (u, y) => [KS / 2, y, KS / 2 - u], FB = (u, y) => [KS / 2 - u, y, KS / 2];
      const djup = (fn) => P3(...fn(KS / 2, KH / 2))[2];
      // marken under huset: kajplanen fyller allt från husets fot ner till kajkanten, så att inget syns under huset i perspektivet
      { const [cx0, cy0] = P3(KS / 2, 0, KS / 2), [lx, ly] = P3(-KS / 2, 0, KS / 2), [rx, ry] = P3(KS / 2, 0, -KS / 2);
        const yL = ly + (ly - cy0) / (lx - cx0) * (0 - lx), yR = ry + (ry - cy0) / (rx - cx0) * (W - rx);
        const mg = g.createLinearGradient(0, Math.min(yL, yR), 0, b.hy); mg.addColorStop(0, natt ? '#0b1a29' : '#3a4e62'); mg.addColorStop(1, natt ? '#132638' : '#4a6076');
        g.fillStyle = mg; g.beginPath(); g.moveTo(0, yL); g.lineTo(cx0, cy0); g.lineTo(W, yR); g.lineTo(W, b.hy); g.lineTo(0, b.hy); g.closePath(); g.fill();
        // varmt ljus från bottenvåningen på trottoaren
        if (natt) { g.globalAlpha = .28; g.drawImage(PRICK_VARM, 0, cy0 - 8, W, b.hy - cy0 + 16); g.globalAlpha = 1; } }
      const ytor = [FA, FB].map((fn, fi) => ({ fn, fi, d: djup(fn) })).sort((a, c) => c.d - a.d);
      for (const { fn, fi } of ytor) {
        // stommen
        g.fillStyle = natt ? '#14202c' : '#3a4a5a'; yta(fn, [[0, 0], [KS, 0], [KS, KH], [0, KH]]); g.fill();
        const YTA_FN = fn;
        for (let v = 0; v < KV; v++) { const y0 = 1 + v * 4, y1 = y0 + 3.2;
          // rummen i 3D (användaren: "ser för 2d ut"): varje rum är en låda bakom glaset – bakvägg 3,4 in, golv, tak och glasväggar
          // mellan rummen; möblerna står 1,4 in och folket 2,1 in, så att allt förskjuts i perspektivet och rummen får djup
          const fnYta = YTA_FN, IN = (d) => (u, y) => { const q = fnYta(u, y); return fi === 0 ? [q[0] - d, q[1], q[2]] : [q[0], q[1], q[2] - d]; };
          const fn = IN(1.4), fnP = IN(2.1), fnB = IN(3.4);
          // rummen är olika (användaren: "gör kontoren olika … visa rum är nersläckta"): kontor, mötesrum, lounge eller släckt,
          // och ljuset varmt, vitt eller svalt – samma rum varje gång (hash på fasad, våning och fack)
          const hs = (c, k) => ((Math.sin(c * 12.9898 + v * 78.233 + fi * 37.719 + k * 4.581) * 43758.5453) % 1 + 1) % 1;
          const RUM = (c) => { const r1 = hs(c, 1), r2 = hs(c, 2); const sent = b.fas === 'natt'; return { slackt: sent ? r1 < .95 : natt ? r1 < .26 : r1 < .1, typ: r2 < .58 ? 'kontor' : r2 < .76 ? 'mote' : r2 < .88 ? 'lounge' : 'oppet', ljus: hs(c, 3) < .55 ? 0 : hs(c, 3) < .82 ? 1 : 2, pers: sent ? (hs(c, 4) < .86 ? .05 : hs(c, 4)) : hs(c, 4) }; };
          const FARG = natt ? [['#d8b383', '#8a6a48'], ['#e4ded2', '#9a948a'], ['#c6d6e4', '#7d8fa0']] : [['#f6efe2', '#dccdb6'], ['#f7f6f1', '#dedbd2'], ['#eef3f7', '#d0dae3']];
          // klipp till fönsterbandet och rita varje rum som en låda
          g.save(); yta(fnYta, [[.2, y0], [KS - .2, y0], [KS - .2, y1], [.2, y1]]); g.clip();
          const kvad = (pts) => { g.beginPath(); pts.forEach((q, i) => { const [x, y] = P3(...q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
          for (let c = 0; c < KK; c++) { const R = RUM(c), u0 = c * 4, u1 = u0 + 4;
            const [f0, f1] = R.slackt ? (natt ? ['#1d2a38', '#121b26'] : ['#7d8d9b', '#5c6c7a']) : FARG[R.ljus];
            const [, ya] = P3(...fnB(u0, y1)), [, yb] = P3(...fnB(u0, y0)), ig = g.createLinearGradient(0, ya, 0, yb); ig.addColorStop(0, f0); ig.addColorStop(1, f1);
            // golvet och taket (golvet: mjuk matta / trä, taket ljust med en skugga mot fönstret)
            g.fillStyle = R.slackt ? (natt ? '#0e151d' : '#4f5d69') : natt ? (R.typ === 'lounge' ? '#6d5640' : '#5a4a3a') : (R.typ === 'lounge' ? '#b49a7a' : '#a8957c');
            kvad([fnYta(u0, y0), fnYta(u1, y0), fnB(u1, y0), fnB(u0, y0)]); g.fill();
            g.fillStyle = R.slackt ? (natt ? '#18222d' : '#8796a3') : natt ? '#e9dcc4' : '#fbfaf6'; kvad([fnYta(u0, y1), fnYta(u1, y1), fnB(u1, y1), fnB(u0, y1)]); g.fill();
            // bakväggen
            g.fillStyle = ig; kvad([fnB(u0, y0), fnB(u1, y0), fnB(u1, y1), fnB(u0, y1)]); g.fill();
            // sidoväggarna: mattare, i rummets ljus
            g.fillStyle = R.slackt ? (natt ? '#141d27' : '#6a7a88') : f1; g.globalAlpha = .85;
            kvad([fnYta(u0, y0), fnB(u0, y0), fnB(u0, y1), fnYta(u0, y1)]); g.fill(); kvad([fnYta(u1, y0), fnB(u1, y0), fnB(u1, y1), fnYta(u1, y1)]); g.fill(); g.globalAlpha = 1;
            // kanterna där vägg möter golv/tak – mörka linjer som ger lådan form
            g.strokeStyle = 'rgba(0, 0, 0, .22)'; g.lineWidth = .6; kvad([fnB(u0, y0), fnB(u1, y0), fnB(u1, y1), fnB(u0, y1)]); g.stroke();
            // golvets reflex av taklamporna i tända rum
            if (!R.slackt && natt) { const [rx, ry] = P3(...fnP(u0 + 2, y0)); g.globalAlpha = .25; g.drawImage(PRICK_VARM, rx - 14, ry - 3, 28, 6); g.globalAlpha = 1; } }
          // taklampor (linjärarmaturer) och bakväggen: ljusare panel med en tavla eller hylla här och där (användaren: "fönster mer verkligt")
          for (let c = 0; c < KK; c++) { const u = c * 4 + 2, hh = ((c * 7 + v * 13 + fi * 5) % 11); if (RUM(c).slackt) continue;
            const [lx, ly] = P3(...fn(u - 1, y1 - .12)), [lx2] = P3(...fn(u + 1, y1 - .12)); g.fillStyle = natt ? 'rgba(255,252,238,.95)' : 'rgba(255,255,255,.75)'; g.fillRect(Math.min(lx, lx2), ly, Math.abs(lx2 - lx), 1.2);
            g.globalAlpha = natt ? .35 : .22; g.drawImage(PRICK_VARM, Math.min(lx, lx2) - 4, ly - 2, Math.abs(lx2 - lx) + 8, 9); g.globalAlpha = 1;
            const m = sk * f / P3(...fn(u, y0))[2];
            if (hh < 3) { const [tx, ty] = P3(...fnB(u - 1.1 + hh * .3, y0 + 2.3)), [tx2] = P3(...fnB(u - .2 + hh * .3, y0 + 2.3)); g.fillStyle = 'rgba(40, 30, 24, .55)'; g.fillRect(Math.min(tx, tx2) - .5, ty - .62 * m - .5, Math.abs(tx2 - tx) + 1, .62 * m + 1);
              g.fillStyle = ['#2f6f9e', '#c98d4b', '#5c8f6a'][hh]; g.fillRect(Math.min(tx, tx2), ty - .62 * m, Math.abs(tx2 - tx), .62 * m); }
            else if (hh === 5) { const [hx, hy] = P3(...fnB(u - 1.4, y0 + 2)), [hx2] = P3(...fnB(u - .2, y0 + 2)); g.fillStyle = 'rgba(70, 52, 36, .7)'; g.fillRect(Math.min(hx, hx2), hy, Math.abs(hx2 - hx), Math.max(1, .07 * m));
              for (let k = 0; k < 5; k++) { g.fillStyle = ['#7a2f2a', '#2d4f75', '#c9a45a', '#3f6b4f', '#e6e0d2'][k]; const bx = Math.min(hx, hx2) + k * Math.abs(hx2 - hx) / 5.5; g.fillRect(bx, hy - .32 * m, Math.abs(hx2 - hx) / 7, .32 * m); } } }
          // människorna
          // människorna (användaren: "bättre animeringar"): de som går stannar vid ett skrivbord en stund och går vidare – mjuk start och
          // inbromsning, steg och gungning bara medan de rör sig; de som sitter skriver, lutar sig och reser sig ibland.
          for (const p of b.kontorG.folk) { if (p.f !== fi || p.v !== v) continue; let u, gar = 0, rikt = 1, star = 0;
            // gående: lugn promenadtakt (1 enhet/s) mellan det egna skrivbordet och ett i närheten – fram, stanna, tillbaka, stanna
            if (p.gar) { const h = (n) => ((Math.sin(n * 12.9898 + p.ph * 78.233) * 43758.5453) % 1 + 1) % 1;
              const hem = 3 + h(1) * (KS - 6), d = (5 + h(2) * 9) * (hem > KS / 2 ? -1 : 1), gang = Math.abs(d) / 1.0, vila = 4 + h(3) * 5, T = 2 * (gang + vila), q = ((t + p.ph * 10) % T + T) % T;
              const ee = (x) => x * x * (3 - 2 * x);
              if (q < gang) { const x = q / gang; u = hem + d * ee(x); gar = Math.min(1, Math.sin(Math.PI * x) * 2); rikt = Math.sign(d); }
              else if (q < gang + vila) u = hem + d;
              else if (q < 2 * gang + vila) { const x = (q - gang - vila) / gang; u = hem + d * (1 - ee(x)); gar = Math.min(1, Math.sin(Math.PI * x) * 2); rikt = -Math.sign(d); }
              else u = hem; }
            else { u = p.u + .35; const cy = (t * .03 + p.ph) % 1; star = cy > .94 ? Math.sin((cy - .94) / .06 * Math.PI) : 0; }
            { const Rp = RUM(Math.max(0, Math.min(KK - 1, Math.floor(u / 4)))); if (Rp.slackt || (!p.gar && Rp.typ === 'lounge')) continue; }
            const [px, py, pz] = P3(...fnP(u, y0)), m = sk * f / pz;
            const skjorta = p.farg < .3 ? '#7fa8cf' : p.farg < .55 ? '#3e6189' : p.farg < .8 ? '#5b6672' : '#a3876c', byxa = p.farg < .5 ? '#1f2a36' : '#3a3f47';
            const hud = p.farg < .5 ? '#e3b896' : '#b9845e', har = p.farg < .3 ? '#3a2a1e' : p.farg < .6 ? '#8a6a44' : '#1d1d22';
            if (p.gar) { const fas = t * 5.2 + p.ph * 10, st = Math.sin(fas) * .18 * m * gar, gung = Math.abs(Math.cos(fas)) * .035 * m * gar;
              // ben (byxor) som går i otakt, skor
              g.fillStyle = byxa; g.fillRect(px - .14 * m + st, py - .82 * m, .12 * m, .82 * m); g.fillRect(px + .02 * m - st, py - .82 * m, .12 * m, .82 * m);
              g.fillStyle = '#111'; g.fillRect(px - .16 * m + st, py - .06 * m, .17 * m, .06 * m); g.fillRect(px - .01 * m - st, py - .06 * m, .17 * m, .06 * m);
              // bål (skjorta) med axlar, armar som pendlar
              g.fillStyle = skjorta; g.beginPath(); g.roundRect ? g.roundRect(px - .21 * m, py - 1.5 * m - gung, .42 * m, .72 * m, .09 * m) : g.rect(px - .21 * m, py - 1.5 * m - gung, .42 * m, .72 * m); g.fill();
              g.fillRect(px - .27 * m - st * .6, py - 1.42 * m - gung, .07 * m, .5 * m); g.fillRect(px + .2 * m + st * .6, py - 1.42 * m - gung, .07 * m, .5 * m);
              g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(px - .21 * m, py - .86 * m - gung, .42 * m, .08 * m);
              // huvud med hår
              g.fillStyle = hud; g.beginPath(); g.arc(px, py - 1.68 * m - gung, .14 * m, 0, 7); g.fill();
              g.fillStyle = har; g.beginPath(); g.arc(px - rikt * .02 * m, py - 1.73 * m - gung, .145 * m, Math.PI * 1.05, Math.PI * 1.95); g.fill(); }
            else { const lyft = star * .4 * m, skriv = Math.sin(t * 9 + p.ph) * .012 * m * (1 - star);
              // kontorsstolen bakom: rygg och sits
              g.fillStyle = '#1b2026'; g.beginPath(); g.roundRect ? g.roundRect(px - .2 * m, py - 1.32 * m, .4 * m, .5 * m, .08 * m) : g.rect(px - .2 * m, py - 1.32 * m, .4 * m, .5 * m); g.fill();
              g.fillRect(px - .24 * m, py - .78 * m, .48 * m, .08 * m); g.fillRect(px - .02 * m, py - .7 * m, .04 * m, .45 * m);
              // personen i stolen
              g.fillStyle = skjorta; g.beginPath(); g.roundRect ? g.roundRect(px - .19 * m, py - 1.28 * m - lyft, .38 * m, .52 * m + lyft * .5, .08 * m) : g.rect(px - .19 * m, py - 1.28 * m - lyft, .38 * m, .52 * m); g.fill();
              g.fillRect(px - .27 * m, py - 1.12 * m - lyft, .32 * m, .07 * m);
              g.fillStyle = hud; g.beginPath(); g.arc(px + skriv, py - 1.42 * m - lyft, .13 * m, 0, 7); g.fill();
              g.fillStyle = har; g.beginPath(); g.arc(px + skriv, py - 1.46 * m - lyft, .135 * m, Math.PI, 0); g.fill(); } }
          // skrivborden ovanpå de som sitter: skiva i ljus ek med kant, ben i stål, skärm med svart ram, fot och lysande bild,
          // tangentbord, bordslampa eller kaffekopp, växt i krukan vid vartannat fönster och persienner som är nere en bit här och där
          for (let c = 0; c < KK; c++) { const u = c * 4 + 2, hh = ((c * 5 + v * 11 + fi * 3) % 9), [, , z] = P3(...fn(u, y0)), m = sk * f / z;
            const R = RUM(c), lfarg = natt ? (R.slackt ? .35 : 1) : 1;
            if (R.typ === 'mote' || R.typ === 'lounge') { g.globalAlpha = lfarg;
              if (R.typ === 'mote') { // mötesrum: långt bord, stolar runt, skärm på väggen
                const [w0x, w0y] = P3(...fn(u - .8, y0 + 2.5)), [w1x] = P3(...fn(u + .8, y0 + 2.5)); g.fillStyle = '#14191f'; g.fillRect(Math.min(w0x, w1x), w0y - .55 * m, Math.abs(w1x - w0x), .55 * m);
                if (!R.slackt) { g.fillStyle = natt ? '#6fb8f0' : '#5a8db8'; g.fillRect(Math.min(w0x, w1x) + 1, w0y - .55 * m + 1, Math.abs(w1x - w0x) - 2, .55 * m - 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(Math.min(w0x, w1x) + 3, w0y - .4 * m, Math.abs(w1x - w0x) * .4, Math.max(.6, .05 * m)); }
                for (const q of [-1.3, -.45, .45, 1.3]) { const [cx3, cy3] = P3(...fn(u + q, y0)); g.fillStyle = '#2a3038'; g.fillRect(cx3 - .17 * m, cy3 - 1.05 * m, .34 * m, .45 * m); }
                if (!R.slackt && b.fas !== 'natt') [-1.3, -.45, .45, 1.3].forEach((q, j) => { if (hs(c, 30 + j) < .25) return; const [cx3, cy3] = P3(...fn(u + q, y0)), nick = Math.sin(t * (1.3 + j * .4) + c + j) * .03 * m, hud = hs(c, 40 + j) < .5 ? '#e3b896' : '#b9845e';
                  g.fillStyle = ['#3e6189', '#e9eef4', '#5b6672', '#a3876c'][j]; g.beginPath(); g.roundRect ? g.roundRect(cx3 - .19 * m, cy3 - 1.28 * m, .38 * m, .55 * m, .08 * m) : g.rect(cx3 - .19 * m, cy3 - 1.28 * m, .38 * m, .55 * m); g.fill();
                  g.fillStyle = hud; g.beginPath(); g.arc(cx3 + nick, cy3 - 1.42 * m, .13 * m, 0, 7); g.fill(); g.fillStyle = hs(c, 50 + j) < .4 ? '#3a2a1e' : hs(c, 50 + j) < .7 ? '#8a6a44' : '#1d1d22'; g.beginPath(); g.arc(cx3 + nick, cy3 - 1.46 * m, .135 * m, Math.PI, 0); g.fill(); });
                const [t0x, t0y] = P3(...fn(u - 1.7, y0 + .72)), [t1x, t1y] = P3(...fn(u + 1.7, y0 + .72)), tj2 = Math.max(1, .08 * m);
                g.fillStyle = natt ? '#f2efe8' : '#dcdad4'; g.beginPath(); g.moveTo(t0x, t0y - tj2); g.lineTo(t1x, t1y - tj2); g.lineTo(t1x, t1y); g.lineTo(t0x, t0y); g.closePath(); g.fill();
                g.fillStyle = '#5a6068'; g.fillRect(Math.min(t0x, t1x) + Math.abs(t1x - t0x) * .48, Math.min(t0y, t1y), Math.max(1, .1 * m), .72 * m); }
              else { // lounge: soffa, golvlampa, växt och ett litet bord
                const [s0x, s0y] = P3(...fn(u - 1.4, y0)), [s1x, s1y] = P3(...fn(u + .6, y0)), col = ['#2f5f8a', '#8a5a3c', '#4f6f5a'][Math.floor(hs(c, 5) * 3)];
                g.fillStyle = col; g.beginPath(); g.moveTo(s0x, s0y - .75 * m); g.lineTo(s1x, s1y - .75 * m); g.lineTo(s1x, s1y - .1 * m); g.lineTo(s0x, s0y - .1 * m); g.closePath(); g.fill();
                g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(s0x, s0y - .42 * m); g.lineTo(s1x, s1y - .42 * m); g.lineTo(s1x, s1y - .1 * m); g.lineTo(s0x, s0y - .1 * m); g.closePath(); g.fill();
                const [lx3, ly3] = P3(...fn(u + 1.3, y0)); g.strokeStyle = '#2a2f35'; g.lineWidth = Math.max(.7, .04 * m); g.beginPath(); g.moveTo(lx3, ly3); g.lineTo(lx3, ly3 - 1.7 * m); g.stroke();
                g.fillStyle = natt && !R.slackt ? '#ffe7b8' : '#d9d2c4'; g.beginPath(); g.moveTo(lx3 - .2 * m, ly3 - 1.7 * m); g.lineTo(lx3 + .2 * m, ly3 - 1.7 * m); g.lineTo(lx3 + .14 * m, ly3 - 2 * m); g.lineTo(lx3 - .14 * m, ly3 - 2 * m); g.closePath(); g.fill();
                if (natt && !R.slackt) { g.globalAlpha = .8; g.drawImage(PRICK_VARM, lx3 - m, ly3 - 2.6 * m, 2 * m, 1.6 * m); g.globalAlpha = lfarg; }
                const [px2, py2] = P3(...fn(u + 1.8, y0)); g.fillStyle = '#e9e4da'; g.fillRect(px2 - .18 * m, py2 - .4 * m, .36 * m, .4 * m);
                g.fillStyle = '#3f6f45'; for (let k = 0; k < 6; k++) { const vv = (k - 2.5) * .35 + Math.sin(t * .8 + c + k) * .03; g.beginPath(); g.ellipse(px2 + Math.sin(vv) * .35 * m, py2 - .45 * m - Math.cos(vv) * .4 * m, .11 * m, .32 * m, vv, 0, 7); g.fill(); } }
              g.globalAlpha = 1; }
            else { g.globalAlpha = R.slackt ? .4 : 1;
            const [a0x, a0y] = P3(...fn(u - 1.35, y0 + .74)), [a1x, a1y] = P3(...fn(u + 1.35, y0 + .74)), tj = Math.max(1, .09 * m);
            // ben
            g.fillStyle = natt ? '#5d6670' : '#4a5560'; for (const q of [-1.2, 1.2]) { const [bx, by] = P3(...fn(u + q, y0)); g.fillRect(bx - .5, by - .74 * m, Math.max(1, .05 * m), .74 * m); }
            // skivan: ovansida (ljus) och framkant (mörkare)
            g.fillStyle = natt ? '#e8d2ae' : '#cdbba0'; g.beginPath(); g.moveTo(a0x, a0y - tj * .7); g.lineTo(a1x, a1y - tj * .7); g.lineTo(a1x, a1y); g.lineTo(a0x, a0y); g.closePath(); g.fill();
            g.fillStyle = natt ? '#9c7a52' : '#8f7a60'; g.beginPath(); g.moveTo(a0x, a0y); g.lineTo(a1x, a1y); g.lineTo(a1x, a1y + tj); g.lineTo(a0x, a0y + tj); g.closePath(); g.fill();
            // skärmen: fot, ram och bild
            const [sx, sy] = P3(...fn(u + .5, y0 + .74)), sw = Math.max(2.4, .78 * m), sh = Math.max(1.6, .5 * m);
            g.fillStyle = '#20262d'; g.fillRect(sx - Math.max(.5, .04 * m), sy - tj * .7 - .2 * m, Math.max(1, .08 * m), .2 * m); g.fillRect(sx - .14 * m, sy - tj * .7 - .03 * m, .28 * m, Math.max(.8, .04 * m));
            const sy0 = sy - tj * .7 - .2 * m - sh; g.fillStyle = '#15191e'; g.fillRect(sx - sw / 2, sy0, sw, sh);
            const ib = Math.max(.5, .04 * m), sg = g.createLinearGradient(0, sy0, 0, sy0 + sh); sg.addColorStop(0, R.slackt ? '#1a222c' : natt ? '#bfe6ff' : '#8fb6d6'); sg.addColorStop(1, R.slackt ? '#10161d' : natt ? '#5aaef0' : '#4f7ea6');
            g.fillStyle = sg; g.fillRect(sx - sw / 2 + ib, sy0 + ib, sw - ib * 2, sh - ib * 2);
            if (m > 9 && !R.slackt) { g.fillStyle = 'rgba(0, 60, 120, .55)'; g.fillRect(sx - sw / 2 + ib * 2.5, sy0 + ib * 2.5, (sw - ib * 5) * .6, Math.max(.6, sh * .1)); g.fillRect(sx - sw / 2 + ib * 2.5, sy0 + sh * .45, (sw - ib * 5) * .8, Math.max(.6, sh * .08)); }
            // tangentbord
            const [kx, ky] = P3(...fn(u + .45, y0 + .74)); g.fillStyle = natt ? 'rgba(60, 66, 74, .9)' : 'rgba(50, 56, 64, .8)'; g.fillRect(kx - .28 * m, ky - tj * .7 - Math.max(.6, .03 * m), .56 * m, Math.max(.6, .03 * m));
            // bordslampa (kväll: tänd) eller kopp
            if (hh % 3 === 0) { const [lx, ly] = P3(...fn(u - 1.05, y0 + .74)); g.strokeStyle = '#2a2f35'; g.lineWidth = Math.max(.7, .04 * m); g.beginPath(); g.moveTo(lx, ly - tj * .7); g.lineTo(lx + .1 * m, ly - .5 * m); g.lineTo(lx + .3 * m, ly - .55 * m); g.stroke();
              g.fillStyle = '#2a2f35'; g.beginPath(); g.arc(lx + .32 * m, ly - .52 * m, Math.max(.8, .09 * m), Math.PI, 0); g.fill();
              if (natt) { g.globalAlpha = .7; g.drawImage(PRICK_VARM, lx + .32 * m - .5 * m, ly - .5 * m, m, .5 * m); g.globalAlpha = 1; } }
            else if (hh % 3 === 1 && m > 7) { const [cx2, cy2] = P3(...fn(u - .7, y0 + .74)); g.fillStyle = '#f3f1ec'; g.fillRect(cx2 - .06 * m, cy2 - tj * .7 - .12 * m, .12 * m, .12 * m); }
            // växt i kruka vid fönstret
            if (hh === 4 || hh === 7) { const [px2, py2] = P3(...fn(u + 1.75, y0)); g.fillStyle = '#e9e4da'; g.fillRect(px2 - .16 * m, py2 - .36 * m, .32 * m, .36 * m);
              g.fillStyle = natt ? '#3f6f45' : '#3d6448'; for (let k = 0; k < 5; k++) { const vv = (k - 2) * .4 + Math.sin(t * .8 + c + k) * .03; g.beginPath(); g.ellipse(px2 + Math.sin(vv) * .28 * m, py2 - .36 * m - Math.cos(vv) * .3 * m, .1 * m, .26 * m, vv, 0, 7); g.fill(); } }
            // persienner, nere en bit i vart fjärde fönster
            g.globalAlpha = 1; }
            // persienner på olika höjd: en del uppdragna en bit, några helt nere (lyser igenom på kvällen), lamellerna tydliga
            if (R.pers < .36) { const sort = hs(c, 7), ned = R.pers < .1 ? 3.05 : R.pers < .2 ? 1.7 : .8, ljust = natt && !R.slackt, u0 = c * 4 + .1, u1 = c * 4 + 3.9;
              const [p0x, p0y] = P3(...fnYta(u0, y1)), [p1x, p1y] = P3(...fnYta(u1, y1)), kvp = (ua, ub, ya, yb) => { const [ax, ay] = P3(...fnYta(ua, ya)), [bx, by] = P3(...fnYta(ub, ya)), [cx4, cy4] = P3(...fnYta(ub, yb)), [dx4, dy4] = P3(...fnYta(ua, yb)); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx4, cy4); g.lineTo(dx4, dy4); g.closePath(); };
              // kassetten överst
              g.fillStyle = natt ? '#252c35' : '#c9d0d6'; kvp(u0, u1, y1, y1 - .14); g.fill();
              if (sort < .4) { // aluminiumpersienn: lameller med glipor, ljus ovankant och skugga under varje lamell
                const lam = .11; for (let yy = y1 - .14; yy > y1 - ned; yy -= lam) {
                  g.fillStyle = ljust ? 'rgba(238, 222, 190, .92)' : natt ? 'rgba(36, 43, 52, .97)' : 'rgba(226, 231, 236, .96)'; kvp(u0, u1, yy, yy - lam * .72); g.fill();
                  g.fillStyle = 'rgba(0, 0, 0, .14)'; kvp(u0, u1, yy - lam * .55, yy - lam * .72); g.fill(); }
                g.fillStyle = natt ? '#2a323b' : '#9aa6b1'; kvp(u0, u1, y1 - ned, y1 - ned - .08); g.fill();
                g.strokeStyle = 'rgba(60, 60, 60, .35)'; g.lineWidth = .4; for (const q of [.3, .7]) { const [sx2, sy2] = P3(...fnYta(u0 + (u1 - u0) * q, y1)), [, sy3] = P3(...fnYta(u0 + (u1 - u0) * q, y1 - ned)); g.beginPath(); g.moveTo(sx2, sy2); g.lineTo(sx2, sy3); g.stroke(); } }
              else if (sort < .7) { // vertikala lamellgardiner i tyg, lätt vridna med en glipa mellan
                const n = 9, bw = (u1 - u0) / n; for (let k = 0; k < n; k++) { const ua = u0 + k * bw + bw * .12, ub = ua + bw * .78;
                  g.fillStyle = ljust ? 'rgba(244, 232, 208, .9)' : natt ? 'rgba(32, 38, 47, .96)' : (k % 2 ? 'rgba(232, 230, 224, .95)' : 'rgba(218, 216, 210, .95)'); kvp(ua, ub, y1 - .14, y1 - Math.max(ned, 2.9)); g.fill();
                  g.fillStyle = 'rgba(0, 0, 0, .1)'; kvp(ub - bw * .18, ub, y1 - .14, y1 - Math.max(ned, 2.9)); g.fill(); } }
              else { // screen-rullgardin: halvgenomskinlig väv (rummet syns igenom) med bottenlist
                g.fillStyle = ljust ? 'rgba(70, 60, 48, .42)' : natt ? 'rgba(20, 26, 34, .55)' : 'rgba(58, 66, 76, .5)'; kvp(u0, u1, y1 - .14, y1 - ned); g.fill();
                g.strokeStyle = 'rgba(255, 255, 255, .06)'; g.lineWidth = .4; for (let k = 1; k < 8; k++) { const [vx, vy] = P3(...fnYta(u0 + k * .475, y1 - .14)), [, vy2] = P3(...fnYta(u0 + k * .475, y1 - ned)); g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx, vy2); g.stroke(); }
                g.fillStyle = natt ? '#1c232b' : '#5c6874'; kvp(u0, u1, y1 - ned, y1 - ned - .07); g.fill(); } }
            // glaset speglar: himlen och staden i överkanten, ett snett glanssvep per ruta, starkare framför släckta rum
            { const [g0x, g0y] = P3(...fnYta(c * 4 + .1, y1)), [g1x, g1y] = P3(...fnYta(c * 4 + 3.9, y1)), hg = 3.2 * m, st = R.slackt ? 1 : .55;
              const rg = g.createLinearGradient(0, Math.min(g0y, g1y), 0, Math.min(g0y, g1y) + hg); rg.addColorStop(0, natt ? `rgba(90, 120, 170, ${(b.fas === 'natt' ? .2 : .38) * st})` : `rgba(200, 225, 245, ${.28 * st})`); rg.addColorStop(.45, 'rgba(255,255,255,0)');
              g.fillStyle = rg; g.beginPath(); g.moveTo(g0x, g0y); g.lineTo(g1x, g1y); g.lineTo(g1x, g1y + hg); g.lineTo(g0x, g0y + hg); g.closePath(); g.fill();
              const ox = hs(c, 6), wx = g1x - g0x, sv = g.createLinearGradient(g0x + wx * (ox - .3), g0y, g0x + wx * (ox + .3), g0y + hg);
              sv.addColorStop(0, 'rgba(255,255,255,0)'); sv.addColorStop(.5, `rgba(255,255,255,${(natt ? .1 : .2) * (st + .3)})`); sv.addColorStop(.56, 'rgba(255,255,255,0)');
              g.fillStyle = sv; g.beginPath(); g.moveTo(g0x, g0y); g.lineTo(g1x, g1y); g.lineTo(g1x, g1y + hg); g.lineTo(g0x, g0y + hg); g.closePath(); g.fill();
              if (R.slackt && natt) { for (let k = 0; k < 4; k++) { const rx = g0x + wx * hs(c, 10 + k), ry = Math.min(g0y, g1y) + hg * (.35 + .5 * hs(c, 20 + k)); g.globalAlpha = .55; g.drawImage(k % 2 ? PRICK_VARM : PRICK_BLA, rx - 1.5, ry - 1.5, 3, 3); } g.globalAlpha = 1; } } }
          g.restore();
          // skärmarna lever: svagt skiftande sken på varje skärm
          if (natt) for (let c = 0; c < KK; c++) { if (RUM(c).slackt || RUM(c).typ !== 'kontor') continue; const fl = .5 + .5 * Math.sin(t * (.7 + (c % 5) * .23) + c * 1.7 + v * 2.3); if (fl < .55) continue;
            const [mx, my, mz] = P3(...fn(c * 4 + 2.5, y0 + 1.2)), ms = Math.max(1.4, sk * f * .45 / mz); g.globalAlpha = (fl - .55) * .9; g.drawImage(PRICK_BLA, mx - ms * 1.6, my - ms * 1.8, ms * 3.2, ms * 2.4); g.globalAlpha = 1; }
        }
        // posterna och bjälklagen (användaren: "skärpa och detaljer och linjer"): tunna mörka profiler med en ljus kant mot ljuset,
        // bjälklagen med upplyst ovankant och skuggad underkant, taket inne i varje våning något mörkare så att rummen får djup
        for (let v = 0; v < KV; v++) { const y1 = 1 + v * 4 + 3.2; g.fillStyle = natt ? 'rgba(60, 40, 20, .22)' : 'rgba(20, 35, 50, .18)'; yta(fn, [[.2, y1 - .55], [KS - .2, y1 - .55], [KS - .2, y1], [.2, y1]]); g.fill(); }
        // fasaden (användaren: "gör fasaden snyggare"): bröstningsband i anodiserad metall mellan våningarna (fogar i fackens takt,
        // ljus överkant, skugga ner på glaset), bjälklagens kanter som sticker ut, vertikala lameller som står ut från glaset med
        // en upplyst framkant, en sockel i sten och en takkrona med ljuslist – allt i perspektiv så att fasaden får djup
        const UT = (d) => (u, y) => { const q = fn(u, y); return fi === 0 ? [q[0] + d, q[1], q[2]] : [q[0], q[1], q[2] + d]; };
        const ut2 = UT(.28), ut5 = UT(.42), kv = (pts) => { g.beginPath(); pts.forEach((q, i) => { const [x, y] = P3(...q); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
        const linje = (q0, q1, farg, lw) => { const [x0, y0] = P3(...q0), [x1, y1] = P3(...q1); g.strokeStyle = farg; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
        const shs = (a, k) => ((Math.sin(a * 12.9898 + k * 4.581) * 43758.5453) % 1 + 1) % 1;
        const band = (ya, yb, f0, f1) => { const [, pa] = P3(...fn(0, yb)), [, pb] = P3(...fn(0, ya)), mg = g.createLinearGradient(0, pa, 0, pb); mg.addColorStop(0, f0); mg.addColorStop(1, f1);
          g.fillStyle = mg; kv([ut2(0, ya), ut2(KS, ya), ut2(KS, yb), ut2(0, yb)]); g.fill();
          // överkantens ljus och underkantens skuggfog
          linje(ut2(0, yb), ut2(KS, yb), natt ? 'rgba(190, 220, 255, .45)' : 'rgba(255, 255, 255, .7)', .8); linje(ut2(0, ya), ut2(KS, ya), 'rgba(0, 6, 14, .55)', .9);
          // fogar i fackens takt
          for (let c = 1; c < KK; c++) linje(ut2(c * 4, ya), ut2(c * 4, yb), 'rgba(0, 0, 0, .18)', .5);
          // kanten (bjälklagets framsida sedd uppifrån/underifrån)
          g.fillStyle = natt ? '#2a3846' : '#6d8093'; kv([fn(0, yb), fn(KS, yb), ut2(KS, yb), ut2(0, yb)]); g.fill();
          g.fillStyle = natt ? '#0a1119' : '#2a3846'; kv([fn(0, ya), fn(KS, ya), ut2(KS, ya), ut2(0, ya)]); g.fill();
          // snö på listen (användaren: "snygga snödetaljer"): en tunn vit kant med små drivor, ljusare mot hörnet
          if (yb < KH - 1) { const sn = natt ? 'rgba(200, 220, 245, .78)' : 'rgba(255, 255, 255, .92)'; linje(fn(0, yb + .12), ut2(KS, yb + .12), 'rgba(0,0,0,0)', 0);
            g.fillStyle = sn; kv([fn(0, yb), fn(KS, yb), ut2(KS, yb + .06), ut2(0, yb + .06)]); g.fill(); kv([ut2(0, yb), ut2(KS, yb), ut2(KS, yb + .16), ut2(0, yb + .16)]); g.fill();
            for (let c = 0; c < KK; c++) { const d = shs(c * 7 + Math.round(yb), 61); if (d < .5) continue; const ua = c * 4 + d * 2, [ax, ay] = P3(...ut2(ua, yb + .12)), [bx] = P3(...ut2(ua + 1.4 + d, yb + .12));
              g.beginPath(); g.ellipse((ax + bx) / 2, ay, Math.abs(bx - ax) / 2, Math.max(.6, Math.abs(bx - ax) * .12), 0, Math.PI, 0); g.fill(); } } };
        const MET = natt ? ['#1a2531', '#2b3947'] : ['#4d6073', '#6b7f92'];
        // skugga från banden ner på glaset
        for (let v = 0; v < KV; v++) { const y1 = 1 + v * 4 + 3.2, [, sa] = P3(...fn(0, y1)), [, sb] = P3(...fn(0, y1 - .5)), sg2 = g.createLinearGradient(0, sa, 0, sb);
          sg2.addColorStop(0, 'rgba(0, 8, 16, .35)'); sg2.addColorStop(1, 'rgba(0, 8, 16, 0)'); g.fillStyle = sg2; yta(fn, [[.2, y1 - .5], [KS - .2, y1 - .5], [KS - .2, y1], [.2, y1]]); g.fill(); }
        for (let v = 0; v < KV - 1; v++) { const y1 = 1 + v * 4 + 3.2; band(y1, y1 + .8, MET[0], MET[1]); }
        // sockeln i ljus sten med fogar
        band(0, 1, natt ? '#2c3744' : '#8e9aa5', natt ? '#3a4654' : '#a9b4be');
        // takkronan: högre band, en utskjutande list och en ljuslist som andas på kvällen
        const yk = 1 + (KV - 1) * 4 + 3.2; band(yk, KH, MET[0], MET[1]);
        g.fillStyle = natt ? '#33424f' : '#7d90a2'; kv([ut2(0, KH), ut2(KS, KH), ut5(KS, KH), ut5(0, KH)]); g.fill();
        g.fillStyle = natt ? '#0d151e' : '#3a4a5a'; kv([ut5(0, KH - .35), ut5(KS, KH - .35), ut5(KS, KH), ut5(0, KH)]); g.fill();
        { // snötäcket på taket: mjuk vit kant som buktar över listen, istappar här och där
          const sv = natt ? ['#d7e4f3', '#9fb6d0'] : ['#ffffff', '#d6e4f1'], [, ta] = P3(...ut5(0, KH + .5)), [, tb] = P3(...ut5(0, KH - .2)), sg = g.createLinearGradient(0, ta, 0, tb); sg.addColorStop(0, sv[0]); sg.addColorStop(1, sv[1]);
          // ett sammanhängande snötäcke: ojämn mjuk ovansida, rundad kant som hänger över listen, blå skugga under, ljus ovankant och glitter
          const N = 60, ov = (u) => KH + .55 + .32 * Math.sin(u * .7 + fi * 2) * Math.sin(u * .23 + 1) + .18 * Math.sin(u * 1.9 + fi), un = (u) => KH - .2 - .22 * Math.max(0, Math.sin(u * .9 + fi * 3)) ** 3;
          const topp = [], bott = []; for (let i = 0; i <= N; i++) { const u = KS * i / N; topp.push(P3(...ut5(u, ov(u)))); bott.push(P3(...ut5(u, un(u)))); }
          g.fillStyle = sg; kv([fn(0, KH), fn(KS, KH), ut5(KS, KH + .3), ut5(0, KH + .3)]); g.fill(); // ovanpå taket bakåt
          g.beginPath(); topp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = N; i >= 0; i--) g.lineTo(bott[i][0], bott[i][1]); g.closePath(); g.fill();
          // skuggan i underkanten (rundningen)
          g.beginPath(); bott.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = N; i >= 0; i--) g.lineTo(bott[i][0], bott[i][1] - 1.6); g.closePath();
          g.fillStyle = natt ? 'rgba(70, 100, 150, .55)' : 'rgba(120, 160, 205, .5)'; g.fill();
          // ljus ovankant
          g.strokeStyle = natt ? 'rgba(235, 244, 255, .9)' : '#ffffff'; g.lineWidth = .8; g.beginPath(); topp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
          // glitter i snön
          for (let i = 0; i < 26; i++) { const k = shs(i + fi * 40, 91), [x, y] = topp[Math.floor(k * N)], gli = Math.max(0, Math.sin(t * 2.2 + i * 2.7)) ** 10;
            if (gli > .05) { g.globalAlpha = gli; g.drawImage(PRICK_VIT, x - 3, y + 1 - 3, 6, 6); g.globalAlpha = 1; } }
          b.jul = b.jul || [];
          if (!b.jul[fi]) { const L = []; for (let c = 0; c < KK; c++) for (let q = 0; q <= 4; q++) { const u = c * 4 + q, [x, y] = P3(...ut5(u, KH - .55 - Math.sin(Math.PI * q / 4) * .55)); L.push({ x, y, u, kant: q === 0 || q === 4 }); } b.jul[fi] = L; }
          for (let c = 0; c < KK * 2; c++) { const d = shs(c + fi * 30, 81); if (d < .55) continue; const uu = c * 2 + d * 1.6, [ix, iy] = P3(...ut5(uu, un(uu))), il = 1.5 + (d - .55) * 9;
            const ig = g.createLinearGradient(0, iy, 0, iy + il); ig.addColorStop(0, natt ? 'rgba(210, 228, 250, .85)' : 'rgba(255,255,255,.95)'); ig.addColorStop(1, 'rgba(200, 225, 255, .1)');
            g.fillStyle = ig; g.beginPath(); g.moveTo(ix - .7, iy); g.lineTo(ix + .7, iy); g.lineTo(ix, iy + il); g.closePath(); g.fill(); } }
        { const la = natt ? .55 + .2 * Math.sin(t * .8) : .25; linje(ut2(0, yk + .55), ut2(KS, yk + .55), `rgba(${natt ? '120, 200, 255' : '255, 255, 255'}, ${la})`, 1.3);
          if (natt) { g.globalAlpha = .12 + .06 * Math.sin(t * .8); linje(ut2(0, yk + .55), ut2(KS, yk + .55), 'rgba(120, 200, 255, 1)', 5); g.globalAlpha = 1; } }
        // lamellerna: tunna fenor som står ut från glaset, sida + upplyst framkant
        for (let c = 0; c <= KK; c++) { const u = c * 4, yt = KH - .35, [, , zz] = P3(...fn(u, 1)), lw = Math.max(.8, Math.min(2.4, sk * f * .14 / zz));
          g.fillStyle = natt ? '#1a2531' : '#3d4d5c'; kv([fn(u, 0), ut5(u, 0), ut5(u, yt), fn(u, yt)]); g.fill();
          const sid = g.createLinearGradient(...P3(...fn(u, 0)).slice(0, 2), ...P3(...ut5(u, 0)).slice(0, 2)); sid.addColorStop(0, 'rgba(0,0,0,.3)'); sid.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = sid; kv([fn(u, 0), ut5(u, 0), ut5(u, yt), fn(u, yt)]); g.fill();
          linje(ut5(u, 0), ut5(u, yt), natt ? '#1c2733' : '#556779', lw); linje(ut5(u, 0), ut5(u, yt), natt ? 'rgba(170, 210, 250, .4)' : 'rgba(255, 255, 255, .65)', .6); }
        // glasets spegling, svepande sakta
        const [gx0] = P3(...fn(0, 0)), [gx1] = P3(...fn(KS, 0)), sw = (t * .05 + fi * .5) % 1.4 - .2, gl = g.createLinearGradient(gx0, 0, gx1, 0);
        gl.addColorStop(Math.max(0, Math.min(1, sw - .15)), 'rgba(255,255,255,0)'); gl.addColorStop(Math.max(0, Math.min(1, sw)), `rgba(255,255,255,${natt ? .1 : .2})`); gl.addColorStop(Math.max(0, Math.min(1, sw + .15)), 'rgba(255,255,255,0)');
        g.fillStyle = gl; yta(fn, [[0, 1], [KS, 1], [KS, KH - 3], [0, KH - 3]]); g.fill();
        // djupet (användaren: "bättre djupkänsla i hela"): fasaden bort från ljuset är mörkare, de bortre delarna tonas in i luften
        // (luftperspektiv mot himlens färg), mjuk skugga mot marken och vid hörnet där fasaderna möts
        { const [nx, ny2] = P3(...fn(0, KH / 2)), [fx, fy] = P3(...fn(KS, KH / 2)), hela = [[0, 0], [KS, 0], [KS, KH], [0, KH]];
          if (fi === 1) { g.fillStyle = natt ? 'rgba(4, 10, 22, .28)' : b.fas === 'morgon' ? 'rgba(60, 50, 90, .26)' : 'rgba(20, 35, 55, .22)'; yta(fn, hela); g.fill(); }
          if (fi === 0 && b.fas === 'morgon') { const [, ty] = P3(...fn(0, KH)), [, by] = P3(...fn(0, 0)), gl2 = g.createLinearGradient(0, ty, 0, by); gl2.addColorStop(0, 'rgba(255, 196, 120, .34)'); gl2.addColorStop(1, 'rgba(255, 170, 120, .12)');
            g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = gl2; yta(fn, hela); g.fill(); g.restore(); g.fillStyle = 'rgba(255, 190, 120, .1)'; yta(fn, hela); g.fill(); }
          const lp = g.createLinearGradient(nx, ny2, fx, fy); lp.addColorStop(0, 'rgba(0,0,0,0)'); lp.addColorStop(.35, natt ? 'rgba(18, 32, 70, 0)' : 'rgba(170, 195, 220, 0)');
          lp.addColorStop(1, natt ? 'rgba(18, 32, 70, .55)' : 'rgba(170, 195, 220, .5)'); g.fillStyle = lp; yta(fn, hela); g.fill();
          const hk = g.createLinearGradient(nx, ny2, nx + (fx - nx) * .08, ny2 + (fy - ny2) * .08); hk.addColorStop(0, 'rgba(0, 6, 14, .32)'); hk.addColorStop(1, 'rgba(0, 6, 14, 0)'); g.fillStyle = hk; yta(fn, hela); g.fill();
          const [, gy0] = P3(...fn(0, 0)), [, gy1] = P3(...fn(0, 4)), mk = g.createLinearGradient(0, gy0, 0, gy1); mk.addColorStop(0, 'rgba(0, 6, 14, .45)'); mk.addColorStop(1, 'rgba(0, 6, 14, 0)'); g.fillStyle = mk; yta(fn, [[0, 0], [KS, 0], [KS, 4], [0, 4]]); g.fill(); }
        // inget ordmärke på fasaden – hjälten har redan loggan (användaren: "blir dubbelt")
      }
      // hörnets kant
      const [hx0, hy0] = P3(KS / 2, 0, KS / 2), [hx1, hy1] = P3(KS / 2, KH, KS / 2); g.strokeStyle = natt ? '#0c151f' : '#24313e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(hx0, hy0); g.lineTo(hx1, hy1); g.stroke(); g.strokeStyle = natt ? 'rgba(180, 215, 250, .55)' : 'rgba(255,255,255,.7)'; g.lineWidth = .8; g.beginPath(); g.moveTo(hx0 + .4, hy0); g.lineTo(hx1 + .4, hy1); g.stroke();
      if (natt) { g.globalAlpha = .35; g.drawImage(PRICK_VARM, W / 2 - 120, b.hy - 12, 240, 28); g.globalAlpha = 1; }
      ritaSkylt(g, b, t, P3);
    }
    // Neonskylten på taket: Handelsbankens ordmärke som neonbokstäver på en skena i stål, buren av två stolpar med snedstag
    // ner till taket. Tänds med ett flimmer när man kommer in (som lysrör som startar) och andas sedan svagt. Hjältens enda logga.
    let neon = null;
    function neonDuk(w, k) {
      if (!HB_ORD.complete || !HB_ORD.naturalWidth) return null;
      if (neon && neon.w === w && neon.k === k) return neon;
      const h = w * 40 / 374, pad = Math.round(h * 1.6), c = duk(Math.round((w + pad * 2) * k), Math.round((h + pad * 2) * k)), x = c.getContext('2d');
      x.scale(k, k);
      const tint = (farg) => { const t = duk(Math.round(w * k), Math.round(h * k)), tx = t.getContext('2d'); tx.drawImage(HB_ORD, 0, 0, w * k, h * k); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = farg; tx.fillRect(0, 0, w * k, h * k); return t; };
      const bla = tint('#8fd2ff'), kar = tint('#ffffff'), slack = tint('#1a2633'); // vitare (användaren: "mer vit, större, lyser starkare")
      // kanalbokstäver: plåtens sidor (vi ser dem underifrån) som mörka lager under fronten
      const djupL = (c) => { for (let i = 4; i >= 1; i--) c.drawImage(slack, pad, pad + i * .55, w, h); };
      // glöden: tät och mättad nära röret, svag längre ut – inget dimmigt moln
      djupL(x);
      for (const [blur, a, f] of [[h * 1.0, .22, '60, 173, 255'], [h * .42, .4, '90, 180, 255'], [h * .14, .5, '160, 215, 255']]) { x.save(); x.shadowColor = `rgba(${f}, ${a})`; x.shadowBlur = blur * k; x.drawImage(kar, pad, pad, w, h); x.restore(); }
      // röret: blå kant och vit kärna
      x.drawImage(bla, pad, pad, w, h); x.drawImage(kar, pad + w * .002, pad + h * .03, w * .996, h * .94);
      const av = duk(Math.round((w + pad * 2) * k), Math.round((h + pad * 2) * k)), ax = av.getContext('2d'); ax.scale(k, k); djupL(ax); ax.drawImage(slack, pad, pad, w, h);
      neon = { w, k, h, pad, pa: c, av, kar, svep: duk(Math.round(w * k), Math.round(h * k)) };
      return neon;
    }
    function ritaSkylt(g, b, t, P3) {
      const KHt = KH, [tx, ty] = P3(KS / 2, KHt, KS / 2), W = b.W, w = Math.round(Math.min(W * .7, 296)), n = neonDuk(w, b.k);
      if (b.fodd == null) b.fodd = t;
      const dt = lugn ? 99 : t - b.fodd;
      const h = w * 40 / 374, by = Math.round(ty - 12), sx = Math.round(tx - w / 2), sy = by - h;
      // första skärmen (.hbo) lägger staden så att skylten står mellan ringarna och bågen på alla skärmhöjder (hbrena.css 04)
      const mittY = Math.round(by - h / 2); if (b.mittY !== mittY) { b.mittY = mittY; cv.closest('.hbo')?.style.setProperty('--skylt-y', `${mittY}px`); }
      // fästet: en slät skena (kanal) i mörk lackerad plåt under bokstäverna och två smala stolpar ner till taket – stilrent, som bankens takskyltar
      const mork = b.natt ? '#0f1b28' : '#26333f', kant = b.natt ? 'rgba(170, 215, 255, .5)' : 'rgba(255,255,255,.55)';
      const gx0 = sx + 2, gx1 = sx + w - 2, gy0 = by + 1, gy1 = by + 6;
      for (const fx of [sx + w * .22, sx + w * .78]) { const yb = P3(KS / 2 - (fx < tx ? 1 : 0) * 13, KHt, KS / 2 - (fx < tx ? 0 : 1) * 13)[1];
        g.fillStyle = mork; g.fillRect(fx - 1.3, gy1, 2.6, Math.max(0, yb - gy1)); g.fillStyle = b.natt ? 'rgba(120, 170, 220, .35)' : 'rgba(255,255,255,.35)'; g.fillRect(fx - 1.3, gy1, .8, Math.max(0, yb - gy1)); }
      const rg = g.createLinearGradient(0, gy0, 0, gy1); rg.addColorStop(0, b.natt ? '#22364b' : '#4a5d70'); rg.addColorStop(1, mork);
      g.fillStyle = rg; g.beginPath(); g.roundRect ? g.roundRect(gx0, gy0, gx1 - gx0, gy1 - gy0, 1.5) : g.rect(gx0, gy0, gx1 - gx0, gy1 - gy0); g.fill();
      g.fillStyle = kant; g.fillRect(gx0 + 1, gy0, gx1 - gx0 - 2, .8);
      if (!n) return;
      // tändningen: släckt, flimmer, på – och sedan andas den svagt
      let pa = 0;
      if (dt > 2.2) { pa = .92 + .08 * Math.sin(t * 1.3); if (!lugn && (t % 23) > 22.6) pa *= (Math.floor(t * 30) % 3 ? 1 : .55); } // andas, och ett kort surr ibland
      else if (dt > .7) { const q = (dt - .7) / 1.5, steg = Math.floor(dt * 22); pa = q < .75 ? ((steg * 7919) % 5 < 2 ? .15 : .85) * q / .75 : .85 + .15 * ((q - .75) / .25); }
      const k2 = 1, dx = sx - n.pad, dy = sy - n.pad, dw = w + n.pad * 2, dh = h + n.pad * 2; void k2;
      g.drawImage(n.av, dx, dy, dw, dh);
      if (pa > 0) { g.globalAlpha = pa; g.drawImage(n.pa, dx, dy, dw, dh);
        // neonets sken på takkanten och i luften
        g.save(); g.globalCompositeOperation = 'lighter';
        g.globalAlpha = pa * (b.natt ? .16 : .08) * (.9 + .1 * Math.sin(t * .8)); g.drawImage(PRICK_BLA, tx - w * .7, by - h * 2.2, w * 1.4, h * 3.8);
        g.globalAlpha = pa * (b.natt ? .07 : .03); g.drawImage(PRICK_VIT, tx - w * .45, by - h * 1.4, w * .9, h * 2.2);
        g.globalAlpha = pa * .6; g.drawImage(PRICK_BLA, gx0, gy0 - 2, gx1 - gx0, 16);
        g.globalAlpha = pa * .35; g.drawImage(PRICK_VIT, gx0 + w * .1, gy1 - 3, w * .8, 12); g.restore(); // ljuset faller på skenan och taket
        // ett ljussvep glider över bokstäverna var sjunde sekund
        const sv = (t % 7) / 1.6;
        if (!lugn && sv < 1) { const sk = n.svep, sx2 = sk.getContext('2d'), SW = sk.width, SH = sk.height; sx2.globalCompositeOperation = 'source-over'; sx2.clearRect(0, 0, SW, SH);
          sx2.drawImage(n.kar, 0, 0, SW, SH); sx2.globalCompositeOperation = 'source-in'; const bx = (-.25 + sv * 1.5) * SW, lg = sx2.createLinearGradient(bx - SW * .12, 0, bx + SW * .12, SH * .3);
          lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); sx2.fillStyle = lg; sx2.fillRect(0, 0, SW, SH);
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = pa * Math.sin(Math.PI * sv) * .45; g.shadowColor = 'rgba(160, 215, 255, .5)'; g.shadowBlur = 4; g.drawImage(sk, sx, sy, w, h); g.restore(); }
        g.globalAlpha = 1; }
    }
    // Kvällshimlen (användaren: "lite lilablå mörk himmel med fin animering och känsla"): djupt indigo upptill, lila mot horisonten,
    // två stora mjuka sken (lila och blått) som glider sakta, stjärnor som blinkar och ett stjärnfall då och då.
    function lilaHimmel(W, H, k, hy, fas) {
      // Naturlig kvälls-/natthimmel (användaren: "för mycket lila, gör den naturlig"): djup marinblå, bara en aning violett mot horisonten.
      // Månen uppe till höger (bredvid datumet, aldrig bakom texten eller skylten) med halo och ett kallt ljus över himlen.
      const c = duk(W * k, H * k), x = c.getContext('2d'); x.scale(k, k); const kv = fas === 'kvall';
      const gr = x.createLinearGradient(0, 0, 0, hy);
      if (kv) { gr.addColorStop(0, '#071428'); gr.addColorStop(.5, '#14305a'); gr.addColorStop(.82, '#3b4f7c'); gr.addColorStop(1, '#7c6f8c'); }
      else { gr.addColorStop(0, '#040b18'); gr.addColorStop(.55, '#0b1d38'); gr.addColorStop(.85, '#16304f'); gr.addColorStop(1, '#2a3e60'); }
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
      const mx = W * .84, my = 80, mr = 13;
      const halo = x.createRadialGradient(mx, my, 0, mx, my, W * .7);
      halo.addColorStop(0, 'rgba(210, 225, 245, .28)'); halo.addColorStop(.08, 'rgba(190, 210, 240, .16)'); halo.addColorStop(.35, 'rgba(150, 180, 220, .05)'); halo.addColorStop(1, 'rgba(150, 180, 220, 0)');
      x.fillStyle = halo; x.fillRect(0, 0, W, H);
      const ring = x.createRadialGradient(mx, my, mr, mx, my, mr * 4); ring.addColorStop(0, 'rgba(235, 242, 255, .35)'); ring.addColorStop(1, 'rgba(235, 242, 255, 0)');
      x.fillStyle = ring; x.beginPath(); x.arc(mx, my, mr * 4, 0, 7); x.fill();
      const sk = x.createRadialGradient(mx - mr * .35, my - mr * .35, mr * .2, mx, my, mr);
      sk.addColorStop(0, '#fbfaf3'); sk.addColorStop(.75, '#e9e8df'); sk.addColorStop(1, '#cfd2cf');
      x.fillStyle = sk; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
      x.fillStyle = 'rgba(150, 155, 160, .22)'; for (const [dx, dy, r] of [[-4, -3, 3.2], [3.5, 2, 2.4], [-1, 5, 1.8], [5, -5, 1.4], [-6, 3, 1.2]]) { x.beginPath(); x.arc(mx + dx, my + dy, r, 0, 7); x.fill(); }
      const kant = x.createRadialGradient(mx + mr * .5, my + mr * .4, mr * .4, mx, my, mr * 1.05); kant.addColorStop(0, 'rgba(120, 130, 150, 0)'); kant.addColorStop(1, 'rgba(120, 130, 150, .28)');
      x.fillStyle = kant; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
      return c;
    }
    // Dag och morgon: en mjuk sol på månens plats (uppe till höger) med ett varmt sken över himlen.
    const solY = (fas) => (fas === 'morgon' ? 150 : 80);
    function solHimmel(c, W, k, fas) {
      const x = c.getContext('2d'); x.save(); x.setTransform(k, 0, 0, k, 0, 0);
      // morgonen (användaren: "skön morgonkänsla med morgonsol och ljus"): himlen går från klart blått överst till persika och guld
      // vid horisonten, solen står lågt och värmer allt
      if (fas === 'morgon') { const Hc = c.height / k, mg = x.createLinearGradient(0, 0, 0, Hc); mg.addColorStop(0, 'rgba(105, 150, 210, .55)'); mg.addColorStop(.25, 'rgba(165, 175, 215, .45)');
        mg.addColorStop(.5, 'rgba(255, 176, 150, .5)'); mg.addColorStop(.72, 'rgba(255, 205, 150, .75)'); mg.addColorStop(1, 'rgba(255, 225, 175, .8)'); x.fillStyle = mg; x.fillRect(0, 0, W, Hc); }
      const mx = W * .84, my = solY(fas), mr = 14, varm = fas === 'morgon' ? '255, 196, 140' : '255, 236, 200';
      const h = x.createRadialGradient(mx, my, 0, mx, my, W * .75); h.addColorStop(0, `rgba(${varm}, .55)`); h.addColorStop(.1, `rgba(${varm}, .25)`); h.addColorStop(.4, `rgba(${varm}, .06)`); h.addColorStop(1, `rgba(${varm}, 0)`);
      x.fillStyle = h; x.fillRect(0, 0, W, c.height / k);
      const d = x.createRadialGradient(mx, my, 0, mx, my, mr); d.addColorStop(0, '#fffef8'); d.addColorStop(.7, '#fff6dc'); d.addColorStop(1, fas === 'morgon' ? '#ffd9a6' : '#fff0c4');
      x.fillStyle = d; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill(); x.restore(); return c;
    }
    // solens ljus (användaren: "fina ljus från solen på dagen"): strålar i en färdig bild (mjuka kanter: flera allt bredare lager),
    // som vrids sakta och andas, en ljuskrans, långa ljusschakt snett ner över staden och linsreflexer som i en kamera
    let solStral = null;
    function solStralar() { if (solStral) return solStral; const n = 420, c = duk(n, n), x = c.getContext('2d'); x.translate(n / 2, n / 2);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + (i % 2) * .08, l = n * (i % 3 ? .36 : .48);
        for (const [bredd, al] of [[.11, .05], [.06, .07], [.025, .1]]) { const gr = x.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l); gr.addColorStop(0, `rgba(255, 244, 214, ${al})`); gr.addColorStop(1, 'rgba(255, 244, 214, 0)');
          x.fillStyle = gr; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - bredd) * l, Math.sin(a - bredd) * l); x.lineTo(Math.cos(a + bredd) * l, Math.sin(a + bredd) * l); x.closePath(); x.fill(); } }
      return (solStral = c); }
    function ritaSolBak(g, W, H, t, fas) { const mx = W * .84, my = solY(fas), and = lugn ? 1 : .9 + .1 * Math.sin(t * .6), varm = fas === 'morgon' ? '255, 200, 150' : '255, 240, 205';
      const sr = solStralar(), st = 300 * and; g.save(); g.translate(mx, my); g.rotate(lugn ? 0 : t * .025); g.globalAlpha = .9; g.drawImage(sr, -st / 2, -st / 2, st, st); g.rotate(lugn ? 0 : -t * .05 + .3); g.globalAlpha = .5; g.drawImage(sr, -st * .36, -st * .36, st * .72, st * .72); g.restore();
      const kr = g.createRadialGradient(mx, my, 10, mx, my, 70 * and); kr.addColorStop(0, `rgba(${varm}, .55)`); kr.addColorStop(.35, `rgba(${varm}, .18)`); kr.addColorStop(1, `rgba(${varm}, 0)`); g.fillStyle = kr; g.fillRect(mx - 80, my - 80, 160, 160);
      g.globalAlpha = 1; }
    function ritaSolFram(g, W, H, t, fas) { const mx = W * .84, my = solY(fas), mo = fas === 'morgon', cx = W * .42, cy = H * .62, and = lugn ? 1 : .85 + .15 * Math.sin(t * .4);
      // ljusschakt snett ner från solen
      g.save(); g.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) { const a = 2.05 + i * .14 + (lugn ? 0 : Math.sin(t * .15 + i) * .025), l = H * 1.3, w = .035 + (i % 2) * .02;
        const gr = g.createLinearGradient(mx, my, mx + Math.cos(a) * l, my + Math.sin(a) * l); const sf = mo ? '255, 205, 150' : '255, 244, 220'; gr.addColorStop(0, `rgba(${sf}, ${(mo ? .26 : .16) * and})`); gr.addColorStop(.6, `rgba(${sf}, ${(mo ? .09 : .05) * and})`); gr.addColorStop(1, `rgba(${sf}, 0)`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a - w) * l, my + Math.sin(a - w) * l); g.lineTo(mx + Math.cos(a + w) * l, my + Math.sin(a + w) * l); g.closePath(); g.fill(); }
      // linsreflexer längs linjen sol → bildens mitt (och förbi)
      for (const [p, r, f, al] of [[.35, 9, '255, 230, 180', .16], [.62, 4, '200, 230, 255', .22], [.9, 16, '170, 210, 255', .09], [1.25, 26, '255, 210, 170', .07], [1.45, 6, '190, 255, 230', .16]]) {
        const x = mx + (cx - mx) * p, y = my + (cy - my) * p, rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${f}, ${al * and})`); rg.addColorStop(.7, `rgba(${f}, ${al * .6 * and})`); rg.addColorStop(1, `rgba(${f}, 0)`);
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.restore(); }
    function skenDukar(k) {
      const gor = (farg) => { const n = 256, c = duk(n, n), x = c.getContext('2d'), r = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
        r.addColorStop(0, farg + '.55)'); r.addColorStop(.5, farg + '.18)'); r.addColorStop(1, farg + '0)'); x.fillStyle = r; x.fillRect(0, 0, n, n); return c; };
      void k; return { lila: gor('rgba(120, 140, 190, '), bla: gor('rgba(70, 130, 210, ') };
    }
    function ritaSken(g, b, t) {
      if (!b.sken) return; const { W, hy } = b, T = lugn ? 0 : t;
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = .22; g.drawImage(b.sken.lila, W * (.2 + .12 * Math.sin(T * .05)) - W * .55, hy * (.35 + .08 * Math.sin(T * .07 + 1)) - W * .4, W * 1.1, W * .8);
      g.globalAlpha = .2; g.drawImage(b.sken.bla, W * (.8 + .1 * Math.sin(T * .04 + 2)) - W * .5, hy * (.2 + .06 * Math.cos(T * .06)) - W * .35, W, W * .7);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // stjärnfall var 9:e sekund
      if (lugn) return; const p = (t % 9) / 9; if (p > .12) return;
      const q = p / .12, n = Math.floor(t / 9), sx = W * (.15 + ((n * 0.37) % .6)), sy = hy * (.08 + ((n * 0.53) % .25)), L = 70, x = sx + q * 120, y = sy + q * 46;
      const sg = g.createLinearGradient(x, y, x - L, y - L * .38); sg.addColorStop(0, `rgba(255,255,255,${.9 * Math.sin(q * Math.PI)})`); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = sg; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L, y - L * .38); g.stroke();
    }
    function bygga(W, H, fas) {
      const P = hjaltePalett(fas, true), k = dpr(), r = slump(1871), hy = Math.round(H - 58), natt = !(fas === 'dag' || fas === 'morgon');
      const tona = (c, u) => mix(c, natt ? [8, 30, 54] : [70, 104, 140], u);
      // husraden bakom kontoret: smala Göteborgshus speglade åt båda sidor
      const rad = duk(W * k, H * k), rg = rad.getContext('2d'); rg.scale(k, k);
      const FARGER = [[201, 154, 91], [165, 85, 58], [216, 184, 106], [182, 120, 84], [196, 170, 140]].map((c) => tona(c, natt ? .82 : .45));
      const fonster = []; const lista = []; let x = 0;
      while (x < W / 2 + 20) { const w = 16 + r() * 12, h = 34 + r() * 30, c = FARGER[(r() * FARGER.length) | 0]; lista.push({ x, w, h, c }); x += w; }
      for (const sid of [-1, 1]) for (const hh of lista) { const xx = sid < 0 ? W / 2 - hh.x - hh.w : W / 2 + hh.x, y = hy - hh.h;
        rg.fillStyle = rgb(hh.c); rg.beginPath(); rg.moveTo(xx, hy); rg.lineTo(xx, y); rg.lineTo(xx + hh.w / 2, y - hh.w * .42); rg.lineTo(xx + hh.w, y); rg.lineTo(xx + hh.w, hy); rg.fill();
        rg.fillStyle = 'rgba(0,0,0,.2)'; rg.fillRect(xx + hh.w - 1, y, 1, hh.h);
        for (let fy = y + 6; fy < hy - 6; fy += 9) for (let c = 0; c < 2; c++) { const fx = xx + hh.w * (c ? .62 : .24); rg.fillStyle = 'rgba(0,0,0,.3)'; rg.fillRect(fx, fy, 2.4, 3.6); fonster.push({ x: fx, y: fy, w: 2.4, h: 3.6, f: r() }); } }
      // kajen: stenräcke och två lyktor (speglade)
      const nar = duk(W * k, H * k), ng = nar.getContext('2d'); ng.scale(k, k); const sten = natt ? [10, 32, 54] : [60, 86, 112];
      // kajkanten i granit: en ren list med ljus överkant – vattnet under ritas per bild (spegling)
      ng.fillStyle = rgb(mix(sten, [255, 255, 255], .06)); ng.fillRect(0, hy - 1, W, 4);
      ng.fillStyle = natt ? 'rgba(180, 215, 250, .35)' : 'rgba(255,255,255,.5)'; ng.fillRect(0, hy - 1, W, 1);
      ng.fillStyle = 'rgba(0, 10, 20, .45)'; ng.fillRect(0, hy + 3, W, 1.5);
      const lyktor = [];
      // lyktstolparna (användaren: "fixa bättre"): smalnande stolpe i mörk metall med glans, fot i två steg, krage, lykta med fyra
      // glasrutor i ram, tak med spets – ljuset läggs per bild (stadigt, en ljuskägla nedåt och en ljuspöl på kajen)
      for (const lx of [W * .07, W * .93]) { const mo = natt ? '#1c2732' : '#2c3a48', gl = natt ? 'rgba(170, 205, 240, .45)' : 'rgba(255, 255, 255, .55)', top = hy - 60;
        // foten
        ng.fillStyle = mo; ng.beginPath(); ng.roundRect ? ng.roundRect(lx - 5, hy - 5, 10, 5, 1.2) : ng.rect(lx - 5, hy - 5, 10, 5); ng.fill(); ng.beginPath(); ng.roundRect ? ng.roundRect(lx - 3.4, hy - 10, 6.8, 5.5, 1.2) : ng.rect(lx - 3.4, hy - 10, 6.8, 5.5); ng.fill();
        ng.fillStyle = gl; ng.fillRect(lx - 5, hy - 5, 10, .6); ng.fillRect(lx - 3.4, hy - 10, 6.8, .6);
        // stolpen, smalnar uppåt, med ljus kant på ena sidan
        ng.fillStyle = mo; ng.beginPath(); ng.moveTo(lx - 1.8, hy - 10); ng.lineTo(lx - 1.1, top + 4); ng.lineTo(lx + 1.1, top + 4); ng.lineTo(lx + 1.8, hy - 10); ng.closePath(); ng.fill();
        ng.fillStyle = gl; ng.beginPath(); ng.moveTo(lx - 1.5, hy - 10); ng.lineTo(lx - .9, top + 4); ng.lineTo(lx - .45, top + 4); ng.lineTo(lx - .8, hy - 10); ng.closePath(); ng.fill();
        // krage halvvägs och under lyktan
        for (const ky of [hy - 30, top + 4]) { ng.fillStyle = mo; ng.beginPath(); ng.ellipse(lx, ky, 2.6, 1.1, 0, 0, 7); ng.fill(); ng.fillStyle = gl; ng.fillRect(lx - 2.2, ky - .9, 4.4, .5); }
        // lyktan: ram, glas (ritas om tänd per bild), tak och spets
        ng.fillStyle = mo; ng.beginPath(); ng.moveTo(lx - 3.2, top + 3); ng.lineTo(lx + 3.2, top + 3); ng.lineTo(lx + 4.6, top - 9); ng.lineTo(lx - 4.6, top - 9); ng.closePath(); ng.fill();
        ng.fillStyle = natt ? '#ffe2a8' : '#c9d6e2'; ng.beginPath(); ng.moveTo(lx - 2.5, top + 2); ng.lineTo(lx + 2.5, top + 2); ng.lineTo(lx + 3.6, top - 8); ng.lineTo(lx - 3.6, top - 8); ng.closePath(); ng.fill();
        ng.fillStyle = mo; ng.fillRect(lx - .35, top - 8, .7, 10);
        ng.beginPath(); ng.moveTo(lx - 6, top - 9); ng.lineTo(lx + 6, top - 9); ng.lineTo(lx + 2, top - 13.5); ng.lineTo(lx - 2, top - 13.5); ng.closePath(); ng.fill();
        ng.fillStyle = gl; ng.fillRect(lx - 6, top - 9.4, 12, .6);
        ng.fillStyle = mo; ng.beginPath(); ng.moveTo(lx - 1.2, top - 13.5); ng.lineTo(lx, top - 17); ng.lineTo(lx + 1.2, top - 13.5); ng.fill(); ng.beginPath(); ng.arc(lx, top - 17.4, .9, 0, 7); ng.fill();
        // snö på lyktans tak och foten
        ng.fillStyle = natt ? '#cfdcec' : '#ffffff'; ng.beginPath(); ng.ellipse(lx, top - 13.6, 3.4, 1.3, 0, Math.PI, 0); ng.fill(); ng.beginPath(); ng.ellipse(lx, top - 9.2, 6.3, .9, 0, Math.PI, 0); ng.fill();
        ng.beginPath(); ng.ellipse(lx, hy - 5, 5.6, 1.2, 0, Math.PI, 0); ng.fill();
        lyktor.push([lx, top - 3]); }
      // snö längs kajkanten: en vit list med mjuka drivor och glitter
      { const sg = ng.createLinearGradient(0, hy - 4, 0, hy + 1); sg.addColorStop(0, natt ? '#dbe7f5' : '#ffffff'); sg.addColorStop(1, natt ? '#8ea6c2' : '#c9dbec'); ng.fillStyle = sg; ng.fillRect(0, hy - 2, W, 2.6);
        for (let x = -10; x < W + 10;) { const w = 14 + r() * 34, h = 1 + r() * 3.4; ng.beginPath(); ng.ellipse(x + w / 2, hy - 1.6, w / 2, h, 0, Math.PI, 0); ng.fill(); x += w * (.6 + r() * .5); }
        ng.fillStyle = 'rgba(255,255,255,.95)'; for (let n = 0; n < 40; n++) ng.fillRect(r() * W, hy - 2 - r() * 3, .7, .7); }
      // människorna i kontoret
      const folk = [];
      for (let f = 0; f < 2; f++) for (let v = 0; v < 5; v++) {
        for (let n = 0; n < (natt ? 2 : 4); n++) folk.push({ f, v, gar: 1, u: 2 + r() * (KS - 4), fart: (.8 + r() * .9) * (r() < .5 ? -1 : 1), ph: r() * 6.28, farg: r() });
        { const lediga = Array.from({ length: KK - 1 }, (_, i) => i).sort(() => r() - .5).slice(0, natt ? 7 : 12); for (const d of lediga) folk.push({ f, v, gar: 0, u: d * 4 + 2 + (r() - .5) * .4, ph: r() * 6.28, farg: r() }); } }
      const stj = natt ? Array.from({ length: 60 }, () => [r() * W, r() * H * .5, .5 + r() * 1.1, r() * 6.28]) : [];
      const sno = Array.from({ length: 110 }, () => ({ x: r() * W, y: r() * H, z: r(), f: r() * 6.28 }));
      return { P, W, H, k, hy, rad, nar, fonster, lyktor, stj, sno, dag: !natt, natt, fas, kontorG: { folk, topp: hy - 212 }, varm: hex6(P.fonster[0]), him: natt ? lilaHimmel(W, H, k, hy, fas) : solHimmel(himmel(W, H, P, k, hy, { sol: false }), W, k, fas), sken: natt ? skenDukar(k) : null };
    }
    const hex6 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    function rita(nu) {
      const m = passa(cv); if (!m) return; const { g, W, H } = m;
      const fas = fasNu(), ny = `${W}x${H}${fas}${dpr()}`;
      if (ny !== nyckel) { b = bygga(W, H, fas); nyckel = ny; }
      const t = lugn ? 6 : nu / 1000; mus += (musMal - mus) * .05;
      g.clearRect(0, 0, W, H); g.drawImage(b.him, 0, 0, W, H);
      ritaSken(g, b, t);
      if (b.dag) ritaSolBak(g, W, H, t, fas);
      for (const [x, y, z, f] of b.stj) { if (Math.hypot(x - b.W * .84, y - solY(b.fas)) < 46 || (b.fas === 'morgon' && y > 60)) continue; g.globalAlpha = .2 + .5 * (Math.sin(t * .9 + f) * .5 + .5); g.fillStyle = '#fff'; g.fillRect(x, y, z, z); }
      g.globalAlpha = 1;
      g.drawImage(b.rad, 0, 0, W, H);
      for (const f of b.fonster) { const v = Math.sin(t * .1 + f.f * 50) * .5 + .5 + (f.f - .5) * .8, a = Math.min(1, Math.max(0, (v - (1 - b.P.ljus)) * 4)); if (a < .05) continue;
        g.globalAlpha = a * (b.natt ? .9 : .45); g.fillStyle = rgb(b.varm); g.fillRect(f.x, f.y, f.w, f.h); }
      g.globalAlpha = 1;
      // kontorshuset (alla rum, möbler och folk) är den tyngsta delen – det ritas i en egen duk tio gånger per sekund och läggs på
      // i varje bild; folket går långsamt, så skillnaden syns inte men bilden blir hälften så dyr (hacket när man kom in på Idag)
      { let kc = rita.kontorDuk; if (!kc || kc.width !== g.canvas.width || kc.height !== g.canvas.height) { kc = rita.kontorDuk = duk(g.canvas.width, g.canvas.height); rita.kontorT = -1; rita.kontorNyckel = ''; }
        if (lugn || nu - (rita.kontorT ?? -1) > 100 || rita.kontorT < 0 || rita.kontorNyckel !== nyckel) { const kx = kc.getContext('2d'); kx.setTransform(1, 0, 0, 1, 0, 0); kx.clearRect(0, 0, kc.width, kc.height);
          kx.setTransform(g.getTransform()); ritaKontor(kx, b, t, 0); rita.kontorT = nu; rita.kontorNyckel = nyckel; }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(kc, 0, 0); g.restore(); }
      ritaJul(g, b, t);
      if (b.dag) ritaSolFram(g, W, H, t, fas);
      if (fas === 'morgon') { // morgondis vid vattnet som andas sakta
        const md = g.createLinearGradient(0, b.hy - 60, 0, b.hy + 8); md.addColorStop(0, 'rgba(255, 228, 205, 0)'); md.addColorStop(1, `rgba(255, 228, 205, ${.3 + .06 * Math.sin(t * .3)})`); g.fillStyle = md; g.fillRect(0, b.hy - 60, W, 68); }
      // älven: kontoret och lyktorna speglas i vattnet, som krusas sakta
      { const k = b.k, y0 = b.hy + 3, rh = Math.min(H - y0, 90), cvs = g.canvas;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        const vg = g.createLinearGradient(0, y0 * k, 0, H * k); vg.addColorStop(0, b.natt ? '#06192b' : '#3d5f80'); vg.addColorStop(1, b.natt ? '#020c16' : '#2a4766');
        g.fillStyle = vg; g.fillRect(0, y0 * k, W * k, (H - y0) * k);
        // spegeln: smala skivor som förskjuts mjukt (större vågor längre bort från kajen), sträckt lite på höjden som i stilla vatten
        const steg = Math.max(2, Math.round(k * 1.5)), hojd = Math.min(rh, 150) * k;
        // spegeln (användaren: "bättre reflektering"): rätt skala, tydligast vid kajen, två vågsystem som både förskjuter och ljusar/
        // mörkar skivorna, och en svagt förskjuten andra kopia som gör att spegelbilden flyter ut lite som i riktigt vatten
        // en kopia av bandet ovanför kajen till en egen duk (en kopiering) – att rita duken på sig själv i varje skiva kostade 10+ ms per bild
        const bh = Math.ceil(rh * k * .96 + 3 * k + steg + 2), btopp = Math.max(0, Math.floor((y0 - 1) * k - bh)); let sp = rita.spegel;
        if (!sp || sp.width !== Math.round(W * k) || sp.height !== bh) sp = rita.spegel = duk(W * k, bh);
        const sg2 = sp.getContext('2d'); sg2.clearRect(0, 0, sp.width, sp.height); sg2.drawImage(cvs, 0, btopp, sp.width, bh, 0, 0, sp.width, bh);
        for (let i = 0; i < rh * k; i += steg) { const d = i / (rh * k), sy = (y0 - 1) * k - i * .96 - btopp, dy = y0 * k + i,
            v1 = lugn ? 0 : Math.sin(t * 1.1 + i * .09 / k), v2 = lugn ? 0 : Math.sin(t * .7 + i * .21 / k + 1.3), vag = (v1 * .6 + v2 * .4) * (0.3 + d * 3.4) * k;
          const a0 = (b.natt ? .9 : .6) * Math.pow(1 - d, 1.05) * (1 + (lugn ? 0 : Math.sin(t * 1.4 + i * .33 / k) * .12));
          g.globalAlpha = a0; g.drawImage(sp, 0, Math.max(0, sy - steg), W * k, steg, vag, dy, W * k, steg);
          g.globalAlpha = a0 * .35; g.drawImage(sp, 0, Math.max(0, sy - steg - 2 * k), W * k, steg, vag - 2.5 * k * (0.5 + d), dy, W * k, steg); }
        // glitter på vågtopparna under de tända fönstren och skylten
        if (b.natt && !lugn) for (let i = 0; i < 46; i++) { const fr = (Math.sin(i * 91.7) * .5 + .5), xx = W * .12 + fr * W * .76, yy = y0 + 3 + Math.pow((i * .618) % 1, 1.6) * rh * .7,
            gl = Math.max(0, Math.sin(t * (1.2 + (i % 5) * .3) + i * 2.1)); if (gl < .55) continue;
          g.globalAlpha = (gl - .55) * 1.6 * (1 - (yy - y0) / rh); g.drawImage(i % 3 ? PRICK_VARM : PRICK_BLA, (xx - 5) * k, (yy - 1) * k, 10 * k, 2.4 * k); }
        void hojd; g.globalAlpha = 1;
        // ljusstrimmor i vattnet under lyktorna och kontorets mitt
        for (const [lx] of b.lyktor) { const lg = g.createLinearGradient(0, y0 * k, 0, (y0 + rh * .9) * k); lg.addColorStop(0, 'rgba(255, 214, 150, .32)'); lg.addColorStop(1, 'rgba(255, 214, 150, 0)');
          g.fillStyle = lg; for (let i = 0; i < 12; i++) { const yy = y0 + 2 + i * 5.5, ww = 3 + i * .6, sw = lugn ? 0 : Math.sin(t * 1.6 + i * 1.3) * (1 + i * .25); g.fillRect((lx - ww / 2 + sw) * k, yy * k, ww * k, 2 * k); } }
        const tg = g.createLinearGradient(0, y0 * k, 0, (y0 + rh) * k); tg.addColorStop(0, 'rgba(2, 12, 22, 0)'); tg.addColorStop(.6, b.natt ? 'rgba(2, 12, 22, .25)' : 'rgba(42, 71, 102, .25)'); tg.addColorStop(1, b.natt ? 'rgba(2, 12, 22, 1)' : 'rgba(42, 71, 102, 1)');
        g.fillStyle = tg; g.fillRect(0, y0 * k, W * k, rh * k);
        // krusningar: tunna ljusa streck som glider
        g.fillStyle = b.natt ? 'rgba(160, 205, 255, .08)' : 'rgba(255,255,255,.12)';
        for (let i = 0; i < 14; i++) { const yy = y0 + 4 + i * i * .42, xx = ((i * 97 + t * (6 + i)) % (W + 80)) - 40, ll = 20 + (i % 4) * 14; g.fillRect(xx * k, yy * k, ll * k, Math.max(1, k * .6)); }
        g.restore(); }
      g.drawImage(b.nar, 0, 0, W, H);
      for (const [lx, ly] of b.lyktor) { const and = .94 + .06 * Math.sin(t * .9 + lx);
        if (b.natt) { // ljuskägla nedåt och en pöl på kajen
          const kg = g.createLinearGradient(0, ly, 0, b.hy); kg.addColorStop(0, `rgba(255, 214, 150, ${.18 * and})`); kg.addColorStop(1, 'rgba(255, 214, 150, 0)');
          g.fillStyle = kg; g.beginPath(); g.moveTo(lx - 3, ly + 3); g.lineTo(lx + 3, ly + 3); g.lineTo(lx + 22, b.hy); g.lineTo(lx - 22, b.hy); g.closePath(); g.fill();
          g.globalAlpha = .45 * and; g.drawImage(PRICK_VARM, lx - 26, b.hy - 5, 52, 9); }
        g.globalAlpha = (b.natt ? .7 : .25) * and; g.drawImage(PRICK_VARM, lx - 18, ly - 18, 36, 36);
        g.globalAlpha = (b.natt ? .95 : .35) * and; g.drawImage(PRICK_VARM, lx - 7, ly - 7, 14, 14); }
      g.globalAlpha = 1;
      if (!lugn) for (const sn of b.sno) { const v = 8 + sn.z * 26, y = (sn.y + t * v) % (H + 10) - 5, x = ((sn.x + Math.sin(t * (.4 + sn.z * .5) + sn.f) * (5 + sn.z * 12)) % W + W) % W;
        if (sn.z > .9) { const rr = 5 + (sn.z - .9) * 50; g.globalAlpha = .28; g.drawImage(PRICK_VIT, x - rr, y - rr, rr * 2, rr * 2); continue; } // nära kameran, ur fokus
        const rr = .5 + sn.z * 1.4, gl = Math.max(0, Math.sin(t * 3 + sn.f * 7)) ** 8; g.globalAlpha = .3 + sn.z * .5 + gl * .3; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
        if (sn.z > .55) { g.globalAlpha = .18 + gl * .4; g.drawImage(PRICK_VIT, x - rr * 3, y - rr * 3, rr * 6, rr * 6); } }
      g.globalAlpha = 1;
    }
    return registrera(cv, rita, 30);
  }

  /* ---- 04 staden på Idag ----
     Himlen efter dygnet, stjärnor som blinkar svagt, moln som glider, en glöd vid horisonten som andas, tre lager hus med fönster som tänds
     och släcks, nätets pulser mellan taken och vattnet nedtill som speglar staden och fönstren. Höga hus till höger – hälsningen står fritt. */
  function stad(cv, { svag = false } = {}) {
    if (!svag) return goteborg(cv);
    let b = null, nyckel = '';
    function bygga(W, H, niva, fas) {
      const P = svag ? palett('motionar', fas) : hjaltePalett(fas, niva === 'elit'), k = dpr(), r = slump(59), bas = svag ? H * .9 : H - 40; // husen står 40 px ovanför hjältens nederkant, marken under tonas ut i sidan (CSS)
      const s = byggStad(W, H, { p: P, bas, maxH: svag ? 70 : H * .38, profil: svag ? (x) => .32 + .68 * Math.min(1, Math.max(0, (x - .22) * 1.6)) : (x) => { const d = Math.abs(x - .5) * 2; return .16 + .84 * Math.min(1, Math.max(0, (d - .18) * 1.5)) ** 1.2; }, seed: 59 }); // symmetrisk dal i mitten – solen/månen står i den
      const kr = svag ? null : himlakropp(W, H, k, s, fas);
      // djupet (användaren: "snyggt djup"): ett dis i horisontens färg som stiger mellan husraderna – de bortre raderna bleknar och
      // blir blåare, foten av varje rad försvinner i luften, och närmast ett mjukt markdis
      const dis = (a0, a1, topp) => { const c = duk(W * k, H * k), x = c.getContext('2d'); x.scale(k, k); x.fillStyle = P.himmel[2]; x.fillRect(0, 0, W, H);
        const mg = x.createLinearGradient(0, topp, 0, bas); mg.addColorStop(0, `rgba(0,0,0,${a0})`); mg.addColorStop(1, `rgba(0,0,0,${a1})`); x.globalCompositeOperation = 'destination-in'; x.fillStyle = mg; x.fillRect(0, 0, W, H);
        x.clearRect(0, 0, W, topp); x.globalCompositeOperation = 'source-over'; return c; };
      const mh = svag ? 70 : H * .38, disar = [dis(.08, .5, bas - mh * 1.1), dis(0, .32, bas - mh * .6), dis(0, .16, bas - mh * .25)];
      return { P, s, bas, W, H, kr, disar, him: himmel(W, H, P, k, bas, { sol: false }), moln: [], // ingen dimma och inga molnfläckar – solen/månen ritas själv (himlakropp)
       
        stj: fas === 'natt' || fas === 'kvall' || (P.aktiv && fas !== 'dag') ? Array.from({ length: 46 }, () => [r() * W, r() * bas * .62, .5 + r() * 1.1, r() * 6.28]) : [] };
    }
    function rita(nu) {
      const m = passa(cv); if (!m) return; const { g, W, H } = m;
      const niva = document.body.dataset.hbLage === 'aktiv' ? 'elit' : 'motionar', fas = fasNu(), ny = `${W}x${H}${niva}${fas}${dpr()}`;
      if (ny !== nyckel) { b = bygga(W, H, niva, fas); nyckel = ny; }
      const t = lugn ? 6 : nu / 1000, { P, s, bas } = b;
      g.clearRect(0, 0, W, H); g.drawImage(b.him, 0, 0, W, H);
      for (const [x, y, z, f] of b.stj) { g.globalAlpha = (.25 + .45 * (Math.sin(t * .9 + f) * .5 + .5)) * (niva === 'elit' ? 1 : .6); g.fillStyle = '#fff'; g.fillRect(x, y, z, z); }
      for (const o of b.moln) { const x = ((o.x0 + t * o.v) % (W + o.w)) - o.w; g.drawImage(o.c, x, bas * (.14 + o.i * .13), o.w, o.h); }
      if (b.kr) ritaKropp(g, b.kr, t, 'bak');
      if (svag) { s.lager.forEach((c, li) => { const px = lugn ? 0 : Math.sin(t * .05) * (li + 1) * 1.5; // varje rad glider lite olika långt = parallax
          g.drawImage(c, px, 0, W, H); ritaFonster(g, s, P, t, P.ljus, [px, px, px], .6 * (li === 0 ? .55 : li === 1 ? .8 : 1), li); g.drawImage(b.disar[li], 0, 0, W, H); });
        if (b.kr) ritaKropp(g, b.kr, t, 'ljus'); return; }
      s.lager.forEach((c) => g.drawImage(c, 0, 0, W, H));
      if (b.kr) ritaKropp(g, b.kr, t, 'ljus');
      if (!svag && bas < H) { const mk = g.createLinearGradient(0, bas, 0, H); mk.addColorStop(0, P.lager[2][1]); mk.addColorStop(1, P.lager[2][1]); g.fillStyle = mk; g.fillRect(0, bas, W, H - bas); } // marken under husen tonas ut – ingen spegling, ingen kant
      ritaFonster(g, s, P, t, P.ljus, [0, 0, 0], svag ? .6 : 1);
      // inget nät över staden i hjälten – renare (nätet finns kvar i introt)
    }
    return registrera(cv, rita, 30);
  }

  /* ---- 05 kontoret i Kropp ----
     Ett ljust skandinaviskt bankkontor: en glasvägg från golv till tak med tunna poster i jämn rytm (symmetriskt runt kroppen), utsikten
     är samma stad som på Idag – mjukt ur fokus med dis. Ljust trägolv med mjuk reflex av fönstren, ett sideboard med lampa till vänster
     och en växt till höger. Dagsljuset faller in snett i mjuka ljusschakt, med fönsterposternas skuggor på golvet och damm som driver
     i ljuset. På kvällen: skymning ute, stadens ljus, tända lampor inne. Utsikten glider lite mot rummet (parallax) och följer fingret. */
  function kontor(cv) {
    let b = null, nyckel = '', mus = 0, musMal = 0;
    const vy = cv.closest('.skarm') || cv.parentElement;
    if (false) { vy.addEventListener('pointermove', (ev) => { const r = cv.getBoundingClientRect(); musMal = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width - .5) * 2)); }, { passive: true });
      vy.addEventListener('pointerleave', () => { musMal = 0; }); }
    // Handelsbankens kontor: frostat glasband med ordmärket i de två yttre fönsterfälten (som på bankens glasväggar), en tunn blå list
    // längs golvet och en mattblå matta under avataren – så att man ser vems kontor det är. Ritas varje bild men från färdiga dukar.
    let hbM = null;
    // En krukväxt (fikus-liknande): keramikkruka med kant, jord och fat; stjälkar och avlånga blad med toning och mittnerv.
    function vaxt(g, px, pb, sk, r, kvall) {
      const S = (v) => v * sk, kh = S(58), kw = S(26);
      g.fillStyle = 'rgba(40, 30, 20, .18)'; g.beginPath(); g.ellipse(px, pb + 1, kw * 1.5, S(6), 0, 0, 7); g.fill();
      const kr = g.createLinearGradient(px - kw, 0, px + kw, 0); kr.addColorStop(0, kvall ? '#c9c3b8' : '#f4f1ea'); kr.addColorStop(.55, kvall ? '#b2ab9f' : '#e4dfd4'); kr.addColorStop(1, kvall ? '#8f897f' : '#bdb6a8');
      g.fillStyle = kr; g.beginPath(); g.moveTo(px - kw, pb - kh); g.lineTo(px + kw, pb - kh); g.quadraticCurveTo(px + kw * .92, pb - kh * .3, px + kw * .78, pb); g.lineTo(px - kw * .78, pb); g.quadraticCurveTo(px - kw * .92, pb - kh * .3, px - kw, pb - kh); g.fill();
      g.fillStyle = kvall ? '#d6d0c4' : '#faf8f3'; g.beginPath(); g.ellipse(px, pb - kh, kw, S(4), 0, 0, 7); g.fill();
      g.fillStyle = '#3b2d22'; g.beginPath(); g.ellipse(px, pb - kh + S(.8), kw * .86, S(2.8), 0, 0, 7); g.fill();
      const top = pb - kh, blad = [];
      for (let n = 0; n < 26; n++) { const a = -Math.PI / 2 + (r() - .5) * 1.9, L = S(90 + r() * 150), bx = px + Math.cos(a) * L * .5 + (r() - .5) * S(14), by = top + Math.sin(a) * L; blad.push([a, L, bx, by, r()]); }
      g.lineCap = 'round';
      for (const [a, L, bx, by] of blad) { g.strokeStyle = kvall ? '#3a4a3c' : '#55704f'; g.lineWidth = Math.max(.8, S(1.6)); g.beginPath(); g.moveTo(px + (bx - px) * .1, top); g.quadraticCurveTo(px + Math.cos(a) * L * .15, top + Math.sin(a) * L * .6, bx, by); g.stroke(); }
      blad.sort((p, q) => p[3] - q[3]);
      for (const [a, , bx, by, v] of blad) { const l = S(26 + v * 16), w = l * .36, rot = a + Math.PI / 2 + (v - .5) * .8;
        g.save(); g.translate(bx, by); g.rotate(rot);
        const lg = g.createLinearGradient(-w, 0, w, 0), m = kvall ? .72 : 1, c = (h) => h.map((x) => Math.round(x * m)).join(',');
        lg.addColorStop(0, `rgb(${c(v > .5 ? [52, 92, 60] : [40, 78, 50])})`); lg.addColorStop(.5, `rgb(${c(v > .5 ? [88, 132, 86] : [70, 116, 74])})`); lg.addColorStop(1, `rgb(${c([46, 84, 54])})`);
        g.fillStyle = lg; g.beginPath(); g.moveTo(0, -l); g.bezierCurveTo(w, -l * .6, w * .9, l * .3, 0, l * .45); g.bezierCurveTo(-w * .9, l * .3, -w, -l * .6, 0, -l); g.fill();
        g.strokeStyle = kvall ? 'rgba(200, 220, 190, .25)' : 'rgba(225, 240, 210, .45)'; g.lineWidth = Math.max(.5, S(.9)); g.beginPath(); g.moveTo(0, -l * .9); g.lineTo(0, l * .4); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(-w * .3, -l * .25, w * .25, l * .35, 0, 0, 7); g.fill();
        g.restore(); }
    }
    function ritaHB(g, b, t) {
      // Skrivbordet bakom avataren (användaren: "större och bredare … snyggare … skärmarna med och stolen … levande"): ett långt
      // arbetsbord i ek på vit stålram, två stora skärmar på en arm – en på var sida om avataren så att de syns – med bankens
      // startbild och en översikt som lever (kurvan ritas, raden markeras, markören blinkar), bordslampa, tangentbord, mus,
      // anteckningsbok, mugg i bankens blå som ångar och en ergonomisk nätstol utdragen åt höger.
      const { W, gy, kvall } = b, u = W / 402 * .78, rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
      const fy = gy + 2, bw = W * .72, bh = 64 * u, bx = W / 2 - bw / 2, by = fy - bh, tj = 6 * u, fr = 5 * u;
      // golvskugga under bordet
      const sh = g.createLinearGradient(0, fy - 4, 0, fy + 8); sh.addColorStop(0, 'rgba(50, 36, 22, .22)'); sh.addColorStop(1, 'rgba(50, 36, 22, 0)');
      g.fillStyle = sh; g.fillRect(bx - 6, fy - 4, bw + 12, 12);
      // stålram: fyra ben i par, tvärslå, kabelränna och en skärmvägg i ljusgrått tyg
      const ram = kvall ? '#d4d8de' : '#f4f5f6', ramS = kvall ? '#9fa6b0' : '#cfd3d8';
      for (const x of [bx + bw * .03, bx + bw * .97 - fr]) {
        const lg = g.createLinearGradient(x, 0, x + fr, 0); lg.addColorStop(0, ram); lg.addColorStop(1, ramS);
        g.fillStyle = lg; g.fillRect(x, by + tj, fr, bh - tj); g.fillStyle = ramS; g.fillRect(x - 9 * u, fy - 3 * u, fr + 18 * u, 3 * u);
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 9 * u, fy - .8 * u, 3 * u, 1.6 * u); g.fillRect(x + fr + 6 * u, fy - .8 * u, 3 * u, 1.6 * u); }
      const pv = g.createLinearGradient(0, by + tj, 0, by + tj + bh * .5); pv.addColorStop(0, kvall ? '#a8adb6' : '#dfe2e5'); pv.addColorStop(1, kvall ? '#8f949d' : '#cdd1d5');
      g.fillStyle = pv; rr(bx + bw * .03 + fr, by + tj, bw * .94 - 2 * fr, bh * .5, 2 * u); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.06)'; g.lineWidth = .6; for (let y = by + tj + 3; y < by + tj + bh * .5; y += 2.2 * u) { g.beginPath(); g.moveTo(bx + bw * .04, y); g.lineTo(bx + bw * .96, y); g.stroke(); }
      g.fillStyle = kvall ? '#3a3d42' : '#5b6068'; g.fillRect(bx + bw * .2, by + tj, bw * .6, 3 * u);
      // bordsskivan i ek: ovansida i perspektiv, framkant med ådring och ljus kant
      const djup = 10 * u, ov = g.createLinearGradient(0, by - djup, 0, by); ov.addColorStop(0, kvall ? '#b99a74' : '#e7cfa9'); ov.addColorStop(1, kvall ? '#a88763' : '#d9bb8f');
      g.fillStyle = ov; g.beginPath(); g.moveTo(bx + 8 * u, by - djup); g.lineTo(bx + bw - 8 * u, by - djup); g.lineTo(bx + bw, by); g.lineTo(bx, by); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120, 80, 40, .14)'; g.lineWidth = .7; for (let i = 1; i < 5; i++) { const y = by - djup * i / 5; g.beginPath(); g.moveTo(bx + 8 * u * (1 - i / 5) + 4, y); g.bezierCurveTo(bx + bw * .3, y + .6, bx + bw * .7, y - .6, bx + bw - 4, y); g.stroke(); }
      const ek = g.createLinearGradient(0, by, 0, by + tj); ek.addColorStop(0, kvall ? '#a58260' : '#cfa877'); ek.addColorStop(1, kvall ? '#7d5f43' : '#a88258');
      g.fillStyle = ek; rr(bx, by, bw, tj, 1.5 * u); g.fill(); g.fillStyle = 'rgba(255, 248, 235, .75)'; g.fillRect(bx + 1, by, bw - 2, .9);
      // skärmarna: en på var sida om avataren, på en gemensam arm från bordets bakkant
      const sw = 112 * u, shh = 66 * u, sy = by - djup - shh - 18 * u, ax = W / 2;
      g.fillStyle = '#3a3e44'; g.fillRect(ax - 3 * u, sy + shh * .5, 6 * u, by - djup - sy - shh * .5 + 2); g.fillRect(ax - 14 * u, by - djup - 2 * u, 28 * u, 3 * u);
      g.fillRect(ax - W * .2, sy + shh * .5 - 2 * u, W * .4, 4 * u);
      for (const [cx, sida] of [[W / 2 - W * .2, 0], [W / 2 + W * .2, 1]]) {
        const sx = cx - sw / 2;
        // tunn ram i mörk aluminium med ljus kant
        const rm = g.createLinearGradient(0, sy, 0, sy + shh); rm.addColorStop(0, '#2c3036'); rm.addColorStop(1, '#16181b');
        g.fillStyle = rm; rr(sx - 3 * u, sy - 3 * u, sw + 6 * u, shh + 6 * u, 4 * u); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .7; rr(sx - 3 * u, sy - 3 * u, sw + 6 * u, shh + 6 * u, 4 * u); g.stroke();
        g.save(); rr(sx, sy, sw, shh, 1.5 * u); g.clip();
        g.fillStyle = '#f4f6f9'; g.fillRect(sx, sy, sw, shh);
        // toppraden i bankens blå med ordmärket
        const tb = g.createLinearGradient(sx, 0, sx + sw, 0); tb.addColorStop(0, '#005fa5'); tb.addColorStop(1, '#0a74c2'); g.fillStyle = tb; g.fillRect(sx, sy, sw, 11 * u);
        if (HB_ORD.complete && HB_ORD.naturalWidth) { const lw = 46 * u, lh = lw * 40 / 374; g.drawImage(HB_ORD, sx + 5 * u, sy + (11 * u - lh) / 2, lw, lh); }
        g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(sx + sw - 6 * u - i * 5 * u, sy + 5.5 * u, 1.3 * u, 0, 7); g.fill(); }
        if (!sida) {
          // översikt: tre tal och en kurva som ritas fram och glider
          for (let i = 0; i < 3; i++) { const kx = sx + 5 * u + i * (sw - 10 * u) / 3; g.fillStyle = '#fff'; rr(kx, sy + 15 * u, (sw - 16 * u) / 3, 14 * u, 2 * u); g.fill();
            g.fillStyle = ['#005fa5', '#2f8a6b', '#c27a2c'][i]; g.fillRect(kx + 3 * u, sy + 19 * u, 12 * u, 2.2 * u); g.fillStyle = '#c9d2dc'; g.fillRect(kx + 3 * u, sy + 24 * u, 18 * u, 1.6 * u); }
          const gx = sx + 5 * u, gw = sw - 10 * u, g0 = sy + 34 * u, gh = shh - 38 * u; g.fillStyle = '#fff'; rr(gx, g0, gw, gh, 2 * u); g.fill();
          g.strokeStyle = '#e3e8ee'; g.lineWidth = .6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(gx + 3, g0 + gh * i / 4); g.lineTo(gx + gw - 3, g0 + gh * i / 4); g.stroke(); }
          const p = lugn ? 1 : Math.min(1, (t % 12) / 4), fk = (x) => g0 + gh * (.62 - .28 * Math.sin(x * 5.2 + 1) * .5 - x * .32 + .06 * Math.sin(x * 17 + t * .3));
          const yta = g.createLinearGradient(0, g0, 0, g0 + gh); yta.addColorStop(0, 'rgba(0, 95, 165, .22)'); yta.addColorStop(1, 'rgba(0, 95, 165, 0)');
          g.beginPath(); g.moveTo(gx + 3, g0 + gh - 2); for (let i = 0; i <= 40 * p; i++) { const x = i / 40; g.lineTo(gx + 3 + (gw - 6) * x, fk(x)); } g.lineTo(gx + 3 + (gw - 6) * p, g0 + gh - 2); g.closePath(); g.fillStyle = yta; g.fill();
          g.beginPath(); for (let i = 0; i <= 40 * p; i++) { const x = i / 40; g[i ? 'lineTo' : 'moveTo'](gx + 3 + (gw - 6) * x, fk(x)); } g.strokeStyle = '#005fa5'; g.lineWidth = 1.3 * u; g.stroke();
          g.fillStyle = '#005fa5'; g.beginPath(); g.arc(gx + 3 + (gw - 6) * p, fk(p), 1.8 * u, 0, 7); g.fill();
        } else {
          // lista med möten/ärenden där en rad i taget markeras, och en blinkande markör
          const aktiv = Math.floor(t / 2.4) % 4;
          for (let i = 0; i < 4; i++) { const ry = sy + 15 * u + i * 12.5 * u; if (i === aktiv) { g.fillStyle = 'rgba(0, 95, 165, .12)'; rr(sx + 3 * u, ry - 1.5 * u, sw - 6 * u, 11 * u, 2 * u); g.fill(); }
            g.fillStyle = ['#005fa5', '#3cadff', '#2f8a6b', '#8a96a3'][i]; g.beginPath(); g.arc(sx + 9 * u, ry + 4 * u, 3 * u, 0, 7); g.fill();
            g.fillStyle = '#2b3a48'; g.fillRect(sx + 16 * u, ry + 1.5 * u, (34 + (i * 13) % 22) * u, 2.2 * u); g.fillStyle = '#b6c0cb'; g.fillRect(sx + 16 * u, ry + 5.5 * u, (24 + (i * 17) % 30) * u, 1.6 * u);
            g.fillStyle = '#c9d2dc'; g.fillRect(sx + sw - 20 * u, ry + 2.5 * u, 13 * u, 2 * u); }
          if (Math.floor(t * 1.6) % 2 === 0 || lugn) { g.fillStyle = '#005fa5'; g.fillRect(sx + 16 * u + 30 * u, sy + shh - 9 * u, 1 * u, 6 * u); }
          g.fillStyle = '#e8edf2'; rr(sx + 14 * u, sy + shh - 10 * u, sw - 28 * u, 8 * u, 4 * u); g.fill();
        }
        // glasreflex och, på kvällen, skärmens sken
        const rf = g.createLinearGradient(sx, sy, sx + sw, sy + shh); rf.addColorStop(0, 'rgba(255,255,255,.18)'); rf.addColorStop(.35, 'rgba(255,255,255,0)'); g.fillStyle = rf; g.fillRect(sx, sy, sw, shh);
        g.restore();
        if (kvall) { g.globalAlpha = .35; g.drawImage(PRICK_BLA, sx - sw * .3, sy - shh * .3, sw * 1.6, shh * 1.6); g.globalAlpha = 1; }
      }
      // tangentbord i aluminium med tangentrader, mus, anteckningsbok med penna och en telefon
      const kbx = W / 2 - 62 * u, kby = by - 6 * u; g.fillStyle = '#d9dcdf'; g.beginPath(); g.moveTo(kbx + 3 * u, kby); g.lineTo(kbx + 121 * u, kby); g.lineTo(kbx + 124 * u, by - .5); g.lineTo(kbx, by - .5); g.closePath(); g.fill();
      g.fillStyle = '#f3f4f5'; for (let rw = 0; rw < 3; rw++) for (let k = 0; k < 14; k++) g.fillRect(kbx + 4 * u + k * 8.4 * u + rw * .6 * u, kby + 1 * u + rw * 1.7 * u, 6.8 * u, 1.1 * u);
      g.fillStyle = '#e9ebed'; g.beginPath(); g.ellipse(W / 2 + 76 * u, by - 2.6 * u, 6 * u, 2.6 * u, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(W / 2 + 76 * u - .4, by - 5 * u, .8, 2.4 * u);
      const nbx = bx + bw * .2; g.fillStyle = '#1f3c5c'; g.beginPath(); g.moveTo(nbx, by - 4 * u); g.lineTo(nbx + 30 * u, by - 4 * u); g.lineTo(nbx + 32 * u, by - .5); g.lineTo(nbx - 2 * u, by - .5); g.closePath(); g.fill();
      g.fillStyle = '#f2efe6'; g.fillRect(nbx + 1 * u, by - 4.4 * u, 28 * u, 1 * u); g.strokeStyle = '#c27a2c'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(nbx + 34 * u, by - 3 * u); g.lineTo(nbx + 52 * u, by - 5 * u); g.stroke();
      g.fillStyle = '#16181b'; rr(bx + bw * .66, by - 2.4 * u, 18 * u, 2.2 * u, 1 * u); g.fill();
      // bordslampa i mörk metall längst till vänster, tänd på kvällen med en ljuskägla över bordet
      const lx = bx + bw * .07, lh2 = 62 * u, lhx = lx + 30 * u, lhy = by - lh2;
      g.strokeStyle = '#2b2e33'; g.lineWidth = 2.4 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, by - 2 * u); g.lineTo(lx + 8 * u, by - lh2 * .55); g.lineTo(lhx, lhy); g.stroke();
      g.fillStyle = '#c9a36a'; g.beginPath(); g.arc(lx + 8 * u, by - lh2 * .55, 2.2 * u, 0, 7); g.fill();
      g.fillStyle = '#2b2e33'; g.beginPath(); g.ellipse(lx, by - 1.5 * u, 11 * u, 2.4 * u, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(lhx - 4 * u, lhy - 5 * u); g.lineTo(lhx + 14 * u, lhy + 1 * u); g.lineTo(lhx + 8 * u, lhy + 10 * u); g.lineTo(lhx - 7 * u, lhy + 2 * u); g.closePath(); g.fill();
      if (kvall) { const fl = .9 + .06 * Math.sin(t * 2.1);
        const kg = g.createLinearGradient(0, lhy + 6 * u, 0, by); kg.addColorStop(0, `rgba(255, 214, 150, ${.42 * fl})`); kg.addColorStop(1, 'rgba(255, 214, 150, 0)');
        g.fillStyle = kg; g.beginPath(); g.moveTo(lhx + 1 * u, lhy + 7 * u); g.lineTo(lhx + 11 * u, lhy + 6 * u); g.lineTo(lhx + 44 * u, by); g.lineTo(lhx - 26 * u, by); g.closePath(); g.fill();
        g.globalAlpha = .8 * fl; g.drawImage(PRICK_VARM, lhx - 30 * u, lhy - 16 * u, 70 * u, 46 * u); g.globalAlpha = 1; }
      // mugg i bankens blå som ångar, och en liten suckulent i betongkruka
      const mx = bx + bw * .8; g.fillStyle = '#005fa5'; rr(mx - 6 * u, by - 14 * u, 12 * u, 14 * u, 2 * u); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(mx - 4.5 * u, by - 12.5 * u, 2 * u, 11 * u);
      g.strokeStyle = '#005fa5'; g.lineWidth = 2 * u; g.beginPath(); g.arc(mx + 7 * u, by - 7 * u, 3.4 * u, -1.3, 1.3); g.stroke();
      if (!lugn) { g.lineWidth = 1.4 * u; for (let i = 0; i < 3; i++) { const fas = (t * .5 + i / 3) % 1, x0 = mx - 3 * u + i * 3 * u; g.strokeStyle = `rgba(255,255,255,${.38 * Math.sin(fas * Math.PI)})`;
        g.beginPath(); for (let s = 0; s <= 8; s++) { const y = by - 16 * u - s * 2.4 * u - fas * 8 * u; g[s ? 'lineTo' : 'moveTo'](x0 + Math.sin(s * .9 + t * 1.6 + i) * 1.8 * u, y); } g.stroke(); } }
      const vx = bx + bw * .91; g.fillStyle = '#b9b6ae'; rr(vx - 8 * u, by - 13 * u, 16 * u, 13 * u, 2.5 * u); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(vx - 6.5 * u, by - 12 * u, 2 * u, 11 * u);
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .32, L = (9 + (i % 3) * 3) * u, sv = Math.sin(t * .7 + i) * .04;
        g.save(); g.translate(vx, by - 13 * u); g.rotate(a + Math.PI / 2 + sv); g.fillStyle = i % 2 ? '#6f9a73' : '#5a8a62'; g.beginPath(); g.ellipse(0, -L * .5, 2.6 * u, L * .55, 0, 0, 7); g.fill(); g.restore(); }
      // stilren kontorsstol (användaren: "gör stolen mer stilren"): en mjukt rundad rygg i ett stycke, tunn sits, smala armstöd,
      // en kolonn och en låg fot – grafitgrå med ett svagt ljus längs kanten, inga nätlinjer eller skruvar.
      const cx = W / 2 + W * .27, sb = fy + 8 * u, cs = 1.05 * u, mork = kvall ? '#2a2e35' : '#343a42', ljus = kvall ? 'rgba(255, 220, 180, .16)' : 'rgba(255,255,255,.22)';
      g.fillStyle = 'rgba(40, 30, 20, .16)'; g.beginPath(); g.ellipse(cx, sb + 3 * cs, 30 * cs, 4 * cs, 0, 0, 7); g.fill();
      g.strokeStyle = mork; g.lineCap = 'round'; g.lineWidth = 2.6 * cs;
      for (const dx of [-26, -13, 13, 26]) { g.beginPath(); g.moveTo(cx, sb - 3 * cs); g.lineTo(cx + dx * cs, sb + (Math.abs(dx) > 20 ? 0 : 3) * cs); g.stroke(); }
      g.fillStyle = mork; for (const dx of [-26, -13, 13, 26]) { g.beginPath(); g.arc(cx + dx * cs, sb + (Math.abs(dx) > 20 ? 1.5 : 4.5) * cs, 1.8 * cs, 0, 7); g.fill(); }
      const kol = g.createLinearGradient(cx - 2 * cs, 0, cx + 2 * cs, 0); kol.addColorStop(0, '#7d848d'); kol.addColorStop(.5, '#d9dde2'); kol.addColorStop(1, '#6a7179');
      g.fillStyle = kol; g.fillRect(cx - 1.8 * cs, sb - 30 * cs, 3.6 * cs, 27 * cs);
      const sit = g.createLinearGradient(0, sb - 38 * cs, 0, sb - 30 * cs); sit.addColorStop(0, '#454c55'); sit.addColorStop(1, mork);
      g.fillStyle = sit; rr(cx - 24 * cs, sb - 38 * cs, 48 * cs, 8 * cs, 4 * cs); g.fill();
      for (const sd of [-1, 1]) { g.strokeStyle = mork; g.lineWidth = 2.4 * cs; g.beginPath(); g.moveTo(cx + sd * 20 * cs, sb - 37 * cs); g.lineTo(cx + sd * 22 * cs, sb - 50 * cs); g.lineTo(cx + sd * 12 * cs, sb - 50 * cs); g.stroke(); }
      const ry0 = sb - 98 * cs, ry1 = sb - 42 * cs, rw = 40 * cs;
      const rygg = g.createLinearGradient(cx - rw / 2, 0, cx + rw / 2, 0); rygg.addColorStop(0, mork); rygg.addColorStop(.45, kvall ? '#3b414a' : '#4a525c'); rygg.addColorStop(1, mork);
      g.fillStyle = rygg; rr(cx - rw / 2, ry0, rw, ry1 - ry0, [16 * cs, 16 * cs, 9 * cs, 9 * cs]); g.fill();
      g.strokeStyle = ljus; g.lineWidth = 1; rr(cx - rw / 2 + 1, ry0 + 1, rw - 2, ry1 - ry0 - 2, [15 * cs, 15 * cs, 8 * cs, 8 * cs]); g.stroke();
      g.fillStyle = mork; g.fillRect(cx - 2 * cs, ry1 - 1, 4 * cs, sb - 38 * cs - ry1 + 2);
    }
    function bygga(W, H, fas) {
      const P = { ...palett('motionar', fas), ...(fas === 'kvall' ? { himmel: ['#6c7cb4', '#b597ae', '#efc09c'], ljus: .62 } : fas === 'natt' ? { himmel: ['#26375f', '#4d5888', '#8f81a0'], ljus: .7 } : {}) }, k = dpr(), r = slump(2026), M = 24, hor = Math.min(H - 60, +cv.dataset.hor || H * .72), kvall = fas === 'kvall' || fas === 'natt';
      const POST = [3, W / 3, W * 2 / 3, W - 3];
      // utsikten: staden ur fokus med dis
      const s = byggStad(W, H, { p: P, bas: hor - 2, maxH: 300, profil: (x) => .45 + .55 * Math.min(1, Math.abs(x - .5) * 2.2), seed: 2026, M });
      const ut = duk((W + 2 * M) * k, H * k), ug = ut.getContext('2d'); ug.scale(k, k);
      ug.drawImage(himmel(W + 2 * M, H, P, k, hor, { sol: false }), 0, 0, W + 2 * M, H);
      // himlen med mer ljus och känsla (användaren: "snyggare himmel och ljus och känsla"): glöd vid horisonten, en låg sol (månen
      // på natten) med gloria, långa mjuka molnslöjor, svaga stjärnor på kvällen och dis mellan husens lager så att staden får djup.
      const UW = W + 2 * M, natt = fas === 'natt', kv = fas === 'kvall', sr = slump(77);
      if (kv || natt) for (let n = 0; n < 70; n++) { const y = Math.pow(sr(), 1.8) * hor * .55; ug.globalAlpha = (natt ? .75 : .35) * (1 - y / (hor * .55)) * (.4 + sr() * .6);
        ug.fillStyle = '#fff'; ug.beginPath(); ug.arc(sr() * UW, y, .4 + sr() * .7, 0, 7); ug.fill(); }
      ug.globalAlpha = 1;
      const solX = UW * (kv ? .72 : natt ? .78 : .24), solY = kv ? hor - 120 : natt ? hor * .22 : hor * .3, solR = kv ? 22 : natt ? 13 : 18;
      const glod = ug.createLinearGradient(0, hor - 300, 0, hor);
      glod.addColorStop(0, 'rgba(255,255,255,0)'); glod.addColorStop(.65, kv ? 'rgba(255, 176, 128, .35)' : natt ? 'rgba(140, 130, 200, .22)' : 'rgba(255, 246, 228, .4)'); glod.addColorStop(1, kv ? 'rgba(255, 214, 160, .6)' : natt ? 'rgba(170, 150, 210, .3)' : 'rgba(255, 252, 240, .55)');
      ug.fillStyle = glod; ug.fillRect(0, hor - 300, UW, 300);
      ug.save(); ug.globalCompositeOperation = 'lighter';
      const halo = ug.createRadialGradient(solX, solY, 0, solX, solY, solR * 9);
      halo.addColorStop(0, kv ? 'rgba(255, 196, 140, .55)' : natt ? 'rgba(200, 210, 255, .3)' : 'rgba(255, 248, 225, .6)'); halo.addColorStop(.25, kv ? 'rgba(255, 150, 110, .18)' : natt ? 'rgba(160, 170, 230, .1)' : 'rgba(255, 240, 210, .2)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
      ug.fillStyle = halo; ug.fillRect(solX - solR * 9, solY - solR * 9, solR * 18, solR * 18); ug.restore();
      const skiva = ug.createRadialGradient(solX - solR * .3, solY - solR * .3, 0, solX, solY, solR);
      skiva.addColorStop(0, natt ? '#fbfaf2' : '#fffaf0'); skiva.addColorStop(1, kv ? '#ffc88e' : natt ? '#dcdfe8' : '#fff1cf');
      ug.fillStyle = skiva; ug.beginPath(); ug.arc(solX, solY, solR, 0, 7); ug.fill();
      if (natt) { ug.fillStyle = 'rgba(180, 185, 200, .25)'; [[-4, -3, 3], [5, 2, 2.2], [-2, 6, 1.6]].forEach(([dx, dy, rr2]) => { ug.beginPath(); ug.arc(solX + dx, solY + dy, rr2, 0, 7); ug.fill(); }); }
      for (let n = 0; n < 7; n++) { const cy = hor * (.12 + sr() * .5), cx = sr() * UW, rx = 70 + sr() * 120, ry = 5 + sr() * 7;
        ug.save(); ug.translate(cx, cy); ug.scale(1, ry / rx); const cg = ug.createRadialGradient(0, 0, 0, 0, 0, rx);
        const mf = kv ? '255, 214, 200' : natt ? '150, 160, 210' : '255, 255, 255'; cg.addColorStop(0, `rgba(${mf}, ${kv ? .42 : natt ? .14 : .55})`); cg.addColorStop(1, `rgba(${mf}, 0)`);
        ug.fillStyle = cg; ug.fillRect(-rx, -rx, rx * 2, rx * 2); ug.restore(); }
      s.lager.forEach((c, i) => { ug.drawImage(c, 0, 0, UW, H); // skarp utsikt – ingen oskärpa
        if (i < s.lager.length - 1) { const hz = ug.createLinearGradient(0, hor - 260, 0, hor); hz.addColorStop(0, 'rgba(255,255,255,0)');
          hz.addColorStop(1, kv ? 'rgba(250, 200, 180, .32)' : natt ? 'rgba(120, 120, 170, .25)' : 'rgba(236, 242, 250, .42)'); ug.fillStyle = hz; ug.fillRect(0, hor - 260, UW, 260); } });
      { const rf = ug.createLinearGradient(solX - 200, 0, solX + 200, 0); rf.addColorStop(0, 'rgba(255,255,255,0)'); rf.addColorStop(.5, kv ? 'rgba(255, 190, 140, .22)' : natt ? 'rgba(0,0,0,0)' : 'rgba(255, 248, 230, .18)'); rf.addColorStop(1, 'rgba(255,255,255,0)');
        ug.save(); ug.globalCompositeOperation = 'lighter'; ug.fillStyle = rf; ug.fillRect(solX - 200, hor - 240, 400, 240); ug.restore(); } // solens ljus i husens sidor
      const dis = ug.createLinearGradient(0, hor - 240, 0, hor); dis.addColorStop(0, 'rgba(246,245,238,0)'); dis.addColorStop(1, kvall ? 'rgba(230,214,220,.42)' : 'rgba(250,248,240,.55)');
      // rummet: poster, golvlist, golv, reflexer, möbler
      const rum = duk(W * k, H * k), g = rum.getContext('2d'); g.scale(k, k);
      const postF = kvall ? ['#5b5650', '#3c3935'] : ['#f3eee3', '#d6cfbf'];
      for (const x of POST) { const w = x < 10 || x > W - 10 ? 8 : 5, gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, postF[0]); gr.addColorStop(1, postF[1]);
        g.fillStyle = gr; g.fillRect(x - w / 2, 0, w, hor + 2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - w / 2, 0, .8, hor); }
      g.fillStyle = kvall ? '#4a4540' : '#ebe5d8'; g.fillRect(0, hor - 3, W, 9); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, hor - 3, W, 1);
      const gy = hor + 6, golv = g.createLinearGradient(0, gy, 0, H);
      golv.addColorStop(0, kvall ? '#b59c82' : '#e8dac3'); golv.addColorStop(1, kvall ? '#8e7660' : '#d7c3a3'); g.fillStyle = golv; g.fillRect(0, gy, W, H - gy);
      // plankor mot en flyktpunkt bakom kroppen
      const fx = W / 2, fy = hor - 260; g.strokeStyle = kvall ? 'rgba(60,40,25,.16)' : 'rgba(120,88,52,.12)'; g.lineWidth = .8;
      for (let x = -W; x <= 2 * W; x += 40) { const u = (gy - fy) / (H - fy); g.beginPath(); g.moveTo(fx + (x - fx) * u, gy); g.lineTo(x, H); g.stroke(); }
      for (let n = 0; n < 40; n++) { const y = gy + Math.pow(r(), 1.6) * (H - gy), x = r() * W; g.globalAlpha = .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + (y - gy) * .08, y); g.stroke(); }
      g.globalAlpha = 1;
      // fönstrens mjuka reflex i golvet
      for (let i = 0; i < 3; i++) { const x0 = POST[i] + 5, x1 = POST[i + 1] - 5, rg = g.createLinearGradient(0, gy, 0, gy + 170);
        rg.addColorStop(0, kvall ? 'rgba(255, 220, 180, .14)' : 'rgba(255,255,255,.34)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(x0, gy, x1 - x0, 170); }
      const lx = W * .2, ly = hor + 8; // (skrivbordet ritas i ritaHB)
      // växterna står längre bort (användaren: "växten med … så allt ser verkligare ut och inte billigt"): en stor till höger, en mindre
      // till vänster – samma avstånd som skrivbordet, så att avataren får fokus.
      vaxt(g, W * .95, hor + 10, .62, r, kvall); vaxt(g, W * .06, hor + 8, .44, r, kvall);
      // läsbarheten: ljust dis bakom rubriken överst och ljus bakom kroppen
      // ljusschakten (dag) – förritade: snett från fönstren ned till golvet, posterna lämnar skuggor emellan
      const sk = duk(W * k, H * k), sg = sk.getContext('2d'); sg.scale(k, k); const dx = W * .2;
      if (!kvall) for (let i = 0; i < 3; i++) { const x0 = POST[i] + 4, x1 = POST[i + 1] - 4;
        const st = sg.createLinearGradient(0, 0, 0, H); st.addColorStop(0, 'rgba(255, 246, 222, .0)'); st.addColorStop(.35, 'rgba(255, 244, 214, .26)'); st.addColorStop(1, 'rgba(255, 244, 214, .06)');
        sg.fillStyle = st; sg.beginPath(); sg.moveTo(x0, 0); sg.lineTo(x1, 0); sg.lineTo(x1 + dx, H); sg.lineTo(x0 + dx, H); sg.closePath(); sg.fill();
        const u0 = (gy - 0) / H; sg.fillStyle = 'rgba(255, 240, 200, .5)'; sg.beginPath(); sg.moveTo(x0 + dx * u0, gy); sg.lineTo(x1 + dx * u0, gy); sg.lineTo(x1 + dx, H); sg.lineTo(x0 + dx, H); sg.closePath(); sg.fill(); }
      const moln = []; // molnen togs bort – de syntes som fläckar på kvällshimlen
      return { P, s, hor, gy, M, W, H, k, kvall, natt: fas === 'natt', ut, rum, sk, moln, lampa: [lx, ly - 56], POST,
        stoft: Array.from({ length: 30 }, () => ({ u: r(), v: r(), s: .7 + r() * 1.3, t: 4 + r() * 7, f: r() * 6.28 })) };
    }
    function rita(nu) {
      const m = passa(cv); if (!m) return; const { g, W, H } = m;
      const fas = fasNu(), ny = `${W}x${H}${fas}${dpr()}${cv.dataset.hor}`;
      if (ny !== nyckel) { b = bygga(W, H, fas); nyckel = ny; }
      const t = lugn ? 6 : nu / 1000, { P, s, hor, M } = b; mus += (musMal - mus) * .05;
      const px = -M; // låst bakgrund – rör sig inte (användaren)
      g.clearRect(0, 0, W, H); if (!b.utB) { const sudda = (src, r) => { const c = duk(src.width, src.height), x = c.getContext('2d'); x.filter = `blur(${r * b.k}px)`; x.drawImage(src, 0, 0); return c; };
        b.utB = b.ut; b.rumB = sudda(b.rum, .7); } // utsikten skarp (användaren: "man ser bakgrunden och himlen och staden") // utsikten och rummet står still – suddas en gång, inte i varje bild
      g.drawImage(b.utB, px, 0, W + 2 * M, H);
      for (const o of b.moln) { const x = ((o.x0 + t * o.v) % (W + o.w)) - o.w; g.drawImage(o.c, x + px * .5, hor * (.12 + o.i * .14), o.w, o.h); }
      ritaFonster(g, s, P, t, P.ljus, [px + M, px + M, px + M], .85);
      ritaNat(g, s, P, t, px + M, .7);
      { // staden lever (användaren: "snyggare animering"): horisonten andas, trafiken glider förbi vid stadens fot, röda hinderljus blinkar på de högsta taken
        const kv = b.kvall, hz = g.createLinearGradient(0, hor - 90, 0, hor); hz.addColorStop(0, 'rgba(255,255,255,0)');
        hz.addColorStop(1, kv ? `rgba(255, 190, 140, ${.16 + .08 * Math.sin(t * .35)})` : `rgba(255, 250, 235, ${.12 + .06 * Math.sin(t * .35)})`); g.fillStyle = hz; g.fillRect(0, hor - 90, W, 90);
        const vy = hor - 5;
        for (let i = 0; i < 14; i++) { const fart = (i % 2 ? 1 : -1) * (14 + (i * 7) % 11), x = (((i * 61.7 + t * fart) % (W + 40)) + W + 40) % (W + 40) - 20, y = vy + (i % 2) * 1.6;
          const fram = fart > 0; g.globalAlpha = kv ? .95 : .5; g.drawImage(fram ? PRICK_VARM : PRICK_ROD, x - 3, y - 2, 6, 4);
          g.globalAlpha = kv ? .35 : .15; g.drawImage(fram ? PRICK_VARM : PRICK_ROD, x - (fram ? 0 : 9), y - 1.5, 9, 3); }
        g.globalAlpha = 1;
        const tak = (s.noder || []).filter((n) => n[0] > 4 && n[0] < W - 4).sort((a, c) => a[1] - c[1]).slice(0, 3);
        tak.forEach(([x, y], i) => { const bl = Math.max(0, Math.sin(t * 2.4 + i * 2.1)); if (bl < .2) return; g.globalAlpha = bl * (kv ? 1 : .7);
          g.drawImage(PRICK_ROD, x - 5, y - 9, 10, 10); g.fillStyle = '#ff6b6b'; g.fillRect(x - .7, y - 4.7, 1.4, 1.4); });
        g.globalAlpha = 1; }
      if (!lugn) { // fåglar som drar förbi på dagen (flygplanet togs bort – användaren)
        const p = (t % 46) / 16;
        if (p < 1 && !b.kvall) { g.strokeStyle = 'rgba(40, 50, 62, .55)'; g.lineWidth = 1.1; g.lineCap = 'round';
          for (let i = 0; i < 5; i++) { const x = -30 + p * (W + 60) - i * 13 + (i % 2) * 4, y = hor * .3 + i * 5 + Math.sin(t * 2 + i) * 2, v = 2.6 + Math.sin(t * 9 + i * 1.7) * 1.6;
            g.beginPath(); g.moveTo(x - 4, y - v * .4); g.quadraticCurveTo(x - 2, y - v, x, y); g.quadraticCurveTo(x + 2, y - v, x + 4, y - v * .4); g.stroke(); } }
      }
      // kontoret längre bort (användaren: "så avataren är i fokus … snygg separation"): rummet och skrivbordet ritas lätt ur fokus,
      // ett dis lägger sig över bakgrunden och ett mjukt ljus står bakom avataren.
      g.drawImage(b.rumB, 0, 0, W, H);
      const bd = b.bordDuk || (b.bordDuk = duk(W * b.k, H * b.k)), bg = bd.getContext('2d'); bg.setTransform(b.k, 0, 0, b.k, 0, 0); bg.clearRect(0, 0, W, H); ritaHB(bg, b, t);
      g.save(); g.filter = 'blur(.9px)'; g.drawImage(bd, 0, 0, W, H); g.restore();
      const dis = g.createLinearGradient(0, b.gy - 110, 0, b.gy + 50);
      dis.addColorStop(0, b.kvall ? 'rgba(70, 76, 120, 0)' : 'rgba(246, 245, 238, 0)'); dis.addColorStop(.75, b.kvall ? 'rgba(70, 76, 120, .2)' : 'rgba(246, 245, 238, .28)'); dis.addColorStop(1, b.kvall ? 'rgba(70, 76, 120, .08)' : 'rgba(246, 245, 238, .1)');
      g.fillStyle = dis; g.fillRect(0, b.gy - 110, W, 160);
      const halo = g.createRadialGradient(W / 2, b.gy - 70, 0, W / 2, b.gy - 70, W * .42);
      halo.addColorStop(0, b.kvall ? 'rgba(255, 236, 214, .3)' : 'rgba(255, 255, 255, .5)'); halo.addColorStop(.6, b.kvall ? 'rgba(255, 236, 214, .1)' : 'rgba(255, 255, 255, .16)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = halo; g.fillRect(0, 0, W, H);
      if (!b.kvall) { g.globalAlpha = .8 + .2 * Math.sin(t * .45); g.drawImage(b.sk, 0, 0, W, H); g.globalAlpha = 1;
        // damm som driver i ljusschakten
        for (const d of b.stoft) { const i = Math.floor(d.u * 3), x0 = b.POST[i] + 6, x1 = b.POST[i + 1] - 6, y = ((d.v * H - t * d.t) % H + H) % H, x = x0 + (x1 - x0) * ((d.u * 3) % 1) + W * .2 * (y / H) + Math.sin(t * .4 + d.f) * 4;
          g.globalAlpha = (.18 + .3 * (Math.sin(t * .8 + d.f) * .5 + .5)) * Math.min(1, y / 120); g.drawImage(PRICK_VARM, x - d.s * 2.5, y - d.s * 2.5, d.s * 5, d.s * 5); } g.globalAlpha = 1; }
      else { const [lx, ly] = b.lampa, a = .85 + .1 * Math.sin(t * .6);
        g.globalAlpha = a; const rg = g.createRadialGradient(lx, ly + 4, 0, lx, ly + 4, 120); rg.addColorStop(0, 'rgba(255, 206, 140, .75)'); rg.addColorStop(1, 'rgba(255, 214, 150, 0)');
        void rg; void lx; void ly; const pg = g.createRadialGradient(W / 2, b.gy + 60, 0, W / 2, b.gy + 60, W * .6); pg.addColorStop(0, 'rgba(255, 214, 160, .3)'); pg.addColorStop(1, 'rgba(255,226,180,0)');
        g.fillStyle = pg; g.fillRect(0, b.gy, W, H - b.gy); g.globalAlpha = 1; }
      // djupet (användaren: "bättre djupkänsla"): glasväggen speglar rummet svagt, en ljuspöl på golvet under avataren och mörkare
      // golvhörn, och närmast kameran stora blad i hörnen – mjukt ur fokus och mörkare – som ramar in bilden i tre plan
      { const kv = b.kvall, gy = b.gy;
        const sp = g.createLinearGradient(0, 0, W, hor); sp.addColorStop(0, 'rgba(255,255,255,0)'); sp.addColorStop(.42, 'rgba(255,255,255,0)'); sp.addColorStop(.5, kv ? 'rgba(255, 230, 200, .07)' : 'rgba(255,255,255,.14)'); sp.addColorStop(.62, 'rgba(255,255,255,0)');
        g.fillStyle = sp; g.fillRect(0, 0, W, hor);
        const pol = g.createRadialGradient(W / 2, gy + 40, 0, W / 2, gy + 40, W * .5); pol.addColorStop(0, kv ? 'rgba(255, 220, 170, .22)' : 'rgba(255, 255, 250, .32)'); pol.addColorStop(1, 'rgba(255,255,255,0)');
        g.save(); g.translate(0, gy + 40); g.scale(1, .32); g.translate(0, -(gy + 40)); g.fillStyle = pol; g.fillRect(0, gy - 200, W, 400); g.restore();
        const vin = g.createRadialGradient(W / 2, gy + 30, W * .3, W / 2, gy + 30, W * .85); vin.addColorStop(0, 'rgba(0,0,0,0)'); vin.addColorStop(1, kv ? 'rgba(10, 8, 20, .42)' : 'rgba(40, 34, 26, .22)');
        g.fillStyle = vin; g.fillRect(0, gy - 40, W, H - gy + 40);
        if (!b.forgrund) { const fk = duk(W * b.k, H * b.k), fg = fk.getContext('2d'), tmp = duk(W * b.k, H * b.k), tg = tmp.getContext('2d'); tg.scale(b.k, b.k);
          const blad = (x0, y0, sid) => { for (let i = 0; i < 9; i++) { const a = (-.2 - i * .17) * sid + (sid < 0 ? Math.PI : 0), l = 70 + (i % 3) * 26, bx = x0 + Math.cos(a) * l * .55, by = y0 + Math.sin(a) * l * .55 - i * 6;
              const lg = tg.createLinearGradient(x0, y0, bx, by); lg.addColorStop(0, kv ? '#0f2416' : '#1d3d26'); lg.addColorStop(1, kv ? '#1f3d28' : '#3d6b47');
              tg.fillStyle = lg; tg.beginPath(); tg.ellipse(bx, by, l * .5, l * .16, a, 0, 7); tg.fill(); } };
          blad(-14, H + 6, 1); blad(W + 14, H + 6, -1);
          fg.filter = `blur(${3.2 * b.k}px)`; fg.drawImage(tmp, 0, 0); b.forgrund = fk; }
        const sv = lugn ? 0 : Math.sin(t * .5) * 2.2; g.drawImage(b.forgrund, sv, Math.abs(sv) * .3, W, H); }
    }
    return registrera(cv, rita, 30);
  }

  /* ---- 06 loopen: en rAF för alla dukar, bara de som syns ritas, ingen ritning när fliken är dold ---- */
  const aktiva = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((lista) => lista.forEach((x) => { for (const a of aktiva) if (a.cv === x.target) a.syns = x.isIntersecting; })) : null;
  let rafId = 0;
  function loop(nu) {
    rafId = 0; if (!aktiva.size) return;
    const arkOppet = document.querySelector('[data-ark-oppet]'); // scener bakom ett öppet ark vilar (spelet i arket får hela bildtiden)
    for (const s of [...aktiva]) { if (!s.cv.isConnected) { aktiva.delete(s); io?.unobserve(s.cv); continue; }
      if (!s.syns || document.hidden || (arkOppet && !s.cv.closest('.ark'))) continue; if (nu - s.sist < 1000 / s.fps - 4) continue; s.sist = nu; s.rita(nu); }
    if (!lugn && aktiva.size) rafId = requestAnimationFrame(loop);
  }
  function registrera(cv, rita, fps) {
    const s = { cv, rita, fps, sist: 0, syns: !io };
    aktiva.add(s); io?.observe(cv);
    // första ritningen (med bygget av lagren) en bild efter att vyn byggts – annars hamnade allt i samma bild och gav ett hack vid flikbytet
    requestAnimationFrame(() => requestAnimationFrame((nu) => { if (cv.isConnected) { s.rita(nu); s.sist = nu; } if (!lugn && !rafId) rafId = requestAnimationFrame(loop); }));
    return { stoppa() { aktiva.delete(s); io?.unobserve(cv); } };
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !lugn && !rafId && aktiva.size) rafId = requestAnimationFrame(loop); });
  window.UPHBScen = { intro, stad, kontor, park: kontor, fasNu };
})();

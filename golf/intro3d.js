/* Golfintrot i riktig 3D (2026-12-15, användaren: "en golf boll som star i focus in zoomad … hur bollen blir slaggen snyggt … fyller upp högt
   och iväg … i riktigt böjd rörelse och där uppe i luften … allt stannar … vissar logortyperna", "klubban har en logo som är 3d gjort …
   så den sticker ut lite från den sidan den slår på så den kan göra de trycket på bollen").
   Egen WebGL utan bibliotek, två program: BAK = himmel, moln, skog och bana räknade per bildpunkt (kameran får vara var som helst),
   FS = boll (362 gropar räknade i shadern), driver med loggan som relief (skal på skal), peg, gräs, spårljus, flisor och molntussar.
   Mått i meter, målet ligger åt +z. Samma scen ritar introt (start) och bakgrunden på Idag och Kropp (bgSkapa).
   window.UPGolfIntro.start(splash) → true om scenen körs. window.UPGolfIntroTid = fryst tid i sekunder (test). */
(() => {
  'use strict';
  const T = 2.35, LAND = T + 2.35;             // träffen och när bollen star still i luften (--tn-t och --gf-m i css/golf.css)
  const R = 0.02135, HT = 0.046, TEE = [0, HT, 0]; // golfbollens radie och höjd på peggen
  // ---- matriser (kolumnvis, som WebGL) ----
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const flytt = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rot = (a, v) => { const c = Math.cos(v), s = Math.sin(v), k = 1 - c, [x, y, z] = a; return new Float32Array([x * x * k + c, x * y * k + z * s, x * z * k - y * s, 0, x * y * k - z * s, y * y * k + c, y * z * k + x * s, 0, x * z * k + y * s, y * z * k - x * s, z * z * k + c, 0, 0, 0, 0, 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; };
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const prick = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const bland = (a, b, t) => a + (b - a) * t, blandV = (a, b, t) => [0, 1, 2].map((i) => bland(a[i], b[i], t));
  const kl01 = (x) => Math.min(1, Math.max(0, x)), mjuk = (a, b, x) => { const t = kl01((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mjuk5 = (a, b, x) => { const t = kl01((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const slump = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // mjuk kurva genom tidpunkter utan att skjuta över (monoton hermite)
  const kurva = (P) => { const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) { const a = d[i - 1] ?? 0, b = d[i] ?? 0; m.push(a * b <= 0 ? 0 : 2 * a * b / (a + b)); }
    return (t) => { if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (t > P[i + 1][0]) i++;
      const h = P[i + 1][0] - P[i][0], x = (t - P[i][0]) / h, x2 = x * x, x3 = x2 * x;
      return (2 * x3 - 3 * x2 + 1) * P[i][1] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * P[i + 1][1] + (x3 - x2) * h * m[i + 1]; }; };
  const LIE = 56 * Math.PI / 180, SKAFT = [Math.cos(LIE), Math.sin(LIE), 0], SVING = 1.5, AXEL = kr([0, 0, 1], SKAFT);

  // ---- geometri: 9 tal per hörn = läge, normal, typ, u, v ----
  function bygg() {
    const ut = [], ind = [], del = {};
    const borja = (n) => { del[n] = [ind.length, 0]; }, sluta = (n) => { del[n][1] = ind.length - del[n][0]; };
    const ror = (a, b, ra, rb, typ, v0, v1, seg = 32) => { const t = nrm(sub(b, a)), e1 = nrm(kr(t, Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = kr(t, e1), b0 = ut.length / 9;
      for (let k = 0; k <= 1; k++) for (let j = 0; j <= seg; j++) { const f = j / seg * Math.PI * 2, q = plus(e1.map((x) => x * Math.cos(f)), e2, Math.sin(f)), p = plus(k ? b : a, q, k ? rb : ra); ut.push(...p, ...q, typ, j / seg, k ? v1 : v0); }
      for (let j = 0; j < seg; j++) { const a0 = b0 + j, a1 = a0 + seg + 1; ind.push(a0, a0 + 1, a1, a0 + 1, a1 + 1, a1); } };
    borja('boll'); { const NU = 120, NV = 72;
      for (let i = 0; i <= NV; i++) { const v = i / NV * Math.PI; for (let j = 0; j <= NU; j++) { const u = j / NU * Math.PI * 2, n = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]; ut.push(n[0] * R, n[1] * R, n[2] * R, ...n, 4, 0, 0); } }
      for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + NU + 1; ind.push(a, b, a + 1, a + 1, b, b + 1); } } sluta('boll');
    // drivern: ringar från slagytan (z = 0) och 11 cm bakåt, kronan rundad och sulan flatare; normalerna räknas ur nätet
    borja('klubba'); { const S = 46, M = 96, b0 = ut.length / 9, P = [];
      const w = (s) => (s < 0.3 ? bland(0.0515, 0.0605, Math.sin(s / 0.3 * Math.PI / 2)) : 0.0605 * Math.pow(Math.max(0, 1 - Math.pow((s - 0.3) / 0.7, 2.15)), 0.56));
      const upp = (s) => (s < 0.3 ? bland(0.0262, 0.0355, Math.sin(s / 0.3 * Math.PI / 2)) : 0.0355 * Math.pow(Math.max(0, 1 - Math.pow((s - 0.3) / 0.7, 1.75)), 0.72));
      const ner = (s) => 0.0258 * Math.pow(Math.max(0, 1 - Math.pow(s, 3)), 0.6);
      const punkt = (s, f, k = 1) => { const co = Math.cos(f), n = Math.sin(f), e = bland(0.8, 1, Math.min(1, s * 3)), ta = co < 0 ? 1.07 : 0.93, x = Math.sign(co) * Math.pow(Math.abs(co), e) * w(s) * ta, hoj = 1 + (co < 0 ? 0.06 : -0.1) * Math.abs(co);
        return [x * k + 0.007 * s * s, (n > 0 ? upp(s) : ner(s)) * hoj * Math.sign(n) * Math.pow(Math.abs(n), n > 0 ? e : 0.72) * k]; };
      const RING = [[0, 0.955, 0], [0, 0.985, -0.0009], [0.004, 1, -0.0026]]; // fasen mellan slagytan och kroppen
      for (let i = 0; i <= S; i++) { const q = i < 3 ? RING[i] : null, s = q ? q[0] : 0.004 + 0.996 * Math.sin((i - 2) / (S - 2) * Math.PI / 2); for (let j = 0; j <= M; j++) { const f = j / M * Math.PI * 2, [x, y] = punkt(s, f, q ? q[1] : 1); P.push([x, y, q ? q[2] : -0.0026 - 0.112 * s, q ? i * 0.004 : s + 0.012, f]); } }
      const N = P.map(() => [0, 0, 0]), idx = []; for (let i = 0; i < S; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push([a, b, a + 1], [a + 1, b, b + 1]); }
      for (const [a, b, c] of idx) { const n = kr(sub(P[b], P[a]), sub(P[c], P[a])); for (const v of [a, b, c]) N[v] = plus(N[v], n); }
      for (let i = 0; i <= S; i++) { const a = i * (M + 1), b = a + M, n = plus(N[a], N[b]); N[a] = N[b] = n; }
      P.forEach((p, i) => { let n = nrm(N[i]); if (prick(n, [p[0], p[1], p[2] + 0.04]) < 0) n = n.map((x) => -x); ut.push(p[0], p[1], p[2], ...n, 1, p[3], p[4]); }); for (const q of idx) ind.push(...q.map((x) => x + b0));
      const m = ut.length / 9; ut.push(0, 0, 0, 0, 0, 1, 2, 0, 0); // slagytan
      for (let j = 0; j <= M; j++) { const [x, y] = punkt(0, j / M * Math.PI * 2, 0.955); ut.push(x, y, 0, 0, 0, 1, 2, x, y); } for (let j = 0; j < M; j++) ind.push(m, m + 1 + j, m + 2 + j);
      const h = [0.044, 0.018, -0.018], a = SKAFT; ror(plus(h, a, -0.012), plus(h, a, 0.02), 0.0098, 0.0074, 3, 0, 0.3); ror(plus(h, a, 0.02), plus(h, a, 0.0225), 0.0077, 0.0077, 3, 0.8, 0.8); ror(plus(h, a, 0.0225), plus(h, a, 0.042), 0.0072, 0.0052, 3, 0.5, 0.6); ror(plus(h, a, 0.042), plus(h, a, 0.82), 0.0046, 0.0072, 3, 1, 2); ror(plus(h, a, 0.82), plus(h, a, 1.09), 0.0098, 0.0128, 3, 3, 4); } sluta('klubba');
    // loggan som relief på slagytan: 30 skal från ytan och 3,4 mm ut, shadern klipper varje skal efter loggans form
    borja('relief'); { const N = 30, B = 0.032, H = 0.016; for (let i = 0; i < N; i++) { const z = 0.0001 + i / (N - 1) * 0.0034, m = ut.length / 9; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ut.push(x * B, y * H, z, i / (N - 1), 0, 1, 5, x * 0.5 + 0.5, 0.5 - y * 0.5); ind.push(m, m + 1, m + 2, m, m + 2, m + 3); } } sluta('relief');
    // peggen: en skål och ett smalt skaft ned i marken
    borja('peg'); { const PR = [[0.0016, -0.06], [0.0022, -0.02], [0.0024, 0], [0.0036, 0.004], [0.0056, 0.0072], [0.0058, 0.0084], [0.004, 0.0078]], b0 = ut.length / 9, seg = 28;
      PR.forEach(([r, y], i) => { const q = PR[Math.min(i + 1, PR.length - 1)], p = PR[Math.max(0, i - 1)], n = nrm([q[1] - p[1], p[0] - q[0], 0]); for (let j = 0; j <= seg; j++) { const f = j / seg * Math.PI * 2; ut.push(Math.cos(f) * r, y, Math.sin(f) * r, Math.cos(f) * n[0], n[1], Math.sin(f) * n[0], 6, i / 6, 0); } });
      for (let i = 0; i < PR.length - 1; i++) for (let j = 0; j < seg; j++) { const a0 = b0 + i * (seg + 1) + j, a1 = a0 + seg + 1; ind.push(a0, a0 + 1, a1, a0 + 1, a1 + 1, a1); } } sluta('peg');
    // gräset: tunna böjda strån som smalnar av i fyra led, i tuvor, tätast runt bollen och ut till tre meter
    const BIT = 9000, ANT = 45000, gr = new Float32Array(ANT * 7 * 9), gi = new Uint16Array(BIT * 15), RINGAR = [0.06, 0.12, 0.22, 0.4, 0.7, 1.15, 1.8, 4], plats = (i) => [0.01 + 3 * Math.pow(slump(i + 0.1), 2.15), slump(i + 0.37) * 6.2832], ruta = (i) => { const [r, f] = plats(i); return RINGAR.findIndex((x) => r < x) * 16 + Math.min(15, Math.floor(f / 6.2832 * 16)); }, ORD = Array.from({ length: ANT }, (_, i) => [ruta(i), i]).sort((a, b) => a[0] - b[0]), rutor = [], LED = [[0, 1], [0.42, 0.9], [0.78, 0.58], [1, 0]]; let w = 0;
    for (let n = 0; n < ANT; n++) { const [nr, i] = ORD[n], [r, f] = plats(i), x = Math.cos(f) * r, z = Math.sin(f) * r, tuva = 0.5 + 0.5 * Math.sin(x * 23 + Math.sin(z * 17) * 2) * Math.cos(z * 21 + x * 5);
      const hh = (0.011 + 0.010 * slump(i + 0.61) + 0.006 * tuva) * (1 - 0.45 * Math.min(1, r / 3)), b = (0.00042 + 0.00038 * slump(i + 0.83)) + r * 0.0009, v = slump(i + 0.19) * 6.2832, boj = hh * (0.25 + 0.75 * slump(i + 0.47)), lv = v + 1.57 + (slump(i + 0.71) - 0.5) * 1.6, lx = Math.cos(lv) * boj, lz = Math.sin(lv) * boj, ton = slump(i + 0.93) * 0.7 + tuva * 0.3; let R0 = rutor[rutor.length - 1]; if (!R0 || R0.nr !== nr) rutor.push(R0 = { nr, fran: n, antal: 0, a: [9, 9], b: [-9, -9] }); R0.antal++; R0.a = [Math.min(R0.a[0], x), Math.min(R0.a[1], z)]; R0.b = [Math.max(R0.b[0], x), Math.max(R0.b[1], z)]; const dx = Math.cos(v), dz = Math.sin(v);
      for (let k = 0; k < 4; k++) { const [h, br] = LED[k], ux = lx * h * h, uz = lz * h * h, nl = Math.hypot(1, 2 * h * boj / hh); for (const s of k < 3 ? [-1, 1] : [0]) { gr[w++] = x + ux + dx * b * br * s; gr[w++] = hh * h * (1 - 0.18 * h * boj / hh); gr[w++] = z + uz + dz * b * br * s;
        const nx = -dz + dx * s * 0.55, nz = dx + dz * s * 0.55, ny = 0.35 + 0.5 * h; gr[w++] = nx / nl; gr[w++] = ny; gr[w++] = nz / nl; gr[w++] = 7; gr[w++] = h; gr[w++] = ton; } } }
    for (let i = 0, q = 0; i < BIT; i++) { const o = i * 7; for (const t of [0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]) gi[q++] = o + t; }
    return { ut: new Float32Array(ut), ind: new Uint16Array(ind), del, gras: gr, grasInd: gi, rutor: rutor.map((q) => ({ fran: q.fran, antal: q.antal, c: [(q.a[0] + q.b[0]) / 2, 0.012, (q.a[1] + q.b[1]) / 2], r: Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) / 2 + 0.035 })) };
  }

  // ---- bakgrunden ----
  const VB = 'attribute vec2 aP; varying vec2 vP; void main() { vP = aP; gl_Position = vec4(aP, 1.0, 1.0); }';
  const BAK = `#extension GL_OES_standard_derivatives : enable
    precision highp float; varying vec2 vP; uniform vec3 uCam, uF, uS, uU, uBoll; uniform float uTid, uDim, uOsk; uniform sampler2D uBrus;
    float br(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return texture2D(uBrus, (i + f + 0.5) / 256.0).r; }
    float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * br(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; } return s; }
    vec3 himmel(vec3 d) { float e = max(d.y, 0.0); vec3 sol = normalize(vec3(-0.085, 0.335, 1.0)); float s = max(dot(d, sol), 0.0);
      vec3 c = mix(vec3(1.0, 0.80, 0.56), vec3(0.46, 0.71, 0.91), smoothstep(0.0, 0.17, e)); c = mix(c, vec3(0.11, 0.41, 0.70), smoothstep(0.10, 0.42, e)); c = mix(c, vec3(0.02, 0.19, 0.40), smoothstep(0.35, 0.95, e));
      c += vec3(1.0, 0.66, 0.30) * (pow(s, 7.0) * 0.12 + pow(s, 70.0) * 0.14);
      if (d.y > 0.0) { vec2 a = normalize(d.xz + 1e-5); // stackmoln i höjd med horisonten och tunna slöjor högre upp
        vec2 q = vec2(atan(a.x, abs(a.y) + 0.0001) * 2.6 + uTid * 0.006, e * 7.5); float n = fbm(q * 1.5 + 3.0 + 0.5 * vec2(br(q * 2.2), br(q * 2.2 + 9.0))), n2 = fbm(q * 1.5 + vec2(0.16, 0.22) + 3.0);
        float band = smoothstep(0.03, 0.13, e) * (1.0 - smoothstep(0.30, 0.62, e)), m = smoothstep(0.50, 0.68, n + band * 0.12 - 0.07) * band;
        vec3 mc = mix(vec3(0.62, 0.62, 0.74), vec3(1.0, 0.93, 0.84), clamp((n - n2) * 5.0 + 0.62, 0.0, 1.0)); mc += vec3(1.0, 0.72, 0.38) * pow(s, 24.0) * 0.35; c = mix(c, mc, m * 0.92);
        vec2 h = d.xz / (d.y + 0.12) * 0.9 + uTid * 0.004; float sl = smoothstep(0.48, 0.80, fbm(h * vec2(1.0, 2.4))) * smoothstep(0.2, 0.5, e); c = mix(c, vec3(0.92, 0.95, 1.0), sl * 0.34); }
      if (s > 0.6) { vec3 sx = normalize(cross(vec3(0.0, 1.0, 0.0), sol)), sy = cross(sol, sx); vec2 q = vec2(dot(d, sx), dot(d, sy)); float r = length(q); vec2 v = q / max(r, 1e-4); // solen med mjuka strålar som vrider sig sakta
        float st = br(v * 3.1 + uTid * 0.10 + 40.0) * 0.6 + br(v * 7.3 - uTid * 0.07 + 80.0) * 0.4; c += vec3(1.0, 0.86, 0.60) * (exp(-r * 4.2) * smoothstep(0.38, 0.78, st) * 0.34 + exp(-r * r * 420.0) * 0.75 + exp(-r * 10.0) * 0.20); }
      return c; }
    float mitt(float z) { return 5.0 * sin(z * 0.0105); }
    vec3 bana(vec2 p, float px, vec3 d) { float x = p.x - mitt(p.y), n = fbm(p * 0.32), fin = 1.0 - smoothstep(0.002, 0.03, px);
      vec3 ruff = mix(vec3(0.10, 0.20, 0.05), vec3(0.22, 0.34, 0.09), n); float kl = abs(fract(p.y / 12.0) - 0.5) * 12.0 - 3.0, rand = smoothstep(-px, px, kl);
      vec3 fw = mix(vec3(0.195, 0.325, 0.095), vec3(0.265, 0.41, 0.13), mix(0.5, rand, smoothstep(14.0, 45.0, p.y))) * (0.88 + 0.24 * n);
      float bredd = 14.0 + 4.0 * sin(p.y * 0.03); vec3 c = mix(fw, ruff, smoothstep(-0.7, 0.7, abs(x) - bredd));
      vec2 g = vec2(x, p.y - 205.0); float green = 1.0 - smoothstep(-px, px + 0.2, length(g * vec2(1.0, 0.8)) - 13.0); c = mix(c, vec3(0.36, 0.60, 0.20), green);
      float sand = 9.0; sand = min(sand, length((g - vec2(17.0, -8.0)) * vec2(0.8, 1.3)) - 5.0 + n * 2.0); sand = min(sand, length((g - vec2(-18.0, -2.0)) * vec2(0.9, 1.2)) - 5.5 + n * 2.0);
      sand = min(sand, length((vec2(x, p.y - 118.0) - vec2(19.0, 0.0)) * vec2(0.8, 1.2)) - 5.0 + n * 2.0); sand = min(sand, length((vec2(x, p.y - 62.0) - vec2(-18.0, 0.0)) * vec2(0.9, 1.1)) - 4.0 + n * 2.0);
      c = mix(c, vec3(0.94, 0.85, 0.66), 1.0 - smoothstep(-px, px, sand));
      float sjo = length((p - vec2(-52.0, 150.0)) * vec2(1.0, 0.42)) - 19.0 + n * 7.0; if (sjo < 0.5) c = mix(c, himmel(vec3(d.x, -d.y + 0.02 * br(p * 2.0), d.z)) * 0.72, 1.0 - smoothstep(-px, px, sjo));
      vec3 nara = mix(vec3(0.05, 0.10, 0.025), vec3(0.17, 0.27, 0.07), br(p * 420.0) * 0.55 + br(p * 130.0) * 0.45); { float s1 = 0.0, vs = 0.0, fr = 1.6; for (int i = 0; i < 6; i++) { float syn = 1.0 - smoothstep(0.22, 0.75, px * fr); s1 += (br(p * fr * vec2(1.0, 0.8) + float(i) * 13.7) - 0.5) * syn; vs += syn; fr *= 2.6; } s1 *= 1.0 - uOsk * 0.85 * smoothstep(1.5, 6.0, length(p - uCam.xz)); c *= 1.0 + s1 * 0.42; c += vec3(0.05, 0.06, 0.015) * max(s1, 0.0); } // tuvor och strån i sex storlekar, var och en tonar ut innan den flimrar
      c = mix(c, nara, fin * 0.85); // nära: mörk gräsbotten under bladen
      vec2 sb = p - uBoll.xz; float hb = max(uBoll.y - 0.02, 0.0); c *= 1.0 - 0.62 * exp(-dot(sb, sb) / (0.0005 + hb * 0.004)) / (1.0 + hb * 7.0);
      return c * 1.06; }
    void main() { vec3 d = normalize(uF + uS * vP.x + uU * vP.y), c; float l = length(d.xz), e = d.y / max(l, 0.001); vec2 a = d.xz / max(l, 0.001); c = d.y > -0.004 ? himmel(d) : vec3(0.0); vec3 dis = mix(vec3(0.98, 0.80, 0.58), vec3(0.62, 0.74, 0.86), 0.45);
      float ep = fwidth(e) + uOsk * 0.02, vinkelPx = length(uU) * length(fwidth(vP)) * 0.5;
      if (e < 0.16 && e > -0.2) for (int i = 0; i < 2; i++) { float D = i == 0 ? 520.0 : 300.0, f = i == 0 ? 26.0 : 44.0; // två rader skog runt banan
        float h = (i == 0 ? 25.0 : 13.0) + 11.0 * fbm(a * f * 0.35 + float(i) * 7.0) + 5.0 * br(a * f * 3.0) * (1.0 - uOsk), topp = (h - uCam.y) / D, bas = -uCam.y / D;
        vec3 sk = mix(vec3(0.035, 0.09, 0.035), vec3(0.17, 0.26, 0.08), smoothstep(bas, topp, e) * (0.5 + 0.8 * br(a * f * 5.0 + e * 60.0))); sk = mix(sk, dis, i == 0 ? 0.52 : 0.24);
        c = mix(c, sk, (1.0 - smoothstep(topp - ep, topp + ep, e)) * smoothstep(bas - ep * 2.0, bas, e)); }
      if (d.y < -0.0005) { float t = uCam.y / -d.y, dd = t * l; vec2 p = uCam.xz + d.xz * t; float mark = 1.0 - smoothstep(292.0, 306.0, dd); // en bildpunkts storlek på marken (räknad, inte fwidth – den hoppar vid horisonten)
        vec3 b = bana(p, max(t * vinkelPx * (1.0 + 0.35 / max(-d.y, 0.05)), 0.0004), d); b = mix(b, dis, (1.0 - exp(-dd / 420.0)) * 0.85); c = mix(c, b, mark); }
      if (d.z > 0.001) { float t = (205.0 - uCam.z) / d.z; if (t > 0.0) { vec2 q = vec2(uCam.x + d.x * t - mitt(205.0), uCam.y + d.y * t); float px = t * 0.0011, b = max(0.06, px * 1.3); // flaggan på green
        c = mix(c, vec3(0.97), (1.0 - smoothstep(b - px, b + px, abs(q.x))) * step(0.0, q.y) * step(q.y, 4.4)); float v = q.x + 0.1; float fl = step(0.0, -v) * step(-v, 1.9) * smoothstep(-px, px, 0.62 - abs(q.y - 3.7 + 0.12 * sin(v * 3.0 + uTid * 4.0))); c = mix(c, vec3(1.0, 0.78, 0.0), fl); } }
      c *= 1.0 - 0.16 * dot(vP, vP); gl_FragColor = vec4(c * uDim, 1.0); }`;

  // ---- föremålen ----
  const VS = `precision highp float; attribute vec3 aP, aN, aD; uniform mat4 uVP, uM; uniform float uTid, uVind; varying vec3 vN, vW, vO, vD;
    void main() { vec4 w = uM * vec4(aP, 1.0); if (aD.x > 6.5 && aD.x < 7.5 && aD.y > 0.1) { float r = length(w.xz) + 0.05, bo = aD.y * aD.y; vec2 ut = w.xz / r; float am = 0.0; if (uVind > 0.0) { float fr = 0.02 + uVind * 0.42 * exp(-uVind * 0.5), x = (r - fr) / (0.045 + uVind * 0.08); am = exp(-x * x) * exp(-uVind * 1.7) * 1.15 + exp(-r * 8.0) * exp(-uVind * 2.0) * 0.8 + step(r, fr) * 0.16 * sin(uVind * 34.0 - r * 70.0) * exp(-uVind * 3.0); }
        w.xz += bo * (vec2(sin(uTid * 1.7 + w.x * 9.0), cos(uTid * 1.3 + w.z * 8.0)) * 0.0013 + (ut + vec2(0.0, 0.45)) * am * 0.019); w.y -= bo * max(am, 0.0) * 0.0085; }
      vW = w.xyz; vN = mat3(uM) * aN; vO = aN; vD = aD; gl_Position = uVP * w; }`;
  const FS = `#extension GL_OES_standard_derivatives : enable
    precision highp float; varying vec3 vN, vW, vO, vD; uniform vec3 uCam, uL, uBoll; uniform vec3 uIko[12]; uniform sampler2D uTex, uTex2, uBrus; uniform float uDekal, uDim, uGlod; uniform vec4 uSv; uniform float uSpinn;
    uniform mat4 uM;
    vec3 milj(vec3 r) { vec3 c = mix(vec3(0.98, 0.88, 0.74), vec3(0.50, 0.68, 0.86), smoothstep(0.0, 0.30, r.y)); c = mix(c, vec3(0.16, 0.34, 0.58), smoothstep(0.25, 0.95, r.y));
      vec2 q = r.xz / (abs(r.y) + 0.35) * 0.016; float m = texture2D(uBrus, q).r * 0.6 + texture2D(uBrus, q * 2.7).r * 0.4; c = mix(c, vec3(1.0, 0.98, 0.95), smoothstep(0.5, 0.72, m) * 0.75 * smoothstep(0.02, 0.2, r.y)); // moln i spegelbilden
      vec3 g = mix(vec3(0.05, 0.085, 0.035), vec3(0.13, 0.20, 0.08), smoothstep(-0.8, 0.0, r.y)); return mix(g, c, smoothstep(-0.05, 0.03, r.y)); }
    // golfbollens gropar: de tre närmaste hörnen i en ikosaeder ger en triangel, sex steg längs kanten = 10 · 6² + 2 = 362 gropar
    vec4 grop(vec3 o) { vec3 A = vec3(0.0), B = A, C = A; float a = -2.0, b = -2.0, c = -2.0;
      for (int i = 0; i < 12; i++) { vec3 v = uIko[i]; float x = dot(o, v); if (x > a) { c = b; C = B; b = a; B = A; a = x; A = v; } else if (x > b) { c = b; C = B; b = x; B = v; } else if (x > c) { c = x; C = v; } }
      vec3 k = vec3(dot(o, cross(B, C)), dot(o, cross(C, A)), dot(o, cross(A, B))); k = k / (k.x + k.y + k.z) * 6.0; vec3 r = floor(k + 0.5), f = abs(r - k);
      if (f.x > f.y && f.x > f.z) r.x = 6.0 - r.y - r.z; else if (f.y > f.z) r.y = 6.0 - r.x - r.z; else r.z = 6.0 - r.x - r.y;
      vec3 m = normalize(r.x * A + r.y * B + r.z * C), d = o - m * dot(o, m); return vec4(d, length(d) / 0.0845); }
    void main() { float alf = 1.0;
      if (vD.x > 8.5) { float d = length(vD.yz); if (vD.x > 10.5) { float a = vD.x > 13.5 ? pow(abs(sin(atan(vD.z, vD.y) * 7.0 + 0.6)), 24.0) * exp(-d * 3.2) * (1.0 - smoothstep(0.6, 1.0, d)) : vD.x > 12.5 ? exp(-vD.z * vD.z * 1400.0) * max(exp(-vD.y * vD.y * 5.0) - 0.0068, 0.0) : vD.x > 11.5 ? exp(-pow((d - 0.86) / 0.045, 2.0)) + 0.16 * smoothstep(0.35, 0.86, d) * (1.0 - step(0.88, d)) : max(exp(-d * d * 5.0) - 0.0068, 0.0) + exp(-d * d * 60.0) * 0.8; gl_FragColor = vec4(mix(vec3(1.0, 0.80, 0.30), vec3(1.0, 0.97, 0.88), vN.x) * a * vN.y * uGlod, 0.0); return; } // ljuspunkter och tryckvågen (additivt)
        if (vD.x > 9.5) { float a = 1.0 - smoothstep(0.0, 1.0, d); a *= a * (0.55 + 0.9 * texture2D(uBrus, vD.yz * 0.012 + vW.xy * 0.002).r) * uGlod; gl_FragColor = vec4(vec3(0.98, 0.95, 0.92) * a, a) * uDim; return; } // molntussar
        float fv = vN.x * 43.0, fx = vD.y * cos(fv) + vD.z * sin(fv), fy = -vD.y * sin(fv) + vD.z * cos(fv); if (abs(fx) > 0.2 * (1.0 - fy * fy)) discard; /* gräsflisor: smala blad åt olika håll */ gl_FragColor = vec4(mix(vec3(0.18, 0.30, 0.06), vec3(0.95, 0.80, 0.52), step(0.9, vN.x)) * uDim, 1.0); return; } // flisor och gräs
      if (vD.x > 7.5) { float a = abs(vD.y), k = exp(-a * a * 14.0), g = max(exp(-a * a * 3.0) - 0.05, 0.0); vec3 c = vec3(1.0, 0.80, 0.08) * g * 0.75 + vec3(1.0, 0.95, 0.7) * k; if (vN.x > 0.5) { c = vec3(0.90, 0.95, 1.0) * g; k = 0.0; g = 0.0; } gl_FragColor = vec4(c, clamp(k * 0.8 + g * 0.35, 0.0, 1.0)) * vD.z * uGlod; return; } // spårljuset
      vec3 N = normalize(vN), V = normalize(uCam - vW); if (dot(N, V) < 0.0) N = -N; vec3 L = uL, bas = vec3(0.5), spec = vec3(0.0); float amb = 0.4;
      if (vD.x > 6.5) { float v = vD.y, c = vD.z; // gräset: mörk rot, ljus topp, några torra strån, ljus som lyser igenom och en svag glans
        vec3 gron = mix(vec3(0.15, 0.29, 0.07), vec3(0.37, 0.50, 0.15), c); gron = mix(gron, vec3(0.60, 0.57, 0.31), step(0.965, fract(c * 37.0)) * 0.55); bas = mix(vec3(0.035, 0.075, 0.02), gron, smoothstep(0.0, 0.85, v)); bas = mix(bas, bas * 1.28 + vec3(0.02, 0.03, 0.0), v * v);
        float gen = pow(max(dot(-V, normalize(vec3(-0.085, 0.335, 1.0))), 0.0), 2.0); bas += vec3(0.20, 0.24, 0.04) * gen * v; vec2 s = vW.xz - uBoll.xz; bas *= 1.0 - 0.62 * exp(-dot(s, s) / 0.0008) * step(uBoll.y, 0.2); vec3 H = normalize(L + V); spec = vec3(0.9, 1.0, 0.75) * pow(max(dot(N, H), 0.0), 22.0) * 0.13 * v; N = normalize(N * 0.7 + vec3(0.0, 0.75, 0.0)); amb = 0.62; }
      else if (vD.x > 5.5) { bas = mix(vec3(0.93, 0.77, 0.52), vec3(0.98, 0.88, 0.68), vD.y); bas *= 0.92 + 0.08 * sin(vW.x * 5200.0 + vW.y * 300.0); amb = 0.5; } // peggen i trä
      else if (vD.x > 4.5) { vec4 t = texture2D(uTex, vD.yz); alf = clamp((t.a - 0.5) / max(fwidth(t.a), 0.02) * 0.8 + 0.5, 0.0, 1.0); if (alf < 0.02) discard; float h = vO.x; vec2 px = vec2(1.0 / 512.0, 1.0 / 256.0) * 1.6; // reliefen: sidorna mörkare metall, toppen polerad med fasad kant
        vec2 g = vec2(texture2D(uTex, vD.yz - vec2(px.x, 0.0)).a - texture2D(uTex, vD.yz + vec2(px.x, 0.0)).a, texture2D(uTex, vD.yz + vec2(0.0, px.y)).a - texture2D(uTex, vD.yz - vec2(0.0, px.y)).a);
        N = normalize(mat3(uM) * vec3(-g * 1.6, h > 0.97 ? 1.0 : 0.12)); if (dot(N, V) < 0.0) N = -N; bas = h > 0.97 ? t.rgb / t.a : mix(vec3(0.05, 0.07, 0.10), vec3(0.50, 0.50, 0.50), h);
        vec3 H = normalize(L + V); spec = milj(reflect(-V, N)) * (h > 0.97 ? 0.28 : 0.2) + vec3(1.0) * pow(max(dot(N, H), 0.0), 60.0) * 0.8; amb = 0.62; }
      else if (vD.x > 3.5) { vec3 o = normalize(vO); vec4 g = grop(o); float px = fwidth(g.w), nara = (1.0 - smoothstep(0.25, 0.9, px)) * (1.0 - smoothstep(0.08, 0.5, uSpinn) * 0.8), inne = 1.0 - smoothstep(0.86 - px, 1.0 + px, g.w); // bollen
        vec3 bo = normalize(o - normalize(g.xyz + 1e-6) * min(g.w, 1.0) * inne * 0.36 * nara); N = normalize(mat3(uM) * bo); if (dot(N, V) < 0.0) N = normalize(vN);
        bas = vec3(0.955, 0.965, 0.975) * (1.0 - inne * nara * 0.07 * (1.0 - g.w * 0.6)); bas *= 1.0 - 0.10 * nara * exp(-pow((g.w - 0.97) / 0.08, 2.0)); amb = 0.60;
        if (uDekal > 0.0) { vec4 k = vec4(0.0); for (int n = 0; n < 7; n++) { float a = (float(n) / 6.0 - 0.5) * uSpinn, ca = cos(a), sa = sin(a); vec3 q = vec3(o.x, o.y * ca - o.z * sa, o.y * sa + o.z * ca); if (q.z < -0.3) { vec2 uv = clamp(vec2(0.5 - q.x * 0.53, 0.5 - q.y * 1.06), 0.0, 1.0); k += texture2D(uTex2, uv) / 7.0; } } k *= uDekal; bas = bas * (1.0 - k.a) + k.rgb * (1.0 - inne * nara * 0.08); } // trycket från klubban
        float het = 0.0; if (uGlod > 0.01 && o.z < -0.3) { vec2 uv = vec2(0.5 - o.x * 0.53, 0.5 - o.y * 1.06); if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) { vec4 k2 = texture2D(uTex2, uv), k3 = texture2D(uTex2, uv, 4.0); het = k2.a * 0.35 + k3.a * 0.6; } }
        vec3 H = normalize(L + V), Rf = reflect(-V, N); float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0); spec = vec3(1.0, 0.97, 0.9) * (pow(max(dot(N, H), 0.0), 70.0) * 0.75 + pow(max(dot(N, H), 0.0), 12.0) * 0.07) + milj(Rf) * (0.045 + 0.4 * fr) + vec3(0.75, 0.82, 0.90) * het * uGlod * 0.5 + vec3(1.0, 0.95, 0.84) * exp(-pow((dot(normalize(vN), uSv.xyz) - uSv.w) / 0.17, 2.0)) * 0.34; bas = mix(bas, bas + 0.10, 0.5 - 0.5 * N.y); }
      else if (vD.x > 2.5) { float v = vD.z; vec3 H = normalize(L + V); if (v > 2.5) { bas = vec3(0.045, 0.05, 0.06); bas *= 0.75 + 0.25 * step(0.35, fract((v - 3.0) * 44.0)); spec = vec3(0.18) * pow(max(dot(N, H), 0.0), 14.0); } // greppet i gummi
        else { bas = v < 0.4 ? vec3(0.34, 0.36, 0.39) : v < 0.7 ? vec3(0.03, 0.033, 0.04) : v < 0.9 ? vec3(0.75, 0.77, 0.8) : mix(vec3(0.012, 0.05, 0.095), vec3(0.03, 0.033, 0.04), smoothstep(1.2, 1.35, v)); float ring = step(1.075, v) * step(v, 1.082); bas = mix(bas, vec3(0.85, 0.87, 0.9), ring); spec = milj(reflect(-V, N)) * (v < 0.4 || (v > 0.7 && v < 0.9) ? 0.5 : 0.14) + vec3(1.0) * pow(max(dot(N, H), 0.0), 80.0); } }
      else if (vD.x > 1.5) { vec2 q = vD.yz; float bo = mix(0.5, 0.5 + 0.5 * sin(q.y * 9000.0 + texture2D(uBrus, q * vec2(3.0, 60.0)).r * 6.0), 1.0 - smoothstep(0.6, 2.0, fwidth(q.y) * 9000.0)); bas = vec3(0.20, 0.215, 0.235) * (0.90 + 0.10 * bo); bas *= 1.0 - 0.28 * smoothstep(0.010, 0.026, length(q * vec2(0.45, 1.0))); // slagytan: fräst titan, spår utanför loggan
        float px = fwidth(q.y), sp = 1.0 - smoothstep(0.00035, 0.00035 + px, abs(fract(q.y / 0.0048) - 0.5) * 0.0048); float ut = smoothstep(0.0335, 0.0345, abs(q.x)); bas *= 1.0 - sp * ut * 0.75; vec3 H = normalize(L + V);
        spec = milj(reflect(-V, normalize(N + vec3(0.0, (bo - 0.5) * 0.06, 0.0)))) * 0.42 + vec3(1.0) * pow(max(dot(N, H), 0.0), 34.0) * 0.4; amb = 0.55; }
      else { vec3 H = normalize(L + V); float s = vD.y, f = vD.z; float nv = max(dot(N, V), 0.0), fr = 0.045 + 0.955 * pow(1.0 - nv, 5.0); vec3 Rf = reflect(-V, N);
        if (s < 0.0145) { float bo = 0.5 + 0.5 * sin(f * 900.0); bas = vec3(0.42, 0.44, 0.47) * (0.94 + 0.06 * bo); spec = milj(Rf) * 0.55 + vec3(1.0) * pow(max(dot(N, H), 0.0), 60.0); amb = 0.35; } // fasen: polerad titan
        else if (f < 3.14159) { vec3 lo = (vW - uM[3].xyz) * mat3(uM); vec2 q = lo.xz * 620.0, id = floor(q); float vav = mod(id.x + id.y, 2.0), px = max(fwidth(q.x), fwidth(q.y)), syn = 1.0 - smoothstep(0.35, 1.1, px); vec2 fv = fract(q) - 0.5; // kronan: vävd kolfiber under blank klarlack, marinblå framkant
          float tr = mix(0.5, mix(1.0 - abs(fv.x) * 1.5, 1.0 - abs(fv.y) * 1.5, vav), syn); vec3 Tn = normalize(mat3(uM) * mix(vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), vav)); float an = pow(max(1.0 - pow(dot(Tn, H), 2.0), 0.0), 14.0);
          vec3 kol = vec3(0.018, 0.021, 0.026) + vec3(0.085, 0.10, 0.12) * tr * mix(0.4, an, syn); float gr = smoothstep(0.30, 0.307, s); bas = mix(vec3(0.006, 0.040, 0.088), kol, gr); bas = mix(bas, vec3(0.82, 0.84, 0.87), smoothstep(0.289, 0.293, s) * (1.0 - smoothstep(0.303, 0.307, s)));
          vec2 m = vec2(lo.x * 260.0, (lo.z + 0.021) * 260.0); float pil = (1.0 - smoothstep(0.28, 0.42, abs(m.y + abs(m.x) * 0.55))) * (1.0 - smoothstep(2.2, 2.4, abs(m.x))); bas = mix(bas, vec3(0.95), pil); // siktmärket
          spec = milj(Rf) * (fr + 0.05) + vec3(1.0, 0.98, 0.94) * (pow(max(dot(N, H), 0.0), 420.0) * 2.2 + pow(max(dot(N, H), 0.0), 40.0) * 0.06); amb = 0.5; }
        else { bas = vec3(0.10, 0.105, 0.115); bas = mix(bas, vec3(0.42, 0.44, 0.47), smoothstep(0.62, 0.625, s) * (1.0 - smoothstep(0.80, 0.805, s))); spec = milj(Rf) * (0.12 + fr) + vec3(1.0) * pow(max(dot(N, H), 0.0), 90.0) * 0.6; } } // sulan: mörk titan med vikt bak
      float dif = max(dot(N, L), 0.0), topp = 0.5 + 0.5 * N.y; vec3 fyll = mix(vec3(0.30, 0.36, 0.20), vec3(0.72, 0.84, 1.0), topp); vec3 f = bas * (fyll * amb + vec3(1.0, 0.93, 0.82) * dif * 0.78) + spec; gl_FragColor = vec4(f * uDim, alf); }`;

  // ---- loggorna: trycket på bollen (dc) och reliefen på klubban (rc), båda Uperformance × Svenska Golfförbundets märke ----
  let delat = null, udSparad = null;
  function tryckBilder(ud) {
    if (delat) return delat; udSparad = ud || udSparad; const lyss = new Set(), NAVY = '#0a2a4a';
    const duk = (farg, kors) => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'); g.scale(2, 2);
      if (udSparad && window.Path2D) { g.save(); g.translate(262, 256); g.scale(0.9, 0.9); g.translate(-198, -197.5); g.lineWidth = 19; g.strokeStyle = farg; g.beginPath(); g.arc(198, 197.5, 180, 0, Math.PI * 2); g.stroke(); g.fillStyle = farg; g.fill(new Path2D(udSparad)); g.restore(); }
      g.strokeStyle = kors; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(484, 228); g.lineTo(540, 284); g.moveTo(540, 228); g.lineTo(484, 284); g.stroke(); return c; };
    const dc = duk(NAVY, NAVY), rc = duk('#f4f7fb', '#ffcc00'), s = 344;
    for (const [c, fil] of [[dc, 'sgf-marke.svg'], [rc, 'sgf-relief.svg']]) { const b = new Image();
      b.onload = () => { const g = c.getContext('2d'); let k = b; if (c === rc) { k = document.createElement('canvas'); k.width = k.height = s * 2; const q = k.getContext('2d'); q.scale(2, 2); q.drawImage(b, 0, 0, s, s); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffcc00'; q.fillRect(0, 0, s, s); } g.drawImage(k, 762 - s / 2, 256 - s / 2, s, s); lyss.forEach((f) => f()); };
      b.src = 'partner/sgf/' + fil; }
    return (delat = { dc, rc, lyss });
  }

  let nat = null; // geometrin byggs en gång och delas
  function scen(cv, ud) {
    const gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null; gl.getExtension('OES_standard_derivatives');
    const sh = (typ, kod) => { const s = gl.createShader(typ); gl.shaderSource(s, kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = (v, f, namn) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); ['aP', 'aN', 'aD'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('länk ' + gl.getProgramInfoLog(p)); const u = { p }; for (const n of namn) u[n] = gl.getUniformLocation(p, n); return u; };
    let A, B; try { A = prog(VS, FS, ['uVP', 'uM', 'uTid', 'uVind', 'uCam', 'uL', 'uBoll', 'uIko', 'uTex', 'uTex2', 'uBrus', 'uDekal', 'uDim', 'uGlod', 'uSv', 'uSpinn']); B = prog(VB, BAK, ['uCam', 'uF', 'uS', 'uU', 'uBoll', 'uTid', 'uDim', 'uOsk', 'uBrus']); } catch (fel) { console.warn('[golf] scenen kunde inte byggas', fel); return null; }
    nat = nat || bygg(); const buf = (mal, d) => { const b = gl.createBuffer(); gl.bindBuffer(mal, b); gl.bufferData(mal, d, gl.STATIC_DRAW); return b; };
    const vB = buf(gl.ARRAY_BUFFER, nat.ut), iB = buf(gl.ELEMENT_ARRAY_BUFFER, nat.ind), gB = buf(gl.ARRAY_BUFFER, nat.gras), gI = buf(gl.ELEMENT_ARRAY_BUFFER, nat.grasInd), qB = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), dB = gl.createBuffer();
    const tex = (enhet, bild, brus) => { const t = gl.createTexture(), ladda = () => { gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !brus);
      if (brus) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, brus); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); const w2 = (n) => (n & (n - 1)) === 0; if (w2(bild.width) && w2(bild.height)) gl.generateMipmap(gl.TEXTURE_2D); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, brus ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const an = !brus && gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); const w = brus ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); }; ladda(); return ladda; };
    const D = tryckBilder(ud || document.querySelector('.splash-u')?.getAttribute('d')), l0 = tex(0, D.rc), l1 = tex(1, D.dc), om = () => { l0(); l1(); }; D.lyss.add(om);
    const brus = new Uint8Array(65536); for (let i = 0; i < 65536; i++) brus[i] = slump(i * 0.731) * 256; tex(2, null, brus);
    const g = (1 + Math.sqrt(5)) / 2, iko = []; for (const a of [-1, 1]) for (const b of [-g, g]) iko.push(nrm([0, a, b]), nrm([a, b, 0]), nrm([b, 0, a])); const vr = rot(nrm([0.3, 1, 0.2]), 0.4); // vridningen gör att trycket hamnar mellan ikosaederns hörn
    const ikoV = new Float32Array(iko.flatMap((v) => [0, 1, 2].map((i) => vr[i] * v[0] + vr[4 + i] * v[1] + vr[8 + i] * v[2])));
    gl.useProgram(A.p); gl.uniform3fv(A.uIko, ikoV); gl.uniform1i(A.uTex, 0); gl.uniform1i(A.uTex2, 1); gl.uniform1i(A.uBrus, 2); gl.useProgram(B.p); gl.uniform1i(B.uBrus, 2); gl.clearColor(0.02, 0.08, 0.16, 1);
    const attr = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } };
    const strom = (h, satt) => { if (!h.length) return; gl.bindBuffer(gl.ARRAY_BUFFER, dB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(h), gl.DYNAMIC_DRAW); attr(dB); gl.drawArrays(satt, 0, h.length / 9); };
    const rita = (o) => { const F = nrm(sub(o.mal, o.kam)), S = nrm(kr(F, [0, 1, 0])), Up = kr(S, F), ty = Math.tan(o.fov / 2), tx = ty * o.W / o.H, dim = o.dim ?? 1;
      gl.viewport(0, 0, o.W, o.H); gl.disable(gl.BLEND); gl.depthFunc(gl.LEQUAL);
      const V = new Float32Array([S[0], Up[0], -F[0], 0, S[1], Up[1], -F[1], 0, S[2], Up[2], -F[2], 0, -prick(S, o.kam), -prick(Up, o.kam), prick(F, o.kam), 1]);
      gl.useProgram(A.p); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.uniformMatrix4fv(A.uVP, false, mul(persp(o.fov, o.W / o.H, 0.015, 400), V)); gl.uniform3fv(A.uCam, o.kam); gl.uniform3fv(A.uBoll, o.boll || [0, 900, 0]); gl.uniform1f(A.uTid, o.t); gl.uniform1f(A.uDim, dim); gl.uniform1f(A.uVind, o.vind || 0); gl.uniform1f(A.uDekal, o.dekal || 0);
      gl.uniform3fv(A.uL, nrm(plus(plus(S.map((x) => x * -0.55), [0, 0.72, 0]), F, -0.5))); // ljuset följer kameran: snett uppifrån vänster, så att loggorna alltid är belysta
      const del = (n, M) => { const [a, b] = nat.del[n]; gl.uniformMatrix4fv(A.uM, false, M); gl.drawElements(gl.TRIANGLES, b, gl.UNSIGNED_SHORT, a * 2); };
      attr(vB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iB); gl.uniform1f(A.uGlod, o.het || 0); gl.uniform4f(A.uSv, S[0] * 0.92, S[1] * 0.92 + 0.39, S[2] * 0.92, o.sv ?? 9); gl.uniform1f(A.uSpinn, o.spinn || 0); if (o.boll) del('boll', o.bollM); if (o.klubbaM) { del('klubba', o.klubbaM); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); del('relief', o.klubbaM); gl.disable(gl.BLEND); } if (o.pegM) del('peg', o.pegM);
      gl.uniformMatrix4fv(A.uM, false, ident()); if (o.gras) { attr(gB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gI); const kx = Math.hypot(1, tx), ky = Math.hypot(1, ty), syns = []; for (const q of nat.rutor) { const e = sub(q.c, o.kam), z = prick(e, F); if (z > -q.r && Math.abs(prick(e, S)) < z * tx + q.r * kx && Math.abs(prick(e, Up)) < z * ty + q.r * ky) syns.push([z - q.r, q]); } syns.sort((a, b) => a[0] - b[0]); // bara rutorna i bild, närmast först
        for (const [, q] of syns) { for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, q.fran * 7 * 36 + i * 12); gl.drawElements(gl.TRIANGLES, q.antal * 15, gl.UNSIGNED_SHORT, 0); } }
      gl.depthMask(false); gl.useProgram(B.p); gl.bindBuffer(gl.ARRAY_BUFFER, qB); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(B.uCam, o.kam); gl.uniform3fv(B.uF, F); gl.uniform3fv(B.uS, S.map((x) => x * tx)); gl.uniform3fv(B.uU, Up.map((x) => x * ty)); gl.uniform3fv(B.uBoll, o.boll || [0, 900, 0]); gl.uniform1f(B.uTid, o.t); gl.uniform1f(B.uDim, dim); gl.uniform1f(B.uOsk, o.osk || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(A.p); // himlen och banan sist av det täta: grafikkortet räknar bara pixlarna som syns
      const skylt = (ut, p, r, typ, n = 0, st = 0) => { const P = (a, b) => { const q = plus(plus(p, S, a * r), Up, b * r); ut.push(q[0], q[1], q[2], n, st, 1, typ, a, b); }; P(-1, -1); P(1, -1); P(1, 1); P(-1, -1); P(1, 1); P(-1, 1); };
      if (o.flisor) { const h = []; o.flisor.forEach(([p, r, n]) => skylt(h, p, r, 9, n)); strom(h, gl.TRIANGLES); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      const band = (P, glod, bredd, alfa, vit = 0) => { if (glod < 0.01) return; gl.uniform1f(A.uGlod, glod); const h = [], n = P.length; P.forEach((p, i) => { const till = sub(p, o.kam), av = Math.hypot(...till), sida = nrm(kr(nrm(sub(P[Math.min(i + 1, n - 1)], P[Math.max(0, i - 1)])), nrm(till))), b = bredd(av, i / (n - 1)), a = alfa(i / (n - 1), av); for (const s of [-1, 1]) { const w = plus(p, sida, s * b); h.push(w[0], w[1], w[2], vit, 1, 0, 8, s, a); } }); strom(h, gl.TRIANGLE_STRIP); };
      if (o.ring) band(o.ring.p, o.ring.glod, (av) => av * 0.0052, (f) => bland(Math.pow(f, 1.8), 0.85, o.ring.full), 1);
      if (o.svep) { gl.uniform1f(A.uGlod, 0.5); const h = [], n = o.svep.length; o.svep.forEach((p, i) => { for (const s of [-1, 1]) h.push(p[0] + s * 0.045, p[1] + 0.004 * s, p[2], 1, 1, 0, 8, s * 0.9, Math.pow(i / (n - 1), 1.6)); }); strom(h, gl.TRIANGLE_STRIP); }
      if (o.ljus?.length) { gl.uniform1f(A.uGlod, 1); const h = []; for (const [p, r, typ, ton, styrka] of o.ljus) if (styrka > 0.01) skylt(h, p, r, typ, ton, styrka); if (o.utanDjup) gl.disable(gl.DEPTH_TEST); strom(h, gl.TRIANGLES); gl.enable(gl.DEPTH_TEST); }
      if (o.tussar) { gl.disable(gl.DEPTH_TEST); for (const [p, r, a] of o.tussar) { const n = prick(sub(p, o.kam), F), s = a * kl01((n - 0.5) / 5); if (n < 0.5 || s < 0.005) continue; gl.uniform1f(A.uGlod, s); const h = []; skylt(h, p, r, 10); strom(h, gl.TRIANGLES); } }
      gl.disable(gl.BLEND); };
    return { rita, gl, slapp: () => { D.lyss.delete(om); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
  }

  // ---- koreografin ----
  // Allt som kameran gör är EN rörelse: vinkel, höjd och avstand runt bollen, var och en en kurva som jämnas ut med ett gaussfönster (inga stopp, inga knyckar).
  const jamn = (P, s = 0.13) => { const lin = (t) => { if (t <= P[0][0]) return P[0][1]; for (let k = 1; k < P.length; k++) if (t < P[k][0]) return bland(P[k - 1][1], P[k][1], (t - P[k - 1][0]) / (P[k][0] - P[k - 1][0])); return P[P.length - 1][1]; };
    return (t) => { let a = 0, v = 0; for (let k = -12; k <= 12; k++) { const x = k / 5, w = Math.exp(-x * x / 2); a += w; v += w * lin(t + x * s); } return v / a; }; };
  // svingen i radianer runt händernas båge: glider in till adressen, lugnt tillbaka, snabbt ned – tiden star nästan still i träffen
  const vinkel = kurva([[0, -0.62], [0.5, -0.3], [1.02, -0.09], [1.28, -0.083], [1.88, -2.3], [1.96, -2.35], [T - 0.17, -0.17], [T, 0], [T + 0.14, 0.006], [T + 0.3, 0.024], [T + 0.5, 0.065], [T + 0.78, 0.13], [T + 1.3, 2.5]]);
  const klubba = (t) => { const C = plus(plus(TEE, [0, 0, -R - 0.0034]), SKAFT, SVING); return mul(flytt(...C), mul(rot(AXEL, vinkel(t)), flytt(...SKAFT.map((x) => -x * SVING)))); };
  // bollbanan: rak mot flaggan, en ren båge uppåt som planar ut i toppen
  const bana = (q) => [0, HT + 34 * (1 - Math.pow(1 - q, 2)), 78 * q], SKJUT = 0.76;
  const franT = (u) => { const w = kl01((u - SKJUT) / (LAND - T - SKJUT)); return (1 - Math.pow(1 - w, 2.6)) * mjuk5(0, 0.3, w); };
  const knuff = (u) => (u <= 0 ? 0 : 0.5 * (1 - Math.exp(-Math.max(0, u - 0.18 * (1 - Math.exp(-u / 0.18))) * 1.15))); // ultrarapiden: släpper från klubban och glider framåt
  const bollVid = (t) => { const u = t - T; if (u <= 0) return TEE; const p = bana(franT(u)), s = knuff(u); return [0, p[1] + s * 0.36, p[2] + s]; };
  const AVST = R / 0.0945, ln = Math.log; // bollens storlek som märke
  const VARV = jamn([[0, -1.15], [0.5, -0.62], [1.2, -0.62], [T - 0.1, -1.28], [T + 0.2, -1.62], [T + 0.8, -Math.PI], [9, -Math.PI]], 0.16);
  const HOJDV = jamn([[0, 0.3], [0.9, 0.13], [T - 0.1, 0.07], [T + 0.25, 0.1], [T + 0.65, 0.17], [T + 1.22, 0.02], [T + 1.65, -0.14], [LAND - 0.1, -0.27], [9, -0.27]], 0.15);
  const AVSTV = jamn([[0, ln(0.041)], [0.28, ln(0.05)], [1.0, ln(0.52)], [1.4, ln(0.47)], [T - 0.3, ln(0.3)], [T, ln(0.15)], [T + 0.26, ln(0.145)], [T + 0.74, ln(0.46)], [T + 1.22, ln(4.6)], [T + 1.46, ln(4.2)], [LAND - 0.12, ln(AVST)], [9, ln(AVST)]], 0.12);
  const SIKTE = jamn([[0, 0], [0.35, 0], [0.85, -0.052], [1.3, -0.052], [1.75, 0]], 0.13), FOV = jamn([[0, 0.72], [T - 0.3, 0.72], [T, 0.66], [T + 0.5, 0.68], [T + 1.12, 0.96], [T + 1.55, 0.92], [LAND - 0.1, 0.72]], 0.13);
  const TUSS = Array.from({ length: 20 }, (_, n) => [0.25 + 0.6 * slump(n + 40), (slump(n + 50) < 0.5 ? -1 : 1) * (1.6 + 5 * slump(n + 60)), -3 + 6 * slump(n + 70), 2.2 + 3 * slump(n + 80)]);
  const studs = (u) => (u < 0 ? 0 : u < 0.16 ? Math.sin(u / 0.16 * Math.PI / 2) : Math.exp(-(u - 0.16) * 5.5) * Math.cos((u - 0.16) * 24)); // bollen trycks ihop och fjädrar ut
  function lage(t, ut = 0) { // ut = sekunder sedan appen började öppnas
    const u = t - T, d = Math.exp(AVSTV(t)), va = VARV(t), el = HOJDV(t), ce = Math.cos(el), e = mjuk(T + 1.42, LAND, t), b0 = bollVid(t);
    const mal = [b0[0], b0[1] + 0.002, b0[2] + SIKTE(t)], skak = u > 0 ? Math.exp(-u * 10) * 0.0026 : 0;
    const kam = [mal[0] + Math.sin(va) * ce * d, Math.max(0.022, mal[1] + Math.sin(el) * d) + Math.sin(u * 88) * skak, mal[2] + Math.cos(va) * ce * d];
    // öppningen: bollen drar vidare mot solen medan ringen växer till en port in i appen
    const bort = ut > 0 ? Math.pow(ut, 2.4) * 22 : 0, boll = plus(b0, nrm(sub(b0, kam)), bort), av = Math.hypot(...sub(boll, kam)), bs = ut > 0 ? 1 : Math.max(1, av * 0.0125 / R), k = studs(u), sk = ident(); sk[0] = sk[5] = bs * (1 + k * 0.14); sk[10] = bs * (1 - k * 0.34);
    const spinn = (x) => (1 - Math.pow(1 - kl01(x), 2.4)) * mjuk5(0, 0.32, kl01(x)), sx = (u - 0.45) / (LAND - T - 0.3), q = u > 0 ? spinn(sx) : 0, osk2 = u > 0 ? Math.PI * 10 * Math.abs(spinn(sx + 0.008 / (LAND - T - 0.3)) - spinn(sx - 0.008 / (LAND - T - 0.3))) : 0, gung = 0.1 * Math.sin((t - LAND) * 1.1) * mjuk(LAND, LAND + 1, t); // rent bakspinn som ebbar ut när loggorna vänds mot kameran
    const bollM = mul(flytt(...boll), mul(rot([0, 1, 0], gung), mul(sk, rot([1, 0, 0], -Math.PI * 10 * q - 0.26 * q - ut * ut * 9))));
    const p = Math.max(0, u - 0.16) * 0.8, pegM = mul(flytt(0, HT - R - 0.0062 + 0.7 * p - 2.4 * p * p, p * 0.42), rot([1, 0, 0], p * 8));
    const flisor = u > 0.02 && u < 1.3 ? Array.from({ length: 190 }, (_, n) => { const a = slump(n + 5) * 6.283, v = 0.12 + 0.5 * slump(n + 9), x = u - 0.02, s = 0.13 * (1 - Math.exp(-x * 4.5)) + x * 0.16; return [[Math.cos(a) * v * s, 0.012 + (0.4 + 1.3 * slump(n + 2)) * s - 2 * s * s, (0.1 + slump(n + 7)) * s - 0.01], 0.0009 + 0.0017 * slump(n + 3), slump(n + 1)]; }).filter(([x]) => x[1] > 0) : null;
    const tussar = u > 0.9 && e < 0.95 ? TUSS.map(([f, x, y, s]) => { const m = bana(f); return [[m[0] + x, m[1] + y, m[2]], s, 0.3 * mjuk(0.9, 1.2, u) * (1 - mjuk(0.6, 0.95, e))]; }) : null;
    const ljus = [], svepT = t < T ? t : T + u * 0.12, svep = t > T - 0.36 && u < 0.14 ? Array.from({ length: 30 }, (_, n) => { const M = klubba(svepT - 0.1 * (1 - n / 29)); return [M[12], M[13], M[14] - 0.05]; }) : null;
    if (t < 2.2) for (let n = 0; n < 26; n++) ljus.push([[(slump(n + 15) - 0.5) * 0.5 - 0.05, 0.02 + 0.16 * slump(n + 25) + 0.004 * Math.sin(t + n), (slump(n + 35) - 0.6) * 0.5], 0.0007 + 0.0012 * slump(n + 45), 11, 0.1, mjuk(0.2, 0.9, t) * (1 - mjuk(1.8, 2.2, t)) * (0.25 + 0.3 * Math.sin(t * 1.4 + n * 2))]); // morgondis i solen
    if (u > 0 && u < 0.9) { const s = 1 - Math.exp(-u * 4), x = 1 - u / 0.9, K = [0, HT, -R]; // träffen: blixt, två tunna vågor, strimma och gnistor
      ljus.push([K, 0.03, 11, 1, Math.exp(-u * 12) * 0.9], [K, 0.11, 13, 1, Math.exp(-u * 7) * 0.55], [K, 0.01 + 0.085 * s, 12, 1, x * x * x * 0.5], [K, 0.01 + 0.15 * (1 - Math.exp(-u * 4)), 12, 1, x * x * x * 0.22]);
      for (let n = 0; n < 110; n++) { const a = slump(n + 11) * 6.283, v = 0.25 + 0.75 * slump(n + 21), r = s * (0.02 + 0.15 * slump(n + 31)); ljus.push([[Math.cos(a) * v * r, HT + Math.sin(a) * v * r - 0.06 * u * u, -R + r * (1.1 * slump(n + 51) - 0.1)], 0.0005 + 0.0009 * slump(n + 61), 11, 0.75 + 0.25 * slump(n + 71), x * x * (0.5 + 0.7 * slump(n + 41))]); } }
    // slutet: guldstoft, sken och en ljuspunkt som ritar en gyllene ring runt bollen
    let ring = null; if (t > LAND - 0.6) { const m = mjuk(LAND - 0.6, LAND + 0.5, t) * (1 - mjuk(0, 0.5, ut)), [x0, y0, z0] = b0;
      for (let n = 0; n < 60; n++) { const a = slump(n + 15) * 6.283 + t * 0.03, v = 0.034 + 0.12 * Math.sqrt(slump(n + 25)), dj = slump(n + 35) * 0.34 - 0.1; ljus.push([[x0 + Math.cos(a) * v * (1 + dj), y0 + Math.sin(a) * v * 1.6 + 0.004 * Math.sin(t * 0.7 + n), z0 + dj], 0.0005 + 0.0017 * Math.pow(slump(n + 45), 2) + Math.max(0, -dj) * 0.012, 11, 0.6 + 0.4 * slump(n + 55), m * (0.45 + 0.45 * Math.sin(t * (0.8 + slump(n + 65)) + n)) * (dj < 0 ? 0.3 : 1)]); }
      ljus.push([[x0, y0, z0 + 0.06], 0.11, 11, 0.7, m * 0.3]);
      const x = kl01((t - LAND + 0.35) / 1.5), drag = 1 - Math.pow(1 - x, 3), rr = R * (1.34 + 0.1 * Math.pow(1 - x, 3)) * (1 + 9 * Math.pow(ut, 2.2)), hu = -Math.PI / 2 - drag * Math.PI * 4, lang = Math.PI * 2 * mjuk(0, 0.9, x), N = 120, C = [x0, y0, z0], nx = nrm(sub(kam, C)), ex = nrm(kr([0, 1, 0], nx)), ey = kr(nx, ex);
      ring = { p: Array.from({ length: N }, (_, n) => { const a = hu + lang * (1 - n / (N - 1)); return plus(plus(C, ex, Math.cos(a) * rr), ey, Math.sin(a) * rr); }), full: mjuk(0.75, 1, x), glod: Math.min(1, x * 6) * (1 - mjuk(0.4, 0.8, ut)) };
      if (x < 1) ljus.push([ring.p[N - 1], 0.0075, 11, 1, ring.glod * (1 - mjuk(0.75, 1, x)) * 1.2]); }
    const sv = t < 1.3 ? -1.5 + 3 * mjuk(0.05, 1.15, t) : -1.6 + 3.4 * mjuk(LAND + 0.1, LAND + 1.3, t); // ljussvepet över bollen: i början och över loggorna
    return { spinn: osk2, utanDjup: u > 0 && u < 0.9, ring, sv, ljus, svep, t, kam, mal, het: u > 0.02 ? Math.exp(-(u - 0.02) * 2.6) * 0.75 : 0, fov: FOV(t), boll, bollM, dekal: u > 0.02 ? 1 : 0, klubbaM: u < 1.25 ? klubba(t) : null, pegM: u < 1 ? pegM : null, gras: d < 3 && t < T + 1.15, vind: u > 0 ? u : 0, osk: 1 - mjuk(T + 0.6, T + 1.25, t), flisor, tussar, dim: mjuk(-0.1, 0.65, t) * bland(1, 0.88, mjuk(LAND, LAND + 0.7, t)) };
  }

  const TAT = () => Math.min(Math.max(window.devicePixelRatio || 1, 2), 3); // minst dubbel täthet – skarpt även på en vanlig skärm
  // Jämn klocka: scenen följer den riktiga tiden, men en tappad bild får aldrig kameran att hoppa – den tas igen mjukt under bilderna efter.
  const klocka = () => { let sist = 0, t = 0, mal = 0, snitt = 16.7; return (nu) => { if (!sist) { sist = nu; return 0; } const d = Math.min(nu - sist, 250); sist = nu; mal += d; if (d < 60) snitt = snitt * 0.92 + d * 0.08; t += Math.min(mal - t, snitt + (mal - t) * 0.06); return t / 1000; }; };
  // Tätheten väljs en gång per scen och ändras aldrig mitt i filmen (varje byte av storlek syntes som ett ryck). Inbyggd grafik får den lägre.
  let svag = null; const inbyggd = (gl) => { if (svag !== null) return svag; const x = gl.getExtension('WEBGL_debug_renderer_info'), n = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; return (svag = /intel|uhd|iris|radeon\(tm\) graphics|vega|swiftshader|llvmpipe|mali|adreno/i.test(n)); };
  // Bromsen: är grafikkortet upptaget av annat (t.ex. ett Teams-möte) sänks tätheten ett steg efter en stunds tröga bilder. Steget gäller både introt och filmen. Hjälper det inte (bilderna blir inte minst 15 % snabbare) ångras steget och bromsen slutar försöka – då är det något annat som är trögt.
  let broms = 1, provar = null, last = false; const vakt = () => { let sist = 0, s = 0, n = 0; return (nu) => { const d = nu - sist; sist = nu; if (d > 600 || document.hidden) { s = n = 0; return; } s += d; if (++n < 24) return; const m = s / n; s = n = 0; if (last) return; if (provar) { if (m > provar.m * 0.85) { broms = provar.broms; last = true; } provar = null; return; } if (m > 24 && broms > 0.6) { provar = { m, broms }; broms = Math.max(0.6, broms * 0.8); sist = 0; } }; };
  const tathet = (gl, hog, lag) => window.UPGolfTat ?? broms * (inbyggd(gl) ? lag : Math.min(hog, Math.max(TAT(), 2)));
  function start(splash) {
    if (!splash || matchMedia('(prefers-reduced-motion: reduce)').matches) return false; const lager = splash.querySelector('.tn-intro'); if (!lager) return false;
    const cv = document.createElement('canvas'); cv.className = 'tn-3d'; const s = scen(cv, splash.querySelector('.splash-u')?.getAttribute('d')); if (!s) return false;
    if (bg === null) bg = bgSkapa() || false; // appens bakgrund byggs och värms upp redan här, innan introt börjar – annars hackade introts slut
    lager.appendChild(cv); splash.dataset.tn3d = ''; let W = 0, H = 0, ut0 = 0, sist = 0; const tid = klocka(), vakta = vakt(), tider = (UPG.tider = []);
    function bild(nu) {
      if (!cv.isConnected) { s.slapp(); return; } requestAnimationFrame(bild); const t = tid(nu); if (t > 0.5) vakta(nu); const dpr = tathet(s.gl, 2.25, 1.75); if (sist) tider.push(nu - sist); sist = nu;
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w || !h) return; if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; }
      s.rita({ W, H, ...lage(window.UPGolfIntroTid ?? t, window.UPGolfIntroUt ?? (splash.dataset.oppnar ? t - (ut0 = ut0 || t) : 0)) }); }
    requestAnimationFrame(bild); return true;
  }

  /* ---- Samma boll, klubba och bana som levande bakgrund (som tennis): EN duk flyttas till den värd som syns ([data-tn-bg="idag" | "kropp"]).
     Idag: filmen börjar tätt på bollens tryck och glider ut över klubban och hålet; Kropp: fairwayen mot green. Vilar när duken inte syns. ---- */
  let bg = null;
  function bgSkapa() {
    const cv = document.createElement('canvas'); cv.className = 'tn-3d-bg'; cv.setAttribute('aria-hidden', 'true'); const s = scen(cv, udSparad); if (!s) return null; { const a = document.getElementById('app'), k = tathet(s.gl, 2.5, 1.75), w = Math.round((a?.clientWidth || innerWidth) * k), h = Math.round((a?.clientHeight || innerHeight) * k); cv.width = w; cv.height = h; s.rita({ W: w, H: h, ...lage(1.2) }); } // uppvärmning i rätt storlek, så att inget behöver byggas mitt i introts slut
    const st = { cv, vy: 'idag', syns: true, t1: null, bage: null }, lugn = matchMedia('(prefers-reduced-motion: reduce)').matches, tid = klocka(), vakta = vakt(); let W = cv.width, H = cv.height, sist = 0, ritad = '';
    new IntersectionObserver((p) => { st.syns = p[p.length - 1].isIntersecting; }).observe(cv);
    // klubban ligger i gräset snett bakom bollen med slagytan och reliefen mot kameran
    const KL = mul(flytt(-0.074, 0.034, 0.1), mul(rot([0, 1, 0], Math.PI - 0.2), mul(rot([1, 0, 0], -0.1), rot([0, 0, 1], -LIE + 0.62)))), BM = mul(flytt(...TEE), mul(rot([0, 1, 0], -0.06), rot([1, 0, 0], 0.16))), PM = flytt(0, HT - R - 0.0062, 0);
    if (!lugn) document.body.dataset.gfFilm = ''; // texten på Idag väntar tills bollen har glidit ner från bågen (golf.css 27)
    // bågen på Idag som en cirkel (radie och mitt i skärmens mått), så att bollen börjar precis innanför den
    const matBage = () => { const p = [...document.querySelectorAll('.tn-nu .tn-bage-spar')].pop()?.getBoundingClientRect(), d = cv.getBoundingClientRect(); if (!p || !p.width || !p.height || !d.height) return; const r = (p.width * p.width / 4 + p.height * p.height) / (2 * p.height); const rb = r * 0.68; st.bage = { r: rb / d.height * 2, y: (p.top + 11 + rb - d.top) / d.height * 2 - 1, // samma storlek och läge som tennisbollen: precis under bågens topp
      x: (p.left + p.width / 2 - d.left) / d.width * 2 - 1 }; };
    function bild(nu) {
      if (!cv.isConnected || !st.syns || document.hidden) { setTimeout(() => requestAnimationFrame(bild), 350); return; }
      requestAnimationFrame(bild); const idag = st.vy === 'idag', t = lugn ? 0 : tid(nu); if (!lugn && st.t1 !== null) vakta(nu); if (st.t1 === null && !document.querySelector('.splash')) st.t1 = t; const u = lugn ? 99 : window.UPGolfBgTid ?? t - (st.t1 ?? t);
      if (nu - sist < (idag && document.body.dataset.sida === 'idag' ? 0 : 31)) return; sist = nu; // full takt på Idag, 30 bilder/s bakom de andra flikarna
      if (idag && u > 1.95 && 'gfFilm' in document.body.dataset) delete document.body.dataset.gfFilm; if (idag && u <= 0.05 && !lugn) matBage();
      const dpr = tathet(s.gl, 2.5, 1.75), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w || !h) return; if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; ritad = ''; } if (lugn || (idag && st.t1 === null)) { const k = st.vy + W + 'x' + H + JSON.stringify(st.bage); if (k === ritad) return; ritad = k; } // bakom introt: en stillbild, så att introts slut får hela grafikkortet
      if (!idag) { const x = Math.sin(t * 0.12) * 1.6; s.rita({ W, H, t, kam: [x, 2.1 + Math.sin(t * 0.1) * 0.15, 34 + Math.sin(t * 0.07) * 2], mal: [x * 0.3 + 5, 3.4, 120], fov: 0.8, dim: 0.72 }); cv.dataset.klar = ''; return; }
      // filmen: nära förbi loggan på bollen, i en båge ut så att klubban glider in, sedan en lugn vaggande rörelse utan slut – bollen hålls hela tiden på samma plats under knappen
      const B = st.bage || { r: 0.32, y: -0.05, x: 0 }, fov = 0.72, ty = Math.tan(fov / 2), start = R / Math.sin(Math.atan(B.r * ty));
      const a = mjuk5(0.7, 4.6, u), ned = mjuk5(0.6, 3.1, u), v = u * 0.16, fi = bland(Math.PI, Math.PI + 0.06 + 0.17 * Math.sin(v), a), hh = bland(0.012, 0.1 + 0.016 * Math.sin(v * 0.53 + 2), a), rr = Math.exp(bland(Math.log(Math.sqrt(start * start - 0.000144)), Math.log(0.52 + 0.035 * Math.sin(v * 0.71 + 1)), mjuk5(0.6, 3.8, u)));
      const kam = [Math.sin(fi) * rr, HT + hh, Math.cos(fi) * rr], d = sub(TEE, kam), gir = Math.atan2(d[0], d[2]) + Math.atan(bland(B.x, -0.36, a) * ty * W / H), lut = Math.atan2(d[1], Math.hypot(d[0], d[2])) + Math.atan(bland(B.y, 0.6, ned) * ty), mal = plus(kam, [Math.sin(gir) * Math.cos(lut), Math.sin(lut), Math.cos(gir) * Math.cos(lut)]);
      s.rita({ W, H, t: u + 20, kam, mal, fov, boll: TEE, bollM: BM, dekal: 1, klubbaM: KL, pegM: PM, gras: true, osk: 0, dim: 1 }); if (!cv.dataset.klar) cv.dataset.klar = ''; }
    requestAnimationFrame(bild); return st;
  }
  function bgKoll() { // lägg duken i den värd som finns i den synliga vyn
    const v = [...document.querySelectorAll('[data-tn-bg]')].filter((el) => el.offsetParent !== null).pop(); if (!v) return; if (bg === null) bg = bgSkapa() || false; if (!bg) return;
    if (bg.cv.parentNode !== v) { v.prepend(bg.cv); v.dataset.tn3d = ''; } bg.vy = v.dataset.tnBg; }
  let bgVantar = false; new MutationObserver(() => { if (bgVantar) return; bgVantar = true; requestAnimationFrame(() => { bgVantar = false; try { bgKoll(); } catch (fel) { console.warn('[golf] bakgrunden', fel); } }); }).observe(document.body, { childList: true, subtree: true });
  const UPG = window.UPGolfIntro = { start, T, LAND };
})();

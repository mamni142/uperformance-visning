/* Tennisintrot i riktig 3D (2026-12-15, användaren: "en tennisboll i snygg 3D-grafik … man följer bollen i närbild hur den åker mot
   racketen, racketen slår den mot skärmen och den åker in i skärmen", "en annan vinkel och rörelse", "mer 3D-animerat").
   Egen liten WebGL-scen, inga bibliotek: racket (ram runt en ellips, hals i V, lindat grepp, strängar med U-märket) och en boll med söm.
   Kameran följer bollen snett bakifrån, stannar strax före slaget – racketen svingar som en forehand runt handen, träffar i T
   och bollen kommer rakt mot linsen. Mått i meter. window.UPTennisIntro.start(splash) → true om scenen körs (annars CSS-reserven). */
(() => {
  'use strict';
  const T = 1.5, SLUT = T + 0.62; // träffen (samma som --tn-t i css/tennis.css) och när duken släpps
  const A = 0.165, B = 0.128, MARK = -0.95; // MARK = banans höjd under racketens mitt      // huvudets halva längd och bredd
  // ---- matriser (kolumnvis, som WebGL) ----
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const flytt = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const rotY = (v) => { const c = Math.cos(v), s = Math.sin(v), m = ident(); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; };
  const rotZ = (v) => { const c = Math.cos(v), s = Math.sin(v), m = ident(); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; };
  const rotX = (v) => { const c = Math.cos(v), s = Math.sin(v), m = ident(); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; };
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const titta = (e, c, upp) => { const f = nrm([c[0] - e[0], c[1] - e[1], c[2] - e[2]]), s = nrm(kr(f, upp)), u = kr(s, f), m = ident();
    m[0] = s[0]; m[4] = s[1]; m[8] = s[2]; m[1] = u[0]; m[5] = u[1]; m[9] = u[2]; m[2] = -f[0]; m[6] = -f[1]; m[10] = -f[2];
    m[12] = -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]); m[13] = -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]); m[14] = f[0] * e[0] + f[1] * e[1] + f[2] * e[2]; return m; };
  const mjuk = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bland = (a, b, t) => a + (b - a) * t;

  // ---- geometri: 9 tal per hörn = läge, normal, typ, u, v ----
  function racket() { const ut = [], ind = [];
    const ror = (a, b, ra, rb, typ, u, v0, v1, seg = 36) => { const t = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), e1 = nrm(kr(t, Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), e2 = kr(t, e1), b0 = ut.length / 9;
      for (let k = 0; k <= 1; k++) for (let j = 0; j <= seg; j++) { const f = j / seg * Math.PI * 2, q = [0, 1, 2].map((i) => e1[i] * Math.cos(f) + e2[i] * Math.sin(f)), p = k ? b : a, r = k ? rb : ra;
        ut.push(p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r, q[0], q[1], q[2], typ, typ === 2 ? j / seg : u, k ? v1 : v0); }
      for (let j = 0; j < seg; j++) { const a0 = b0 + j, a1 = b0 + seg + 1 + j; ind.push(a0, a0 + 1, a1, a0 + 1, a1 + 1, a1); } };
    const el = (th) => [B * Math.sin(th), A * Math.cos(th), 0];
    { const N = 260, M = 30, b0 = ut.length / 9; // ramen: djupare än den är bred
      for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2, P = el(th), Tn = nrm([B * Math.cos(th), -A * Math.sin(th), 0]), r1 = [Tn[1], -Tn[0], 0];
        for (let j = 0; j <= M; j++) { const f = j / M * Math.PI * 2, cf = Math.cos(f), sf = Math.sin(f); ut.push(P[0] + r1[0] * cf * 0.009, P[1] + r1[1] * cf * 0.009, sf * 0.0125, r1[0] * cf, r1[1] * cf, sf, 1, j / M, i / N); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a0 = b0 + i * (M + 1) + j, a1 = a0 + M + 1; ind.push(a0, a0 + 1, a1, a0 + 1, a1 + 1, a1); } }
    const topp = [0, -A - 0.125, 0], rot = [0, -A - 0.325, 0];
    ror([0.009, topp[1], 0], el(Math.PI - 0.66), 0.0098, 0.0088, 1, 0, 2, 2); ror([-0.009, topp[1], 0], el(Math.PI + 0.66), 0.0098, 0.0088, 1, 0, 2, 2); // halsen
    ror(rot, topp, 0.0168, 0.0146, 2, 0, 0, 1, 28); ror([0, rot[1] - 0.014, 0], rot, 0.0205, 0.0195, 2, 0, -1, -1, 28); // greppet (åtta kanter) och knoppen
    { const m = ut.length / 9; ut.push(0, rot[1] - 0.014, 0, 0, -1, 0, 2, 0, -1); for (let j = 0; j <= 28; j++) { const f = j / 28 * Math.PI * 2; ut.push(Math.cos(f) * 0.0205, rot[1] - 0.014, Math.sin(f) * 0.0205, 0, -1, 0, 2, 0, -1); } for (let j = 0; j < 28; j++) ind.push(m, m + 1 + j, m + 2 + j); }
    const fast = ind.length;
    { const m = ut.length / 9; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ut.push(B * sx, A * sy, 0, 0, 0, 1, 3, sx * 0.5 + 0.5, 0.5 - sy * 0.5); ind.push(m, m + 1, m + 2, m, m + 2, m + 3); } // strängarna
    return { ut: new Float32Array(ut), ind: new Uint16Array(ind), fast }; }
  function klot(R = 0.0335, NU = 96, NV = 60) { const ut = [], ind = [];
    for (let i = 0; i <= NV; i++) { const v = i / NV * Math.PI; for (let j = 0; j <= NU; j++) { const u = j / NU * Math.PI * 2, n = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]; ut.push(n[0] * R, n[1] * R, n[2] * R, n[0], n[1], n[2], 4, 0, 0); } }
    for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + NU + 1; ind.push(a, b, a + 1, a + 1, b, b + 1); }
    return { ut: new Float32Array(ut), ind: new Uint16Array(ind) }; }

  const VS = `attribute vec3 aP, aN; attribute vec3 aD; uniform mat4 uVP, uM; varying vec3 vN, vW, vO, vD;
    void main() { vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = mat3(uM) * aN; vO = aN; vD = aD; gl_Position = uVP * w; }`;
  const FS = `#extension GL_OES_standard_derivatives : enable
    precision highp float; float PX = 0.02; /* en bildpunkts storlek i meter på ytan som ritas – ger raka, kantutjämnade linjer */ varying vec3 vN, vW, vO, vD; uniform vec3 uCam, uBoll; uniform sampler2D uTex, uTex2; uniform float uGlod, uDekal, uDim, uTid;
    float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    // läktaren i två djup: sargen och nedre läktaren vid baslinjen (vagg), övre läktaren med tak och strålkastare längre bak (bakre) –
    // två plan ger riktig parallax när kameran rör sig. Publiken = oskarpa ljuspunkter som glimmar, enstaka kamerablixtar.
    vec3 publik(float x, float h, float skala, float styrka) { vec2 g = vec2(x, h) * skala, id = floor(g), fr = fract(g) - 0.5; float rnd = hash(vec3(id, 7.0 + skala));
      float dd = length(fr - (vec2(hash(vec3(id, 1.0)), hash(vec3(id, 2.0))) - 0.5) * 0.5), tw = 0.55 + 0.45 * sin(uTid * (1.0 + rnd * 3.0) + rnd * 40.0);
      vec3 pc = mix(vec3(0.2, 0.36, 0.95), vec3(0.97, 0.82, 0.2), step(0.76, rnd)); pc = mix(pc, vec3(0.92), step(0.93, rnd));
      return pc * (1.0 - smoothstep(0.06, 0.3, dd)) * step(0.38, rnd) * tw * styrka + vec3(1.0) * step(0.993, hash(vec3(id, floor(uTid * 7.0)))) * (1.0 - smoothstep(0.0, 0.46, dd)); }
    float ljus(float x, float h, float hl, float steg) { float gl = 0.0; for (int i = 0; i < 4; i++) { vec2 dl = vec2(x + 1.5 * steg - steg * float(i), h - hl); gl += exp(-dot(dl, dl) * 2.2) + 0.3 * exp(-dl.y * dl.y * 40.0) * exp(-abs(dl.x) * 1.1); } return gl; }
    vec4 vagg(float x, float h, float l) { if (h < 0.0) return vec4(0.0); vec3 c; float a = 1.0;
      if (h < 1.15) { float fx = fract(x / 2.4), sk = smoothstep(0.012 - PX / 2.4, 0.012 + PX / 2.4, fx) * (1.0 - smoothstep(1.0 - PX / 2.4, 1.0, fx)); c = vec3(0.02, 0.05, 0.2) * (0.82 + 0.18 * sk); c = mix(c, vec3(0.97, 0.83, 0.05), smoothstep(1.09 - PX, 1.09 + PX, h)); c = mix(c, vec3(0.75, 0.82, 1.0), (1.0 - smoothstep(0.012, 0.012 + PX * 1.5, abs(h - 0.02))) * 0.5); }
      else { c = vec3(0.014, 0.024, 0.1) * (0.7 + 0.3 * fract((h - 1.15) * 1.1)) + publik(x, h, 3.0, 0.6); a = 1.0 - smoothstep(3.0, 4.6, h); }
      float gl = ljus(x, h, 4.5, 2.7) * l; return vec4(c * a + vec3(0.8, 0.88, 1.0) * gl, clamp(a + gl * 0.75, 0.0, 1.0)); }
    vec4 bakre(float x, float h) { vec3 c = vec3(0.009, 0.016, 0.07) * (0.65 + 0.35 * fract(h * 0.9)) + publik(x, h, 4.4, 0.42); float a = 1.0 - smoothstep(8.8, 10.8, h);
      c += vec3(0.45, 0.58, 1.0) * exp(-(h - 8.7) * (h - 8.7) * 30.0) * 0.4; // takkantens ljuslist
      float gl = ljus(x, h, 7.1, 5.4); return vec4(c * a + vec3(0.8, 0.88, 1.0) * gl, clamp(a + gl * 0.75, 0.0, 1.0)); }
    void main() {
      if (vD.x > 7.5) { // dis: svävande ljuspartiklar (nära = stora och oskarpa) och ljuskäglor från strålkastarna – läggs på additivt
        vec2 q = vD.yz * vec2(8.0, 6.0); float nara = step(0.6, uGlod), s = mix(2.4, 1.5, nara);
        vec2 g = q * s + vec2(uTid * 0.04, -uTid * mix(0.1, 0.05, nara)), id = floor(g), fr = fract(g) - 0.5; float rnd = hash(vec3(id, 3.0 + nara));
        float dd = length(fr - (vec2(hash(vec3(id, 5.0)), hash(vec3(id, 6.0))) - 0.5) * 0.6), rr = mix(0.04, 0.2, rnd * rnd) * mix(1.0, 1.9, nara);
        float m = (1.0 - smoothstep(rr * 0.35, rr, dd)) * step(0.55, rnd) * max(0.45 + 0.55 * sin(uTid * (0.6 + rnd * 1.4) + rnd * 30.0), 0.0);
        vec3 o = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.35), step(0.86, rnd)) * m * mix(0.3, 0.12, nara);
        if (nara < 0.5) { float sh = 0.0; for (int i = 0; i < 4; i++) { float fi = float(i); vec2 d = vec2(q.x + 5.4 - 3.6 * fi, 6.0 - q.y); float w = 0.25 + d.y * 0.22, dx = d.x - sin(uTid * 0.25 + fi * 1.7) * d.y * 0.22; sh += exp(-dx * dx / (w * w)) * exp(-d.y * 0.16) * 0.1; } o += vec3(0.6, 0.72, 1.0) * sh; }
        gl_FragColor = vec4(o * (1.0 - smoothstep(0.7, 1.0, max(abs(vD.y), abs(vD.z)))) * uDim, 0.0); return; }
      if (vD.x > 6.5) { PX = clamp(length(fwidth(vW.xy)), 0.0005, 0.05); gl_FragColor = bakre(vW.x, vW.y - (${MARK.toFixed(2)})) * uDim; return; }
      if (vD.x > 5.5) { PX = clamp(length(fwidth(vW.xy)), 0.0005, 0.05); vec4 w = vagg(vW.x, vW.y - (${MARK.toFixed(2)}), 0.0); gl_FragColor = w * uDim; return; }
      if (vD.x > 4.5) { // banan: blå hardcourt med vita linjer, mörkare runt om; tonar bort i fjärran, skugga under bollen och racketen
        vec2 p = vW.xz; float d = length(uCam - vW), px = clamp(length(fwidth(p)), 0.0004, 0.2), lw = max(0.025, px * 0.55) - px * 0.5, mj = px, ax = abs(p.x); // linjerna 5 cm, kanten exakt en bildpunkt
        float iz = step(-8.92, p.y) * step(p.y, 3.035), ln = 0.0;
        ln = max(ln, (1.0 - smoothstep(lw, lw + mj, abs(ax - 4.115))) * iz); ln = max(ln, (1.0 - smoothstep(lw, lw + mj, abs(ax - 5.485))) * iz);
        ln = max(ln, (1.0 - smoothstep(lw, lw + mj, abs(p.y - 3.0))) * step(ax, 5.52)); ln = max(ln, (1.0 - smoothstep(lw, lw + mj, abs(p.y + 2.485))) * step(ax, 4.15));
        ln = max(ln, (1.0 - smoothstep(lw, lw + mj, ax)) * step(-8.92, p.y) * step(p.y, -2.45));
        vec3 f = mix(vec3(0.012, 0.07, 0.2), vec3(0.03, 0.25, 0.58), step(ax, 5.485) * iz); f *= 1.0 - 0.06 * hash(vec3(floor(p * 60.0), 1.0)) * (1.0 - smoothstep(0.004, 0.02, px)); // kornet bara nära – på håll flimrade det
        vec2 q = (p - vec2(0.0, uCam.z + 2.6)) * vec2(0.42, 0.16); f += vec3(0.07, 0.14, 0.3) * exp(-dot(q, q));
        vec2 s1 = p - vec2(sin(uTid * 0.23) * 3.2, -3.0 + cos(uTid * 0.17) * 4.0), s2 = p - vec2(cos(uTid * 0.19) * 3.6, -1.0 + sin(uTid * 0.21) * 4.5); f += vec3(0.05, 0.09, 0.2) * (exp(-dot(s1, s1) / 5.0) + exp(-dot(s2, s2) / 7.0)); // två ljus som sveper över banan
        f = mix(f, vec3(0.97), ln * 0.92);
        vec3 Vg = normalize(vW - uCam), Rg = vec3(Vg.x, -Vg.y, Vg.z); if (Rg.z > 0.001) { PX = 0.03; float tt = (9.4 - p.y) / Rg.z; f += vagg(vW.x + Rg.x * tt, Rg.y * tt, 1.0).rgb * (0.1 + 0.5 * pow(1.0 - Rg.y, 4.0)); } // banan speglar läktaren och ljusen
        vec2 sb = p - uBoll.xz; float hojd = max(uBoll.y + 0.95, 0.0); f *= 1.0 - 0.5 * exp(-dot(sb, sb) / (0.006 + hojd * 0.01)) / (1.0 + hojd * 0.6);
        f *= 1.0 - 0.38 * exp(-(p.x * p.x / 0.05 + p.y * p.y / 0.006)) * step(uBoll.y, 50.0); // racketens skugga (inte i bakgrundsläget)
        float a = (1.0 - smoothstep(18.0, 34.0, d)) * uDim; gl_FragColor = vec4(f * a, a); return; }
      vec3 N = normalize(vN), V = normalize(uCam - vW); if (dot(N, V) < 0.0) N = -N;
      vec3 L = normalize(vec3(-0.45, 0.75, -0.5)), L2 = normalize(vec3(0.7, 0.25, -0.35)), H = normalize(L + V);
      float dif = max(dot(N, L), 0.0), dif2 = max(dot(N, L2), 0.0) * 0.35, fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
      vec3 bas = vec3(0.5), spec = vec3(0.0); float alfa = 1.0, amb = 0.34;
      if (vD.x < 1.5) { // ramen: blank grafit med gula fält på sidorna, halsen (v = 2) blå
        float v = vD.z, m = abs(fract(v) - 0.5) * 2.0; bas = vec3(0.98, 0.83, 0.03); // m: 1 = kronan, 0 = hjärtat
        bas = mix(bas, vec3(0.03, 0.06, 0.36), max(smoothstep(0.7, 0.72, m), 1.0 - smoothstep(0.2, 0.22, m)));
        bas = mix(bas, vec3(0.96), max(smoothstep(0.675, 0.69, m) * (1.0 - smoothstep(0.7, 0.715, m)), smoothstep(0.205, 0.22, m) * (1.0 - smoothstep(0.235, 0.25, m))));
        bas = mix(bas, vec3(0.03, 0.06, 0.36), step(1.5, v));
        vec3 Rf = reflect(-V, N); spec = vec3(1.0) * pow(max(dot(N, H), 0.0), 90.0) * 1.3 + vec3(0.55, 0.65, 0.95) * (fr * 0.45 + smoothstep(-0.2, 0.8, Rf.y) * 0.16); // lack som speglar hallens ljus
      } else if (vD.x < 2.5) { float v = vD.z; bas = vec3(0.93, 0.94, 0.95); // greppet: vit lindning, svart krage och knopp
        float sp = fract(v * 7.0 + vD.y); bas = mix(bas, vec3(0.56, 0.58, 0.63), smoothstep(0.8, 0.97, sp)); bas *= 0.93 + 0.07 * step(0.5, fract(sp * 9.0 + vD.y * 24.0)); // snett överlappande greppband med fin perforering
        if (v > 0.93 || v < -0.5) bas = vec3(0.03, 0.035, 0.06); spec = vec3(1.0) * pow(max(dot(N, H), 0.0), 30.0) * 0.25;
      } else if (vD.x < 3.5) { vec2 q = vD.yz * 2.0 - 1.0; if (dot(q, q) > 0.97) discard; vec4 t = texture2D(uTex, vD.yz); if (t.a < 0.02) discard; bas = t.rgb; alfa = t.a; amb = 0.75; bas += t.rgb * uGlod; // strängarna med U-märket
      } else { vec3 o = normalize(vO); float r2 = o.x * o.x + o.y * o.y, c2 = (o.x * o.x - o.y * o.y) / max(r2, 0.0001); // bollen: sömmen som en våg runt ekvatorn
        float som = 1.0 - smoothstep(0.045, 0.075, abs(o.z - 0.44 * c2) * (0.55 + 0.45 * sqrt(r2)));
        bas = mix(vec3(0.80, 0.90, 0.10), vec3(0.98, 0.98, 0.94), som); bas *= 0.9 + 0.1 * hash(floor(o * 70.0)) + 0.04 * hash(floor(o * 23.0)); amb = 0.4;
        if (uDekal > 0.0 && o.z < -0.3) { vec2 uv = vec2(0.5 - o.x * 0.62, 0.5 - o.y * 1.24); if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) { vec4 dk = texture2D(uTex2, uv) * uDekal; bas = bas * (1.0 - dk.a) + dk.rgb; } } // trycket: Uperformance × Svenska Tennisförbundet
        spec = vec3(1.0, 1.0, 0.7) * fr * 0.3 + vec3(1.0) * pow(max(dot(N, H), 0.0), 14.0) * 0.12; }
      vec3 farg = bas * (amb + dif * 0.9 + dif2) + spec; gl_FragColor = vec4(farg * alfa, alfa); }`;

  const PLAN_BAK = [[-60, 0], [60, 0], [-60, 14], [60, 14]].flatMap(([x, y]) => [x, MARK + y, 15, 0, 0, -1, 7, 0, 0]);   // övre läktaren
  const PLAN_DIS = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([x, y]) => [x * 8, y * 6, 0, 0, 0, -1, 8, x, y]);               // dis och partiklar
  // strängarnas bild och bollens tryck ritas EN gång och delas av introt och bakgrunden på Idag (samma boll och racket)
  let delat = null, udSparad = null;
  function tryckBilder(ud) { if (delat) return delat; udSparad = ud || udSparad;
    const tc = document.createElement('canvas'); tc.width = 776; tc.height = 1000; const g = tc.getContext('2d'), lyss = new Set(); let dcRef = null;
    const ritaStrang = () => { g.clearRect(0, 0, 776, 1000); g.strokeStyle = 'rgba(244,246,255,.9)'; g.lineWidth = 2.6; g.beginPath(); for (let i = 1; i < 16; i++) { const x = i / 16 * 776; g.moveTo(x, 0); g.lineTo(x, 1000); } for (let i = 1; i < 20; i++) { const y = i / 20 * 1000; g.moveTo(0, y); g.lineTo(776, y); } g.stroke();
      
      if (dcRef) { const t2 = document.createElement('canvas'); t2.width = 1024; t2.height = 512; const tg = t2.getContext('2d'); tg.drawImage(dcRef, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#fff'; tg.fillRect(0, 0, 1024, 512); g.save(); g.globalAlpha = 0.72; g.translate(776, 0); g.scale(-1, 1); g.drawImage(t2, 388 - 310 - 10, 500 - 155, 620, 310); g.restore(); }
      g.strokeStyle = 'rgba(244,246,255,.9)'; g.lineWidth = 2.6; g.beginPath(); for (let i = 1; i < 16; i++) { const x = i / 16 * 776; g.moveTo(x, 330); g.lineTo(x, 670); } for (let i = 7; i < 14; i++) { const y = i / 20 * 1000; g.moveTo(58, y); g.lineTo(718, y); } g.stroke(); // strängarnas u går åt andra hållet i bild – speglas här
      g.fillStyle = '#f7d800'; g.beginPath(); g.arc(388, 938, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = '#0a1470'; g.beginPath(); g.arc(388, 938, 8, 0, Math.PI * 2); g.fill(); };
    ritaStrang();
    const dc = document.createElement('canvas'); dc.width = 1024; dc.height = 512; const dg = dc.getContext('2d'), NAVY = '#0a1470';
    if (ud && window.Path2D) { dg.save(); dg.translate(270, 256); dg.scale(0.86, 0.86); dg.translate(-198, -197.5); dg.lineWidth = 17; dg.strokeStyle = NAVY; dg.beginPath(); dg.arc(198, 197.5, 180, 0, Math.PI * 2); dg.stroke(); dg.fillStyle = NAVY; dg.fill(new Path2D(ud)); dg.restore(); }
    dg.strokeStyle = NAVY; dg.lineWidth = 13; dg.lineCap = 'round'; dg.beginPath(); dg.moveTo(484, 228); dg.lineTo(540, 284); dg.moveTo(540, 228); dg.lineTo(484, 284); dg.stroke();
    dcRef = dc; ritaStrang();
    const bild2 = new Image(); bild2.onload = () => { const s = Math.min(330 / bild2.width, 300 / bild2.height), w = bild2.width * s, h = bild2.height * s, tc2 = document.createElement('canvas'); tc2.width = Math.ceil(w); tc2.height = Math.ceil(h);
      const tg = tc2.getContext('2d'); tg.drawImage(bild2, 0, 0, w, h); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = NAVY; tg.fillRect(0, 0, w, h); dg.drawImage(tc2, 760 - w / 2, 256 - h / 2); ritaStrang(); lyss.forEach((f) => f()); }; // förbundets märke i en färg
    bild2.src = 'partner/svtf/svtf-marke.png';
    return (delat = { tc, dc, lyss }); }
  const texAv = (gl, enhet, bild) => { const t = gl.createTexture(), ladda = () => { gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); }; ladda(); return ladda; };
  // Jämn klocka: scenen följer den riktiga tiden, men en tappad bild får aldrig kameran att hoppa – den tas igen mjukt under bilderna efter.
  const klocka = () => { let sist = 0, t = 0, mal = 0, snitt = 16.7; return (nu) => { if (!sist) { sist = nu; return 0; } const d = Math.min(nu - sist, 250); sist = nu; mal += d; if (d < 60) snitt = snitt * 0.92 + d * 0.08; t += Math.min(mal - t, snitt + (mal - t) * 0.06); return t / 1000; }; };
  // Tätheten väljs en gång per scen och ändras aldrig mitt i filmen (varje byte av storlek syntes som ett ryck). Inbyggd grafik får den lägre.
  let svag = null; const inbyggd = (gl) => { if (svag !== null) return svag; const x = gl.getExtension('WEBGL_debug_renderer_info'), n = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; return (svag = /intel|uhd|iris|radeon\(tm\) graphics|vega|swiftshader|llvmpipe|mali|adreno/i.test(n)); };
  // Bromsen: är grafikkortet upptaget av annat (t.ex. ett Teams-möte) sänks tätheten ett steg efter en stunds tröga bilder. Steget gäller både introt och filmen. Hjälper det inte (bilderna blir inte minst 15 % snabbare) ångras steget och bromsen slutar försöka – då är det något annat som är trögt.
  let broms = 1, provar = null, last = false; const vakt = () => { let sist = 0, s = 0, n = 0; return (nu) => { const d = nu - sist; sist = nu; if (d > 600 || document.hidden) { s = n = 0; return; } s += d; if (++n < 24) return; const m = s / n; s = n = 0; if (last) return; if (provar) { if (m > provar.m * 0.85) { broms = provar.broms; last = true; } provar = null; return; } if (m > 24 && broms > 0.6) { provar = { m, broms }; broms = Math.max(0.6, broms * 0.8); sist = 0; } }; };
  const tathet = (gl, hog, lag) => window.UPTennisTat ?? broms * (inbyggd(gl) ? lag : Math.min(hog, Math.max(window.devicePixelRatio || 1, 2)));
  function start(splash) {
    try { if (bg === null) bg = bgSkapa() || false; } catch (err) { bg = false; } // bakgrunden byggs före introts första bild, inte mitt i öppningen
    if (!splash || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const lager = splash.querySelector('.tn-intro'); if (!lager) return false;
    const cv = document.createElement('canvas'); cv.className = 'tn-3d';
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return false; gl.getExtension('OES_standard_derivatives');
    const sh = (typ, kod) => { const s = gl.createShader(typ); gl.shaderSource(s, kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let P, uVP, uM, uCam, uGlod, uBoll, uDekal, uDim, uTid, R, K, rBuf, rInd, kBuf, kInd, gBuf, vBuf, bBuf, dBuf;
    try { P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(P, 0, 'aP'); gl.bindAttribLocation(P, 1, 'aN'); gl.bindAttribLocation(P, 2, 'aD'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error('länk');
      gl.useProgram(P); uVP = gl.getUniformLocation(P, 'uVP'); uM = gl.getUniformLocation(P, 'uM'); uCam = gl.getUniformLocation(P, 'uCam'); uGlod = gl.getUniformLocation(P, 'uGlod'); uBoll = gl.getUniformLocation(P, 'uBoll'); uDekal = gl.getUniformLocation(P, 'uDekal'); uDim = gl.getUniformLocation(P, 'uDim'); gl.uniform1i(gl.getUniformLocation(P, 'uTex'), 0); gl.uniform1i(gl.getUniformLocation(P, 'uTex2'), 1);
      uTid = gl.getUniformLocation(P, 'uTid'); vBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vBuf); { const g = []; for (const [x, y] of [[-40, 0], [40, 0], [-40, 12], [40, 12]]) g.push(x, MARK + y, 9.4, 0, 0, -1, 6, 0, 0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); }
      bBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(PLAN_BAK), gl.STATIC_DRAW); dBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(PLAN_DIS), gl.STATIC_DRAW);
      gBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gBuf); { const g = []; for (const [x, z] of [[-40, -14], [40, -14], [-40, 44], [40, 44]]) g.push(x, MARK, z, 0, 1, 0, 5, 0, 0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); }
      R = racket(); K = klot();
      rBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rBuf); gl.bufferData(gl.ARRAY_BUFFER, R.ut, gl.STATIC_DRAW); rInd = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rInd); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, R.ind, gl.STATIC_DRAW);
      kBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, kBuf); gl.bufferData(gl.ARRAY_BUFFER, K.ut, gl.STATIC_DRAW); kInd = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kInd); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, K.ind, gl.STATIC_DRAW);
    } catch (err) { return false; }
    // strängarnas bild: rutnätet och Uperformance-märket (ringen och U:et ur introts egen SVG) som en stencil på strängarna
    const ud = splash.querySelector('.splash-u')?.getAttribute('d'); let slut = false;
    const D = tryckBilder(ud), laddaStrang = texAv(gl, 0, D.tc), laddaTryck = texAv(gl, 1, D.dc), om = () => { if (slut) { D.lyss.delete(om); return; } laddaTryck(); laddaStrang(); }; D.lyss.add(om);
    lager.appendChild(cv); splash.dataset.tn3d = '';
    let W = 0, H = 0; const tid = klocka(), vakta = vakt(); // tätheten väljs en gång efter grafikkortet (tathet)
    const matt = () => { const dpr = tathet(gl, 2.5, 1.75), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (w && h && (w !== W || h !== H)) { W = cv.width = w; H = cv.height = h; } };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    const attr = (buf) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } };
    // koreografin: racketen står upprätt i origo med strängarna (och U-märket) mot kameran. Bollen flyger från kameran mot racketen,
    // kameran följer tätt bakom och stannar en knapp meter före; racketen laddar bakåt, slår i T och bollen kommer rakt mot linsen.
    const FART = 2.3, STOPP = -0.92, BAK = 0.4, SIKTE = [0, -0.1, 0], HAND = [0, -A - 0.3, 0], TRAFF = [0, 0.01, -0.04];
    const bollFore = (t) => { const k = Math.max(0, T - t); return [Math.sin(k * 2.1) * 0.014 * Math.min(1, k * 2), TRAFF[1] + k * 0.035 + k * k * 0.02, TRAFF[2] - k * FART - k * k * 0.35]; }; // lätt båge, saktar in mot racketen
    const kamVid = (t) => { const b = bollFore(Math.min(t, T)), d = b[2] - BAK - STOPP, k = 0.14, z = STOPP - k * Math.log(1 + Math.exp(-d / k)), nara = mjuk(-2.2, 0, d);
      return [bland(0.075, 0.03, nara) + Math.sin(t * 1.3) * 0.01, b[1] + bland(0.085, 0.02, nara), z]; };
    const sving = (t) => { // [bakåtlutning, vridning, framåt] – laddar lugnt, piskar igenom, följer med mjukt
      if (t < T) { const l = mjuk(T - 1.0, T - 0.28, t), s = Math.pow(mjuk(T - 0.3, T, t), 2); return [0.95 * l * (1 - s), -0.5 * l * (1 - s), -0.05 * l * (1 - s)]; }
      const u = Math.min(1, (t - T) / 0.7), e = 1 - Math.pow(1 - u, 4); return [-0.55 * e, 0.34 * e, 0.12 * e]; };
    function bild(nu) { if (slut) return; const tn = tid(nu), t = window.UPTennisIntroTid ?? tn; if (tn > 0.5) vakta(nu); // UPTennisIntroTid = fryst tid (test)
      if (!cv.isConnected) { slut = true; cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); return; }
      requestAnimationFrame(bild); matt(); if (!W) return; gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const kam = kamVid(t);
      const sl = nrm([SIKTE[0] - kam[0], SIKTE[1] - kam[1], SIKTE[2] - kam[2]]), HJ = [kam[0] + sl[0] * 0.35, kam[1] + sl[1] * 0.35, kam[2] + sl[2] * 0.35]; // där bollen stannar som märke
      let boll; if (t < T) boll = bollFore(t); else { const u = t - T, e = 1 - Math.exp(-2.4 * u) * Math.cos(7.2 * u) * (1 - mjuk(0.75, 1.5, u)); // EN fjädrande rörelse: rakt mot linsen, förbi och mjukt tillbaka till sin plats
        boll = [0, 1, 2].map((i) => bland(TRAFF[i], HJ[i], e)); }
      const VP = mul(persp(0.72, W / H, 0.02, 60), titta(kam, SIKTE, [0, 1, 0]));
      gl.uniformMatrix4fv(uVP, false, VP); gl.uniform3fv(uCam, kam); gl.uniform3fv(uBoll, boll); gl.uniform1f(uDekal, t > T ? 1 : 0); gl.uniform1f(uDim, bland(1, 0.5, mjuk(T + 0.5, T + 1.2, t)));
      gl.uniform1f(uTid, t); gl.uniformMatrix4fv(uM, false, ident()); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); attr(bBuf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); attr(gBuf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); attr(vBuf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      attr(dBuf); gl.uniform1f(uGlod, 0.3); gl.uniformMatrix4fv(uM, false, flytt(0, MARK + 5, 5.5)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      const [lut, vrid, fram] = sving(t);
      const ned = t > T + 0.25 ? Math.pow((t - T - 0.25) * 2.2, 2.4) : 0; // racketen sjunker undan när bollen tar över
      const M = mul(flytt(HAND[0], HAND[1] - ned, HAND[2] - fram), mul(rotY(vrid), mul(rotX(lut), flytt(-HAND[0], -HAND[1], -HAND[2]))));
      gl.uniformMatrix4fv(uM, false, M); gl.uniform1f(uGlod, t > T ? Math.max(0, 1 - (t - T) / 0.3) : 0);
      attr(rBuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rInd); gl.depthMask(true); gl.drawElements(gl.TRIANGLES, R.fast, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(false); gl.drawElements(gl.TRIANGLES, R.ind.length - R.fast, gl.UNSIGNED_SHORT, R.fast * 2); gl.depthMask(true);
      // bollen: toppspinn, plattas till ett ögonblick mot strängarna
      const kl = Math.max(0, 1 - Math.abs(t - T) / 0.05), sk = ident(); sk[0] = sk[5] = 1 + kl * 0.18; sk[10] = 1 - kl * 0.32;
      gl.uniformMatrix4fv(uM, false, mul(flytt(boll[0], boll[1], boll[2]), mul(sk, t < T ? mul(rotX(t * 9), rotZ(0.6)) : rotY(10 * Math.exp(-(t - T) * 3) + 0.16 * Math.sin((t - T) * 1.5)))));
      attr(kBuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kInd); gl.drawElements(gl.TRIANGLES, K.ind.length, gl.UNSIGNED_SHORT, 0);
    }
    requestAnimationFrame(bild); return true;
  }
  /* ---- Samma arena som levande bakgrund på Idag och Kropp (2026-12-15, användaren: "en lika cool 3D-bakgrund som i introt … på Kropp-sidan
     och Idag-sidan"). EN duk och EN WebGL-kontext som flyttas till den värd som syns ([data-tn-bg="idag" | "kropp"]); bara banan och läktaren
     ritas, kameran glider sakta. Lätt: täthet högst 1,25, 30 bilder/s, vilar när duken inte syns eller fliken är dold. ---- */
  let bg = null; const P0 = [0, MARK, -6], BOLL = [P0[0] - 0.15, MARK + 0.0335, P0[2] - 0.1];
  function bgSkapa() {
    const cv = document.createElement('canvas'); cv.className = 'tn-3d-bg'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null; gl.getExtension('OES_standard_derivatives');
    const sh = (typ, kod) => { const s = gl.createShader(typ); gl.shaderSource(s, kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let P, U = {}, gBuf, vBuf, bBuf, dBuf, R, K, rBuf, rInd, kBuf, kInd;
    try { P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(P, 0, 'aP'); gl.bindAttribLocation(P, 1, 'aN'); gl.bindAttribLocation(P, 2, 'aD'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error('länk'); gl.useProgram(P);
      for (const n of ['uVP', 'uM', 'uCam', 'uGlod', 'uBoll', 'uDekal', 'uDim', 'uTid']) U[n] = gl.getUniformLocation(P, n);
      const plan = (h) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(h), gl.STATIC_DRAW); return b; };
      gBuf = plan([[-40, -14], [40, -14], [-40, 44], [40, 44]].flatMap(([x, z]) => [x, MARK, z, 0, 1, 0, 5, 0, 0]));
      vBuf = plan([[-40, 0], [40, 0], [-40, 12], [40, 12]].flatMap(([x, y]) => [x, MARK + y, 9.4, 0, 0, -1, 6, 0, 0])); bBuf = plan(PLAN_BAK); dBuf = plan(PLAN_DIS);
      // samma racket och boll som i introt – ligger på banan på Idag
      R = racket(); K = klot(); rBuf = plan(R.ut); kBuf = plan(K.ut); rInd = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rInd); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, R.ind, gl.STATIC_DRAW); kInd = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kInd); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, K.ind, gl.STATIC_DRAW);
      gl.uniform1i(gl.getUniformLocation(P, 'uTex'), 0); gl.uniform1i(gl.getUniformLocation(P, 'uTex2'), 1);
      const D = tryckBilder(udSparad || document.querySelector('.splash-u')?.getAttribute('d')), l0 = texAv(gl, 0, D.tc), l1 = texAv(gl, 1, D.dc); D.lyss.add(() => { l0(); l1(); });
    } catch (err) { return null; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0); gl.disable(gl.DEPTH_TEST);
    gl.uniform1f(U.uGlod, 0); gl.uniform1f(U.uDekal, 0); gl.uniform3fv(U.uBoll, [0, 100, 0]); gl.uniformMatrix4fv(U.uM, false, ident());
    const st = { cv, vy: 'idag', syns: true, t1: null, bage: null }, lugn = matchMedia('(prefers-reduced-motion: reduce)').matches, tid = klocka(), vakta = vakt(); let W = 0, H = 0, sist = 0, ritad = '';
    if (!lugn) document.body.dataset.tnFilm = ''; // texten på Idag väntar tills bollen har glidit ner från bågen (rena.css 12)
    // bågen på Idag som en cirkel i skärmens mått, så att bollen börjar precis under den (samma som i golfen)
    const matBage = () => { const p = [...document.querySelectorAll('.tn-nu .tn-bage-spar')].pop()?.getBoundingClientRect(), d = cv.getBoundingClientRect(); if (!p || !p.width || !p.height || !d.height) return;
      const r = (p.width * p.width / 4 + p.height * p.height) / (2 * p.height), rb = r * 0.68; st.bage = { r: rb / d.height * 2, y: (p.top + 11 + rb - d.top) / d.height * 2 - 1, x: (p.left + p.width / 2 - d.left) / d.width * 2 - 1 };
      const sp = document.querySelector('.splash[data-tn3d]'), hj = cv.clientHeight; if (sp) { sp.style.setProperty('--bl-y', ((1 + st.bage.y) / 2 * hj - (hj - 128) / 2).toFixed(1) + 'px'); sp.style.setProperty('--bl-s', (st.bage.r * hj / 2 / ((hj + 128) * 0.1275)).toFixed(3)); } }; // introts boll glider hit innan den tonar bort (rena.css 13)
    const mjuk5 = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * k * (k * (k * 6 - 15) + 10); }, RB = 0.0335;
    new IntersectionObserver((p) => { st.syns = p[p.length - 1].isIntersecting; }).observe(cv);
    const attr = (buf) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } };
    function bild(nu) {
      if (!cv.isConnected || !st.syns || document.hidden) { setTimeout(() => requestAnimationFrame(bild), 350); return; }
      requestAnimationFrame(bild); const idag = st.vy === 'idag'; const t = lugn ? 0 : tid(nu), full = idag && document.body.dataset.sida === 'idag'; if (full && !lugn && st.t1 !== null) vakta(nu); if (nu - sist < (full ? 0 : 31)) return; sist = nu; // filmen på Idag i full takt, bakom övriga flikar 30 bilder/s
      const dpr = tathet(gl, 2.5, 1.75),
       w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (!w || !h) return;
      if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; ritad = ''; }
      if (st.t1 === null && !document.querySelector('.splash')) st.t1 = t;
      const u = lugn ? 99 : window.UPTennisBgTid ?? t - (st.t1 ?? t); if (idag && u > 1.95 && 'tnFilm' in document.body.dataset) delete document.body.dataset.tnFilm; if (idag && u <= 0.05) matBage();
      if (lugn || (idag && st.t1 === null)) { const k = st.vy + W + 'x' + H + JSON.stringify(st.bage); if (k === ritad) return; ritad = k; } // bakom introt: en stillbild, så att introts slut får hela grafikkortet
      let kam, mal, dim = 1, vand = 1;
      if (st.vy === 'kropp') { kam = [Math.sin(t * 0.16) * 0.9, MARK + 1.3 + Math.sin(t * 0.13) * 0.08, -5.6 + Math.sin(t * 0.09) * 0.55]; mal = [kam[0] * 0.25, MARK + 2.05, 9.4]; }
      else { // Idag, samma film som golfen: tätt på bollens tryck precis under bågen, sedan glider bollen ner till sin plats under knappen medan kameran backar i en båge
        // så att racketen kommer in – och vaggar lugnt utan slut. Bollen hålls hela tiden på samma plats i bild (gir/lut räknas ur den).
        const B = st.bage || { r: 0.32, y: -0.05, x: 0 }, ty = Math.tan(0.36), start = RB / Math.sin(Math.atan(B.r * ty)), a = mjuk5(0.7, 4.6, u), ned = mjuk5(0.6, 3.1, u), v = u * 0.16;
        const avst = Math.exp(bland(Math.log(start), Math.log(1.08 + 0.05 * Math.sin(v * 0.71 + 1)), mjuk5(0.6, 3.8, u))), fi = Math.PI + a * (-0.02 + 0.13 * Math.sin(v)), hojd = bland(0.28, 0.43 + 0.03 * Math.sin(v * 0.53 + 2), a);
        kam = [BOLL[0] + Math.sin(fi) * Math.cos(hojd) * avst, BOLL[1] + Math.sin(hojd) * avst, BOLL[2] + Math.cos(fi) * Math.cos(hojd) * avst];
        const dx = BOLL[0] - kam[0], dy = BOLL[1] - kam[1], dz = BOLL[2] - kam[2], gir = Math.atan2(dx, dz) + Math.atan(bland(B.x, 0.5, a) * ty * W / H), lut = Math.atan2(dy, Math.hypot(dx, dz)) + Math.atan(bland(B.y, 0.66, ned) * ty);
        mal = [kam[0] + Math.sin(gir) * Math.cos(lut), kam[1] + Math.sin(lut), kam[2] + Math.cos(gir) * Math.cos(lut)]; dim = bland(1, 0.86, a); vand = a; }
      gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.uniform1f(U.uDekal, 0); gl.uniform3fv(U.uBoll, idag ? BOLL : [0, 100, 0]);
      gl.uniformMatrix4fv(U.uVP, false, mul(persp(0.72, W / H, 0.03, 80), titta(kam, mal, [0, 1, 0]))); gl.uniform3fv(U.uCam, kam); gl.uniform1f(U.uDim, dim); gl.uniform1f(U.uTid, t);
      attr(bBuf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); attr(gBuf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); attr(vBuf); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      attr(dBuf); gl.uniform1f(U.uGlod, 0.3); gl.uniformMatrix4fv(U.uM, false, flytt(0, MARK + 5, 5.5)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);                      // dis med ljuskäglor framför läktaren
      gl.uniform1f(U.uGlod, 1); gl.uniformMatrix4fv(U.uM, false, flytt(kam[0] * 0.6, kam[1] + 0.3, kam[2] + 2.4)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);          // oskarpa partiklar nära kameran
      gl.uniform1f(U.uGlod, 0); gl.uniformMatrix4fv(U.uM, false, ident());
      if (!cv.dataset.klar) cv.dataset.klar = ''; // tonas in först när en riktig bild är ritad
      if (idag) { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.uniform1f(U.uDekal, 1);
        gl.uniformMatrix4fv(U.uM, false, mul(flytt(P0[0] + 0.1, MARK + 0.016, P0[2] + 0.27), mul(rotY(0.42), rotX(Math.PI / 2))));
        attr(rBuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rInd); gl.drawElements(gl.TRIANGLES, R.fast, gl.UNSIGNED_SHORT, 0); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, R.ind.length - R.fast, gl.UNSIGNED_SHORT, R.fast * 2); gl.depthMask(true);
        gl.uniformMatrix4fv(U.uM, false, mul(flytt(BOLL[0], BOLL[1], BOLL[2]), mul(rotY(bland(-0.16, -0.12, vand)), rotX(bland(0.14, 0.36, vand))))); attr(kBuf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kInd); gl.drawElements(gl.TRIANGLES, K.ind.length, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.uniformMatrix4fv(U.uM, false, ident()); }
    }
    requestAnimationFrame(bild); return st;
  }
  function bgKoll() { // lägg duken i den värd som finns i den synliga vyn
    const v = [...document.querySelectorAll('[data-tn-bg]')].filter((el) => el.offsetParent !== null).pop(); if (!v) return;
    if (bg === null) bg = bgSkapa() || false; if (!bg) return;
    if (bg.cv.parentNode !== v) { v.prepend(bg.cv); v.dataset.tn3d = ''; } bg.vy = v.dataset.tnBg;
  }
  let bgVantar = false; new MutationObserver(() => { if (bgVantar) return; bgVantar = true; requestAnimationFrame(() => { bgVantar = false; try { bgKoll(); } catch (err) { /* utan WebGL står den ritade banan kvar */ } }); }).observe(document.body, { childList: true, subtree: true });
  window.UPTennisIntro = { start, T };
})();

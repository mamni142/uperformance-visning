/* Uperformance × Ridsport – hästen i 3D (2026-12-04, användaren: "vi ska ha 2 olika, den som vi redan har och häst").
   Nätet: modell/hast.bin (UPH1) = grova nivån ur användarens ZBrush-häst (horse.rar), byggd med _underlag/ridsport-modell/bygg-hast.mjs.
   Delas med Catmull-Clark i webbläsaren (1 nivå på pekskärm, 2 på dator) och ritas med egen WebGL – ingen three.js.
   Pälsen är en färg per häst (HASTFARG: fux, brun, svart, skimmel, black) med mörka/ljusa partier efter läget på kroppen
   – ingen textur. Zonerna är klot i modellens koordinater (y upp, huvudet mot +z, hovarna på y = 0, höjden 2,0).
   API: const h = UPHast.montera(el, { zoner: { id: [[x,y,z,r], …] }, farg: 'fux', onVal(id) })
        Läget bild (sitsanalysen): opts.bild = { W, H, s, cx, cy, yaw } – fast vinkel och rak (ortografisk) kamera där modellens
        punkt (z, y) hamnar på bildens (cx + s·z, cy − s·y) i en ruta W × H, så att en SVG ovanpå kan ritas i samma koordinater.
        h.satZoner([{ id, ton: 'rod'|'gul'|'ok'|'is', text, niva }]), h.markera(id), h.satFarg(farg), h.visa() (scannar fram), h.pausa(), h.fortsatt(), h.forstor()
   Reducerad rörelse: ingen autovridning eller framscanning. Utan WebGL: en stillbild i SVG (stall.js hastSvg) om den finns. */
(function () {
  const TON = { rod: [0.83, 0.40, 0.36], gul: [0.88, 0.70, 0.35], ok: [0.25, 0.64, 0.42], is: [0.36, 0.56, 0.82], mint: [0.49, 0.88, 0.76] };
  // päls, partier (ben/man/svans) och mule – linjära färger
  const HASTFARG = {
    brun: { pals: [0.17, 0.07, 0.03], ben: [0.035, 0.028, 0.025], man: [0.03, 0.025, 0.022], mule: [0.10, 0.07, 0.05], glans: 0.55 },
    fux: { pals: [0.32, 0.09, 0.025], ben: [0.26, 0.07, 0.02], man: [0.45, 0.16, 0.05], mule: [0.14, 0.06, 0.03], glans: 0.6 },
    svart: { pals: [0.035, 0.032, 0.033], ben: [0.025, 0.022, 0.022], man: [0.02, 0.018, 0.018], mule: [0.04, 0.035, 0.035], glans: 0.85 },
    skimmel: { pals: [0.55, 0.55, 0.56], ben: [0.30, 0.30, 0.31], man: [0.75, 0.75, 0.76], mule: [0.20, 0.19, 0.19], glans: 0.35, prick: 1 },
    black: { pals: [0.48, 0.34, 0.17], ben: [0.22, 0.15, 0.08], man: [0.05, 0.04, 0.035], mule: [0.25, 0.19, 0.14], glans: 0.3, strimma: 1 },
  };
  const MAXK = 16;

  // Catmull-Clark för ett slutet fyrhörningsnät med S värden per hörn (xyz + ao); kanter med en yta behandlas som rand
  function delaCC(pos, q, S) {
    const nv = pos.length / S, nf = q.length / 4;
    const kant = new Map(); let ne = 0;
    const ek = new Uint32Array(nf * 4), ka = [], kb = [], kf0 = [], kf1 = [];
    for (let f = 0; f < nf; f++) for (let i = 0; i < 4; i++) {
      const a = q[f * 4 + i], b = q[f * 4 + ((i + 1) & 3)], k = a < b ? a * nv + b : b * nv + a;
      let e = kant.get(k);
      if (e === undefined) { e = ne++; kant.set(k, e); ka.push(a); kb.push(b); kf0.push(f); kf1.push(-1); } else kf1[e] = f;
      ek[f * 4 + i] = e;
    }
    const NV = nv + ne + nf, P = new Float32Array(NV * S), fo = nv + ne;
    for (let f = 0; f < nf; f++) for (let k = 0; k < S; k++) P[(fo + f) * S + k] = (pos[q[f * 4] * S + k] + pos[q[f * 4 + 1] * S + k] + pos[q[f * 4 + 2] * S + k] + pos[q[f * 4 + 3] * S + k]) / 4;
    const rand = new Uint8Array(nv);
    for (let e = 0; e < ne; e++) { if (kf1[e] < 0) { rand[ka[e]] = 1; rand[kb[e]] = 1; }
      for (let k = 0; k < S; k++) { const m = pos[ka[e] * S + k] + pos[kb[e] * S + k]; P[(nv + e) * S + k] = kf1[e] < 0 ? m / 2 : (m + P[(fo + kf0[e]) * S + k] + P[(fo + kf1[e]) * S + k]) / 4; } }
    const Fs = new Float64Array(nv * S), Rs = new Float64Array(nv * S), val = new Uint32Array(nv), fval = new Uint32Array(nv);
    for (let f = 0; f < nf; f++) for (let i = 0; i < 4; i++) { const v = q[f * 4 + i]; fval[v]++; for (let k = 0; k < S; k++) Fs[v * S + k] += P[(fo + f) * S + k]; }
    for (let e = 0; e < ne; e++) for (const v of [ka[e], kb[e]]) { val[v]++; for (let k = 0; k < S; k++) Rs[v * S + k] += (pos[ka[e] * S + k] + pos[kb[e] * S + k]) / 2; }
    for (let v = 0; v < nv; v++) { const n = val[v];
      for (let k = 0; k < S; k++) P[v * S + k] = rand[v] || !fval[v] ? pos[v * S + k] : (Fs[v * S + k] / fval[v] + 2 * Rs[v * S + k] / n + (n - 3) * pos[v * S + k]) / n; }
    const Q = new Uint32Array(nf * 16);
    for (let f = 0; f < nf; f++) for (let i = 0; i < 4; i++) { const o = (f * 4 + i) * 4;
      Q[o] = q[f * 4 + i]; Q[o + 1] = nv + ek[f * 4 + i]; Q[o + 2] = fo + f; Q[o + 3] = nv + ek[f * 4 + ((i + 3) & 3)]; }
    return { pos: P, q: Q };
  }

  let natLofte = null;
  function laddaNat(niva) {
    if (natLofte) return natLofte;
    natLofte = fetch('modell/hast.bin?v=1').then((r) => { if (!r.ok) throw new Error('hast.bin ' + r.status); return r.arrayBuffer(); }).then((ab) => {
      const dv = new DataView(ab); if (dv.getUint32(0, true) !== 0x31485055) throw new Error('fel format');
      const nv = dv.getUint32(4, true), nf = dv.getUint32(8, true), lo = [0, 1, 2].map((k) => dv.getFloat32(12 + k * 4, true)), st = [0, 1, 2].map((k) => dv.getFloat32(24 + k * 4, true));
      const S = 4, pos = new Float32Array(nv * S); let o = 36;
      for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) { pos[i * S + k] = lo[k] + dv.getUint16(o, true) * st[k]; o += 2; }
      const q = new Uint32Array(nf * 4); for (let i = 0; i < nf * 4; i++) { q[i] = dv.getUint16(o, true); o += 2; }
      for (let i = 0; i < nv; i++) pos[i * S + 3] = dv.getUint8(o++) / 255;
      let m = { pos, q }; for (let i = 0; i < niva; i++) m = delaCC(m.pos, m.q, S);
      // normaler per hörn ur fyrhörningarna
      const n = m.pos.length / S, N = new Float32Array(n * 3), P = m.pos, Q = m.q;
      for (let f = 0; f < Q.length; f += 4) { const a = Q[f], b = Q[f + 1], c = Q[f + 2], d = Q[f + 3];
        const ux = P[c * S] - P[a * S], uy = P[c * S + 1] - P[a * S + 1], uz = P[c * S + 2] - P[a * S + 2];
        const vx = P[d * S] - P[b * S], vy = P[d * S + 1] - P[b * S + 1], vz = P[d * S + 2] - P[b * S + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        for (const v of [a, b, c, d]) { N[v * 3] += nx; N[v * 3 + 1] += ny; N[v * 3 + 2] += nz; } }
      for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; }
      const tri = new Uint32Array(Q.length / 4 * 6);
      for (let f = 0, t = 0; f < Q.length; f += 4) { tri[t++] = Q[f]; tri[t++] = Q[f + 1]; tri[t++] = Q[f + 2]; tri[t++] = Q[f]; tri[t++] = Q[f + 2]; tri[t++] = Q[f + 3]; }
      return { P, N, tri, n };
    });
    return natLofte;
  }

  const VS = `attribute vec4 aP; attribute vec3 aN; uniform mat4 uM; uniform mat4 uVP; varying vec3 vP; varying vec3 vN; varying float vA; varying vec3 vW;
  void main(){ vP = aP.xyz; vA = aP.w; vec4 w = uM * vec4(aP.xyz, 1.0); vW = w.xyz; vN = mat3(uM) * aN; gl_Position = uVP * w; }`;
  const FS = `precision highp float;
  varying vec3 vP; varying vec3 vN; varying float vA; varying vec3 vW;
  uniform vec3 uPals, uBen, uMan, uMule; uniform float uGlans, uPrick, uStrimma, uIn, uTid, uTrans; uniform vec3 uKam;
  uniform vec4 uK[${MAXK}]; uniform vec4 uKf[${MAXK}]; uniform float uFokus[${MAXK}];
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float brus(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
  void main(){
    // framscanning nerifrån
    float topp = uIn * 2.3 - 0.1; if (vP.y > topp) discard;
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(uKam - vW);
    // pälsen: ben nedanför knät/hasen, man på halsens ovansida, svans, mule
    float ben = smoothstep(0.62, 0.42, vP.y) * step(vP.y, 0.9);
    float svans = smoothstep(-0.84, -0.93, vP.z) * step(0.25, vP.y);
    float man = smoothstep(0.035, 0.0, abs(vP.x) - 0.02) * smoothstep(0.30, 0.42, vP.z) * smoothstep(1.45, 1.6, vP.y) * smoothstep(0.80, 0.7, vP.z);
    float mule = smoothstep(0.86, 0.96, vP.z) * step(1.3, vP.y);
    vec3 c = uPals;
    c *= 0.92 + 0.16 * brus(vP * 9.0);
    if (uPrick > 0.5) c *= mix(1.0, 0.72 + 0.5 * smoothstep(0.35, 0.75, brus(vP * 7.0 + 3.0)), smoothstep(0.7, 1.2, vP.y));
    if (uStrimma > 0.5) c = mix(c, uMan, smoothstep(0.045, 0.0, abs(vP.x)) * step(1.15, vP.y) * step(vP.z, 0.3));
    c = mix(c, uBen, ben); c = mix(c, uMan, max(svans, man)); c = mix(c, uMule, mule);
    float hov = smoothstep(0.075, 0.05, vP.y); c = mix(c, vec3(0.06, 0.05, 0.045), hov);
    // tränset (sitsanalysen): läderremmar målade på huvudet som plan genom modellen – de följer huvudets form på båda sidor
    float rem = 0.0, vitRem = 0.0, aa = 0.0022;
    if (uTrans > 0.5 && vP.z > 0.5 && vP.y > 1.5) {
      float kind = dot(vP - vec3(0.0, 1.95, 0.625), vec3(0.0, 0.609, 0.793));             // kindstycket: bakom ögat ned till bettet (inte upp på örat)
      rem = max(rem, (1.0 - smoothstep(0.0105, 0.0105 + aa, abs(kind))) * step(vP.z, 0.94) * step(1.555, vP.y) * step(vP.y, 1.93));
      float nos = dot(vP - vec3(0.0, 1.745, 0.865), vec3(0.0, -0.54, 0.842));             // nosgrimman runt nosen
      rem = max(rem, (1.0 - smoothstep(0.012, 0.012 + aa, abs(nos))) * step(0.76, vP.z));
      // (halsremmen och det vita pannbandet borttagna 2026-12-04: syntes som en lös rand på halsen och ett vitt band över örat)
    }
    c = mix(c, vec3(0.035, 0.018, 0.01), rem); c = mix(c, vec3(0.7, 0.68, 0.64), vitRem);
    // ljus: nyckelljus snett framifrån-ovan, himmel/mark, kantljus, pälsens glans
    vec3 L = normalize(vec3(0.5, 0.85, 0.45)), L2 = normalize(vec3(-0.6, 0.3, -0.5));
    float d = max(dot(n, L), 0.0), d2 = max(dot(n, L2), 0.0);
    float himmel = 0.5 + 0.5 * n.y;
    vec3 amb = mix(vec3(0.20, 0.19, 0.16), vec3(0.62, 0.70, 0.74), himmel);
    float ao = mix(0.35, 1.0, vA);
    vec3 h = normalize(L + v); float sp = pow(max(dot(n, h), 0.0), 38.0) * mix(uGlans, 0.9, rem) * (1.0 - hov * 0.5);
    float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 col = c * (amb * ao + vec3(1.0, 0.95, 0.86) * d * 1.25 * mix(0.55, 1.0, vA) + vec3(0.45, 0.6, 0.75) * d2 * 0.35);
    col += vec3(1.0, 0.97, 0.9) * sp * 0.55 * ao + vec3(0.75, 0.9, 1.0) * fr * 0.22 * ao;
    // zonerna: mjuk tonad fläck + pulserande ring på den markerade
    for (int i = 0; i < ${MAXK}; i++) {
      vec4 k = uK[i]; if (k.w <= 0.0) continue;
      float dist = length(vP - k.xyz), w = smoothstep(k.w, k.w * 0.25, dist) * uKf[i].w;
      col = mix(col, uKf[i].rgb * (0.5 + 0.7 * d), w * (0.14 + 0.22 * uFokus[i]));
      if (uFokus[i] > 0.0) { float ph = fract(uTid * 0.6); float r = k.w * (0.4 + ph * 0.9);
        col += uKf[i].rgb * smoothstep(0.022, 0.0, abs(dist - r)) * (1.0 - ph) * 0.9 * uFokus[i]; }
    }
    // scanningens kant
    col += vec3(0.49, 0.88, 0.76) * smoothstep(0.06, 0.0, topp - vP.y) * step(uIn, 0.999) * 1.6;
    col *= 0.78; col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14); // filmisk tonmappning
    gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
  }`;

  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  const persp = (f, asp, n, fa) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); };
  const titta = (e, c) => { const z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], zl = Math.hypot(...z); z.forEach((x, i) => (z[i] = x / zl));
    const x = [z[2], 0, -z[0]], xl = Math.hypot(...x); x.forEach((q, i) => (x[i] = q / xl)); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]); };
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };

  function montera(el, opts = {}) {
    if (el.__upHast) el.__upHast.forstor();
    const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches, grov = matchMedia('(pointer: coarse)').matches;
    const BILD = opts.bild || null;
    const cv = document.createElement('canvas'); cv.className = 'hast3d'; el.appendChild(cv);
    const etik = document.createElement('div'); etik.className = 'h3-etiketter'; if (!BILD) el.appendChild(etik); else cv.style.pointerEvents = 'none';
    const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    const ZON = opts.zoner || {};
    let lista = [], fokus = null, forstord = false, pausad = false, synlig = true, ram = 0, uIn = lugn ? 1 : 0, inStart = 0;
    const BAS = -Math.PI / 2 + 0.38; let yaw = BILD ? BILD.yaw : BAS, svaj = 0, fart = 0, drar = false, senX = 0, rorde = 0, tween = null, vilaTill = 0;
    let farg = { ...(HASTFARG[opts.farg] || HASTFARG.brun) }, malFarg = farg;
    const lyss = new Set(); if (opts.onVal) lyss.add(opts.onVal);
    const api = { satZoner, markera, satFarg, visa, onVal: (fn) => { lyss.add(fn); return () => lyss.delete(fn); }, pausa: () => { pausad = true; }, fortsatt: () => { pausad = false; kor(); }, forstor };
    el.__upHast = api;
    if (!gl || !gl.getExtension('OES_element_index_uint')) {
      el.setAttribute('data-utan3d', ''); if (window.UPStall) etik.innerHTML = `<div class="h3-reserv">${window.UPStall.hastSvg({ farg: opts.farg || 'brun', drag: '' }, { dorr: false })}</div>`;
      return api;
    }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = {}; ['uTrans', 'uM', 'uVP', 'uPals', 'uBen', 'uMan', 'uMule', 'uGlans', 'uPrick', 'uStrimma', 'uIn', 'uTid', 'uKam', 'uK', 'uKf', 'uFokus'].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    let nat = null;
    laddaNat(2).then((m) => {
      if (forstord) return; nat = m;
      const bP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bP); gl.bufferData(gl.ARRAY_BUFFER, m.P, gl.STATIC_DRAW);
      const aP = gl.getAttribLocation(pr, 'aP'); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 4, gl.FLOAT, false, 0, 0);
      const bN = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bN); gl.bufferData(gl.ARRAY_BUFFER, m.N, gl.STATIC_DRAW);
      const aN = gl.getAttribLocation(pr, 'aN'); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
      const bI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.tri, gl.STATIC_DRAW);
      el.setAttribute('data-klar', ''); inStart = performance.now(); kor();
    }).catch((x) => { console.warn('Hästen kunde inte laddas', x); el.setAttribute('data-utan3d', ''); });

    // storlek
    let B = 0, H = 0, dpr = 1;
    const storlek = () => { const r = { width: el.clientWidth, height: el.clientHeight }; dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1), Math.sqrt(8.3e6 / Math.max(1, r.width * r.height))); /* 4K-skärpa */ B = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr)); if (cv.width !== B || cv.height !== H) { cv.width = B; cv.height = H; } kor(); };
    const ro = new ResizeObserver(storlek); ro.observe(el); storlek();
    const io = new IntersectionObserver((e) => { synlig = e[0].isIntersecting; kor(); }); io.observe(el);

    // kamera: lite ovanför, hela hästen i bild; mitten på 1,0 m höjd
    let VP = null, M = null, kam = [0, 0, 0];
    function matriser() {
      if (BILD) { const { W, H, s, cx, cy } = BILD; M = rotY(yaw); kam = [0, 1.2, 12];
        VP = new Float32Array([2 * s / W, 0, 0, 0, 0, 2 * s / H, 0, 0, 0, 0, -0.5, 0, 2 * cx / W - 1, 1 - 2 * cy / H, 0, 1]); return; }
      const asp = B / H, fov = 0.62, t = Math.tan(fov / 2), avst = Math.max(1.12 / t, 1.22 / (t * asp)) * 1.18;
      kam = [0, 1.25, avst]; VP = mul(persp(fov, asp, 0.1, 40), titta(kam, [0, 1.0, 0])); M = rotY(yaw);
    }
    function proj(p) { const w = [M[0] * p[0] + M[8] * p[2], p[1], M[2] * p[0] + M[10] * p[2]]; const c = [0, 1, 2, 3].map((i) => VP[i] * w[0] + VP[4 + i] * w[1] + VP[8 + i] * w[2] + VP[12 + i]);
      return { x: (c[0] / c[3] * 0.5 + 0.5) * B / dpr, y: (0.5 - c[1] / c[3] * 0.5) * H / dpr, z: w[2] }; }

    function rita(nu) {
      if (!nat) return;
      if (BILD) { /* stilla */ } else if (tween) { const t = Math.min(1, (nu - tween.t0) / 900), e = 1 - Math.pow(1 - t, 3); yaw = tween.fran + (tween.till - tween.fran) * e; if (t >= 1) tween = null; }
      else if (!drar) { yaw += fart; fart *= 0.94; if (!lugn && nu > vilaTill && Math.abs(fart) < 0.0005) { svaj += 0.006; yaw += (BAS + Math.sin(svaj) * 0.5 - yaw) * 0.02; } }
      if (!lugn && inStart) uIn = Math.min(1, (nu - inStart) / 1700);
      // pälsfärgen glider till den nya hästen
      for (const k of ['pals', 'ben', 'man', 'mule']) farg[k] = farg[k].map((x, i) => x + (malFarg[k][i] - x) * 0.12);
      farg.glans += (malFarg.glans - farg.glans) * 0.12; farg.prick = malFarg.prick || 0; farg.strimma = malFarg.strimma || 0;
      matriser();
      gl.viewport(0, 0, B, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(U.uM, false, M); gl.uniformMatrix4fv(U.uVP, false, VP);       // kamerans läge i världen (modellen vrids, kameran står still)
      gl.uniform3fv(U.uKam, kam);
      gl.uniform3fv(U.uPals, farg.pals); gl.uniform3fv(U.uBen, farg.ben); gl.uniform3fv(U.uMan, farg.man); gl.uniform3fv(U.uMule, farg.mule);
      gl.uniform1f(U.uGlans, farg.glans); gl.uniform1f(U.uPrick, farg.prick); gl.uniform1f(U.uStrimma, farg.strimma); gl.uniform1f(U.uIn, uIn); gl.uniform1f(U.uTid, nu / 1000); gl.uniform1f(U.uTrans, opts.trans ? 1 : 0);
      const K = new Float32Array(MAXK * 4), Kf = new Float32Array(MAXK * 4), F = new Float32Array(MAXK); let j = 0;
      for (const z of lista) for (const k of (ZON[z.id] || [])) { if (j >= MAXK) break; K.set(k, j * 4); Kf.set([...(TON[z.ton] || TON.gul), z.styrka ?? 1], j * 4); F[j] = fokus === z.id ? 1 : 0; j++; }
      gl.uniform4fv(U.uK, K); gl.uniform4fv(U.uKf, Kf); gl.uniform1fv(U.uFokus, F);
      gl.drawElements(gl.TRIANGLES, nat.tri.length, gl.UNSIGNED_INT, 0);
      // etiketterna följer zonerna; baksidans döljs
      for (const n of etik.children) { const z = ZON[n.dataset.id]; if (!z) continue; let p0 = z[0], pp = proj(p0); for (const k of z) { const q = proj(k); if (q.z > pp.z) { pp = q; p0 = k; } }
        const syns = pp.z > -0.12 || Math.abs(p0[0]) < 0.05; n.style.transform = `translate(${pp.x.toFixed(1)}px, ${pp.y.toFixed(1)}px) translate(-13px, -50%)`; n.toggleAttribute('data-bak', !syns || uIn < 0.9); }
    }
    function behovRitas() { return !forstord && synlig && !pausad && !document.hidden && nat; }
    function loop(nu) { ram = 0; if (!behovRitas()) return; rita(nu); const stilla = (lugn || BILD) && !drar && !tween; if (!stilla || uIn < 1) ram = requestAnimationFrame(loop); }
    function kor() { if (!ram && behovRitas()) ram = requestAnimationFrame(loop); }
    document.addEventListener('visibilitychange', kor);

    // dra för att vrida, tryck för att välja en zon
    cv.addEventListener('pointerdown', (e) => { drar = true; senX = e.clientX; rorde = 0; tween = null; fart = 0; cv.setPointerCapture(e.pointerId); kor(); });
    cv.addEventListener('pointermove', (e) => { if (!drar) return; const dx = e.clientX - senX; senX = e.clientX; rorde += Math.abs(dx); yaw += dx * 0.009; fart = dx * 0.009; kor(); });
    const slapp = (e) => { if (!drar) return; drar = false; vilaTill = performance.now() + 6000; kor();
      if (rorde < 6) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let bast = null, bd = 44;
        for (const z of lista) for (const k of (ZON[z.id] || [])) { const p = proj(k); if (p.z < -0.15 && Math.abs(k[0]) > 0.05) continue; const dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; bast = z.id; } }
        if (bast) { markera(bast, true); lyss.forEach((fn) => fn(bast)); } } };
    cv.addEventListener('pointerup', slapp); cv.addEventListener('pointercancel', () => { drar = false; });
    etik.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) { markera(b.dataset.id, true); lyss.forEach((fn) => fn(b.dataset.id)); } });

    function satZoner(l) {
      lista = (l || []).filter((z) => ZON[z.id]);
      etik.innerHTML = lista.map((z) => `<button type="button" class="h3-chip" data-id="${z.id}" data-ton="${z.ton || 'gul'}" data-bak aria-label="${z.text || z.id}"><i></i><span>${z.text || z.id}</span></button>`).join('');
      if (fokus && !lista.some((z) => z.id === fokus)) fokus = null; kor();
    }
    function markera(id, avStill) {
      fokus = id; for (const n of etik.children) n.toggleAttribute('data-fokus', n.dataset.id === id);
      const k = (ZON[id] || [])[0]; if (k && !avStill) { // vrid så att zonen syns från sidan den sitter på
        const mal = k[0] < -0.05 ? Math.PI / 2 - 0.3 : k[0] > 0.05 ? -Math.PI / 2 + 0.3 : (k[2] > 0.3 ? -0.75 : k[2] < -0.3 ? -Math.PI + 0.75 : BAS);
        let d = mal - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); tween = { fran: yaw, till: yaw + d, t0: performance.now() }; svaj = 0; }
      vilaTill = performance.now() + 8000; kor();
    }
    function satFarg(f) { malFarg = HASTFARG[f] || HASTFARG.brun; kor(); }
    function visa() { if (!lugn && nat) { uIn = 0; inStart = performance.now(); } pausad = false; kor(); }
    function forstor() { forstord = true; cancelAnimationFrame(ram); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', kor); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); el.__upHast = null; }
    return api;
  }
  window.UPHast = { montera, FARGER: Object.keys(HASTFARG) };
})();

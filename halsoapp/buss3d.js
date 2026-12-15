/* Landslagsbussen i 3D (2026-12-03, användaren: "fixa den med deras tema och färger och logotyper osv så det ser ut som Scanias
   längdlandslagets bil", "åker rakt, däcken ska snurra"). Modellen är Scania Touring ur användarens fil scania-touring-2026.zip,
   byggd med _underlag/halsoapp-modell/touring-bygg.mjs → modell/buss.bin (bara exteriören, förenklad, ~1,5 MB, axlarna i rubriken).
   Egen liten WebGL-motor (som kropp.js, ingen three.js): grupperna kaross/glas/svart/krom/dack/lampa/hjul får egna material. Karossen
   målas med landslagets dekor (navy och gult svep, SKI TEAM SWEDEN, Scanias och förbundets loggor) från en canvas som projiceras på
   sidopanelen under fönstren (PANEL) och fronten; fälgarna ritas i shadern och rullar i vägens takt (uRull). Fronten är +z.
   window.UPBuss.montera(canvas, { lage: 'kor' | 'visa' }) → { stoppa() }. Båda visar bussen rakt från sidan med fronten åt höger;
   'visa' går att dra för att vrida och fjädrar tillbaka. Ritar bara när duken syns. */
(() => {
  'use strict';
  const LOGGA = { scania: 'partner/scania/scania-ord-vit.svg', scaniaBla: 'partner/scania/scania-ord.svg', symbol: 'partner/scania/scania-symbol.svg', ssfBla: 'partner/ssf/ssf-bla.svg' };
  let data = null;
  const hamta = () => data || (data = fetch('modell/buss.bin?v=3').then((r) => { if (!r.ok) throw new Error('buss.bin'); return r.arrayBuffer(); }).then((buf) => {
    const dv = new DataView(buf); const L = dv.getUint32(0, true); const rubrik = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, L)));
    const n = rubrik.horn; let o = 4 + L; const pos = new Int16Array(buf, o, n * 3); o += Math.ceil(n * 6 / 4) * 4;
    const norm = new Int8Array(buf, o, n * 3); o += Math.ceil(n * 3 / 4) * 4; const idx = new Uint32Array(buf, o);
    // fyra tal per hörn: grafikkortet har inget format med tre korta tal och gjorde annars om hela modellen vid första bilden (ett ryck på ~80 ms)
    const p4 = new Int16Array(n * 4), n4 = new Int8Array(n * 4); for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) { p4[b] = pos[a]; p4[b + 1] = pos[a + 1]; p4[b + 2] = pos[a + 2]; p4[b + 3] = 32767; n4[b] = norm[a]; n4[b + 1] = norm[a + 1]; n4[b + 2] = norm[a + 2]; }
    return { rubrik, pos: p4, norm: n4, idx };
  }));
  const bild = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

  // Dekoren (Scania Touring, 2026-12-03): sidopanelen under fönstren (y 0,40–2,36 m) över hela längden, en rad per sida
  // (höger sida med fronten till vänster, vänster med fronten till höger), samma skala på bredd och höjd (276 px/m) så att
  // texten inte sträcks. Hjulen: framaxeln vid 20 % av längden, boggin vid 67–80 %. Fronten: Scanias märke under vindrutan.
  const PANEL = [.4, 2.36];
  async function dekor() {
    const [scania, scaniaBla, symbol, ssf] = await Promise.all([bild(LOGGA.scania), bild(LOGGA.scaniaBla), bild(LOGGA.symbol), bild(LOGGA.ssfBla)]);
    const B = 4096, H = 540, PX = H / (PANEL[1] - PANEL[0]); const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(2048 / B, 1024 / (H * 2)); // ritas direkt i 2048 × 1024 på processorn (prestanda 2026-12-03) – samma koordinater som förut
    const y = (m) => (PANEL[1] - m) * PX; // meter över marken → pixel
    const kant = (off) => { g.moveTo(0, y(.95 + off)); g.bezierCurveTo(B * .22, y(1.02 + off), B * .4, y(1.5 + off), B * .62, y(1.62 + off)); g.bezierCurveTo(B * .8, y(1.72 + off), B * .92, y(1.8 + off), B, y(1.84 + off)); };
    const sida = (y0, frontVanster) => {
      g.save(); g.translate(0, y0); if (!frontVanster) { g.translate(B, 0); g.scale(-1, 1); }
      const grad = g.createLinearGradient(0, y(1.9), 0, H); grad.addColorStop(0, '#0d4489'); grad.addColorStop(1, '#06264f');
      g.fillStyle = grad; g.beginPath(); kant(0); g.lineTo(B, H); g.lineTo(0, H); g.closePath(); g.fill();
      g.strokeStyle = '#ffcd00'; g.lineWidth = .075 * PX; g.beginPath(); kant(.06); g.stroke();
      g.strokeStyle = 'rgba(255,205,0,.7)'; g.lineWidth = .025 * PX; g.beginPath(); kant(.17); g.stroke();
      g.restore();
      const fx = (x) => (frontVanster ? x : B - x); // x räknat från fronten
      g.save(); g.translate(0, y0); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffffff'; g.font = '800 118px Inter, system-ui, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '6px';
      g.fillText('SKI TEAM SWEDEN', fx(B * .43), y(1.0));
      g.font = '700 40px Inter, system-ui, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '10px'; g.fillStyle = '#ffcd00';
      g.fillText('LÄNGDLANDSLAGET · TEAMBUSS', fx(B * .43), y(.66));
      if (scania) { const w = 1.55 * PX, h = w * (scania.naturalHeight / scania.naturalWidth || .17); g.drawImage(scania, fx(B * .9) - w / 2, y(1.15) - h / 2, w, h); }
      if (ssf) { const h = .42 * PX, w = h * (ssf.naturalWidth / ssf.naturalHeight || 2.4); g.drawImage(ssf, fx(B * .885) - w / 2, y(2.1) - h / 2, w, h); }
      if (scaniaBla && symbol) { const s = .34 * PX; g.drawImage(symbol, fx(B * .12) - s / 2, y(1.75) - s / 2, s, s * (symbol.naturalHeight / symbol.naturalWidth || 1)); }
      g.restore();
    };
    sida(0, true); sida(H, false);
    // fronten: |x| < 0,9 m, y 0,6–1,5 m – griffen och ordmärket i Scanias blå på den vita fronten
    const f = document.createElement('canvas'); f.width = 512; f.height = 256; const fg = f.getContext('2d', { willReadFrequently: true });
    if (symbol) fg.drawImage(symbol, 256 - 30, 22, 60, 56);
    if (scaniaBla) { const w = 250, h = w * (scaniaBla.naturalHeight / scaniaBla.naturalWidth || .17); fg.drawImage(scaniaBla, 256 - w / 2, 96, w, h); }
    fg.fillStyle = '#ffcd00'; fg.fillRect(156, 150, 200, 6);
    return { sida: c, front: f };
  }

  const VS = `attribute vec3 aP; attribute vec3 aN; uniform mat4 uPV; uniform mat4 uM; uniform vec3 uMin; uniform vec3 uSpan;
    varying vec3 vO; varying vec3 vW; varying vec3 vN; varying vec3 vNo;
    uniform mediump int uTyp; uniform vec3 uAxZ; uniform float uRull;
    // hjulen (typ 6) vrids runt sin axel i hörnen – den riktiga fälgen och däcket rullar (2026-12-03, användaren: "hjulen ska röra på sig utan buggar")
    void main(){ vec3 o = uMin + (aP * .5 + .5) * uSpan; vO = o; vec3 p = o; vec3 n = aN;
      if (uTyp == 6) { float az = abs(o.z - uAxZ.x) < abs(o.z - uAxZ.y) ? uAxZ.x : uAxZ.y; az = abs(o.z - uAxZ.z) < abs(o.z - az) ? uAxZ.z : az;
        float c = cos(uRull), s = sin(uRull); vec2 q = vec2(o.z - az, o.y - .521); p.z = az + q.x * c + q.y * s; p.y = .521 - q.x * s + q.y * c; n.z = aN.z * c + aN.y * s; n.y = -aN.z * s + aN.y * c; }
      vec4 w = uM * vec4(p, 1.); vW = w.xyz; vN = mat3(uM) * n; vNo = aN; gl_Position = uPV * w; }`;
  const FS = `precision highp float; varying vec3 vO; varying vec3 vW; varying vec3 vN; varying vec3 vNo;
    uniform mediump int uTyp; uniform vec3 uKam; uniform vec3 uMin; uniform vec3 uSpan; uniform sampler2D uSida; uniform sampler2D uFront; uniform float uTid; uniform vec3 uAxZ; uniform float uRull; uniform float uBlur;
    vec3 himmel(vec3 r){ float y = r.y; vec3 hor = vec3(.62,.74,.86), up = vec3(.12,.24,.46), ner = vec3(.16,.18,.22);
      vec3 c = y > 0. ? mix(hor, up, pow(y, .6)) : mix(hor * .7, ner, pow(-y, .5)); c += vec3(.25,.85,.7) * .18 * smoothstep(.15,.5,y) * (.5 + .5 * sin(r.x * 3. + uTid * .3)); return c; }
    void main(){
      vec3 N = normalize(vN); vec3 V = normalize(uKam - vW); if (dot(N, V) < 0.) N = -N;
      vec3 kv = normalize(vec3(uKam.x, 0., uKam.z)); vec3 L = normalize(kv * .75 + vec3(0., .9, 0.) + vec3(-kv.z, 0., kv.x) * .35); vec3 Hh = normalize(L + V); vec3 R = reflect(-V, N);
      float dif = max(dot(N, L), 0.) * .7 + .42 * (N.y * .5 + .5) + .12; float fr = pow(1. - max(dot(N, V), 0.), 4.);
      vec3 farg; float spec = 0., refl = 0., glans = 64.;
      vec3 zmax = uMin + uSpan; float d = (zmax.z - vO.z) / uSpan.z; // 0 = fronten
      if (uTyp == 0) { // kaross: vit lack + landslagets dekor
        farg = vec3(.95, .96, .97);
        if (abs(vNo.x) > .45 && vO.y > ${PANEL[0].toFixed(2)} && vO.y < ${PANEL[1].toFixed(2)}) { float v = (${PANEL[1].toFixed(2)} - vO.y) / ${(PANEL[1]-PANEL[0]).toFixed(2)};
          vec2 uv = vO.x > 0. ? vec2(d, v * .5) : vec2(1. - d, .5 + v * .5); vec4 t = texture2D(uSida, uv); farg = mix(farg, t.rgb, t.a); }
        if (vNo.z > .5 && d < .04 && abs(vO.x) < .9 && vO.y > .6 && vO.y < 1.5) { vec2 uv = vec2((vO.x + .9) / 1.8, (1.5 - vO.y) / .9); vec4 t = texture2D(uFront, uv); farg = mix(farg, t.rgb, t.a); }
        spec = .8; refl = .08 + fr * .45; glans = 90.; farg *= 1.06;
      } else if (uTyp == 1) { farg = vec3(.04, .07, .1); spec = 1.2; refl = .55 + fr * .4; glans = 140.; }
      else if (uTyp == 2) { farg = vec3(.05, .055, .06); spec = .7; refl = .12 + fr * .3; glans = 70.; }
      else if (uTyp == 3) { farg = vec3(.55, .58, .62); spec = 1.4; refl = .65; glans = 110.; }
      else if (uTyp == 4) { farg = vec3(.07, .07, .075); spec = .15; refl = .03; glans = 12.; }
      else if (uTyp == 6) { // hjulen: däck och fälg ritas efter avståndet till axeln, mönstret vrids med uRull (hjulen rullar)
        float az = abs(vO.z - uAxZ.x) < abs(vO.z - uAxZ.y) ? uAxZ.x : uAxZ.y; az = abs(vO.z - uAxZ.z) < abs(vO.z - az) ? uAxZ.z : az;
        vec2 q = vec2(vO.z - az, vO.y - .521); float r = length(q); float a0 = atan(q.y, q.x);
        farg = vec3(.045, .047, .05); spec = .25; refl = .05; glans = 16.;
        if (abs(vNo.x) > .5) {
          if (r > .36) { farg *= 1. + .5 * smoothstep(.36, .38, r) * (1. - smoothstep(.47, .52, r)); float tr = fract(a0 * 3. / 6.2831853); farg += vec3(.16) * (1. - smoothstep(.0, .05, abs(tr - .5) - .09)) * (1. - smoothstep(.006, .012, abs(r - .42))); } // däckets sida, lite ljusare vulst
          else {
            // fem breda ekrar (2026-12-03, användaren: "hjulen ska röra på sig snyggt"): stora mörka fönster mellan blanka ekrar läses även när bussen är liten,
            // och 5 fönster i 60 bilder/s ger ingen vagnshjulseffekt; kort rörelseoskärpa över vinkeln (8 prov)
            float hal = 0.;
            for (int i = 0; i < 8; i++) { float a = a0 - uBlur * (float(i) / 7.);
              float sek = fract(a * 5. / 6.2831853) - .5; float bue = abs(sek) * 6.2831853 / 5. * r;
              hal += (1. - smoothstep(r * .42, r * .42 + .018, bue)) * smoothstep(.11, .13, r) * (1. - smoothstep(.27, .29, r)) / 8.; }
            float ring = .5 + .5 * cos(r * 60.);
            farg = vec3(.8, .82, .85) * (.88 + .12 * ring); spec = 1.5; refl = .55; glans = 120.;
            if (r > .31) farg *= .62; if (r > .29 && r < .305) farg *= .5;
            farg = mix(farg, vec3(.02, .025, .03), hal * .95);
            if (r < .1) farg = vec3(.5, .53, .58); if (r < .075) farg = vec3(.12, .14, .17); if (r < .045) farg = vec3(.9, .92, .95);
            float va = fract((a0 + .63) / 6.2831853) - .5; farg = mix(farg, vec3(1., .78, .1), (1. - smoothstep(.018, .028, length(vec2(va * 6.2831853 * r, r - .3)))) * .95); // ventilen i Ski Teams gula – syns snurra
          }
        }
      }
      else { farg = vO.z > 0. ? vec3(1., .96, .82) : vec3(.9, .08, .06); gl_FragColor = vec4(farg * 1.25, 1.); return; }
      vec3 c = farg * dif + vec3(1.) * spec * pow(max(dot(N, Hh), 0.), glans);
      c = mix(c, himmel(R), clamp(refl, 0., 1.));
      gl_FragColor = vec4(pow(c, vec3(.95)), 1.);
    }`;

  // vand: fronten åt vänster (introts samarbete), tat: bussen fyller duken (introts spår), vag: false = ingen vägscen, vilar(): true = rita inte (kollas igen var 0,5 s)
  let dekorP = null;
  function montera(canvas, { lage = 'kor', vag = true, tat = false, vilar = null, fart = 7, vand = false, kam: kamAvst = 16.5 } = {}) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return { stoppa() {} };
    const ok = gl.getExtension('OES_element_index_uint'), PS = gl.getExtension('KHR_parallel_shader_compile'); // före linkProgram – annars låser frågan om den är klar sidan
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    // shadern byggs i bakgrunden: vi väntar in den utan att låsa sidan (KHR_parallel_shader_compile)
    const bild1 = () => new Promise((k) => setTimeout(k, 16));
    const shaderKlar = async () => { if (PS) for (let i = 0; i < 400 && !gl.getProgramParameter(pr, PS.COMPLETION_STATUS_KHR); i++) await bild1(); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) console.warn(gl.getProgramInfoLog(pr)); gl.useProgram(pr); };
    const uMinne = {}, u = (n) => (n in uMinne ? uMinne[n] : (uMinne[n] = gl.getUniformLocation(pr, n)));
    let modell = null, stopp = false, raf = 0, syns = true, t0 = performance.now();
    const BAS = vand ? Math.PI / 2 : -Math.PI / 2; let vinkel = BAS, drag = null, rull = 0, forra = 0;
    const textur = async (enhet, kalla, remsor) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t);
      // skärpa: 2-potens + mipmaps + anisotropi, så dekoren och texten inte flimrar när bussen är liten
      const pot = (n) => 2 ** Math.round(Math.log2(n)); let k = kalla; const kw = kalla.width || 0, kh = kalla.height || 0;
      // prestanda (2026-12-03): högst 2048 px och pixlarna sparas en gång – varje buss laddar sedan upp en färdig bild (förut 4096 px ritades och lästes per buss)
      if (kalla._pot) k = kalla._pot; else if (kw && kh && (pot(kw) !== kw || pot(kh) !== kh || kw > 2048)) { k = kalla._pot = document.createElement('canvas'); k.width = Math.min(2048, pot(kw)); k.height = Math.min(1024, pot(kh)); const kg = k.getContext('2d', { willReadFrequently: true }); kg.imageSmoothingQuality = 'high'; kg.drawImage(kalla, 0, 0, k.width, k.height); }
      if (remsor && k.getContext) { const kg = k.getContext('2d'), R = 128; k._remsor ||= []; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, k.width, k.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (let y = 0, i = 0; y < k.height; y += R, i++) { const hh = Math.min(R, k.height - y); k._remsor[i] ||= new Uint8Array(kg.getImageData(0, y, k.width, hh).data.buffer); gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, k.width, hh, gl.RGBA, gl.UNSIGNED_BYTE, k._remsor[i]); await bild1(); if (stopp) return; } gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); } else { if (k.getContext && !k._px) { try { k._px = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; } catch (e) { k._px = null; } }
      if (k._px) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, k.width, k.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(k._px.buffer)); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); }
      if (k.width && pot(k.width) === k.width && pot(k.height) === k.height) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    // vägscenen (vagscen.js): två 2D-dukar bakom och framför bussen i samma värld och fart
    const ram = canvas.parentElement; let bak = null, fram = null, scen = null;
    if (window.UPVagscen && ram && vag) { bak = document.createElement('canvas'); bak.className = 'sc-land sc-land-bak'; fram = document.createElement('canvas'); fram.className = 'sc-land sc-land-fram';
      bak.setAttribute('aria-hidden', 'true'); fram.setAttribute('aria-hidden', 'true'); canvas.before(bak); canvas.after(fram); scen = UPVagscen.skapa(bak, fram, { kam: kamAvst }); }
    const LUGN = matchMedia('(prefers-reduced-motion: reduce)').matches; const FARTF = typeof fart === 'function' ? fart : null; const FART0 = LUGN || FARTF ? 0 : fart; // m/s, samma för vägen och hjulen; spelet skickar en funktion (farten följer gasen och bromsen)
    Promise.all([hamta(), dekorP || (dekorP = dekor())]).then(async ([m, dek]) => {
      // ett steg per bild så att introt flyter: shadern, modellen, bilderna i remsor och vägscenen
      if (stopp) return; await shaderKlar(); if (stopp) return;
      const b = (typ, arr) => { const x = gl.createBuffer(); gl.bindBuffer(typ, x); gl.bufferData(typ, arr, gl.STATIC_DRAW); return x; };
      b(gl.ARRAY_BUFFER, m.pos); const aP = gl.getAttribLocation(pr, 'aP'); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.SHORT, true, 8, 0);
      b(gl.ARRAY_BUFFER, m.norm); const aN = gl.getAttribLocation(pr, 'aN'); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.BYTE, true, 4, 0);
      b(gl.ELEMENT_ARRAY_BUFFER, m.idx);
      await bild1(); if (stopp) return; await textur(0, dek.sida, true); if (stopp) return; await textur(1, dek.front, true); if (stopp) return;
      if (scen && scen.forbered) { scen.forbered(canvas.clientWidth, canvas.clientHeight); await bild1(); if (stopp) return; } gl.useProgram(pr); gl.uniform1i(u('uSida'), 0); gl.uniform1i(u('uFront'), 1);
      const { min, max } = m.rubrik; const span = max.map((x, k) => x - min[k]);
      gl.uniform3fv(u('uMin'), min); gl.uniform3fv(u('uSpan'), span);
      const ax = (m.rubrik.axlar || []).map((a) => a.z); while (ax.length < 3) ax.push(ax[0] ?? 0); gl.uniform3fv(u('uAxZ'), ax.slice(0, 3));
      modell = { m, mitt: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2] };
      canvas.dataset.klar = ''; if (scen && ram) ram.dataset.levande = '';
      start();
    }).catch(() => { canvas.dataset.fel = ''; });

    const typ = { kaross: 0, glas: 1, svart: 2, krom: 3, dack: 4, lampa: 5, hjul: 6 };
    const persp = (f, a, n, fa) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]; };
    const mul = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
    const titta = (e, c) => { const z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; const zl = Math.hypot(...z); z.forEach((_, i) => z[i] /= zl);
      const x = [z[2], 0, -z[0]]; const xl = Math.hypot(...x); x.forEach((_, i) => x[i] /= xl); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]; };

    const rita = (nu) => {
      raf = 0; if (stopp || !canvas.isConnected) return; if (!syns || document.hidden) return;
      if (vilar && vilar()) { forra = 0; setTimeout(start, 500); return; }
      const dpr = Math.min(3, Math.max(2, devicePixelRatio || 1), Math.sqrt(2.6e6 / Math.max(1, canvas.clientWidth * canvas.clientHeight))); const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const t = (nu - t0) / 1000;
      if (lage === 'visa' && !drag) vinkel += (BAS - vinkel) * .045; // släpps bussen glider den tillbaka till körvyn
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.CULL_FACE);
      const [cx, cy, cz] = modell.mitt; const kor = lage === 'kor'; const FOV = .5; const avst = tat ? 8.5 / (Math.tan(FOV / 2) * Math.max(1, w / h)) : kamAvst;
      // rak sidovy (fronten åt höger); hjulen rullar och vägscenen glider med samma fart FART
      const dt = forra ? Math.min(.1, (nu - forra) / 1000) : 0; forra = nu;
      const FART = FARTF ? (LUGN ? 0 : Math.max(0, FARTF())) : FART0;
      rull += dt * FART / .521; gl.uniform1f(u('uBlur'), Math.min(.14, dt * FART / .521 * .5));
      if (scen) scen.rita(dt, t, FART, canvas.clientWidth, canvas.clientHeight, (modell.m.rubrik.axlar || []).map((a) => a.z), dpr);
      gl.uniform1f(u('uRull'), rull);
      const kh = tat ? 1.95 : 3.3; const kam = [Math.sin(vinkel) * avst, kh, Math.cos(vinkel) * avst];
      const gung = kor && FART > .3 ? Math.sin(t * 5.5) * .008 : 0;
      const M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cx, -modell.m.rubrik.min[1] + gung, -cz, 1]; // hjulen på y = 0 (vägen)
      const PV = mul(persp(FOV, w / h, .5, 80), titta(kam, tat ? [0, 1.95, 0] : [0, 3.1, .4]));
      gl.uniformMatrix4fv(u('uPV'), false, PV); gl.uniformMatrix4fv(u('uM'), false, M); gl.uniform3fv(u('uKam'), kam); gl.uniform1f(u('uTid'), t);
      const idxTyp = ok ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      for (const gr of modell.m.rubrik.grupper) { gl.uniform1i(u('uTyp'), typ[gr.namn] ?? 2); gl.drawElements(gl.TRIANGLES, gr.antal, idxTyp, gr.start * 4); }
      raf = requestAnimationFrame(rita);
    };
    const start = () => { if (!raf && modell && !stopp) raf = requestAnimationFrame(rita); };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { syns = e.isIntersecting; if (syns) start(); }) : null; io && io.observe(canvas);
    document.addEventListener('visibilitychange', start);
    if (lage === 'visa') {
      canvas.style.touchAction = 'pan-y';
      canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, v: vinkel }; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', (e) => { if (drag) vinkel = drag.v - (e.clientX - drag.x) * .012; });
      const slapp = () => { drag = null; }; canvas.addEventListener('pointerup', slapp); canvas.addEventListener('pointercancel', slapp);
    }
    return { stoppa() { stopp = true; io && io.disconnect(); cancelAnimationFrame(raf); } };
  }
  window.UPBuss = { montera };
})();

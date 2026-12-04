// Sitsanalysens scen (ridsport/sits.js, 2026-12-04, användaren: "så den ser bättre och verkligare ut och inte buggad").
// Ryttaren och hästen ritas i SVG ur samma värden som korten: överkroppens lutning, huvudet, över- och underarmen och
// underskänkeln ger posen, så att figuren, mätlinjerna och vinkelbågarna alltid stämmer med Du-värdet. EXEMPELVÄRDEN.
// Vänster = profil åt höger, Höger = samma bild spegelvänd (CSS på konstlagret – etiketterna speglas i koordinaterna, aldrig texten),
// Bakifrån = ryttaren bakifrån på hästens kors.
// Hästen (2026-12-04, användaren: "bygg in hästavataren"): den riktiga 3D-hästen (hast3d.js, läget bild) i en duk mellan bakgrunden och
// ryttaren – rakt från sidan eller bakifrån med samma skala som SVG:n (TRE_D), så att sadeln, tyglarna och benen sitter rätt.
// Utan WebGL eller om modellen inte laddas: den ritade SVG-hästen som förut. Etiketterna (värdet vid leden) är HTML och flyttas isär så att de aldrig krockar.
(function () {
  'use strict';
  const W = 320, H = 300;
  // modellens (z, y) → bildens (cx + s·z, cy − s·y): sätet (z −0,1, y 1,34) under höften, mulen (z 0,97, y 1,57) vid bettet
  const TRE_D = { sida: { W, H, s: 125, cx: 158.5, cy: 331, yaw: Math.PI / 2 }, bak: { W, H, s: 140, cx: 160, cy: 352.6, yaw: Math.PI } };
  // ryttaren i 3D (kropp.js, läget bild): modellens (z, y) → (cx + s·z, cy − s·y), höftleden (z 0, y 0,93) på [146, 152]
  const RYT = { W, H, s: 112, cx: 146, cy: 152 + 112 * 0.93, yaw: Math.PI / 2 };
  const rytProj = (p) => [RYT.cx + RYT.s * p[2], RYT.cy - RYT.s * p[1]];
  // bakifrån: samma storlek mot hästen som från sidan (hästen s 140, ryggen på y 165), höftleden 0,092 hästenheter över ryggen; modellens x åt vänster i bilden
  const RYTB = { W, H, s: 125.4, cx: 160, cy: 152 + 125.4 * 0.93, yaw: Math.PI };
  const rytProjB = (p) => [RYTB.cx - RYTB.s * p[0], RYTB.cy - RYTB.s * p[1]];
  const vinklarBak = (v) => ({ hoftb: v.hoftb, axel: v.axel, sida: (v.sida || 0) / 100, larUt: 30, skankel: 6, sate: 'bak' });
  const kanRyttare3d = () => kan3d() && !!(window.UPKropp && window.UPKropp.sittPose);
  let webgl = null;
  const kan3d = () => { if (webgl === null) { try { const c = document.createElement('canvas').getContext('webgl'); webgl = !!c; c && c.getExtension('WEBGL_lose_context')?.loseContext(); } catch (x) { webgl = false; } } return webgl && !!window.UPHast; };
  const rad = (d) => d * Math.PI / 180;
  const f = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  // vinkel från lodlinjen, + = framåt (mot +x)
  const ned = (p, a, l) => [p[0] + l * Math.sin(rad(a)), p[1] + l * Math.cos(rad(a))];
  const upp = (p, a, l) => [p[0] + l * Math.sin(rad(a)), p[1] - l * Math.cos(rad(a))];
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const rot = (c, dx, dy, a) => { const s = Math.sin(rad(a)), k = Math.cos(rad(a)); return [c[0] + dx * k - dy * s, c[1] + dx * s + dy * k]; };

  // en lem med rundade ändar, avsmalnande, med ljuskant och skuggkant (volym utan filter)
  function lem(p, q, w0, w1, fyll, o = {}) {
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const a0 = [p[0] + nx * w0 / 2, p[1] + ny * w0 / 2], b0 = [p[0] - nx * w0 / 2, p[1] - ny * w0 / 2];
    const a1 = [q[0] + nx * w1 / 2, q[1] + ny * w1 / 2], b1 = [q[0] - nx * w1 / 2, q[1] - ny * w1 / 2];
    const ljus = o.ljus ?? -1;
    const kant = (s, farg, op, bredd) => { const u = [p[0] + nx * s * w0 * .3, p[1] + ny * s * w0 * .3], v = [q[0] + nx * s * w1 * .3, q[1] + ny * s * w1 * .3];
      return `<path d="M${pt(mix(u, v, .1))}L${pt(mix(u, v, .9))}" stroke="${farg}" stroke-opacity="${op}" stroke-width="${f(bredd)}" stroke-linecap="round" fill="none"/>`; };
    return `<path d="M${pt(a0)}L${pt(a1)}A${f(w1 / 2)} ${f(w1 / 2)} 0 0 0 ${pt(b1)}L${pt(b0)}A${f(w0 / 2)} ${f(w0 / 2)} 0 0 0 ${pt(a0)}Z" fill="${fyll}"/>`
      + (o.platt ? '' : kant(ljus, '#fff', o.ljusOp ?? .32, Math.min(w0, w1) * .22) + kant(-ljus, '#000', o.skuggOp ?? .16, Math.min(w0, w1) * .26));
  }

  // gradienterna – ett id-prefix per scen (bara en scen syns åt gången, men ett nytt id hindrar att en gammal defs vinner)
  let nr = 0;
  function defs(id) {
    const lg = (n, stopp, x2 = 1, y2 = 0) => `<linearGradient id="${id}-${n}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stopp.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
    return `<defs>
      ${lg('bg', [[0, '#f8faf7'], [.6, '#eef2ec'], [1, '#e8ebe4']], 0, 1)}
      ${lg('mark', [[0, '#efe6d4', 0], [.35, '#ece2cf', .85], [1, '#e4d7bf']], 0, 1)}
      ${lg('hast', [[0, '#a87b55'], [.55, '#8a6143'], [1, '#6d4a32']], 0, 1)}
      ${lg('hals', [[0, '#b0835c'], [1, '#7c563b']], 1, 1)}
      ${lg('kavaj', [[0, '#2f5378'], [.55, '#1c3d5e'], [1, '#12273d']])}
      ${lg('kavajB', [[0, '#264769'], [.5, '#1d3e60'], [1, '#132a42']])}
      ${lg('byxa', [[0, '#ffffff'], [1, '#e4ded2']], 0, 1)}
      ${lg('stovel', [[0, '#3a4148'], [.45, '#1b2026'], [1, '#0b0e11']])}
      ${lg('hjalm', [[0, '#3a4652'], [.6, '#1d2630'], [1, '#10161c']], 1, 1)}
      ${lg('skinka', [[0, '#000', 0], [.6, '#000', .06], [1, '#000', .16]], 0, 1)}
      ${lg('handske',[[0, '#4a403b'], [.5, '#26201d'], [1, '#110e0d']], 0, 1)}
      ${lg('hud',[[0, '#f0d0b0'], [1, '#d9ad88']], 1, 1)}
      ${lg('sadel', [[0, '#8a5a34'], [1, '#5a3820']], 0, 1)}
      ${lg('schabrak', [[0, '#258a68'], [1, '#17604a']], 0, 1)}
      ${lg('fade', [[0, '#e8ebe4', 0], [.7, '#e8ebe4', .92], [1, '#e8ebe4', 1]], 0, 1)}
      <radialGradient id="${id}-sken" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-glans" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>`;
  }
  const u = (id, n) => `url(#${id}-${n})`;

  // ---------- profilen (Vänster; Höger = speglad) ----------
  function poseSida(v) {
    if (kanRyttare3d()) { // lederna ur samma pose som 3D-ryttaren (höger sida syns från vänster)
      const L = window.UPKropp.sittPose(vinklar(v)).led(-1), q = {};
      for (const k of ['hoft', 'kna', 'hal', 'axel', 'armb', 'hand', 'nacke', 'huvud']) q[k] = rytProj(L[k]);
      return q;
    }
    const hoft = [146, 152];
    const axel = upp(hoft, v.bal, 68), nacke = upp(axel, v.bal, 8), huvud = upp(nacke, v.huvud, 15);
    const armb = ned(axel, v.overarm, 33), hand = ned(armb, v.underarm, 30);
    const kna = ned(hoft, 34, 50), hal = ned(kna, -v.skankel, 47);
    return { hoft, axel, nacke, huvud, armb, hand, kna, hal };
  }
  const BETT_SVG = [291, 136], BETT_3D = [TRE_D.sida.cx + TRE_D.sida.s * 0.97, TRE_D.sida.cy - TRE_D.sida.s * 1.57];
  let BETT = BETT_SVG;
  function hastSida(id) {
    return `<g class="sb-hast sb-hast-svg">
      <g class="sb-hals">
        <path d="M200 152C214 140 232 116 248 100C256 92 262 86 270 85C282 86 292 108 298 126C301 134 300 142 294 144C286 146 279 141 273 134C266 127 260 124 254 124C244 136 236 156 230 176L214 178Z" fill="${u(id, 'hals')}"/>
        <path d="M265 89L261 70L272 84Z" fill="#6b4a33"/><path d="M270 87L273 68L280 85Z" fill="#7d573c"/><path d="M264 74L266 82" stroke="#3a281b" stroke-width="1.2" opacity=".5"/>
        <path d="M269 88C256 94 240 112 224 132C216 142 208 149 199 154L206 160C218 150 232 134 245 118C255 106 262 98 272 92Z" fill="#2c1e15"/>
        <path d="M262 96C250 108 238 122 226 136M255 102C244 114 233 128 221 141M247 110C238 121 228 134 215 147" stroke="#4a3526" stroke-width="1" fill="none" opacity=".7"/>
        <path d="M270 89C273 95 276 100 280 105C276 104 272 100 270 95Z" fill="#2c1e15"/>
        <ellipse cx="281" cy="101" rx="2.9" ry="2.2" fill="#1a1310"/><circle cx="282" cy="100.3" r=".8" fill="#fff" opacity=".8"/>
        <path d="M278 98C280 96 284 96 286 98" stroke="#5b3f2c" stroke-width="1" fill="none"/>
        <path d="M295 134C298 134 299 137 297 139" stroke="#3a281b" stroke-width="1.3" fill="none"/>
        <path d="M274 116C280 122 284 130 287 136" stroke="#000" stroke-opacity=".12" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M267 89L290 134M266 91L277 93M283 118C290 117 296 118 300 121M273 130C279 133 285 135 291 136" stroke="#2a1a10" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="${BETT[0]}" cy="${BETT[1]}" r="2.6" fill="none" stroke="#c9ced3" stroke-width="1.4"/>
        <ellipse cx="236" cy="142" rx="15" ry="22" fill="${u(id, 'glans')}"/>
      </g>
      <path d="M194 236L196 300H214L212 236Z" fill="#5c3f2a"/><path d="M30 240C38 262 42 282 40 300H62C64 280 58 258 52 238Z" fill="#5c3f2a"/>
      <path d="M-30 186C-6 168 26 160 58 162C88 164 110 166 132 164C162 162 186 158 204 148L232 170C226 190 224 212 222 232L220 300H186L190 248C166 256 112 258 80 252C66 248 54 262 52 300H-30Z" fill="${u(id, 'hast')}"/>
      <ellipse cx="30" cy="206" rx="34" ry="30" fill="${u(id, 'glans')}"/><ellipse cx="212" cy="196" rx="20" ry="30" fill="${u(id, 'glans')}"/>
      <path d="M196 214C202 228 208 238 216 244M62 222C70 238 72 252 70 270M90 250C120 256 160 256 188 248" stroke="#000" stroke-opacity=".13" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  // tränset på 3D-hästens huvud, i modellens (z, y) – nackstycke, pannband, kindstycke, nosgrimma, sidostycke och bettet
  function transSida() {
    const { s: k, cx, cy } = TRE_D.sida, q = (z, y) => pt([cx + k * z, cy - k * y]);
    return `<g class="sb-trans" fill="none"><circle cx="${f(BETT_3D[0])}" cy="${f(BETT_3D[1])}" r="2.6" stroke="#c9ced3" stroke-width="1.4"/></g>`;
  }
  function sadelSida(id) {
    return `<g class="sb-sadel">
      <path d="M116 160C140 162 174 159 194 152C197 168 199 184 198 194C198 199 195 201 190 201C168 204 142 204 126 201C120 200 118 196 118 190Z" fill="${u(id, 'schabrak')}"/>
      <path d="M116.4 162L118 190C118 196 120 200 126 201C142 204 168 204 190 201C195 201 198 199 198 194C199 184 197 168 194 152" stroke="#fff" stroke-width="1.5" fill="none" opacity=".9"/>
      <path d="M140 163C156 165 172 162 182 156C187 174 187 192 183 203C168 207 150 207 141 203C138 189 138 176 140 163Z" fill="#6e4628"/>
      <path d="M176 160C182 172 183 188 180 200" stroke="#8d6040" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M118 152C122 140 134 138 140 150C150 157 166 156 178 147C183 143 188 145 186 151C180 162 160 167 140 166C127 165 118 160 118 152Z" fill="${u(id, 'sadel')}"/>
      <path d="M124 146C130 142 135 143 138 149" stroke="#a87650" stroke-width="1.4" fill="none" opacity=".8"/>
    </g>`;
  }
  function ryttareSida(id, P, v) {
    const { hoft, axel, nacke, armb, hand, kna, hal } = P;
    const [hx, hy] = hal, stovelTopp = mix(kna, hal, .14), handled = mix(armb, hand, .86);
    const fot = `<path d="M${pt([hx - 6, hy - 9])}L${pt([hx + 5, hy - 7])}C${pt([hx + 12, hy - 6])} ${pt([hx + 20, hy - 5])} ${pt([hx + 23, hy])}C${pt([hx + 23, hy + 3])} ${pt([hx + 19, hy + 4.5])} ${pt([hx + 13, hy + 4.5])}L${pt([hx - 4, hy + 5])}C${pt([hx - 8, hy + 5])} ${pt([hx - 9, hy + 1])} ${pt([hx - 8, hy - 4])}Z" fill="${u(id, 'stovel')}"/>
      <path d="M${pt([hx - 4, hy + 5])}L${pt([hx + 14, hy + 4.6])}" stroke="#4a5158" stroke-width="1.3"/>
      <path d="M${pt([hx + 6, hy - 5])}C${pt([hx + 12, hy - 4])} ${pt([hx + 18, hy - 3])} ${pt([hx + 21, hy])}" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" fill="none"/>
      <path d="M${pt([hx - 8, hy + 1])}L${pt([hx - 13, hy + 2.5])}" stroke="#c9ced3" stroke-width="1.6" stroke-linecap="round"/>`;
    const bygel = `<path d="M${pt([hx + 6, hy + 7])}L${pt([hx + 18, hy + 6.6])}" stroke="#d3d8dc" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${pt([hx + 7, hy + 6.5])}L${pt([hx + 10, hy - 9])}H${f(hx + 14)}L${pt([hx + 17.5, hy + 6.5])}" stroke="#b9c0c6" stroke-width="1.3" fill="none" stroke-linejoin="round"/>`;
    const lader = `<path d="M162 166L${pt([hx + 12, hy - 9])}" stroke="#5a3820" stroke-width="2.4" stroke-linecap="round"/>`;
    // överkroppen i lokala koordinater: höften i origo, uppåt = −y, framåt = +x
    const torso = `<g transform="translate(${pt(hoft)}) rotate(${f(v.bal)})">
      <path d="M-13 -62C-15 -46 -14 -30 -13 -18C-16 -8 -22 2 -27 9L-7 8C0 6 7 2 12 -2C14 -9 14 -14 13 -18C18 -34 19 -50 14 -61C10 -69 3 -72 -3 -72C-9 -72 -13 -68 -13 -62Z" fill="${u(id, 'kavaj')}"/>
      <path d="M-11 -60C-13 -44 -12 -30 -11 -20" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M-13 -18C-16 -8 -22 2 -27 9" stroke="#0c1c2c" stroke-opacity=".5" stroke-width="1" fill="none"/>
      <path d="M-12 -18C-3 -16 6 -16 13 -18" stroke="#0c1c2c" stroke-opacity=".35" stroke-width="1" fill="none"/>
      <path d="M3 -72C8 -70 13 -66 14 -61C10 -62 6 -65 1 -69Z" fill="#fbfaf7"/>
      <path d="M-4 -71C-7 -70 -9 -67 -10 -64" stroke="#7ee0c3" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="M4 -68C9 -56 12 -44 13 -34" stroke="#0c1c2c" stroke-opacity=".45" stroke-width="1" fill="none"/>
      <circle cx="13.3" cy="-28" r="1.4" fill="#d6b46a"/><circle cx="13.1" cy="-20" r="1.4" fill="#d6b46a"/>
    </g>`;
    const huvud = `<g transform="translate(${pt(nacke)}) rotate(${f(v.huvud)}) scale(1.1)">
      <path d="M-4 3L-5 -9H5L5.5 3Z" fill="${u(id, 'hud')}"/><path d="M-4.5 -2H5.2" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
      <ellipse cx="-8" cy="-9" rx="4.6" ry="4.2" fill="#3b2a20"/><path d="M-11 -11C-9 -8 -6 -7 -4 -8" stroke="#5a4334" stroke-width=".8" fill="none"/>
      <path d="M-3 -22C5 -24 10 -21 11 -16L13.5 -12.5L11.3 -11.5C12 -8.5 11 -6.5 9 -5.6C8 -3.5 5 -2.4 1.5 -2.4C-2.5 -2.4 -6 -5 -7 -9Z" fill="${u(id, 'hud')}"/>
      <ellipse cx="-.5" cy="-13" rx="2" ry="2.6" fill="#d7a582"/><path d="M7.2 -15.2H9.6" stroke="#2a1d16" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M8.2 -7.6C9 -7.2 9.8 -7.2 10.4 -7.6" stroke="#9c6b52" stroke-width=".8" fill="none" stroke-linecap="round"/>
      <path d="M-10.5 -14C-12.5 -28 -2 -34.5 6 -32.5C12.5 -30.5 14.5 -24.5 13.5 -19.5C6 -20.5 -2 -19 -10.5 -14Z" fill="${u(id, 'hjalm')}"/>
      <path d="M8.5 -19.8C14 -20 19.5 -18.8 22 -16.6C17.5 -15.4 12 -15.6 8 -16.6Z" fill="#0e1419"/>
      <path d="M-6 -29.5C0 -33.8 6.5 -32.6 10.5 -28.5" stroke="#cfd5da" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="M-4 -27C0 -30 4 -30 7 -28" stroke="#fff" stroke-opacity=".22" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M0 -17.5C2 -11 4 -7 6.5 -4.2" stroke="#10161c" stroke-width="1.1" fill="none"/><circle cx="1.2" cy="-15" r="1" fill="#cfd5da"/>
    </g>`;
    const tygel = `<path d="M${pt(hand)}Q${pt([(hand[0] + BETT[0]) / 2, Math.max(hand[1], BETT[1]) + 9])} ${pt(BETT)}" stroke="#5a3820" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    const fa = Math.atan2(hand[1] - armb[1], hand[0] - armb[0]) * 180 / Math.PI;
    const handske = `<g transform="translate(${pt(hand)}) rotate(${f(fa)})"><ellipse cx="0" cy="0" rx="5.2" ry="4.2" fill="#2e211a"/><path d="M-1 -3.6C2 -5 4.5 -4 5 -2" stroke="#4a372b" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-3 1.5H3" stroke="#000" stroke-opacity=".3" stroke-width=".8"/></g>`;
    return `<g class="sb-ryttare">
      <path d="M${pt(mix(hand, BETT, .08))}L${pt([BETT[0] - 2, BETT[1] - 3])}" stroke="#4a2f1b" stroke-width="1.2" opacity=".5"/>
      ${lader}${lem(hoft, kna, 24, 15, u(id, 'byxa'), { ljus: -1, skuggOp: .12 })}
      <ellipse cx="${f(kna[0] + 1)}" cy="${f(kna[1])}" rx="6" ry="5" fill="#e6dfd2" opacity=".85"/>
      ${lem(stovelTopp, hal, 14.5, 11, u(id, 'stovel'), { ljusOp: .2 })}
      <path d="M${pt(mix(stovelTopp, kna, -.05))}l${f(4)} ${f(-4)}" stroke="#2a3036" stroke-width="3" stroke-linecap="round"/>
      ${fot}${bygel}${torso}${huvud}
      ${lem(axel, armb, 11.5, 9.6, u(id, 'kavaj'), { ljusOp: .2 })}${lem(armb, handled, 9.6, 8, u(id, 'kavaj'), { ljusOp: .18 })}
      <path d="M${pt(mix(armb, hand, .8))}L${pt(mix(armb, hand, .86))}" stroke="#fbfaf7" stroke-width="7.6" stroke-linecap="round" opacity=".9"/>
      ${tygel}${handske}
    </g>`;
  }
  const vinklar = (v) => ({ bal: v.bal, huvud: v.huvud, overarm: v.overarm, underarm: v.underarm, skankel: v.skankel, lar: 34 });
  // stigbygeln och läderremmen till 3D-ryttarens fot
  function bygel3d(P) {
    const [hx, hy] = P.hal, tx = hx + 9, ty = hy + 11.5;
    return `<g class="sb-bygel"><path d="M162 166L${pt([tx, ty - 13])}" stroke="#5a3820" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${pt([tx - 7, ty])}H${f(tx + 7)}" stroke="#d3d8dc" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M${pt([tx - 6, ty - .5])}L${pt([tx - 2.5, ty - 14])}H${f(tx + 2.5)}L${pt([tx + 6, ty - .5])}" stroke="#b9c0c6" stroke-width="1.3" fill="none" stroke-linejoin="round"/></g>`;
  }
  // sadeln bakifrån under 3D-ryttaren: bakvalvet och sitsen fyller glipan mellan låren (annars syntes hästen genom "rumpan")
  function sadelBak(id, P) {
    const y = P.hm[1];
    return `<g class="sb-sadel">
      <path d="M${pt([127, y + 8])}C${pt([129, y + 30])} ${pt([191, y + 30])} ${pt([193, y + 8])}L${pt([196, y + 34])}C${pt([178, y + 44])} ${pt([142, y + 44])} ${pt([124, y + 34])}Z" fill="${u(id, 'schabrak')}"/>
      <path d="M${pt([124, y + 34])}C${pt([142, y + 44])} ${pt([178, y + 44])} ${pt([196, y + 34])}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/>
      <path d="M${pt([136, y - 4])}C${pt([138, y - 13])} ${pt([182, y - 13])} ${pt([184, y - 4])}L${pt([188, y + 22])}C${pt([174, y + 31])} ${pt([146, y + 31])} ${pt([132, y + 22])}Z" fill="${u(id, 'sadel')}"/>
      <path d="M${pt([139, y - 6])}C${pt([146, y - 12])} ${pt([174, y - 12])} ${pt([181, y - 6])}" stroke="#a87650" stroke-width="1.6" fill="none" opacity=".85"/>
      <path d="M${pt([160, y - 9])}V${f(y + 28)}" stroke="#4a2d18" stroke-width="1" opacity=".5"/></g>`;
  }
  // byxornas säte bakom 3D-ryttaren: syns bara i glipan mellan låren, så att sätet ser helt ut ned till bakvalvet
  function sateBak(id, P) {
    const y = P.hm[1], x = 160;
    return `<g class="sb-sate"><path d="M${pt([x - 22, y + 4])}C${pt([x - 22, y + 20])} ${pt([x - 12, y + 27])} ${pt([x, y + 27])}C${pt([x + 12, y + 27])} ${pt([x + 22, y + 20])} ${pt([x + 22, y + 4])}Z" fill="${u(id, 'byxa')}"/>
      <path d="M${pt([x, y + 8])}C${pt([x + .6, y + 16])} ${pt([x, y + 24])} ${pt([x, y + 30])}" stroke="#b8b0a2" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="${f(x - 9)}" cy="${f(y + 22)}" rx="9" ry="7" fill="#000" opacity=".05"/><ellipse cx="${f(x + 9)}" cy="${f(y + 22)}" rx="9" ry="7" fill="#000" opacity=".05"/></g>`;
  }
  // bakvalvet (sadelns bakre kant) ligger närmare kameran än sätet: ritas ovanpå 3D-ryttaren och bär upp "rumpan"
  // rumpan i sadeln: två rundade skinkor (skugga mot sadeln) och sätets söm, sedan bakvalvet som en böjd läderkant med söm
  // och valvet över ryggraden – ingen platt planka
  function bakvalv(id, P) {
    const y = P.hm[1] + 23, x = 160;
    const skinka = [-1, 1].map((s) => `<path d="M${pt([x + s * .8, y - 12])}C${pt([x + s * 2, y - 2])} ${pt([x + s * 15, y + 1])} ${pt([x + s * 22, y - 8])}L${pt([x + s * 23, y])}L${pt([x + s * .8, y])}Z" fill="${u(id, 'skinka')}"/>`).join('');
    const kant = (d) => `M${pt([x - 25, y - 3 + d])}C${pt([x - 14, y + 3.5 + d])} ${pt([x + 14, y + 3.5 + d])} ${pt([x + 25, y - 3 + d])}`;
    return `<g class="sb-bakvalv">${skinka}
      <path d="M${pt([x, y - 18])}C${pt([x + .5, y - 11])} ${pt([x - .2, y - 6])} ${pt([x, y])}" stroke="#a9a092" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="${kant(0)}L${pt([x + 25, y + 7])}C${pt([x + 18, y + 10])} ${pt([x + 10, y + 10])} ${pt([x + 6.5, y + 9.6])}C${pt([x + 5, y + 4.6])} ${pt([x - 5, y + 4.6])} ${pt([x - 6.5, y + 9.6])}C${pt([x - 10, y + 10])} ${pt([x - 18, y + 10])} ${pt([x - 25, y + 7])}Z" fill="${u(id, 'sadel')}"/>
      <path d="${kant(0)}" stroke="#c39168" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="${kant(2.2)}" stroke="#e6c8a4" stroke-width=".45" stroke-dasharray="1.2 1.1" fill="none" opacity=".75"/></g>`;
  }
  // stigbyglarna bakifrån under 3D-ryttarens fötter
  function byglarBak(P) {
    return [[P.vfot, -1], [P.hfot, 1]].map(([fo, x]) => { const ty = fo[1] + 15;
      return `<path d="M${pt([160 + x * 30, 172])}L${pt([fo[0], ty - 12])}" stroke="#5a3820" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M${pt([fo[0] - 8, ty])}H${f(fo[0] + 8)}M${pt([fo[0] - 7, ty])}L${pt([fo[0] - 4.5, ty - 13])}H${f(fo[0] + 4.5)}L${pt([fo[0] + 7, ty])}" stroke="#c4cbd1" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`; }).join('');
  }
  // tygeln och den knutna handen – 3D-handen döljs från sidan (fingrarna blev taggiga när de böjdes); handsken följer underarmen
  const tygel3d = (id, P) => {
    const dx = P.hand[0] - P.armb[0], dy = P.hand[1] - P.armb[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    // lokala axlar: u längs underarmen, n åt handens ovansida (tummen); tygeln in mellan tumme och pekfinger, ut under lillfingret
    const vinkel = Math.round((Math.atan2(uy, ux) * 1800) / Math.PI) / 10, nx = uy, ny = -ux;
    const FRAM = 4.5; // handsken börjar framför handleden, så att mätpunkten (r 2,7) ligger på manschetten och inte täcker handen
    const at = (a, b) => [P.hand[0] + ux * (a + FRAM) + nx * b, P.hand[1] + uy * (a + FRAM) + ny * b];
    const in_ = at(9.5, 2.6), ut = at(4, -4.6);
    return `<g class="sb-tygel"><path d="M${pt(in_)}Q${pt([(in_[0] + BETT[0]) / 2, Math.max(in_[1], BETT[1]) + 9])} ${pt(BETT)}" stroke="#5a3820" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M${pt(ut)}q-1.2 5 -3.6 9" stroke="#5a3820" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>
      <g class="sb-hand" transform="translate(${pt(at(0, 0))}) rotate(${vinkel})">
        <path d="M-3 -3.6C-3 -4.6 -2 -5 -1 -5H3.2C5.6 -5 7.6 -4.2 9.4 -3.2C11.6 -2 12.4 .4 11.6 2.4C10.9 4.2 9.4 5 7.4 5H-1C-2 5 -3 4.6 -3 3.6Z" fill="${u(id, 'handske')}"/>
        <path d="M5.4 -4.6C5.6 -2.2 7.4 -.6 9.4 -.7" stroke="#5a504b" stroke-width=".6" fill="none" stroke-linecap="round"/>
        <path d="M7.4 1.1C8.6 1.4 9.9 1.2 10.9 .4M6.8 3.3C8.2 3.7 9.5 3.4 10.4 2.6" stroke="#000" stroke-width=".55" stroke-opacity=".45" fill="none" stroke-linecap="round"/>
        <path d="M3.4 -5.2C6.4 -6.6 10 -5.8 11.4 -3.4C11.6 -2.6 10.8 -2.2 9.8 -2.6C8.2 -3.6 6 -3.8 4.2 -3.4Z" fill="#3c3431"/>
        <path d="M4.6 -5.4C6.8 -6.2 9.4 -5.8 10.6 -4.4" stroke="#7a6c64" stroke-width=".5" fill="none" stroke-linecap="round"/>
        <rect x="-3.6" y="-5.4" width="3.4" height="10.8" rx="1.4" fill="#231e1c"/></g>`;
  };
  // mätlinje + referens + vinkelbåge vid en led
  function bage(J, ref, a, r, farg) {
    const r0 = [J[0] + ref[0] * r, J[1] + ref[1] * r], s = Math.sin(rad(a)), k = Math.cos(rad(a));
    const d = [ref[0] * k - ref[1] * s, ref[0] * s + ref[1] * k], r1 = [J[0] + d[0] * r, J[1] + d[1] * r];
    if (Math.abs(a) < 1.5) return '';
    const svep = (ref[0] * d[1] - ref[1] * d[0]) > 0 ? 1 : 0;
    return `<path class="sb-kil" d="M${pt(J)}L${pt(r0)}A${r} ${r} 0 0 ${svep} ${pt(r1)}Z" fill="${farg}"/><path d="M${pt(r0)}A${r} ${r} 0 0 ${svep} ${pt(r1)}" stroke="${farg}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  }
  const linje = (p, q, farg, k = '') => `<path class="sb-halo" d="M${pt(p)}L${pt(q)}"/><path class="sb-linje ${k}" d="M${pt(p)}L${pt(q)}" stroke="${farg}"/>`;
  const ref = (p, q) => `<path class="sb-ref" d="M${pt(p)}L${pt(q)}"/>`;
  const led = (p) => `<circle class="sb-led" cx="${f(p[0])}" cy="${f(p[1])}" r="2.7"/>`;

  function matSida(P, v, farg) {
    const huvTopp = upp(P.nacke, v.huvud, 30);
    const M = {
      huvud: { J: P.nacke, ut: huvTopp, refUt: upp(P.nacke, 0, 30), ref: [0, -1], a: v.huvud, r: 17, linje: [P.nacke, huvTopp] },
      bal: { J: P.hoft, ut: P.axel, refUt: upp(P.hoft, 0, 78), ref: [0, -1], a: v.bal, r: 26, linje: [P.hoft, P.axel] },
      overarm: { J: P.axel, ut: P.armb, refUt: ned(P.axel, 0, 26), ref: [0, 1], a: -v.overarm, r: 14, linje: [P.axel, P.armb] },
      underarm: { J: P.armb, ut: P.hand, refUt: ned(P.armb, 0, 22), ref: [0, 1], a: -v.underarm, r: 12, linje: [P.armb, P.hand] },
      skankel: { J: P.kna, ut: P.hal, refUt: ned(P.kna, 0, 46), ref: [0, 1], a: v.skankel, r: 15, linje: [P.kna, P.hal] },
    };
    return { M, neutral: [[P.hoft, P.kna]], leder: [P.nacke, P.axel, P.armb, P.hand, P.hoft, P.kna, P.hal], farg };
  }

  // ---------- bakifrån ----------
  // hästen bakifrån: bålen och sadeln längst bak, ryttarens ben, sedan korset och svansen framför benen, sist ryttarens överkropp
  function poseBak(v) {
    if (kanRyttare3d()) { // lederna ur 3D-ryttarens pose: v = vänster i bilden = ryttarens vänstra sida (+x)
      const S = window.UPKropp.sittPose(vinklarBak(v)), V = S.led(1), Hh = S.led(-1), p = rytProjB;
      const hm = p(V.hoftMitt), sm = p(V.axelMitt);
      return { hm, vhoft: p(V.hoft), hhoft: p(Hh.hoft), sm, vax: p(V.axel), hax: p(Hh.axel), nm: p(V.nacke), huvud: p(V.huvud),
        vkna: p(V.kna), hkna: p(Hh.kna), vfot: p(V.hal), hfot: p(Hh.hal), velb: p(V.armb), helb: p(Hh.armb) };
    }
    const s = v.sida * 2.4, hm = [160 + s, 154], KB = kan3d() ? 64 : 60;
    const vhoft = rot(hm, -21, 0, v.hoftb), hhoft = rot(hm, 21, 0, v.hoftb);
    const sm = [hm[0] + s * .25, hm[1] - 68], vax = rot(sm, -29, 0, v.axel), hax = rot(sm, 29, 0, v.axel);
    const nm = [sm[0], sm[1] - 7], huvud = [sm[0], sm[1] - 24];
    return { hm, vhoft, hhoft, sm, vax, hax, nm, huvud, vkna: [hm[0] - KB, 204], hkna: [hm[0] + KB, 204], vfot: [hm[0] - KB - 3, 254], hfot: [hm[0] + KB + 3, 254],
      velb: [vax[0] + 3, vax[1] + 36], helb: [hax[0] - 3, hax[1] + 36] };
  }
  function hastBakBak(id) {
    return `<g class="sb-hast">
      <g class="sb-hast-svg"><path d="M86 214C86 186 118 168 160 168C202 168 234 186 234 214C234 240 206 262 160 262C114 262 86 240 86 214Z" fill="#7b5539"/><ellipse cx="160" cy="196" rx="66" ry="24" fill="${u(id, 'glans')}"/></g>
      <path d="M114 158C134 150 186 150 206 158L214 198C186 204 134 204 106 198Z" fill="${u(id, 'schabrak')}"/>
      <path d="M106 198C134 204 186 204 214 198" stroke="#fff" stroke-width="1.5" fill="none" opacity=".9"/>
      <path d="M126 160C130 168 134 184 132 198M194 160C190 168 186 184 188 198" stroke="#6e4628" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M134 158C138 142 182 142 186 158C176 163 144 163 134 158Z" fill="${u(id, 'sadel')}"/>
    </g>`;
  }
  function hastBakFram(id) {
    return `<g class="sb-hast sb-hast-svg">
      <path d="M118 300C110 274 102 242 106 214C110 188 132 172 160 172C188 172 210 188 214 214C218 242 210 274 202 300Z" fill="${u(id, 'hast')}"/>
      <ellipse cx="136" cy="214" rx="22" ry="32" fill="${u(id, 'glans')}"/><ellipse cx="184" cy="214" rx="22" ry="32" fill="${u(id, 'glans')}"/>
      <path d="M160 196C159 232 159 266 160 300" stroke="#000" stroke-opacity=".2" stroke-width="2.4" fill="none"/>
      <path d="M118 250C122 270 124 286 124 300M202 250C198 270 196 286 196 300" stroke="#000" stroke-opacity=".12" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g class="sb-svans"><path d="M154 176C148 210 144 252 148 300H172C176 252 172 210 166 176Z" fill="#2c1e15"/>
        <path d="M157 186C153 220 152 256 155 296M163 186C163 222 164 258 166 296M160 190C158 230 159 262 161 298" stroke="#4a3526" stroke-width="1" fill="none" opacity=".8"/></g>
    </g>`;
  }
  function benBak(id, P) {
    const { hm, vhoft, hhoft, vkna, hkna, vfot, hfot } = P;
    const ben = (h, k, fo, x) => `<path d="M${pt([160 + x * 40, 166])}L${pt([fo[0], fo[1] - 7])}" stroke="#5a3820" stroke-width="2" opacity=".8"/>
      ${lem(h, k, 23, 16, u(id, 'byxa'), { ljus: x, skuggOp: .12 })}${lem(mix(k, fo, .08), fo, 16, 12.5, u(id, 'stovel'), { ljusOp: .2, ljus: x })}
      <path d="M${pt([fo[0] - 6, fo[1] + 2])}Q${pt([fo[0], fo[1] + 8])} ${pt([fo[0] + 6, fo[1] + 2])}" stroke="#0b0e11" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M${pt([fo[0] - 8, fo[1] + 8])}H${f(fo[0] + 8)}M${pt([fo[0] - 7, fo[1] + 8])}L${pt([fo[0] - 5, fo[1] - 6])}M${pt([fo[0] + 7, fo[1] + 8])}L${pt([fo[0] + 5, fo[1] - 6])}" stroke="#c4cbd1" stroke-width="1.5" fill="none"/>
      <path d="M${pt([fo[0], fo[1] - 30])}V${f(fo[1] - 4)}" stroke="#c4cbd1" stroke-width=".9" opacity=".7"/>`;
    return `<g class="sb-ryttare">${ben(vhoft, vkna, vfot, -1)}${ben(hhoft, hkna, hfot, 1)}
      <path d="M${pt(rot(hm, -26, 0, 0))}Q${pt([hm[0], hm[1] + 16])} ${pt(rot(hm, 26, 0, 0))}Z" fill="${u(id, 'byxa')}"/></g>`;
  }
  function overkroppBak(id, P) {
    const { hm, sm, vax, hax, nm, huvud, velb, helb } = P;
    const mv = [hm[0] - 19, hm[1] - 22], mh = [hm[0] + 19, hm[1] - 22];
    const kj = `<path d="M${pt([vax[0] - 4, vax[1] + 4])}Q${pt([sm[0], sm[1] - 7])} ${pt([hax[0] + 4, hax[1] + 4])}C${pt([hax[0] + 3, hax[1] + 26])} ${pt([mh[0] + 1, mh[1] - 12])} ${pt(mh)}C${pt([mh[0] + 3, hm[1] - 6])} ${pt([hm[0] + 28, hm[1] + 2])} ${pt([hm[0] + 30, hm[1] + 10])}L${pt([hm[0] + 2, hm[1] + 7])}L${pt([hm[0], hm[1] - 6])}L${pt([hm[0] - 2, hm[1] + 7])}L${pt([hm[0] - 30, hm[1] + 10])}C${pt([hm[0] - 28, hm[1] + 2])} ${pt([mv[0] - 3, hm[1] - 6])} ${pt(mv)}C${pt([mv[0] - 1, mv[1] - 12])} ${pt([vax[0] - 3, vax[1] + 26])} ${pt([vax[0] - 4, vax[1] + 4])}Z" fill="${u(id, 'kavajB')}"/>`;
    const h = huvud;
    return `<g class="sb-ryttare">
      ${kj}
      ${lem(vax, velb, 12.5, 11, u(id, 'kavajB'), { ljus: -1, ljusOp: .16 })}${lem(hax, helb, 12.5, 11, u(id, 'kavajB'), { ljus: 1, ljusOp: .12 })}
      <path d="M${pt([sm[0], sm[1] + 2])}L${pt([hm[0], hm[1] - 6])}" stroke="#0c1c2c" stroke-opacity=".45" stroke-width="1"/>
      <path d="M${pt([mv[0] - 6, mv[1]])}Q${pt([hm[0], hm[1] - 18])} ${pt([mh[0] + 6, mh[1]])}" stroke="#0c1c2c" stroke-opacity=".3" stroke-width="1" fill="none"/>
      <path d="M${pt([vax[0] + 2, vax[1] + 8])}C${pt([vax[0], vax[1] + 30])} ${pt([mv[0] + 1, mv[1] - 6])} ${pt([mv[0] + 2, mv[1]])}" stroke="#fff" stroke-opacity=".14" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M${pt([nm[0] - 6, nm[1] + 8])}V${f(nm[1] - 6)}H${f(nm[0] + 6)}V${f(nm[1] + 8)}Z" fill="${u(id, 'hud')}"/>
      <path d="M${pt([sm[0] - 10, sm[1] - 3])}Q${pt([sm[0], sm[1] + 2])} ${pt([sm[0] + 10, sm[1] - 3])}" stroke="#13283e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M${pt([sm[0] - 10, sm[1] - 3.4])}Q${pt([sm[0], sm[1] + 1.4])} ${pt([sm[0] + 10, sm[1] - 3.4])}" stroke="#7ee0c3" stroke-width="1" fill="none"/>
      <ellipse cx="${f(h[0] - 15.5)}" cy="${f(h[1] + 3)}" rx="2.4" ry="3.6" fill="#d9ab86"/><ellipse cx="${f(h[0] + 15.5)}" cy="${f(h[1] + 3)}" rx="2.4" ry="3.6" fill="#d9ab86"/>
      <ellipse cx="${f(h[0])}" cy="${f(h[1] + 9)}" rx="8" ry="6" fill="#3b2a20"/><path d="M${pt([h[0] - 7, h[1] + 7])}Q${pt([h[0], h[1] + 13])} ${pt([h[0] + 7, h[1] + 7])}" stroke="#5a4334" stroke-width=".8" fill="none"/>
      <path d="M${pt([h[0] - 16.5, h[1] + 4])}C${pt([h[0] - 18.5, h[1] - 18])} ${pt([h[0] + 18.5, h[1] - 18])} ${pt([h[0] + 16.5, h[1] + 4])}C${pt([h[0] + 9, h[1] + 7])} ${pt([h[0] - 9, h[1] + 7])} ${pt([h[0] - 16.5, h[1] + 4])}Z" fill="${u(id, 'hjalm')}"/>
      <path d="M${pt([h[0], h[1] - 12])}V${f(h[1] + 5)}" stroke="#cfd5da" stroke-width="1.3"/>
      <path d="M${pt([h[0] - 10, h[1] - 7])}Q${pt([h[0] - 5, h[1] - 12])} ${pt([h[0] - 2, h[1] - 12])}" stroke="#fff" stroke-opacity=".22" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M${pt([h[0] - 8, h[1] - 1])}h3M${pt([h[0] + 5, h[1] - 1])}h3" stroke="#0b1015" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M${pt([h[0] - 12, h[1] + 5])}L${pt([h[0] - 5, h[1] + 10])}M${pt([h[0] + 12, h[1] + 5])}L${pt([h[0] + 5, h[1] + 10])}" stroke="#10161c" stroke-width="1.1"/>
    </g>`;
  }
  function matBak(P, v) {
    const linjal = (c) => [rot(c, -46, 0, 0), rot(c, 46, 0, 0)];
    return {
      M: {
        axel: { J: P.hax, ref: [1, 0], a: v.axel, r: 22, linje: [P.vax, P.hax], linjal: linjal(P.sm) },
        hoftb: { J: P.hhoft, ref: [1, 0], a: v.hoftb, r: 20, linje: [P.vhoft, P.hhoft], linjal: linjal(P.hm) },
        sida: { J: P.hm, pil: [[160, P.hm[1] + 14], [P.hm[0], P.hm[1] + 14]], linje: [P.hm, P.nm] },
      },
      neutral: [],
      leder: [P.vax, P.hax, P.vhoft, P.hhoft, P.nm],
      lod: [[160, 96], [160, 292]],
    };
  }

  // ---------- etiketterna: önskad plats per led (i bildens koordinater), sedan isär och inom ramen ----------
  const ONSKAD = {
    huvud: (P) => [P.nacke[0] - 44, P.nacke[1] - 28],
    bal: (P) => [mix(P.hoft, P.axel, .5)[0] - 46, mix(P.hoft, P.axel, .5)[1] + 4],
    overarm: (P) => [P.axel[0] + 54, P.axel[1] + 2],
    underarm: (P) => [P.hand[0] + 8, P.hand[1] + 26],
    skankel: (P) => [mix(P.kna, P.hal, .5)[0] - 46, mix(P.kna, P.hal, .5)[1] + 4],
    axel: (P) => [P.hax[0] + 44, P.hax[1] - 18],
    hoftb: (P) => [P.hhoft[0] + 50, P.hhoft[1] - 6],
    sida: (P) => [160, 236],
  };
  function placera(lappar) {
    const EW = 21, EH = 9, M = 6; // halv bredd/höjd i bildenheter (≈ 46 × 20 px) och marginal mot kanten
    for (let varv = 0; varv < 60; varv++) {
      let flytt = false;
      for (let i = 0; i < lappar.length; i++) for (let j = i + 1; j < lappar.length; j++) {
        const a = lappar[i], b = lappar[j], dx = b.x - a.x, dy = b.y - a.y, ox = 2 * EW + 4 - Math.abs(dx), oy = 2 * EH + 4 - Math.abs(dy);
        if (ox > 0 && oy > 0) { flytt = true; if (oy < ox) { const s = (dy >= 0 ? 1 : -1) * oy / 2; a.y -= s; b.y += s; } else { const s = (dx >= 0 ? 1 : -1) * ox / 2; a.x -= s; b.x += s; } }
      }
      lappar.forEach((l) => { l.x = Math.max(EW + M, Math.min(W - EW - M, l.x)); l.y = Math.max(EH + M + 22, Math.min(H - EH - M, l.y)); });
      if (!flytt) break;
    }
    return lappar;
  }

  function scen(vy, lista, { ton, farg, malText }) {
    const id = 'sb' + (++nr), bak = vy === 'bak', spegel = vy === 'hoger';
    const v = Object.fromEntries(lista.map((x) => [x.id, x.du]));
    const P = bak ? poseBak(v) : poseSida(v), mat = bak ? matBak(P, v) : matSida(P, v);
    const fargFor = (x) => farg[ton(x)], enh = (x) => x.enh || '°';
    const varde = (x) => `${x.du > 0 && x.skala[0] < 0 ? '+' : ''}${String(x.du).replace('-', '−')}${enh(x)}`;
    // mätlagret
    const delar = lista.map((x, n) => {
      const m = mat.M[x.id]; if (!m) return '';
      const c = fargFor(x); let s = '';
      if (m.linjal) { const [a, b] = m.linjal; s += ref(a, b); }
      if (m.refUt) s += ref(m.J, m.refUt);
      if (m.pil) { const [a, b] = m.pil, r = b[0] >= a[0] ? 1 : -1; s += `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="2" fill="${c}"/><path class="sb-matt" d="M${pt(a)}H${f(b[0])}M${pt([b[0] - r * 3.5, b[1] - 3])}L${pt(b)}L${pt([b[0] - r * 3.5, b[1] + 3])}" stroke="${c}"/>`; }
      if (m.r) s += bage(m.J, m.ref, m.a, m.r, c);
      s += linje(m.linje[0], m.linje[1], c);
      return `<g class="sb-bage" data-led="${x.id}" style="--n:${n}">${s}</g>`;
    }).join('');
    const neutral = mat.neutral.map(([a, b]) => linje(a, b, '#ffffff', 'sb-neutral')).join('');
    const lodD = bak ? `M${pt(mat.lod[0])}L${pt(mat.lod[1])}` : `M${pt([P.hoft[0], 36])}L${pt([P.hoft[0], 262])}`;
    const lod = `<path class="sb-lod-halo" d="${lodD}"/><path class="sb-lod" d="${lodD}"/>`; // ljus kant: syns som en mätlinje även mot den mörka kavajen
    const leder = mat.leder.map(led).join('');
    // etiketterna
    const lappar = placera(lista.map((x) => { const [px, py] = ONSKAD[x.id](P); return { x: px, y: py, x0: px, y0: py, item: x }; }));
    const ledpunkt = (x) => { const m = mat.M[x.id]; return x.id === 'huvud' ? upp(P.nacke, x.du, 22) : m.pil ? [160, P.hm[1] + 16] : m.linje ? mix(m.linje[0], m.linje[1], x.id === 'bal' || x.id === 'skankel' || x.id === 'underarm' ? .5 : .15) : m.J; };
    const tradar = lappar.map((l) => { const q = ledpunkt(l.item); return `<path class="sb-trad" data-led="${l.item.id}" d="M${pt(q)}L${pt([l.x, l.y])}"/>`; }).join('');
    const etiketter = lappar.map((l, n) => { const x = spegel ? W - l.x : l.x;
      return `<button type="button" class="sb-etikett" data-sitsled="${l.item.id}" data-ton="${ton(l.item)}" style="left:${f(x / W * 100)}%;top:${f(l.y / H * 100)}%;--n:${n}" aria-label="${l.item.namn}: du ${varde(l.item)}, mål ${malText(l.item.mal, enh(l.item))}"><i></i>${varde(l.item)}</button>`; }).join('');
    const kort = lista.map((x, n) => `<button type="button" class="sb-kort" data-sitsled="${x.id}" data-ton="${ton(x)}" style="--n:${n}"><b>${x.namn}</b><span>Du <em>${varde(x)}</em></span><span>Mål ${malText(x.mal, enh(x))}</span></button>`).join('');
    const tre = kan3d(), ryt = kanRyttare3d(); BETT = tre ? BETT_3D : BETT_SVG;
    const konst = bak ? (ryt ? sadelBak(id, P) + sateBak(id, P) + `<g class="sb-bygel">${byglarBak(P)}</g><g class="sb-ryttare-svg">${benBak(id, P) + hastBakFram(id) + overkroppBak(id, P)}</g>` : hastBakBak(id) + benBak(id, P) + hastBakFram(id) + overkroppBak(id, P))
      : hastSida(id) + (tre ? transSida() : '') + sadelSida(id) + (ryt ? bygel3d(P) + `<g class="sb-ryttare-svg">${ryttareSida(id, P, v)}</g>` : ryttareSida(id, P, v));
    return `<div class="sb-scen" data-vy="${vy}"${tre ? ' data-tre' : ''}${ryt ? ' data-ryt3d' : ''}>
      <svg class="sb-svg sb-botten" viewBox="0 0 ${W} ${H}" aria-hidden="true">${defs(id)}
        <rect width="${W}" height="${H}" fill="${u(id, 'bg')}"/><ellipse cx="160" cy="120" rx="170" ry="120" fill="${u(id, 'sken')}"/>
        <ellipse cx="160" cy="${bak ? 286 : 290}" rx="${bak ? 96 : 130}" ry="8" fill="#6b5a44" opacity="${tre ? .16 : 0}"/></svg>
      ${tre ? `<div class="sb-hast3d" data-bild='${JSON.stringify(TRE_D[bak ? 'bak' : 'sida'])}'${spegel ? ' data-spegel' : ''} aria-hidden="true"></div>` : ''}
      <svg class="sb-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"${spegel ? ' data-spegel' : ''}>
        <g class="sb-gang">${konst}</g>
      </svg>
      ${ryt ? `<div class="sb-ryttare3d" data-bild='${JSON.stringify(bak ? { ...RYTB, vinklar: vinklarBak(v), doljFjarr: false } : { ...RYT, vinklar: vinklar(v), doljFjarr: true, doljHand: true })}'${spegel ? ' data-spegel' : ''} aria-hidden="true"></div>` : ''}
      <svg class="sb-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"${spegel ? ' data-spegel' : ''}>
        ${ryt && !bak ? tygel3d(id, P) : ''}${ryt && bak ? bakvalv(id, P) : ''}
        <rect y="236" width="${W}" height="64" fill="${u(id, 'fade')}"/>
        <ellipse cx="160" cy="292" rx="130" ry="7" fill="#6b5a44" opacity=".1"/>
        <g class="sb-matlager"><g class="sb-folj">${lod}${tradar}${neutral}${delar}<g class="sb-leder">${leder}</g></g></g>
        <rect class="sb-skanna" x="0" y="0" width="${W}" height="3"/>
      </svg>
      <div class="sb-etiketter"><div class="sb-folj-html">${etiketter}</div></div>
      <span class="sits-merk">Exempel</span>
    </div>
    <div class="sb-kortrad" data-antal="${lista.length}">${kort}</div>`;
  }

  const monterade = new Set();
  function montera() {
    for (const el of monterade) if (!el.isConnected) { el.__upHast?.forstor(); el.__upKropp?.forstor(); monterade.delete(el); }
    for (const el of document.querySelectorAll('.sb-ryttare3d:not([data-m])')) {
      el.setAttribute('data-m', ''); monterade.add(el);
      try { window.UPKropp.montera(el, { lage: 'motionar', kropp: 'man', tillbehor: 'ryttare', bild: JSON.parse(el.dataset.bild) }); } catch (x) { el.setAttribute('data-kr-utan-3d', ''); }
      const kolla = () => { if (el.hasAttribute('data-kr-utan-3d')) el.closest('.sb-scen')?.setAttribute('data-utan-ryt', ''); };
      kolla(); new MutationObserver(kolla).observe(el, { attributes: true, attributeFilter: ['data-kr-utan-3d'] });
    }
    for (const el of document.querySelectorAll('.sb-hast3d:not([data-m])')) {
      el.setAttribute('data-m', ''); monterade.add(el);
      const h = window.UPHast.montera(el, { bild: JSON.parse(el.dataset.bild), farg: 'brun', trans: true });
      if (el.hasAttribute('data-utan3d')) el.closest('.sb-scen')?.setAttribute('data-utan3d', '');
      h && new MutationObserver(() => { if (el.hasAttribute('data-utan3d')) el.closest('.sb-scen')?.setAttribute('data-utan3d', ''); }).observe(el, { attributes: true, attributeFilter: ['data-utan3d'] });
    }
  }
  if (typeof MutationObserver !== 'undefined') new MutationObserver(() => { if (monterade.size || document.querySelector('.sb-hast3d:not([data-m]), .sb-ryttare3d:not([data-m])')) montera(); })
    .observe(document.documentElement, { childList: true, subtree: true });

  window.UPSits = { scen, _pose: { poseSida, poseBak } };
})();

/* Uperformance × Ridsport – hästgården (canvas 2D, inga beroenden). window.UPGard.montera(el, { hastar, onHast }) → { stoppa, gaTill(i), tillbaka() }
   Användaren 2026-12-04: "en stor hästgård där hästar springer runt och tränar och man ser tränare … fin miljö med stor äng och hästlada
   med en classic ingång och fint ljus i hela bakgrunden som passar den nya färgkombon".
   Lager: himmel + sol + kullar + träd + ladan (förritat), ängen och hagen (förritat), rörligt (moln, strålar, hästar, tränare, pollen),
   staketets främre halva och blommorna (förritat). Lagren förskjuts lite efter pekaren/lutningen (parallax). Ritar bara när scenen syns. */
(() => {
  'use strict';
  if (window.UPGard) return;
  const FARG = {
    fux: ['#d88446', '#a8541f', '#6a2c10', '#7a3412'], brun: ['#9a6238', '#6a3b1b', '#341a0b', '#1e0f07'],
    skimmel: ['#f4f1ea', '#d3cec4', '#9b958b', '#e6e1d8'], svart: ['#57504b', '#2c2724', '#121010', '#0e0c0b'], black: ['#ecc27a', '#c4934b', '#82602c', '#f6e7c6'],
  };
  const KROPP = new Path2D('M-50 -50C-52 -66 -38 -72 -20 -67C0 -62 16 -64 28 -70C40 -80 50 -96 60 -106C63 -110 67 -111 70 -107C80 -100 92 -88 97 -80C99 -76 96 -71 89 -73C81 -76 73 -81 65 -79C57 -71 51 -61 47 -50C45 -40 41 -33 30 -33L-28 -33C-40 -33 -50 -38 -50 -50Z');
  const ORON = new Path2D('M63 -106L61 -118L68 -108ZM67 -107L67 -119L72 -106Z');
  const GANG = { // [takt i varv/s, ben-faser fv fh bv bh, utslag]
    galopp: [2.2, [.40, .52, 0, .12], 1], trav: [1.5, [0, .5, .5, 0], .8], skritt: [.8, [0, .5, .25, .75], .45], sta: [0, [0, 0, 0, 0], 0] };

  function montera(rot, opts = {}) {
    const hastar = opts.hastar || [];
    rot.classList.add('gd');
    rot.innerHTML = '<canvas class="gd-duk" aria-label="Hästgården: hästar som tränar i hagen framför ladan"></canvas>';
    const duk = rot.firstElementChild, g = duk.getContext('2d');
    const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const P = 18; // marginal för parallaxen
    let W = 0, H = 0, dpr = 2, bak, mark, fram, geo;
    const lager = () => { const c = document.createElement('canvas'); c.width = Math.round((W + P * 2) * dpr); c.height = Math.round((H + P * 2) * dpr); const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, P * dpr, P * dpr); return [c, x]; };

    // ---- världen: hagens oval och var allt står ----
    function berakna() {
      const hor = H * .5; // gården ligger långt bort (omgång 7, användaren: 'den ska inte vara i fokus'): mindre lada, hage och figurer, mer himmel och äng
      geo = { hor, cx: W * .58, cy: H * .655, rx: W * .21, ry: H * .06, sx: W * (opts.sol ? opts.sol[0] : .8), sy: opts.sol ? H * opts.sol[1] : hor - Math.min(H * .2, 52), // opts.sol = [x, y] som andel av duken
        lada: { x: W * .05, b: W * .26, y: hor + H * .025 } };
      const { cx, cy, rx, ry } = geo;
      geo.bana = { yf: cy - ry * 1.15, yn: cy + ry * 1.28, wf: rx * 1.02, wn: rx * 1.2 }; // ridbanans bortre/närmre kant och halva bredder
      geo.lo = [cx - rx * .5, cy + ry * .08]; // longeringsvolten
      geo.lada.dorr = geo.lada.x + geo.lada.b * .66; // stallängans öppna port
      geo.skala = (y) => .13 + (y - (geo.cy - geo.ry)) / (geo.ry * 2) * .05; // längre bort = mindre
    }

    // ---- förritade lager ----
    function byggLager() {
      berakna();
      let x; [bak, x] = lager(); ritaHimmel(x); ritaKullar(x); ritaLadan(x); ritaTrad(x, true);
      [mark, x] = lager(); ritaAng(x); ritaHagen(x); ritaStaket(x, false);
      [fram, x] = lager(); ritaStaket(x, true); ritaForgrund(x);
    }
    function ritaHimmel(x) {
      const { hor, sx, sy } = geo;
      const gr = x.createLinearGradient(0, -P, 0, hor + 10);
      gr.addColorStop(0, '#b9a3bd'); gr.addColorStop(.38, '#dcbcc0'); gr.addColorStop(.72, '#f2cba8'); gr.addColorStop(1, '#f7dbb2');
      x.fillStyle = gr; x.fillRect(-P, -P, W + P * 2, hor + P + 12);
      const sol = x.createRadialGradient(sx, sy, 4, sx, sy, Math.min(W, H) * .62);
      sol.addColorStop(0, 'rgba(255,238,206,.5)'); sol.addColorStop(.14, 'rgba(255,226,196,.26)'); sol.addColorStop(.45, 'rgba(255,205,190,.1)'); sol.addColorStop(1, 'rgba(255,190,200,0)');
      x.fillStyle = sol; x.fillRect(-P, -P, W + P * 2, hor + P + 12);
    }
    const kulle = (x, y0, amp, f, fas, farg) => {
      x.fillStyle = farg; x.beginPath(); x.moveTo(-P, H + P);
      for (let i = -P; i <= W + P; i += 6) x.lineTo(i, y0 - amp * (Math.sin(i * f + fas) * .6 + Math.sin(i * f * 2.3 + fas * 2) * .4 + 1) / 2);
      x.lineTo(W + P, H + P); x.fill();
    };
    function ritaKullar(x) {
      const { hor } = geo;
      kulle(x, hor - 10, 52, .009, 1.2, 'rgba(188,182,226,.42)');
      kulle(x, hor - 2, 38, .014, 4, 'rgba(164,194,214,.5)');
      // dis över de bortre kullarna
      const dis = x.createLinearGradient(0, hor - 60, 0, hor + 14); dis.addColorStop(0, 'rgba(250,224,196,0)'); dis.addColorStop(1, 'rgba(250,224,196,.55)');
      x.fillStyle = dis; x.fillRect(-P, hor - 60, W + P * 2, 74);
      // trädrand längs horisonten (blågrön, dimmig)
      let fr = 11; const sl = () => (fr = (fr * 16807) % 2147483647) / 2147483647;
      for (let i = -P; i < W + P; i += 5 + sl() * 4) { const rr = 3.5 + sl() * 4.5, yy = hor + 8 - sl() * 3;
        if (i > geo.lada.x - 6 && i < geo.lada.x + geo.lada.b * 1.3 + 6) continue;
        x.fillStyle = sl() > .5 ? 'rgba(104,152,130,.55)' : 'rgba(122,168,142,.5)'; x.beginPath(); x.arc(i, yy - rr * .6, rr, 0, 7); x.fill(); }
      const gr = x.createLinearGradient(0, hor - 30, 0, hor + 20); gr.addColorStop(0, '#b3c98e'); gr.addColorStop(1, '#9bb978');
      kulle(x, hor + 12, 24, .02, 2.2, gr);
    }
    // ett lövträd med stam, grenar och krona i tre toner (ljus från solen uppe till höger); typ 1 = rundare, 2 = pelarpoppel
    function tradSprite(r, typ) {
      const c = document.createElement('canvas'), bw = r * 3.4, bh = r * 4.2; c.width = Math.round(bw * dpr); c.height = Math.round(bh * dpr);
      const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(bw / 2, bh - 2);
      const st = x.createLinearGradient(-r * .1, 0, r * .1, 0); st.addColorStop(0, '#5a3f2e'); st.addColorStop(1, '#8a664c');
      x.fillStyle = st; x.beginPath(); x.moveTo(-r * .12, 0); x.quadraticCurveTo(-r * .06, -r * .6, -r * .05, -r * 1.2); x.lineTo(r * .05, -r * 1.2); x.quadraticCurveTo(r * .06, -r * .6, r * .12, 0); x.fill();
      let fr = Math.round(r * 97); const sl = () => (fr = (fr * 16807) % 2147483647) / 2147483647;
      const klot = typ === 2 ? Array.from({ length: 11 }, (_, i) => [(sl() - .5) * .7, -1.1 - i * .2, .42 + sl() * .12]) :
        Array.from({ length: 14 }, () => { const a = sl() * Math.PI * 2, d = Math.sqrt(sl()) * .75; return [Math.cos(a) * d * 1.1, -1.75 + Math.sin(a) * d * .75, .42 + sl() * .3]; });
      klot.sort((a, b) => a[1] - b[1]);
      for (const [lag, farg, dx, dy] of [[0, '#2f6e4c', .06, .08], [1, '#4c9963', 0, 0], [2, '#86c77a', -.1, -.12]]) {
        for (const [a, b, k] of klot) { const rr = k * r * (lag === 2 ? .55 : lag === 1 ? .85 : 1); x.fillStyle = farg;
          x.beginPath(); x.arc((a + dx + (lag === 2 ? .12 : 0)) * r, (b + dy - (lag === 2 ? .1 : 0)) * r, rr, 0, 7); x.fill(); }
      }
      const gl = x.createRadialGradient(r * .5, -r * 2.2, 1, r * .2, -r * 1.7, r * 1.6); gl.addColorStop(0, 'rgba(255,240,200,.35)'); gl.addColorStop(1, 'rgba(255,240,200,0)');
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = gl; x.fillRect(-bw / 2, -bh, bw, bh);
      return { c, bw, bh };
    }
    function byggTrad() {
      const { hor } = geo;
      tradLista = [[.55, 8, 10, 1], [.615, 10, 13, 1], [.66, 6, 7, 2], [.405, 4, 7, 2], [.43, 5, 8, 1], [.9, 9, 12, 1], [.965, 12, 17, 1], [.012, 9, 9, 2]]
        .map(([fx, dy, rr, typ], i) => ({ x: W * fx, y: hor + dy, s: tradSprite(rr, typ), r: rr, f: i * 1.7 }));
    }
    function ritaTradLevande(t) {
      for (const tr of tradLista) {
        g.save(); g.translate(tr.x + 2, tr.y + 1); g.fillStyle = 'rgba(40,70,60,.16)'; g.beginPath(); g.ellipse(tr.r * .5, 0, tr.r * 1.1, tr.r * .22, 0, 0, 7); g.fill(); g.restore();
        const vaj = Math.sin(t * .9 + tr.f) * .025 + Math.sin(t * 2.1 + tr.f) * .008;
        g.save(); g.translate(tr.x, tr.y); g.transform(1, 0, vaj, 1, 0, 0); g.drawImage(tr.s.c, -tr.s.bw / 2, -tr.s.bh + 2, tr.s.bw, tr.s.bh); g.restore();
      }
    }
    function ritaTrad(x) {
      const { hor } = geo;

      // runda höbalar vid ladan
      for (const [bx, r] of [[W * .5, 9], [W * .535, 8], [W * .517, 7.5]]) {
        const by = hor + 18 + (r === 7.5 ? -10 : 0);
        x.fillStyle = 'rgba(60,40,30,.15)'; x.beginPath(); x.ellipse(bx + 3, by + r, r * 1.2, r * .3, 0, 0, 7); x.fill();
        const hb = x.createRadialGradient(bx - r * .3, by - r * .3, 1, bx, by, r); hb.addColorStop(0, '#ffe5a6'); hb.addColorStop(1, '#d9a54d');
        x.fillStyle = hb; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
        x.strokeStyle = 'rgba(150,100,40,.5)'; x.lineWidth = .8; x.beginPath(); x.arc(bx, by, r * .55, 0, 7); x.stroke(); x.beginPath(); x.arc(bx, by, r * .25, 0, 7); x.stroke();
      }
    }
    // den klassiska ladan: röd med vita knutar, mansardtak, kupol med vindflöjel, öppna skjutdörrar med X och varmt ljus inifrån
    // Träningsanläggningen (användaren: "bygg om ladan och hästgården så den passar en hästsport-träningsgård, behåll bakgrunden"):
    // ridhus med takljus bakom, vit stallänga med gröna stalldörrar (hästar tittar ut), kupol med hästflöjel, flaggor.
    function ritaLadan(x) {
      const { x: lx, b, y } = geo.lada, VIT = '#f6f3ec', GRON = '#2f5d4a', TAK = '#4e5a62', TRA = '#3e3a36';
      x.fillStyle = 'rgba(60,50,60,.2)'; x.beginPath(); x.ellipse(lx + b * .55, y + 3, b * .66, 7, 0, 0, 7); x.fill();
      // ridhuset (bakom): lång vägg, låg sadeltakskupa med ljusband och fönsterrad
      const rx0 = lx - b * .04, rb = b * .78, rh = b * .3, ry0 = y - b * .06, rtopp = ry0 - rh, rt = b * .2;
      const rg = x.createLinearGradient(rx0, 0, rx0 + rb, 0); rg.addColorStop(0, '#d9d5cc'); rg.addColorStop(1, '#ece8df');
      x.fillStyle = rg; x.fillRect(rx0, rtopp, rb, rh);
      x.strokeStyle = 'rgba(80,80,90,.12)'; x.lineWidth = .8; for (let i = rx0 + 4; i < rx0 + rb; i += 4) { x.beginPath(); x.moveTo(i, rtopp + rh * .38); x.lineTo(i, ry0); x.stroke(); }
      x.fillStyle = '#c9c4ba'; x.fillRect(rx0, ry0 - rh * .1, rb, rh * .1); // sockel
      // fönsterbandet högt upp (varmt ljus inifrån)
      const fb = x.createLinearGradient(0, rtopp + rh * .1, 0, rtopp + rh * .32); fb.addColorStop(0, '#fff1cf'); fb.addColorStop(1, '#f1c48a');
      x.fillStyle = fb; x.fillRect(rx0 + 4, rtopp + rh * .1, rb - 8, rh * .22);
      x.strokeStyle = TRA; x.lineWidth = .9; for (let i = rx0 + 4; i <= rx0 + rb - 4; i += rb / 12) { x.beginPath(); x.moveTo(i, rtopp + rh * .1); x.lineTo(i, rtopp + rh * .32); x.stroke(); }
      // taket: flackt sadeltak sett från långsidan + takljus
      x.fillStyle = TAK; x.beginPath(); x.moveTo(rx0 - 5, rtopp + 1); x.lineTo(rx0 + b * .05, rtopp - rt); x.lineTo(rx0 + rb - b * .05, rtopp - rt); x.lineTo(rx0 + rb + 5, rtopp + 1); x.fill();
      x.save(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = rx0; i < rx0 + rb; i += 3.4) { x.beginPath(); x.moveTo(i, rtopp - rt); x.lineTo(i - 3, rtopp + 2); x.stroke(); }
      const tl = x.createLinearGradient(0, rtopp - rt, 0, rtopp); tl.addColorStop(0, 'rgba(255,230,205,.28)'); tl.addColorStop(1, 'rgba(255,230,205,0)'); x.fillStyle = tl; x.fillRect(rx0 - 6, rtopp - rt, rb + 12, rt); x.restore();
      x.fillStyle = 'rgba(220,236,244,.75)'; x.fillRect(rx0 + b * .09, rtopp - rt * .78, rb - b * .18, rt * .18); // takljuset
      x.strokeStyle = VIT; x.lineWidth = 1.6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(rx0 - 5, rtopp + 1); x.lineTo(rx0 + b * .05, rtopp - rt); x.lineTo(rx0 + rb - b * .05, rtopp - rt); x.lineTo(rx0 + rb + 5, rtopp + 1); x.stroke();
      // stallängan (framför, till höger): vit med mörk list, valmat tak med ventilationskupor
      const sx0 = lx + b * .3, sb = b * .78, sh = b * .2, stopp = y - sh, st = b * .13;
      x.fillStyle = 'rgba(60,50,60,.18)'; x.fillRect(sx0 + 2, y - 1, sb, 3);
      const sg = x.createLinearGradient(sx0, 0, sx0 + sb, 0); sg.addColorStop(0, '#ebe6dc'); sg.addColorStop(.5, VIT); sg.addColorStop(1, '#fffdf8');
      x.fillStyle = sg; x.fillRect(sx0, stopp, sb, sh);
      x.fillStyle = TRA; x.fillRect(sx0, y - 2.2, sb, 2.2); x.fillRect(sx0 - 1, stopp, 2.4, sh); x.fillRect(sx0 + sb - 1.4, stopp, 2.4, sh);
      x.fillStyle = TAK; x.beginPath(); x.moveTo(sx0 - 6, stopp + 1.5); x.lineTo(sx0 + st * .9, stopp - st); x.lineTo(sx0 + sb - st * .9, stopp - st); x.lineTo(sx0 + sb + 6, stopp + 1.5); x.fill();
      x.save(); x.clip(); const sl2 = x.createLinearGradient(sx0, 0, sx0 + sb, 0); sl2.addColorStop(0, 'rgba(255,225,200,0)'); sl2.addColorStop(1, 'rgba(255,225,200,.3)'); x.fillStyle = sl2; x.fillRect(sx0 - 6, stopp - st, sb + 12, st + 2); x.restore();
      x.strokeStyle = VIT; x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx0 - 6, stopp + 1.5); x.lineTo(sx0 + st * .9, stopp - st); x.lineTo(sx0 + sb - st * .9, stopp - st); x.lineTo(sx0 + sb + 6, stopp + 1.5); x.stroke();
      for (const k of [.3, .7]) { const vx = sx0 + sb * k; x.fillStyle = TAK; x.fillRect(vx - 3, stopp - st - 3.5, 6, 3.5); x.fillStyle = VIT; x.fillRect(vx - 4, stopp - st - 4.6, 8, 1.4); }
      // kupolen mitt på stallängan med hästflöjel
      const km = sx0 + sb * .5, kt = stopp - st; x.fillStyle = VIT; x.fillRect(km - 4.5, kt - 7, 9, 7); x.fillStyle = GRON; x.fillRect(km - 3, kt - 5.6, 6, 3.6);
      x.fillStyle = TAK; x.beginPath(); x.moveTo(km - 6, kt - 6.6); x.lineTo(km, kt - 11.5); x.lineTo(km + 6, kt - 6.6); x.fill();
      x.strokeStyle = TRA; x.lineWidth = 1; x.beginPath(); x.moveTo(km, kt - 11.5); x.lineTo(km, kt - 17); x.stroke();
      x.save(); x.translate(km, kt - 17.2); x.scale(.06, .06); x.fillStyle = TRA; x.fill(KROPP); x.restore();
      // stalldörrar (delade): övre halvan öppen – mörk box, ibland en häst som tittar ut; nedre halvan grön med vitt kryss
      const dorrar = 5, dw = sb / (dorrar + 1.6), dh = sh * .72, d0 = sx0 + (sb - dorrar * dw - (dorrar - 1) * dw * .38) / 2, port = geo.lada.dorr;
      const huvud = ['#7a4426', '#2e2016', '#c9c2b6'];
      for (let i = 0; i < dorrar; i++) {
        const ex = d0 + i * dw * 1.38, ey = y - dh - 2.2; if (Math.abs(ex + dw / 2 - port) < dw * .9) continue; // porten står där
        x.fillStyle = '#2a2420'; x.fillRect(ex, ey, dw, dh * .48);
        if (i % 2 === 0) { const hc = huvud[(i / 2) % 3]; x.fillStyle = hc; x.beginPath(); x.ellipse(ex + dw * .5, ey + dh * .3, dw * .2, dh * .17, -.5, 0, 7); x.fill(); x.fillRect(ex + dw * .36, ey + dh * .3, dw * .28, dh * .2);
          x.beginPath(); x.moveTo(ex + dw * .38, ey + dh * .18); x.lineTo(ex + dw * .43, ey + dh * .06); x.lineTo(ex + dw * .5, ey + dh * .17); x.fill(); }
        x.fillStyle = GRON; x.fillRect(ex, ey + dh * .5, dw, dh * .5); x.strokeStyle = VIT; x.lineWidth = .9; x.strokeRect(ex, ey + dh * .5, dw, dh * .5);
        x.beginPath(); x.moveTo(ex, ey + dh * .5); x.lineTo(ex + dw, ey + dh); x.moveTo(ex + dw, ey + dh * .5); x.lineTo(ex, ey + dh); x.stroke();
        x.strokeStyle = VIT; x.lineWidth = 1; x.strokeRect(ex, ey, dw, dh);
      }
      // porten (öppen, varmt ljus från stallgången)
      const pw = dw * 1.5, ph = sh * .86, pdx = port - pw / 2, pdy = y - ph - 2.2;
      const inne = x.createLinearGradient(0, pdy, 0, y); inne.addColorStop(0, '#ffe2a8'); inne.addColorStop(.6, '#e59a5a'); inne.addColorStop(1, '#5a2c22');
      x.fillStyle = inne; x.fillRect(pdx, pdy, pw, ph); x.strokeStyle = 'rgba(80,30,30,.3)'; x.lineWidth = .6;
      for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(port, pdy + ph * .45); x.lineTo(pdx + pw * i / 3, y - 2); x.stroke(); }
      x.strokeStyle = VIT; x.lineWidth = 1.8; x.strokeRect(pdx, pdy, pw, ph);
      x.fillStyle = GRON; x.fillRect(pdx - pw * .55, pdy, pw * .5, ph); x.strokeStyle = VIT; x.lineWidth = 1; x.strokeRect(pdx - pw * .55, pdy, pw * .5, ph);
      // lyktor vid porten (glöden ritas levande)
      geo.lyktor = [[pdx - pw * .7, pdy + ph * .25], [pdx + pw + 3, pdy + ph * .25]];
      for (const [a, c] of geo.lyktor) { x.fillStyle = TRA; x.fillRect(a - 2, c - 3.5, 4, 7); x.fillStyle = '#ffd98a'; x.fillRect(a - 1.2, c - 2.2, 2.4, 4.4); }
      // flaggstänger till höger om stallängan
      for (const [fx, fc] of [[sx0 + sb + b * .07, GRON], [sx0 + sb + b * .13, '#f6f3ec'], [sx0 + sb + b * .19, '#e0b45a']]) {
        x.strokeStyle = '#d9d5cc'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(fx, y); x.lineTo(fx, y - b * .36); x.stroke();
        x.fillStyle = fc; x.beginPath(); x.moveTo(fx, y - b * .36); x.lineTo(fx + 9, y - b * .36 + 2.6); x.lineTo(fx, y - b * .36 + 5.2); x.fill();
        x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = .5; x.stroke();
      }
      // häck framför anläggningen
      x.fillStyle = '#5d8a4c'; for (let i = 0; i < 18; i++) { const hx = lx + b * .02 + i * b * .062; if (Math.abs(hx - port) < pw) continue; x.beginPath(); x.ellipse(hx, y + 1, b * .04, 3.2, 0, 0, 7); x.fill(); }
    }
    function ritaAng(x) {
      const { hor } = geo;
      const gr = x.createLinearGradient(0, hor, 0, H + P); gr.addColorStop(0, '#bdcf8c'); gr.addColorStop(.5, '#93b96a'); gr.addColorStop(1, '#6e9d52');
      x.fillStyle = gr; x.fillRect(-P, hor + 14, W + P * 2, H - hor + P);
      // klippta ränder
      x.save(); x.globalAlpha = .07; x.fillStyle = '#fff';
      for (let i = -3; i < 9; i++) { x.beginPath(); x.moveTo(W * .5 + i * 30, hor + 14); x.lineTo(W * .5 + i * 120 + 60, H + P); x.lineTo(W * .5 + i * 120, H + P); x.lineTo(W * .5 + i * 30 - 15, hor + 14); x.fill(); i++; }
      x.restore();
      // solens ljus över ängen
      const sl = x.createRadialGradient(geo.sx, hor + 20, 4, geo.sx, hor + 20, W * .7); sl.addColorStop(0, 'rgba(255,236,190,.55)'); sl.addColorStop(1, 'rgba(255,236,190,0)');
      x.fillStyle = sl; x.fillRect(-P, hor, W + P * 2, H);
      // grusplanen framför stallängan och en kort grusväg till grinden på ridbanans vänstra kortsida
      // (användaren: "placera vägen någon annanstans, framför hästgården så det är närmare, mer realistiskt")
      const { x: lx, b, y } = geo.lada, m0 = geo.lada.dorr, [gx, gy] = banaPt(-1, .3);
      let fg = 3; const rn = () => (fg = (fg * 16807) % 2147483647) / 2147483647;
      const grus = (form, ljus) => { x.fillStyle = ljus; form(); x.fill(); x.save(); form(); x.clip();
        for (let i = 0; i < 240; i++) { x.fillStyle = rn() > .5 ? 'rgba(150,120,85,.22)' : 'rgba(255,252,244,.5)'; x.fillRect(lx - 10 + rn() * (gx - lx + 30), y - 2 + rn() * (gy - y + 14), .9, .9); }
        x.restore(); x.strokeStyle = 'rgba(150,120,80,.3)'; x.lineWidth = .8; form(); x.stroke(); };
      // planen: ett trapets i perspektiv framför stallängan (smalare bort, bredare nära)
      const p0 = lx + b * .26, p1 = lx + b * 1.12, py0 = y + .5, py1 = y + H * .024;
      const plan = () => { x.beginPath(); x.moveTo(p0 + 3, py0); x.lineTo(p1 - 3, py0); x.quadraticCurveTo(p1 + 4, py1 * .5 + py0 * .5, p1 + 2, py1); x.lineTo(p0 - 6, py1); x.quadraticCurveTo(p0 - 4, py0 + 2, p0 + 3, py0); x.closePath(); };
      x.fillStyle = 'rgba(60,80,40,.12)'; x.save(); x.translate(0, 2); plan(); x.fill(); x.restore();
      grus(plan, '#eadabf');
      // vägen: ett band längs en kurva som blir bredare närmare betraktaren
      // mjuk kurva utan knyck (användaren: "ser buggat ut"): rakt ut från dörren, sedan en lugn båge in mot grinden – kontrollpunkterna följer
      // riktningen så att bandet aldrig viker tillbaka över sig själv, oavsett om grinden ligger till vänster eller höger om dörren
      const a0 = [m0, py1 - 1], a1 = [gx - 2, gy], c1 = [a0[0], a0[1] + (a1[1] - a0[1]) * .55], c2 = [a1[0] + (a0[0] - a1[0]) * .45, a1[1]];
      const pt = (t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * a0[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * a1[k]); };
      const N = 28, vanster = [], hoger = [];
      for (let i = 0; i <= N; i++) { const t = i / N, [px, py] = pt(t), [qx, qy] = pt(Math.min(1, t + .01)), [ox, oy] = pt(Math.max(0, t - .01));
        let nx = -(qy - oy), ny = qx - ox; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = 4.5 + t * 4.5;
        vanster.push([px + nx * w, py + ny * w]); hoger.push([px - nx * w, py - ny * w]); }
      const band = () => { x.beginPath(); vanster.forEach(([a, c], i) => i ? x.lineTo(a, c) : x.moveTo(a, c)); hoger.slice().reverse().forEach(([a, c]) => x.lineTo(a, c)); x.closePath(); };
      x.fillStyle = 'rgba(60,80,40,.14)'; x.save(); x.translate(1, 1.5); band(); x.fill(); x.restore();
      grus(band, '#ecdcc0');
      // inga hjulspår eller kantlinjer (användaren: "ser buggat ut") – bara en mjuk kant mot gräset
      x.save(); x.globalAlpha = .35; x.strokeStyle = "#d8c49e"; x.lineWidth = 1.4; x.lineJoin = "round"; band(); x.stroke(); x.restore();
      // ljuset från ladans öppna dörr faller ut på marken
      const dl = x.createRadialGradient(m0, y + 4, 1, m0, y + 4, b * .5); dl.addColorStop(0, 'rgba(255,214,150,.55)'); dl.addColorStop(1, 'rgba(255,214,150,0)');
      x.fillStyle = dl; x.beginPath(); x.ellipse(m0, y + 6, b * .5, b * .14, 0, 0, 7); x.fill();
      // mjuk toning mot nederkanten (texten står där)
      const ned = x.createLinearGradient(0, H * .66, 0, H + P); ned.addColorStop(0, 'rgba(190,200,140,0)'); ned.addColorStop(1, 'rgba(240,226,200,.7)');
      x.fillStyle = ned; x.fillRect(-P, H * .66, W + P * 2, H * .34 + P);
    }
    // ridbanan 20 × 40 i perspektiv: sand med harvspår, dressyrbokstäver, hinder i mitten, longeringsvolt i vänstra änden
    const banaPt = (u, v) => { const { yf, yn, wf, wn } = geo.bana, y = yf + (yn - yf) * v, w = wf + (wn - wf) * v; return [geo.cx + u * w, y]; }; // u −1..1, v 0 (bort)..1 (nära)
    function ritaHagen(x) {
      const B = geo.bana, h = [banaPt(-1, 0), banaPt(1, 0), banaPt(1, 1), banaPt(-1, 1)], form = () => { x.beginPath(); h.forEach(([a, c], i) => i ? x.lineTo(a, c) : x.moveTo(a, c)); x.closePath(); };
      x.fillStyle = 'rgba(40,70,40,.16)'; x.save(); x.translate(3, 4); form(); x.fill(); x.restore();
      const s = x.createLinearGradient(0, B.yf, 0, B.yn); s.addColorStop(0, '#ead2ae'); s.addColorStop(1, '#f6e3c4'); x.fillStyle = s; form(); x.fill();
      x.save(); form(); x.clip();
      x.strokeStyle = 'rgba(170,125,75,.18)'; x.lineWidth = .8; for (let v = .06; v < 1; v += .07) { const [a0, c0] = banaPt(-1, v), [a1, c1] = banaPt(1, v); x.beginPath(); x.moveTo(a0, c0); x.lineTo(a1, c1); x.stroke(); }
      // hovspåret längs staketet
      x.strokeStyle = 'rgba(150,105,60,.22)'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 64; k++) { const a = k / 64 * Math.PI * 2, [px, py] = spar(a, geo.cx, geo.cy, geo.rx * .86, geo.ry * .9); k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      const lj = x.createRadialGradient(geo.sx, B.yf, 4, geo.sx, B.yf, geo.rx * 1.6); lj.addColorStop(0, 'rgba(255,240,210,.35)'); lj.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = lj; x.fillRect(geo.cx - geo.rx * 1.4, B.yf, geo.rx * 2.8, B.yn - B.yf);
      x.restore();
      // longeringsvolten
      const [lox, loy] = geo.lo; x.strokeStyle = 'rgba(160,115,65,.38)'; x.lineWidth = 1.8; x.beginPath(); x.ellipse(lox, loy, geo.rx * .3, geo.ry * .36, 0, 0, 7); x.stroke();
      // hinder i högra halvan: vertikal (röd/vit) och oxer (grön/vit), med stöd och blomlådor
      for (const [u, v, f, oxer] of [[.06, .34, '#c4553f', false], [.42, .62, '#2f7a5c', true], [.66, .3, '#3f6fb0', false]]) {
        const [hx, hy] = banaPt(u, v), k = geo.skala(hy) * 2.2, bw = 34 * k;
        for (const dz of oxer ? [-4 * k, 3 * k] : [0]) {
          const yy = hy + dz; x.fillStyle = '#fff'; x.fillRect(hx - bw / 2 - 2.4 * k, yy - 34 * k, 3.2 * k, 34 * k); x.fillRect(hx + bw / 2 - .8 * k, yy - 34 * k, 3.2 * k, 34 * k);
          x.fillStyle = f; x.fillRect(hx - bw / 2 - 2.4 * k, yy - 34 * k, 3.2 * k, 6 * k); x.fillRect(hx + bw / 2 - .8 * k, yy - 34 * k, 3.2 * k, 6 * k);
          for (const ph of [26, 16]) for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#fff' : f; x.fillRect(hx - bw / 2 + i * bw / 6, yy - ph * k, bw / 6 + .3, 3 * k); }
        }
        x.fillStyle = '#5d8a4c'; x.fillRect(hx - bw / 2, hy - 3 * k, bw, 3 * k); for (let i = 0; i < 6; i++) { x.fillStyle = ['#fff', '#e6ad55', '#e3a47a'][i % 3]; x.beginPath(); x.arc(hx - bw / 2 + (i + .5) * bw / 6, hy - 3.4 * k, 1.3 * k + .4, 0, 7); x.fill(); }
      }
    }
    // dressyrbokstäverna (A K E H C M B F) på små vita skyltar utanför staketet
    function bokstaver(x, framre) {
      const L = [['C', 0, 0], ['M', .78, 0], ['H', -.78, 0], ['B', 1.07, .5], ['E', -1.07, .5], ['F', .78, 1], ['K', -.78, 1], ['A', 0, 1]];
      for (const [t, u, v] of L) { if ((v === 1) !== framre) continue;
        const [bx, by0] = banaPt(Math.max(-1, Math.min(1, u)) * (Math.abs(u) > 1 ? 1.05 : 1), v), by = by0 + (v === 1 ? 6 : v === 0 ? -3 : 0), k = geo.skala(by) * 1.2, w = 9 * k + 3;
        x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(bx - w / 2 + 1, by - w * 1.1 + 1, w, w); x.fillStyle = '#fff'; x.fillRect(bx - w / 2, by - w * 1.1, w, w);
        x.fillStyle = '#183653'; x.font = `700 ${Math.max(5, w * .72)}px -apple-system, Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, bx, by - w * .58); }
    }
    // vitt trästaket runt ridbanan: bortre långsidan och kortsidorna bakom hästarna, närmre långsidan framför (med grind mot vägen)
    function ritaStaket(x, framre) {
      const sida = (u0, v0, u1, v1, n, grind) => {
        for (let i = 0; i < n; i++) {
          const a = i / n, b2 = (i + 1) / n; if (grind && a >= grind[0] && a < grind[1]) continue;
          const [x0, y0] = banaPt(u0 + (u1 - u0) * a, v0 + (v1 - v0) * a), [x1, y1] = banaPt(u0 + (u1 - u0) * b2, v0 + (v1 - v0) * b2), k0 = geo.skala(y0) * 1.25, k1 = geo.skala(y1) * 1.25;
          for (const h of [28, 15]) { x.strokeStyle = '#fffdf8'; x.lineWidth = 2.4 * k0; x.beginPath(); x.moveTo(x0, y0 - h * k0); x.lineTo(x1, y1 - h * k1); x.stroke();
            x.strokeStyle = 'rgba(190,170,160,.55)'; x.lineWidth = .7 * k0; x.beginPath(); x.moveTo(x0, y0 - h * k0 + 1.3 * k0); x.lineTo(x1, y1 - h * k1 + 1.3 * k1); x.stroke(); }
          x.fillStyle = '#fffdf8'; x.fillRect(x0 - 1.7 * k0, y0 - 33 * k0, 3.4 * k0, 33 * k0); x.fillStyle = 'rgba(160,140,140,.45)'; x.fillRect(x0 + .5 * k0, y0 - 33 * k0, 1.1 * k0, 33 * k0);
          if (i === n - 1) { x.fillStyle = '#fffdf8'; x.fillRect(x1 - 1.7 * k1, y1 - 33 * k1, 3.4 * k1, 33 * k1); }
        }
      };
      if (!framre) { sida(-1, 0, 1, 0, 14); sida(-1, 0, -1, 1, 10, [.2, .4]); sida(1, 0, 1, 1, 6); bokstaver(x, false); }
      else { sida(-1, 1, 1, 1, 16); bokstaver(x, true); }
    }
    function ritaForgrund(x) {
      // tuvor och blommor längst fram
      let fro = 7;
      const sl = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 160; i++) {
        const fx = sl() * (W + P * 2) - P, fy = H * .8 + sl() * (H * .22 + P);
        sl(); sl(); sl();
        if (sl() > .7) { x.fillStyle = ['#e3a47a', '#fff', '#ffcf4a', '#c7bfe6', '#a8d4c8'][Math.floor(sl() * 5)]; x.beginPath(); x.arc(fx + 3, fy - 12 - sl() * 4, 1.8 + sl() * 1.4, 0, 7); x.fill(); }
      }
    }

    // hästarnas spår längs staketet: avrundad rektangel
    const spar = (a, ox, oy, rX, rY) => { const c = Math.cos(a), s = Math.sin(a), f = (q) => Math.sign(q) * Math.pow(Math.abs(q), .42); return [ox + f(c) * rX, oy + f(s) * rY]; };
    // ---- det som rör sig ----
    const figurer = [];
    function byggFigurer() {
      figurer.length = 0;
      const typer = [['longe', 'trav'], ['bana', 'galopp', true], ['bana', 'galopp'], ['bana', 'trav'], ['bete', 'skritt'], ['bete', 'sta']];
      hastar.slice(0, 6).forEach((h, i) => {
        const [typ, gang, ryttare] = typer[i] || ['bete', 'sta'];
        figurer.push({ h, i, typ, gang, ryttare: !!ryttare, a: [0, 2.2, 4.1, 5.4, 0, 0][i], fart: { longe: .9, bana: [0, .42, .5, .32][i] || .4 }[typ] || 0,
          bx: [0, 0, 0, 0, W * .4, W * .93][i], by: [0, 0, 0, 0, H * .585, H * .565][i], dir: i % 2 ? -1 : 1, fas: i * .37, x: 0, y: 0, s: .3, ruta: null });
      });
    }
    function lage(f, dt, t) {
      const { cx, cy, rx, ry } = geo;
      if (f.typ === 'bana' || f.typ === 'longe') {
        const lo = f.typ === 'longe', rX = lo ? rx * .3 : rx * .86, rY = lo ? ry * .36 : ry * .9, ox = lo ? geo.lo[0] : cx, oy = lo ? geo.lo[1] : cy;
        f.a += f.fart * dt * (rx / rX) * .16 * (lo ? 2.6 : 1);
        const fx = f.x; [f.x, f.y] = lo ? [ox + Math.cos(f.a) * rX, oy + Math.sin(f.a) * rY] : spar(f.a, ox, oy, rX, rY);
        if (lo) { f.dir = -Math.sin(f.a) >= 0 ? 1 : -1; f.vx = -Math.sin(f.a); } // riktning i sidled: mjuk vändning när hästen rundar kortsidan
        else if (dt) { const d = (f.x - fx) / Math.max(dt, .001) / (rx * .5); f.vx = Math.max(-1, Math.min(1, d)); f.dir = f.vx >= 0 ? 1 : -1; }
        else { f.vx = -Math.sin(f.a); f.dir = f.vx >= 0 ? 1 : -1; }
      } else if (f.gang === 'skritt') {
        f.x = f.bx + Math.sin(t * .12) * W * .04; f.y = f.by; f.dir = Math.cos(t * .12) >= 0 ? 1 : -1; f.vx = Math.cos(t * .12) * 3;
      } else { f.x = f.bx; f.y = f.by; f.dir = -1; }
      f.s = f.typ === 'bete' ? .1 + (f.y - H * .55) / H * .4 : geo.skala(f.y);
      // damm från hovarna i galopp och trav
      if (dt && f.gang !== 'sta' && f.typ !== 'bete' && Math.random() < dt * (f.gang === 'galopp' ? 14 : 6))
        damm.push({ x: f.x - f.dir * 30 * f.s, y: f.y, vx: -f.dir * (6 + Math.random() * 6), r: 1.5 + Math.random() * 2, liv: 0, max: .9 + Math.random() * .6 });
      f.fas += dt * GANG[f.gang][0];
      const mal = f.vx === undefined ? f.dir : Math.max(-1, Math.min(1, f.vx * 2.2));
      f.vand = f.vand === undefined ? mal : f.vand + (mal - f.vand) * Math.min(1, dt * 6);
    }
    function ritaBen(x0, y0, t, fram, morkt, amp, f) {
      let a1, a2, a3;
      if (amp === 0) { a1 = fram ? .04 : -.04; a2 = 0; a3 = 0; }
      else if (t < .45) { const s = t / .45; a1 = (fram ? -.45 + s * .9 : -.3 + s * .8) * amp; a2 = 0; a3 = -.1 * amp; }
      else { const s = (t - .45) / .55, b = Math.sin(s * Math.PI); a1 = (fram ? .45 - s * .9 - b * .25 : .5 - s * .8) * amp; a2 = (fram ? b * 1.7 : -b * 1.3) * amp; a3 = (fram ? b * .6 : -b * .3) * amp; }
      g.save(); g.translate(x0, y0); g.rotate(a1);
      g.fillStyle = morkt ? f[2] : f[1]; g.beginPath(); g.moveTo(-7, -4); g.quadraticCurveTo(-8, 14, -4, 26); g.lineTo(4, 26); g.quadraticCurveTo(8, 10, 7, -4); g.fill();
      g.translate(0, 25); g.rotate(a2); g.fillStyle = morkt ? f[2] : f[1]; g.beginPath(); g.roundRect(-3.2, -2, 6.4, 24, 3); g.fill();
      g.translate(0, 21); g.rotate(a3); g.fillStyle = '#2a1f1c'; g.beginPath(); g.moveTo(-4, 1); g.lineTo(5, 1); g.lineTo(6, 7); g.lineTo(-4, 7); g.fill();
      g.restore();
    }
    function ritaHast(f, t) {
      const fa = FARG[f.h.farg] || FARG.fux, [, fas4, amp] = GANG[f.gang], c = f.fas % 1;
      const gung = amp ? Math.abs(Math.sin(f.fas * Math.PI * 2)) * -3 * amp : Math.sin(t * 1.4 + f.i) * .6;
      g.save(); g.translate(f.x, f.y);
      g.fillStyle = 'rgba(60,40,50,.22)'; g.beginPath(); g.ellipse(0, 1, 52 * f.s, 6 * f.s, 0, 0, 7); g.fill();
      const vs = f.vand === undefined ? f.dir : (Math.abs(f.vand) < .28 ? Math.sign(f.vand || 1) * .28 : f.vand); // smal i vändningen = vrider sig
      const gungV = amp ? Math.sin(f.fas * Math.PI * 2) * .045 * amp : 0; // galoppens vaggning fram–bak
      g.scale(f.s * vs, f.s); g.translate(0, gung - 14); g.rotate(gungV);
      const tid = (k) => ((c + fas4[k]) % 1 + 1) % 1;
      ritaBen(30, -38, tid(1), true, true, amp, fa); ritaBen(-40, -40, tid(3), false, true, amp, fa);
      g.strokeStyle = fa[3]; g.lineCap = 'round'; g.lineWidth = 8;
      const sv = (amp ? Math.sin(f.fas * Math.PI * 2) * 6 - 10 * amp : Math.sin(t * 1.3 + f.i) * 5 + Math.max(0, Math.sin(t * .5 + f.i * 3) - .85) * 40);
      g.beginPath(); g.moveTo(-48, -60); g.quadraticCurveTo(-62 + sv * .3, -50, -60 + sv, -26 + (amp ? -6 : 0)); g.stroke();
      const gr = g.createLinearGradient(0, -110, 0, -30); gr.addColorStop(0, fa[0]); gr.addColorStop(.55, fa[1]); gr.addColorStop(1, fa[2]);
      g.fillStyle = gr; g.fill(KROPP);
      g.save(); g.translate(0, 0); const ora = amp ? 0 : Math.max(0, Math.sin(t * .9 + f.i * 2) - .9) * 8; g.rotate(ora * .01); g.fill(ORON); g.restore();
      const lj = g.createRadialGradient(-20, -66, 2, -20, -66, 34); lj.addColorStop(0, 'rgba(255,235,210,.45)'); lj.addColorStop(1, 'rgba(255,235,210,0)'); g.fillStyle = lj; g.fill(KROPP);
      g.strokeStyle = fa[3]; g.lineWidth = 7; g.beginPath(); g.moveTo(28, -72); g.quadraticCurveTo(46, -88 + (amp ? Math.sin(f.fas * Math.PI * 2) * 2 : 0), 60, -104); g.stroke();
      g.lineWidth = 2.2; for (let k = 0; k < 5; k++) { const u = k / 4, bx = 30 + u * 28, by = -74 - u * 28, fl = (amp ? 6 + Math.sin(f.fas * Math.PI * 4 + k) * 3 : 2 + Math.sin(t * 2 + k) * 1) ;
        g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx - fl * .6, by + 4, bx - fl, by + 8 + Math.sin(t * 5 + k) * 1.5); g.stroke(); }
      if (f.h.drag === 'bles') { g.fillStyle = '#fbf7f0'; g.beginPath(); g.moveTo(74, -100); g.quadraticCurveTo(88, -88, 94, -78); g.lineTo(90, -76); g.quadraticCurveTo(82, -88, 72, -98); g.fill(); }
      g.fillStyle = '#120a06'; g.beginPath(); g.ellipse(72, -96, 2.6, 2.2, -.4, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(71.2, -96.8, .8, 0, 7); g.fill();
      // grimma eller träns i hästens egen färg
      g.strokeStyle = f.ryttare ? '#2a1a10' : ['#b8643e', '#8e6f8e', '#6e7fa6', '#e6ad55', '#e7a98c', '#e3a47a'][f.i]; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(66, -104); g.lineTo(84, -80); g.moveTo(70, -88); g.lineTo(91, -81); g.stroke();
      if (f.ryttare) ritaRyttare(f);
      else if (f.gang !== 'sta' && f.typ !== 'bete') { g.fillStyle = ['#b8643e', '#8e6f8e', '#6e7fa6', '#e6ad55'][f.i % 4]; g.beginPath(); g.moveTo(-12, -68); g.lineTo(18, -68); g.quadraticCurveTo(22, -52, 16, -44); g.lineTo(-10, -44); g.quadraticCurveTo(-16, -54, -12, -68); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
      ritaBen(36, -38, tid(0), true, false, amp, fa); ritaBen(-34, -40, tid(2), false, false, amp, fa);
      if (f.typ === 'longe') { f.huvud = [f.x + 86 * f.s * f.dir, f.y + (gung - 14 - 82) * f.s]; }
      g.restore();
      f.ruta = [f.x - 60 * f.s, f.y - 130 * f.s, 120 * f.s, 135 * f.s];
    }
    function ritaRyttare(f) {
      g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(-12, -68); g.lineTo(18, -68); g.quadraticCurveTo(22, -52, 16, -44); g.lineTo(-10, -44); g.quadraticCurveTo(-16, -54, -12, -68); g.fill();
      g.strokeStyle = '#183653'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#3d2210'; g.beginPath(); g.moveTo(-10, -70); g.quadraticCurveTo(2, -66, 16, -72); g.quadraticCurveTo(18, -64, 12, -62); g.lineTo(-6, -62); g.quadraticCurveTo(-12, -64, -10, -70); g.fill();
      g.save(); g.translate(4, -70);
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-4, -2); g.lineTo(8, -2); g.lineTo(12, 18); g.lineTo(4, 20); g.fill();
      g.fillStyle = '#2e2430'; g.beginPath(); g.moveTo(4, 18); g.lineTo(12, 16); g.lineTo(10, 36); g.lineTo(15, 38); g.lineTo(15, 42); g.lineTo(2, 42); g.fill();
      g.rotate(.22 + Math.sin(f.fas * Math.PI * 2) * .04);
      g.fillStyle = '#183653'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(8, 0); g.lineTo(9, -24); g.quadraticCurveTo(2, -30, -5, -24); g.fill();
      g.fillStyle = '#f1c7a5'; g.beginPath(); g.arc(3, -31, 5.2, 0, 7); g.fill();
      g.fillStyle = '#2e2430'; g.beginPath(); g.arc(3, -33, 6.2, Math.PI * .95, Math.PI * 2.05); g.fill(); g.fillRect(3, -34, 8, 2.2);
      g.fillStyle = '#c9784a'; g.beginPath(); g.ellipse(-4, -28, 3, 5, .4, 0, 7); g.fill(); // hästsvans i håret
      g.strokeStyle = '#183653'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, -20); g.lineTo(16, -10); g.lineTo(26, -10); g.stroke();
      g.restore();
      g.strokeStyle = '#2a1a10'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(30, -80); g.quadraticCurveTo(56, -86, 72, -86); g.stroke();
    }
    // en människa (tränaren): ben, kropp, huvud med keps, armar
    function ritaPerson(px, py, s, o, t) {
      g.save(); g.translate(px, py); g.scale(s * (o.dir || 1), s);
      g.fillStyle = 'rgba(60,40,50,.22)'; g.beginPath(); g.ellipse(0, 1, 16, 4, 0, 0, 7); g.fill();
      const steg = o.gar ? Math.sin(t * 5) * .3 : 0;
      for (const [k, v] of [[-1, steg], [1, -steg]]) { g.save(); g.translate(k * 4, -40); g.rotate(v); g.fillStyle = o.byxor; g.beginPath(); g.roundRect(-3.5, 0, 7, 38, 3); g.fill(); g.fillStyle = '#2b2440'; g.beginPath(); g.roundRect(-4, 34, 10, 6, 2); g.fill(); g.restore(); }
      g.fillStyle = o.jacka; g.beginPath(); g.roundRect(-10, -76, 20, 40, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-1, -74, 2, 36);
      g.fillStyle = o.hy; g.beginPath(); g.arc(0, -86, 8, 0, 7); g.fill();
      g.fillStyle = o.har; g.beginPath(); g.arc(-1, -89, 8.4, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = o.keps; g.beginPath(); g.arc(0, -90, 8.6, Math.PI, Math.PI * 2); g.fill(); g.fillRect(2, -91, 11, 2.6);
      g.strokeStyle = o.jacka; g.lineWidth = 6; g.lineCap = 'round';
      for (const [ax, ay] of o.armar) { g.beginPath(); g.moveTo(0, -70); g.lineTo(ax, ay); g.stroke(); g.fillStyle = o.hy; g.beginPath(); g.arc(ax, ay, 3, 0, 7); g.fill(); }
      if (o.papper) { g.fillStyle = '#fff'; g.fillRect(10, -66, 10, 13); g.fillStyle = '#b8643e'; g.fillRect(10, -66, 10, 3); }
      g.restore();
    }
    function ritaTranare(t) {
      const longe = figurer.find((f) => f.typ === 'longe'); if (!longe) return [];
      const tx = geo.lo[0], ty = geo.lo[1] + 2, s = geo.skala(ty) * 1.05;
      return [{ y: ty, rita: () => {
        const dx = longe.x - tx, dir = dx >= 0 ? 1 : -1;
        const hand = [dir * 22, -66], pisk = [-dir * 18, -60];
        ritaPerson(tx, ty, s, { dir: 1, jacka: '#8e6f8e', byxor: '#efe6da', hy: '#f1c7a5', har: '#6a3b1b', keps: '#b8643e', armar: [hand, pisk] }, t);
        // longerlinan med lite bukt, och pisken med snärten som rör sig
        const hx = tx + hand[0] * s, hy = ty + hand[1] * s, [lx, ly] = longe.huvud || [longe.x, longe.y - 30];
        g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + lx) / 2, Math.max(hy, ly) + 10, lx, ly); g.stroke();
        const px = tx + pisk[0] * s, py = ty + pisk[1] * s, ex = px - dir * 40 * s, ey = py - 26 * s;
        g.strokeStyle = '#2e2430'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
        g.strokeStyle = 'rgba(39,50,58,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex - dir * 14 * s, ey + 10 * s + Math.sin(t * 4) * 6 * s, ex - dir * 6 * s + Math.sin(t * 3) * 8 * s, ey + 30 * s); g.stroke();
      } }];
    }
    function tranare2(t) {
      const { cx, cy, rx, ry } = geo, a = Math.PI * .28, x0 = cx + Math.cos(a) * rx * 1.2, y0 = cy + Math.sin(a) * ry * 1.4 + 4, s = geo.skala(y0) * 1.15;
      const vinkar = Math.sin(t * .7) > .85;
      return { y: y0, rita: () => ritaPerson(x0, y0, s, { dir: -1, jacka: '#6e7fa6', byxor: '#3b3560', hy: '#c98c64', har: '#2a1a10', keps: '#fff', papper: !vinkar,
        armar: vinkar ? [[14, -100 + Math.sin(t * 8) * 4], [8, -50]] : [[14, -58], [8, -50]] }, t) };
    }

    // moln, strålar, pollen, fåglar
    const moln = [[.1, .12, .9], [.42, .05, .6], [.78, .2, .75], [.6, .3, .45]].map(([a, b, c]) => ({ x: a, y: b, s: c }));
    const damm = [];
    const fjarilar = [0, 1, 2].map((i) => ({ f: i * 2.1, c: ['#c7aec4', '#ffd98a', '#aab3cf'][i], x: [.3, .7, .85][i], y: [.56, .5, .62][i] }));
    let molnSprite = null, strana = [], tradLista = [];
    function byggMoln() {
      const s = 40, c = document.createElement('canvas'); c.width = Math.round(s * 4.2 * dpr); c.height = Math.round(s * 2.2 * dpr);
      const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(s * 2.1, s * 1.25);
      const puff = [[0, 0, 1], [.95, .2, .72], [-.95, .25, .68], [.42, -.42, .78], [-.4, -.28, .62], [1.55, .38, .48], [-1.55, .4, .45]];
      for (const [a, b, r] of puff) { const gr = x.createRadialGradient(a * s - r * s * .3, b * s - r * s * .5, 1, a * s, b * s, r * s);
        gr.addColorStop(0, 'rgba(255,255,255,.98)'); gr.addColorStop(.7, 'rgba(250,248,252,.92)'); gr.addColorStop(1, 'rgba(226,228,240,.85)');
        x.fillStyle = gr; x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.fill(); }
      const bot = x.createLinearGradient(0, 0, 0, s * .9); bot.addColorStop(0, 'rgba(206,210,232,0)'); bot.addColorStop(1, 'rgba(206,210,232,.55)');
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = bot; x.fillRect(-s * 2.1, 0, s * 4.2, s);
      molnSprite = { c, b: s * 4.2, h: s * 2.2 };
      // grässtrån i ängens kanter (inte mitt under texten)
      let fr = 5; const sl = () => (fr = (fr * 16807) % 2147483647) / 2147483647;
      strana = Array.from({ length: 70 }, () => { const sida = sl() < .5; return { x: sida ? sl() * W * .22 : W * .78 + sl() * W * .24, y: H * .84 + sl() * H * .2, h: 5 + sl() * 7, f: sl() * 6, c: sl() > .5 ? 'rgba(79,158,90,.45)' : 'rgba(105,184,102,.45)' }; });
    }
    const pollen = Array.from({ length: 26 }, (_, i) => ({ x: (i * 137 % 100) / 100, y: .25 + (i * 59 % 70) / 100, f: i * .7, r: .8 + (i % 3) * .5 }));
    function ritaMoln(t, ox) {
      if (!molnSprite) return;
      for (const m of moln) {
        const b = molnSprite.b * m.s, h = molnSprite.h * m.s, mx = ((m.x * (W + b * 2) + t * 3.2 * m.s) % (W + b * 2)) - b + ox * .3 * m.s, my = geo.hor * m.y + Math.sin(t * .3 + m.x * 9) * 1.5;
        g.globalAlpha = .55 + m.s * .4; g.drawImage(molnSprite.c, mx - b / 2, my - h / 2, b, h); g.globalAlpha = 1;
      }
    }
    function ritaLiv(t, dt) {
      // dammet bakom hästarna
      for (let i = damm.length - 1; i >= 0; i--) { const d = damm[i]; d.liv += dt; if (d.liv > d.max) { damm.splice(i, 1); continue; }
        const k = d.liv / d.max; d.x += d.vx * dt; d.y -= 4 * dt;
        g.fillStyle = `rgba(226,196,160,${(1 - k) * .45})`; g.beginPath(); g.arc(d.x, d.y - 2, d.r * (1 + k * 2.2), 0, 7); g.fill(); }
      if (damm.length > 80) damm.splice(0, damm.length - 80);
    }
    function ritaGras(t) {
      for (const s of strana) { const v = Math.sin(t * 1.6 + s.f + s.x * .02) * 2.4;
        g.strokeStyle = s.c; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s.x, s.y); g.quadraticCurveTo(s.x + 1 + v * .3, s.y - s.h * .5, s.x + 2 + v, s.y - s.h); g.stroke(); }
      for (const f of fjarilar) {
        const x = f.x * W + Math.sin(t * .35 + f.f) * W * .12, y = f.y * H + Math.sin(t * .9 + f.f * 2) * 10, v = Math.abs(Math.sin(t * 14 + f.f)), dir = Math.cos(t * .35 + f.f) >= 0 ? 1 : -1;
        g.save(); g.translate(x, y); g.scale(dir, 1); g.fillStyle = f.c;
        g.beginPath(); g.ellipse(-2.4 * v, -1, 2.6 * v + .4, 2, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(2.4 * v, -1, 2.6 * v + .4, 2, .4, 0, 7); g.fill();
        g.fillStyle = 'rgba(60,50,70,.7)'; g.fillRect(-.5, -2.5, 1, 4); g.restore();
      }
    }
    let band = null;
    // långa solstrålar (användaren: "långa solstrålar som ser bra ut … skön känsla, lyxig, inte billig"): mjuka ljusschakt från solen
    // snett ner över hela scenen. Ritas EN gång i halv upplösning (mjukare och billigt) i två uppsättningar som andas i motfas.
    function solBand(L, vinklar) {
      const s = .5, d = Math.round(L * 2 * s), cv = document.createElement('canvas'); cv.width = cv.height = d; const x = cv.getContext('2d');
      x.setTransform(s, 0, 0, s, d / 2, d / 2); x.globalCompositeOperation = 'lighter';
      for (const [v, bredd, styrka, langd] of vinklar) {
        const l = L * langd;
        for (let k = 1; k <= 9; k++) {
          const b = bredd * (.3 + k * .15), gr = x.createLinearGradient(0, 0, Math.cos(v) * l, Math.sin(v) * l);
          gr.addColorStop(0, 'rgba(255,236,200,0)'); gr.addColorStop(.08, `rgba(255,234,196,${.014 * styrka})`); gr.addColorStop(.28, `rgba(255,238,206,${.026 * styrka})`); gr.addColorStop(.62, `rgba(255,242,218,${.016 * styrka})`); gr.addColorStop(1, 'rgba(255,244,224,0)');
          x.fillStyle = gr; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, l, v - b, v + b); x.closePath(); x.fill();
        }
      }
      return cv;
    }
    const BAND_A = [[1.86, .05, 1, .95], [2.12, .035, .8, 1], [2.36, .06, 1.1, .9], [2.66, .04, .7, .8], [2.92, .03, .6, .7]];
    const BAND_B = [[1.98, .03, .7, 1], [2.24, .045, .9, .95], [2.52, .035, .8, .85], [2.8, .05, .7, .75]];
    function ritaStralar(t) {
      const { sx, sy } = geo; g.save(); g.globalCompositeOperation = 'lighter';
      // stilren sol (användaren: "stilren med ren, fin, mjuk animering och strålar"): mjuk gloria, tolv jämna strålar som
      // vrider sig långsamt och andas i längd, ren skiva – inga ljusband över ängen, inga linsreflexer
      const and = Math.sin(t * .6);
      const gl = g.createRadialGradient(sx, sy, 12, sx, sy, 70 + and * 3); gl.addColorStop(0, 'rgba(255,226,170,.14)'); gl.addColorStop(.5, 'rgba(255,222,170,.04)'); gl.addColorStop(1, 'rgba(255,232,196,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(sx, sy, 74, 0, 7); g.fill();
      const L = Math.hypot(W, H) * 1.05;
      if (!band || band.L !== L) band = { L, cv: solBand(L, BAND_A.concat(BAND_B)) };
      g.save(); g.translate(sx, sy); g.rotate(Math.sin(t * .09) * .018); g.globalAlpha = .5 + Math.sin(t * .28) * .08;
      g.drawImage(band.cv, -L, -L, L * 2, L * 2); g.restore();
      // (ingen separat strålkrans: allt ljus kommer från samma strålknippe, så strålarna rör sig tillsammans)
      g.globalCompositeOperation = 'source-over';
      // tonad sol (användaren: "inte så synlig, ska se faded ut"): ljus, mjuk skiva utan kant som smälter in i himlen
      const sk = g.createRadialGradient(sx, sy, 0, sx, sy, 22); sk.addColorStop(0, 'rgba(255,252,238,.78)'); sk.addColorStop(.45, 'rgba(255,240,200,.5)'); sk.addColorStop(.75, 'rgba(255,226,170,.18)'); sk.addColorStop(1, 'rgba(255,226,170,0)');
      g.fillStyle = sk; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
      g.globalCompositeOperation = 'lighter';
      // solreflexer som i en kameralins (iPhone): mjuka ringar och skivor längs linjen från solen mot mitten, varma nära solen och
      // kalla längre bort, glider med lutningen/pekaren och andas svagt. Ringarna = radialgradient med kant (ingen hård linje).
      const fx = W * .5 - sx + mx * 2.4, fy = H * .56 - sy + my * 1.4;
      for (const [k, rr, f, al, ring] of [[.22, 7, '255,214,150', .3, 1], [.4, 16, '255,200,170', .09, 0], [.55, 3, '255,246,220', .5, 0], [.72, 24, '170,205,255', .11, 1], [.9, 10, '200,180,255', .08, 0], [1.12, 34, '255,220,180', .07, 1]]) {
        const lx = sx + fx * k, ly = sy + fy * k, a = al * (.85 + Math.sin(t * .7 + k * 4) * .15), lg = g.createRadialGradient(lx, ly, 0, lx, ly, rr);
        if (ring) { lg.addColorStop(0, `rgba(${f},${a * .15})`); lg.addColorStop(.72, `rgba(${f},${a * .25})`); lg.addColorStop(.9, `rgba(${f},${a})`); lg.addColorStop(1, `rgba(${f},0)`); }
        else { lg.addColorStop(0, `rgba(${f},${a})`); lg.addColorStop(.6, `rgba(${f},${a * .45})`); lg.addColorStop(1, `rgba(${f},0)`); }
        g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, rr, 0, 7); g.fill();
      }
      for (const [a, c] of geo.lyktor || []) { const gl = g.createRadialGradient(a, c, 1, a, c, 14); gl.addColorStop(0, `rgba(255,210,140,${.55 + Math.sin(t * 6 + a) * .08})`); gl.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = gl; g.fillRect(a - 14, c - 14, 28, 28); }
      g.restore();
    }
    function ritaPollen(t) {
      for (const p of pollen) {
        const x = ((p.x * W + Math.sin(t * .3 + p.f) * 20 + t * 3) % W + W) % W, y = p.y * H + Math.sin(t * .5 + p.f * 2) * 12;
        const a = .35 + Math.sin(t * 2 + p.f * 3) * .3; g.fillStyle = `rgba(255,250,225,${Math.max(0, a)})`; g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill();
      }
      // två fåglar
      for (let i = 0; i < 2; i++) { const bx = ((t * 12 + i * 60) % (W + 80)) - 40, by = geo.hor * .35 + i * 14 + Math.sin(t + i) * 4, v = Math.sin(t * 8 + i) * 3;
        g.strokeStyle = 'rgba(60,50,90,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(bx - 5, by - v); g.quadraticCurveTo(bx - 2, by - 2, bx, by); g.quadraticCurveTo(bx + 2, by - 2, bx + 5, by - v); g.stroke(); }
    }

    // ---- ramen ----
    let vald = -1, mx = 0, my = 0, tx = 0, ty = 0, t0 = performance.now(), forra = t0, raf = 0, syns = true;
    function bild(nu) {
      const dt = Math.min(.05, (nu - forra) / 1000), t = (nu - t0) / 1000; forra = nu;
      const drift = lugn ? 0 : Math.sin(t * .09) * 5;
      mx += (tx + drift - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const intro = lugn ? 1 : Math.min(1, t / 2.6), e = 1 - Math.pow(1 - intro, 3), zoom = 1.16 - .16 * e;
      g.save(); g.translate(W / 2, H * .55); g.scale(zoom, zoom); g.translate(-W / 2, -H * .55);
      const lagg = (c, k) => g.drawImage(c, -P - mx * k, -P - my * k * .5, W + P * 2, H + P * 2);
      lagg(bak, .35); ritaMoln(t, -mx);
      g.save(); g.translate(-mx * .35, -my * .175); ritaStralar(t); ritaTradLevande(lugn ? 0 : t); g.restore();
      lagg(mark, .7);
      g.save(); g.translate(-mx * .7, -my * .35);
      for (const f of figurer) lage(f, lugn ? 0 : dt, t);
      ritaLiv(t, lugn ? 0 : dt);
      const ritas = figurer.map((f) => ({ y: f.y, rita: () => ritaHast(f, t), f })).concat(ritaTranare(t), [tranare2(t)]).sort((a, b) => a.y - b.y);
      for (const r of ritas) {
        if (r.f && r.f.i === vald) { const k = r.f.s; g.strokeStyle = 'rgba(79,157,140,.9)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(r.f.x, r.f.y + 2, 60 * k * (1 + Math.sin(t * 4) * .06), 10 * k, 0, 0, 7); g.stroke(); }
        r.rita();
      }
      if (vald >= 0) { const f = figurer.find((x) => x.i === vald); if (f) namnskylt(f); }
      g.restore();
      lagg(fram, 1.1);
      g.save(); g.translate(-mx * 1.1, -my * .55); ritaGras(lugn ? 0 : t); g.restore();
      ritaPollen(t);
      g.restore();
      if (intro < 1) { g.fillStyle = `rgba(255,248,240,${(1 - intro) * .9})`; g.fillRect(0, 0, W, H); }
      if (syns) raf = requestAnimationFrame(bild);
    }
    function namnskylt(f) {
      const x = f.x, y = f.y - 128 * f.s - 14; g.font = '700 11px -apple-system, Inter, sans-serif'; const b = g.measureText(f.h.namn).width + 18;
      g.fillStyle = 'rgba(255,255,255,.95)'; g.shadowColor = 'rgba(39,50,58,.3)'; g.shadowBlur = 8; g.beginPath(); g.roundRect(x - b / 2, y - 11, b, 20, 10); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#b8643e'; g.beginPath(); g.moveTo(x - 4, y + 9); g.lineTo(x + 4, y + 9); g.lineTo(x, y + 14); g.fill();
      g.fillStyle = '#2e2430'; g.textAlign = 'center'; g.fillText(f.h.namn, x, y + 3);
    }

    const storlek = () => { const r = duk.getBoundingClientRect(); if (!r.width || !r.height) return; dpr = Math.min(3, Math.max(2, devicePixelRatio || 1)); /* 4K-skärpa: full iPhone-täthet */ W = r.width; H = r.height; duk.width = Math.round(W * dpr); duk.height = Math.round(H * dpr); byggLager(); byggMoln(); byggTrad(); byggFigurer(); };
    const ro = new ResizeObserver(storlek); ro.observe(duk); storlek();
    const pek = (e) => { const r = duk.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2 * P; ty = ((e.clientY - r.top) / r.height - .5) * 2 * P; };
    const lut = (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)) * P; ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25)) * P; };
    rot.addEventListener('pointermove', pek); addEventListener('deviceorientation', lut);
    duk.addEventListener('click', (e) => {
      const r = duk.getBoundingClientRect(), zoom = 1, px = e.clientX - r.left + mx * .7, py = e.clientY - r.top + my * .35;
      const traff = figurer.filter((f) => f.ruta && px >= f.ruta[0] && px <= f.ruta[0] + f.ruta[2] && py >= f.ruta[1] && py <= f.ruta[1] + f.ruta[3]).sort((a, b) => b.y - a.y)[0];
      if (traff && opts.onHast) opts.onHast(traff.h, traff.i); void zoom;
    });
    const io = new IntersectionObserver(([x]) => { syns = x.isIntersecting; cancelAnimationFrame(raf); if (syns) { forra = performance.now(); raf = requestAnimationFrame(bild); } });
    io.observe(rot); raf = requestAnimationFrame(bild);
    return {
      gaTill(i) { vald = i; }, tillbaka() { vald = -1; },
      stoppa() { syns = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('deviceorientation', lut); },
    };
  }
  window.UPGard = { montera };
})();

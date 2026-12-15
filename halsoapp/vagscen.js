/* Vägscenen bakom och framför teambussen (2026-12-03, användaren: "fixa vägen bättre och bakgrunden, mer verkliga snyggare
   animeringar"). Två 2D-dukar runt bussens WebGL-duk: .sc-land-bak (himmel, norrsken, fjäll, skog, snöfält, vägen, bussens
   skugga, strålkastarljuset, snö bakom bussen) och .sc-land-fram (snövallen närmast, snökäppar på vår sida, snörök från
   hjulen, ljusens glöd, snö framför bussen). Allt ligger i samma värld som bussen (meter, bussen i x = 0 och kör mot +z, kameran
   16,5 m ut åt −x på 3,3 m höjd) och rör sig med samma fart v som hjulen rullar med – inget glider i egen takt.
   window.UPVagscen.skapa(bak, fram) → { rita(dt, t, v, W, H, axlar) }. Anropas från buss3d.js i samma bildruta. */
(() => {
  'use strict';
  const KAM = 16.5, KH = 3.3, FOV = .5;
  const slump = (n) => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // fast slump per heltal
  const mod = (a, b) => ((a % b) + b) % b;

  function skapa(bak, fram, val = {}) {
    const KAM = val.kam || 16.5; // kamerans avstånd (spelet zoomar ut till 26 m)
    const gb = bak.getContext('2d'), gf = fram.getContext('2d');
    let W = 0, H = 0, f = 1, himmel = null, norr = null, korn = null, s = 0;
    // mjuk snörök: en färdig rund gradient som skalas (ingen oskärpa per bild)
    const puff = document.createElement('canvas'); puff.width = puff.height = 64; { const p = puff.getContext('2d'); const l = p.createRadialGradient(32, 32, 0, 32, 32, 32);
      l.addColorStop(0, 'rgba(236,243,252,.9)'); l.addColorStop(.45, 'rgba(226,236,248,.45)'); l.addColorStop(1, 'rgba(220,232,246,0)'); p.fillStyle = l; p.fillRect(0, 0, 64, 64); }
    const flinga = document.createElement('canvas'); flinga.width = flinga.height = 24; { const p = flinga.getContext('2d'); p.fillStyle = '#eef5ff'; p.beginPath(); p.arc(12, 12, 11, 0, 7); p.fill(); }
    let granar = {}, monster = null; // granarna ritas en gång per skog och storlek
    const snoar = [], rok = [];
    // projektion: världen (x djup, y höjd, z längs vägen) → dukens pixlar
    const P = (x, y, z) => { const D = KAM + x; return [W / 2 + f * (z - .4) / D, H / 2 + f * (KH - y) / D - f * .2 / KAM]; };
    const zSkarm = (sx, D) => .4 + (sx - W / 2) * D / f; // vilket z en skärmkolumn visar på djupet D

    function storlek(w, h) {
      W = w; H = h; f = (H / 2) / Math.tan(FOV / 2); granar = {}; monster = null;
      // himlen målas en gång per storlek: natt, ljusare mot horisonten, stjärnor
      himmel = document.createElement('canvas'); himmel.width = W * 2; himmel.height = H * 2; const g = himmel.getContext('2d'); g.scale(2, 2);
      const gr = g.createLinearGradient(0, 0, 0, H * .62); gr.addColorStop(0, '#020817'); gr.addColorStop(.55, '#0a2144'); gr.addColorStop(1, '#27507f');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { const x = slump(i) * W, y = slump(i + 500) * H * .5, r = slump(i + 900) * .9 + .25; g.globalAlpha = .35 + slump(i + 77) * .6; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      // norrskenet: mjuka band som ritas en gång och sedan glider och andas
      norr = document.createElement('canvas'); norr.width = W * 2; norr.height = Math.ceil(H * .6); const skarpt = document.createElement('canvas'); skarpt.width = norr.width; skarpt.height = norr.height; const n = skarpt.getContext('2d');
      n.globalCompositeOperation = 'lighter'; // ritas skarpt och görs oskarpt EN gång (förut per remsa – hundratals oskärpor gav ett ryck)
      for (const [bas, amp, farg, tjock] of [[H * .22, H * .07, '126,224,195', H * .16], [H * .14, H * .05, '120,170,255', H * .12]]) {
        for (let x = 0; x < W * 2; x += 3) {
          const y = bas + Math.sin(x / (W * .21)) * amp + Math.sin(x / (W * .07) + 1.3) * amp * .35;
          const l = n.createLinearGradient(0, y - tjock, 0, y + tjock * .25); l.addColorStop(0, `rgba(${farg},0)`); l.addColorStop(.75, `rgba(${farg},.5)`); l.addColorStop(1, `rgba(${farg},0)`);
          n.fillStyle = l; n.fillRect(x, y - tjock, 3, tjock * 1.25);
        }
      }
      { const ng = norr.getContext('2d'); ng.filter = 'blur(7px)'; ng.drawImage(skarpt, 0, 0); }
      // asfaltens korn (en ruta som upprepas och glider med vägen)
      korn = document.createElement('canvas'); korn.width = 256; korn.height = 64; const k = korn.getContext('2d');
      for (let i = 0; i < 900; i++) { const a = slump(i + 3000); k.fillStyle = a > .5 ? `rgba(255,255,255,${(a - .5) * .12})` : `rgba(0,0,0,${a * .25})`; k.fillRect(slump(i + 4000) * 256, slump(i + 5000) * 64, 1 + slump(i) * 1.5, 1); }
      if (!snoar.length) for (let i = 0; i < 240; i++) snoar.push(nySno());
    }
    function nySno() { return { x: -4.5 + Math.random() * 48, y: Math.random() * 16, z: (Math.random() - .5) * 120, vy: -.7 - Math.random() * .8, fas: Math.random() * 7 }; }

    // fjällkam: summan av vågor, toppig (1 − |sin|), i meter över marken
    const fjall = (zw, fro) => { const a = 1 - Math.abs(Math.sin(zw / (160 * fro) + fro)); const b = 1 - Math.abs(Math.sin(zw / (61 * fro) + 2 * fro));
      return 40 + 95 * a * a + 38 * b * b + 9 * Math.sin(zw / 13 + fro); };
    function ritaFjall(g, D, fro, topp, botten, sno) {
      const yMark = P(D - KAM, 0, 0)[1]; g.beginPath(); g.moveTo(-4, H);
      const pts = [];
      for (let sx = -4; sx <= W + 4; sx += 3) { const zw = zSkarm(sx, D) + s; const h = fjall(zw, fro); const y = P(D - KAM, h, 0)[1]; pts.push([sx, y]); g.lineTo(sx, y); }
      g.lineTo(W + 4, H); g.closePath();
      const l = g.createLinearGradient(0, yMark - f * 150 / D, 0, yMark); l.addColorStop(0, topp); l.addColorStop(sno, topp); l.addColorStop(Math.min(1, sno + .22), botten); l.addColorStop(1, botten);
      g.fillStyle = l; g.fill();
      // månsken på sluttningarna som vetter åt vänster
      g.strokeStyle = 'rgba(235,244,255,.28)'; g.lineWidth = 1; g.beginPath();
      for (let i = 1; i < pts.length; i++) { if (pts[i][1] < pts[i - 1][1]) { g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); } }
      g.stroke();
    }
    // granar: tre till fyra våningar, snö på varje våning, mörk stam
    function gran(g, x, yMark, hPx, ljus) {
      const b = hPx * .36; const v = hPx > 26 ? 4 : 3;
      g.fillStyle = ljus ? '#16383a' : '#0c2427';
      for (let i = 0; i < v; i++) { const t0 = i / v, yb = yMark - hPx * (t0 * .78) - hPx * .06, yt = yb - hPx * (.42 - i * .04), bb = b * (1 - t0 * .62);
        g.beginPath(); g.moveTo(x - bb, yb); g.quadraticCurveTo(x, yb - hPx * .05, x + bb, yb); g.lineTo(x, yt); g.closePath(); g.fill(); }
      if (hPx > 9) { g.fillStyle = ljus ? 'rgba(236,244,252,.9)' : 'rgba(214,228,244,.7)';
        for (let i = 0; i < v; i++) { const t0 = i / v, yb = yMark - hPx * (t0 * .78) - hPx * .06, bb = b * (1 - t0 * .62);
          g.beginPath(); g.moveTo(x - bb * .9, yb - 1); g.quadraticCurveTo(x - bb * .2, yb - hPx * .1, x, yb - hPx * (.42 - i * .04) + hPx * .06); g.quadraticCurveTo(x - bb * .15, yb - hPx * .05, x - bb * .9, yb - 1); g.fill(); } }
    }
    function ritaSkog(g, D, steg, min, max, tathet, ljus, fro) {
      const yMark = P(D - KAM, 0, 0)[1]; const z0 = zSkarm(-40, D) + s, z1 = zSkarm(W + 40, D) + s;
      const ref = f * max / D; let bildG = granar[fro]; if (!bildG) { bildG = granar[fro] = document.createElement('canvas'); const k = 3; bildG.width = Math.ceil(ref * .8 * k); bildG.height = Math.ceil(ref * 1.1 * k); const bg = bildG.getContext('2d'); bg.scale(k, k); gran(bg, ref * .4, ref * 1.05, ref, ljus); }
      for (let i = Math.floor(z0 / steg); i <= Math.ceil(z1 / steg); i++) {
        if (slump(i * 3.1 + fro) > tathet) continue;
        const zw = i * steg + (slump(i + fro * 9) - .5) * steg * .8; const x = P(D - KAM, 0, zw - s)[0];
        const hp = f * (min + slump(i * 1.7 + fro) * (max - min)) / D, m = hp / ref; g.drawImage(bildG, x - ref * .4 * m, yMark + (slump(i + 70) - .5) * 2 - ref * 1.05 * m, bildG.width / 3 * m, bildG.height / 3 * m);
      }
    }
    function band(g, x0, x1, farg) { const a = P(x0, 0, 0)[1], b = P(x1, 0, 0)[1]; g.fillStyle = farg; g.fillRect(0, Math.min(a, b), W, Math.abs(b - a) + .5); }
    function linje(g, x, bredd, farg, streck) {
      const y0 = P(x + bredd / 2, 0, 0)[1], y1 = P(x - bredd / 2, 0, 0)[1], D = KAM + x; g.fillStyle = farg;
      if (!streck) { g.fillRect(0, y0, W, Math.max(1, y1 - y0)); return; }
      const [pa, period] = streck; const z0 = zSkarm(-10, D) + s;
      for (let k = Math.floor(z0 / period) * period; ; k += period) { const xa = P(x, 0, k - s)[0], xb = P(x, 0, k + pa - s)[0]; if (xa > W + 10) break; g.fillRect(xa, y0, xb - xa, Math.max(1, y1 - y0)); }
    }
    function kappar(g, x, period, fas) { // snökäppar: orange med reflex, var 30:e meter
      const D = KAM + x; const z0 = zSkarm(-10, D) + s;
      for (let k = Math.floor((z0 - fas) / period) * period + fas; ; k += period) {
        const [px, py] = P(x, 0, k - s); if (px > W + 10) break; const top = P(x, 1.6, 0)[1]; const b = Math.max(1, f * .05 / D);
        g.fillStyle = '#ff6b2c'; g.fillRect(px - b / 2, top, b, py - top); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(px - b / 2, top + (py - top) * .06, b, Math.max(1, (py - top) * .08));
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(px - b, py - 1, b * 2, 1.5);
      }
    }
    function glod(g, x, y, z, r, farg, a) { const [px, py] = P(x, y, z); const R = f * r / (KAM + x); const l = g.createRadialGradient(px, py, 0, px, py, R);
      l.addColorStop(0, `rgba(${farg},${a})`); l.addColorStop(.25, `rgba(${farg},${a * .45})`); l.addColorStop(1, `rgba(${farg},0)`); g.fillStyle = l; g.fillRect(px - R, py - R, R * 2, R * 2); }

    function rita(dt, t, v, w, h, axlar, dpr) {
      if (!(w > 1 && h > 1)) return; // dold duk (0 px) – inget att rita, och drawImage med en tom duk kastar fel
      if (w !== W || h !== H) storlek(w, h);
      for (const c of [bak, fram]) { const bw = Math.round(w * dpr), bh = Math.round(h * dpr); if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; } }
      s += v * dt;
      const g = gb; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.drawImage(himmel, 0, 0, W, H);
      g.save(); g.globalAlpha = .75 + .25 * Math.sin(t * .4); g.globalCompositeOperation = 'lighter';
      const nx = -mod(t * 4, W); g.drawImage(norr, nx, 0, W * 2, norr.height); g.drawImage(norr, nx + W * 2, 0, W * 2, norr.height); g.restore();
      // fjärran: två fjällkedjor i dis, sedan åsar med skog och skogsbrynet närmare
      ritaFjall(g, 2200, 1.7, '#8ea9c9', '#36557e', .18);
      ritaFjall(g, 1100, 1.1, '#dfe9f5', '#2c4c78', .26);
      const dis = g.createLinearGradient(0, H * .35, 0, P(300, 0, 0)[1]); dis.addColorStop(0, 'rgba(40,80,130,0)'); dis.addColorStop(1, 'rgba(60,100,150,.35)'); g.fillStyle = dis; g.fillRect(0, H * .35, W, H);
      band(g, 300, 2000, '#5d7ea6');
      ritaSkog(g, 330, 5, 12, 20, .75, false, 4);
      band(g, 60, 300, '#8aa6c8');
      ritaSkog(g, 95, 6.5, 9, 17, .55, true, 7);
      // snöfältet fram till vägen, med ljusare snö närmast
      const yS = P(60, 0, 0)[1], yV = P(6.6, 0, 0)[1]; const sf = g.createLinearGradient(0, yS, 0, yV); sf.addColorStop(0, '#9bb4d2'); sf.addColorStop(1, '#c9d9ec'); g.fillStyle = sf; g.fillRect(0, yS, W, yV - yS + 1);
      kappar(g, 6.6, 30, 11);
      // vägen: asfalt med korn som glider, hjulspår, plogsträngar, vita linjer (mittlinjen 3 m streck / 9 m mellanrum)
      band(g, 5.9, 6.6, '#dbe6f2'); band(g, -2.2, 5.9, '#2b333d');
      const yA = P(5.9, 0, 0)[1], yB = P(-2.2, 0, 0)[1]; const vg = g.createLinearGradient(0, yA, 0, yB); vg.addColorStop(0, '#3a4552'); vg.addColorStop(1, '#262d36'); g.fillStyle = vg; g.fillRect(0, yA, W, yB - yA);
      g.save(); g.beginPath(); g.rect(0, yA, W, yB - yA); g.clip(); const sk = f / (KAM + 1.8); g.fillStyle = monster ||= g.createPattern(korn, 'repeat'); g.translate(-mod(s * sk, 256), yA); g.fillRect(0, 0, W + 256, yB - yA); g.restore();
      for (const x of [3.0, 4.6, -.95, .95]) band(g, x - .28, x + .28, 'rgba(10,14,20,.28)');
      for (const x of [3.8, 0]) band(g, x - .35, x + .35, 'rgba(200,215,232,.10)');
      linje(g, 5.5, .15, 'rgba(240,244,248,.85)'); linje(g, 1.85, .15, 'rgba(240,244,248,.9)', [3, 12]); linje(g, -1.85, .15, 'rgba(240,244,248,.9)');
      // strålkastarna på vägen framför bussen
      g.save(); g.globalCompositeOperation = 'lighter';
      const [hx0, hy0] = P(0, 0, 7.6), [hx1] = P(0, 0, 26); const ytop = P(1.8, 0, 0)[1], ybot = P(-1.9, 0, 0)[1];
      const sl = g.createLinearGradient(hx0, 0, hx1, 0); sl.addColorStop(0, 'rgba(255,236,190,.32)'); sl.addColorStop(.35, 'rgba(255,236,190,.14)'); sl.addColorStop(1, 'rgba(255,236,190,0)');
      g.fillStyle = sl; g.beginPath(); g.moveTo(hx0, hy0 - (hy0 - ytop) * .3); g.lineTo(hx1, ytop); g.lineTo(hx1, ybot); g.lineTo(hx0, hy0 + (ybot - hy0) * .3); g.closePath(); g.fill();
      g.restore();
      // bussens skugga på vägen
      { const [cx, cy] = P(0, 0, 0), ry = (P(-1.5, 0, 0)[1] - P(1.5, 0, 0)[1]) / 2, rx = f * 7.8 / KAM;
        g.save(); g.translate(cx, cy); g.scale(rx, ry); const sg = g.createRadialGradient(0, 0, .2, 0, 0, 1); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }

      // snörök från hjulen (båda sidorna) och snöfall: partiklar i världen, bussens rörelse gör att de driver bakåt
      if (v > 0) for (const az of axlar) for (const sida of [-1.25, 1.25]) {
        const n = dt * 22 * (sida < 0 ? 1 : .7); for (let i = 0; i < n + (Math.random() < n % 1 ? 1 : 0); i++)
          rok.push({ x: sida + (Math.random() - .5) * .3, y: .08, z: az - .45, vx: sida < 0 ? -.4 - Math.random() * .8 : .3 + Math.random() * .6, vy: .6 + Math.random() * 1.3, vz: -v * (.25 + Math.random() * .35), liv: 0, max: .5 + Math.random() * .6 });
      }
      for (let i = rok.length - 1; i >= 0; i--) { const p = rok[i]; p.liv += dt; if (p.liv > p.max) { rok.splice(i, 1); continue; } p.x += p.vx * dt; p.y = Math.max(0, p.y + p.vy * dt); p.vy -= 3.2 * dt; p.z += p.vz * dt; p.vz *= 1 - dt * .8; }
      for (const p of snoar) { p.y += p.vy * dt; p.z += (-v - .8) * dt + Math.sin(t * 1.3 + p.fas) * .4 * dt; p.x += Math.sin(t * .7 + p.fas) * .1 * dt;
        const D = KAM + p.x, zMin = zSkarm(-20, D), zMax = zSkarm(W + 20, D);
        if (p.y < 0) { p.y = 13 + Math.random() * 3; p.z = zMin + Math.random() * (zMax - zMin + 20); }
        if (p.z < zMin) { p.z = zMax + Math.random() * 4; }
        if (p.z > zMax + 30) p.z = zMin + Math.random() * (zMax - zMin); }
      const ritaPartiklar = (gx, framfor) => {
        gx.fillStyle = '#eef5ff';
        for (const p of snoar) { if ((p.x < -1.35) !== framfor) continue; const D = KAM + p.x; const [px, py] = P(p.x, p.y, p.z); const r = Math.max(.6, f * .025 / D);
          const ibeam = p.z > 7.4 && p.z < 24 && p.y < 2.2 && Math.abs(p.x) < 2 ? 1 : 0; gx.globalAlpha = Math.min(1, .35 + 9 / D) * (ibeam ? 1 : .75); const rr = (ibeam ? r * 1.3 : r) * 12 / 11; gx.drawImage(flinga, px - rr, py - rr, rr * 2, rr * 2); }
        for (const p of rok) { if ((p.x < -1.35) !== framfor) continue; const D = KAM + p.x; const [px, py] = P(p.x, p.y, p.z); const k = p.liv / p.max; const r = f * (.12 + k * .6) / D;
          gx.globalAlpha = .5 * (1 - k) * (1 - k * .5); gx.drawImage(puff, px - r, py - r, r * 2, r * 2); }
        gx.globalAlpha = 1;
      };
      ritaPartiklar(g, false);

      // framför bussen: snökäppar på vår sida, snövallen, ljusens glöd, snö
      const q = gf; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, W, H);
      ritaPartiklar(q, true);
      q.save(); q.globalCompositeOperation = 'lighter';
      glod(q, -1.1, .9, 7.46, .9, '255,238,200', .9); glod(q, -1.1, .9, 7.46, .25, '255,255,255', 1);
      glod(q, -1.2, .95, -7.46, .5, '255,40,30', .7);
      q.restore();
      kappar(q, -2.6, 30, 0);
      { const yTop = P(-2.4, 0, 0)[1]; q.beginPath(); q.moveTo(0, H); q.lineTo(0, yTop);
        for (let sx = 0; sx <= W + 6; sx += 6) { const D = KAM - 3.2; const zw = zSkarm(sx, D) + s; const hv = .18 + .12 * Math.sin(zw / 2.3) + .07 * Math.sin(zw / .9 + 1); q.lineTo(sx, P(-3.2, hv, 0)[1]); }
        q.lineTo(W, H); q.closePath(); const sv = q.createLinearGradient(0, yTop - 6, 0, H); sv.addColorStop(0, '#e9f1fa'); sv.addColorStop(1, '#a9bfd8'); q.fillStyle = sv; q.fill(); }
    }
    return { rita, forbered(w, h) { if (w > 1 && h > 1 && (w !== W || h !== H)) storlek(w, h); } };
  }
  window.UPVagscen = { skapa };
})();

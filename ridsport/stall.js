/* Uperformance × Ridsport – stallgången i 3D (CSS 3D, inga beroenden). window.UPStall.montera(el, { hastar, onHast })
   En lång gång (golv, tak med bjälkar, boxväggar med trä nedtill och galler upptill) som går mot ett ljust fönster längst bort.
   Hästhuvuden (SVG, ritade per häst med egna toningar) sticker ut ur boxarna och lever: öron, blinkningar, nickar, andning.
   Redskapen står längs väggarna. Kameran går in i stallet vid start och lutar mjukt efter pekaren. Bara transform/opacitet rör sig. */
(() => {
  'use strict';
  if (window.UPStall) return;
  const W = 300, H = 250, L = 2700, BOX = 300; // gångens bredd, höjd, längd och en box längd (px i 3D-rummet)
  const NS = 'http://www.w3.org/2000/svg';
  let nr = 0;

  // Färgerna per häst: [ljus, mellan, mörk, man]
  const FARG = {
    fux: ['#c9733a', '#9a4a1f', '#5a2610', '#6b2c10'],
    brun: ['#8c5a34', '#5e3519', '#2c160a', '#1a0d07'],
    skimmel: ['#eceae5', '#c4c0b8', '#8d8880', '#d8d4cc'],
    svart: ['#4a4440', '#25211f', '#0f0d0c', '#0b0908'],
    black: ['#e2b871', '#b98a45', '#7a5726', '#f1e2bf'],
  };

  // Ett hästhuvud rakt framifrån, lätt vridet. Egna id:n per häst så att toningarna får hästens färger.
  function hastSvg(h, { dorr = true } = {}) {
    const id = 'hh' + (++nr), f = FARG[h.farg] || FARG.fux, d = h.drag || 'bles', gr = h.grimma || '#6b3b1c';
    const tecken = d === 'bles'
      ? `<path d="M99 58c6 0 8 9 7 24-2 30 3 62 7 94 2 14-3 22-12 22s-14-8-12-22c4-32 7-64 4-94-1-15 0-24 6-24z" fill="url(#${id}v)"/>`
      : d === 'stjarna' ? `<path d="M100 74c5 4 10 4 14 2-2 5-1 10 2 14-5-1-10 1-14 5-2-5-6-8-12-8 4-4 6-8 6-13z" fill="url(#${id}v)"/>`
      : d === 'snopp' ? `<path d="M88 222c6-4 18-4 24 0 2 8-4 14-12 14s-14-6-12-14z" fill="#e9c9bd" opacity=".85"/>` : '';
    return `<svg class="hh-svg" viewBox="0 0 200 300" aria-hidden="true">
      <defs>
        <radialGradient id="${id}a" cx="44%" cy="30%" r="78%"><stop offset="0" stop-color="${f[0]}"/><stop offset=".5" stop-color="${f[1]}"/><stop offset="1" stop-color="${f[2]}"/></radialGradient>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f[1]}"/><stop offset=".75" stop-color="${f[2]}"/><stop offset="1" stop-color="#0d0805"/></linearGradient>
        <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
        <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset=".85" stop-color="#1a0f0a" stop-opacity=".45"/><stop offset="1" stop-color="#0d0705" stop-opacity=".75"/></linearGradient>
        <linearGradient id="${id}v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e7dfd2"/><stop offset=".5" stop-color="#fffdf8"/><stop offset="1" stop-color="#ddd3c4"/></linearGradient>
        <radialGradient id="${id}o" cx="38%" cy="36%" r="62%"><stop offset="0" stop-color="#4a3426"/><stop offset=".55" stop-color="#140c08"/><stop offset="1" stop-color="#000"/></radialGradient>
        <clipPath id="${id}k"><rect x="-60" y="-60" width="320" height="${dorr ? 276 : 400}"/></clipPath>
        <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4826"/><stop offset="1" stop-color="#3a200e"/></linearGradient>
      </defs>
      
      ${dorr ? `<g class="hh-dorr"><rect x="24" y="214" width="152" height="90" fill="url(#${id}d)"/>
        <path d="M24 228h152M24 246h152M24 264h152M24 282h152" stroke="#000" stroke-opacity=".22" stroke-width="1.4"/>
        <rect x="20" y="208" width="160" height="10" rx="2" fill="#9aa0a8"/><rect x="20" y="208" width="160" height="3" fill="#d8dce1"/>
        <rect x="24" y="217" width="152" height="6" fill="#000" opacity=".25"/></g>` : ''}
      <g class="hh-allt">
        <g class="hh-hals" clip-path="url(#${id}k)"><path d="M46 140c-10 40-12 90-6 160h120c8-60 6-120-4-160z" fill="url(#${id}b)"/>
          <path d="M60 128c6 50 4 110-4 172" stroke="${f[3]}" stroke-width="20" stroke-linecap="round" fill="none" opacity=".75"/>
          <path d="M70 130c4 40 4 100-2 170" stroke="#000" stroke-opacity=".25" stroke-width="3" fill="none"/></g>
        <g class="hh-huvud">
          <g class="hh-ora hh-ora-v"><path d="M66 66C52 40 52 20 58 6c16 10 26 30 28 52z" fill="url(#${id}b)"/><path d="M68 58c-8-16-8-30-5-40 9 8 14 20 15 34z" fill="#1d100a" opacity=".6"/></g>
          <g class="hh-ora hh-ora-h"><path d="M134 66c14-26 14-46 8-60-16 10-26 30-28 52z" fill="url(#${id}b)"/><path d="M132 58c8-16 8-30 5-40-9 8-14 20-15 34z" fill="#1d100a" opacity=".6"/></g>
          <path class="hh-form" d="M100 40c30 0 50 18 54 46 4 24 2 40-4 58-8 24-14 44-16 66-2 22-14 36-34 36s-32-14-34-36c-2-22-8-42-16-66-6-18-8-34-4-58 4-28 24-46 54-46z" fill="url(#${id}a)"/>
          <path d="M100 40c30 0 50 18 54 46 4 24 2 40-4 58-8 24-14 44-16 66-2 22-14 36-34 36s-32-14-34-36c-2-22-8-42-16-66-6-18-8-34-4-58 4-28 24-46 54-46z" fill="url(#${id}m)"/>
          <path d="M100 40c30 0 50 18 54 46 4 24 2 40-4 58-8 24-14 44-16 66-2 22-14 36-34 36s-32-14-34-36c-2-22-8-42-16-66-6-18-8-34-4-58 4-28 24-46 54-46z" fill="url(#${id}s)" opacity=".7"/>
          <path d="M60 118c8 22 16 38 26 50M140 118c-8 22-16 38-26 50" stroke="#000" stroke-opacity=".18" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M92 70c-3 40-2 80 2 120" stroke="#fff" stroke-opacity=".14" stroke-width="8" fill="none" stroke-linecap="round"/>
          ${tecken}
          <path class="hh-lugg" d="M72 46c6 20 16 30 26 40 4-14 14-26 30-40-14-12-42-12-56 0z" fill="${f[3]}"/>
          <path class="hh-lugg" d="M84 46c6 16 10 24 16 32" stroke="#000" stroke-opacity=".25" stroke-width="2" fill="none"/>
          <g class="hh-oga"><ellipse cx="56" cy="112" rx="8.5" ry="10.5" fill="url(#${id}o)"/><path d="M47 105c6-5 13-5 18 0" stroke="#000" stroke-opacity=".5" stroke-width="2.4" fill="none"/><circle cx="53" cy="108" r="2.4" fill="#fff" opacity=".9"/><ellipse class="hh-lock" cx="56" cy="112" rx="9.5" ry="11.5" fill="${f[1]}"/></g>
          <g class="hh-oga"><ellipse cx="144" cy="112" rx="8.5" ry="10.5" fill="url(#${id}o)"/><path d="M135 105c6-5 13-5 18 0" stroke="#000" stroke-opacity=".5" stroke-width="2.4" fill="none"/><circle cx="141" cy="108" r="2.4" fill="#fff" opacity=".9"/><ellipse class="hh-lock" cx="144" cy="112" rx="9.5" ry="11.5" fill="${f[1]}"/></g>
          <g class="hh-mule"><path d="M66 228c4 22 18 46 34 46s30-24 34-46c-20 8-48 8-68 0z" fill="#000" opacity=".22"/>
            <ellipse class="hh-nos" cx="84" cy="246" rx="6" ry="9" fill="#130a06" transform="rotate(-16 84 246)"/>
            <ellipse class="hh-nos" cx="116" cy="246" rx="6" ry="9" fill="#130a06" transform="rotate(16 116 246)"/>
            <path d="M88 266c8 5 16 5 24 0" stroke="#130a06" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
            <g stroke="#e9dccb" stroke-opacity=".5" stroke-width=".8"><path d="M80 258l-6 4M120 258l6 4M84 262l-4 6M116 262l4 6"/></g></g>
          <g class="hh-grimma" fill="none" stroke-linecap="round">
            <path d="M52 124c4 30 8 56 14 80" stroke="${gr}" stroke-width="7"/><path d="M148 124c-4 30-8 56-14 80" stroke="${gr}" stroke-width="7"/>
            <path d="M64 206c24 13 48 13 72 0" stroke="${gr}" stroke-width="8"/><path d="M64 204c24 13 48 13 72 0" stroke="#fff" stroke-opacity=".2" stroke-width="1.6"/>
            <path d="M72 76c18-8 38-8 56 0" stroke="${gr}" stroke-width="6"/>
            <circle cx="65" cy="206" r="5.5" stroke="#e2bf72" stroke-width="2.6"/><circle cx="135" cy="206" r="5.5" stroke="#e2bf72" stroke-width="2.6"/>
            <circle cx="100" cy="218" r="4.5" stroke="#e2bf72" stroke-width="2.6"/></g>
        </g>
      </g>
    </svg>`;
  }

  // Redskapen (sidovy, ritade i SVG)
  const REDSKAP = {
    sadel: `<svg viewBox="0 0 220 170"><rect x="20" y="58" width="180" height="10" rx="4" fill="#5b5f66"/><rect x="104" y="66" width="12" height="80" fill="#4a4e55"/>
      <path d="M30 60c20-34 60-44 92-34 20 6 34-6 52-4 10 2 12 14 4 22-14 12-40 18-70 18-34 0-60 0-78-2z" fill="#6e3d1b"/>
      <path d="M44 56c18-22 50-28 76-20" stroke="#a8692f" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M60 64c-6 30-2 52 8 64h56c10-14 12-36 6-64z" fill="#5a3014"/><path d="M68 70c-2 22 0 40 6 50" stroke="#2d170a" stroke-width="3" fill="none"/>
      <path d="M100 66v66" stroke="#2d170a" stroke-width="4"/><path d="M88 132h24l-2 14H90z" fill="#c9ccd2"/>
      <rect x="54" y="62" width="88" height="10" rx="5" fill="#1b2a44"/><path d="M54 67h88" stroke="#d8b26a" stroke-width="2"/></svg>`,
    trans: `<svg viewBox="0 0 90 200"><circle cx="45" cy="10" r="7" fill="none" stroke="#9a9ea6" stroke-width="4"/>
      <path d="M45 16v20M30 36h30M32 36c-4 50-2 90 6 120M58 36c4 50 2 90-6 120M34 70h22M38 150h14" stroke="#6b3e1c" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="38" cy="160" r="9" fill="none" stroke="#c9ccd2" stroke-width="4"/><circle cx="52" cy="160" r="9" fill="none" stroke="#c9ccd2" stroke-width="4"/>
      <path d="M45 120c-20 20-26 50-20 78M45 120c20 20 26 50 20 78" stroke="#4e2c13" stroke-width="4" fill="none"/></svg>`,
    hink: `<svg viewBox="0 0 100 100"><path d="M14 22c4 60 10 72 36 72s32-12 36-72z" fill="#1c3f66"/><ellipse cx="50" cy="22" rx="36" ry="9" fill="#2a5687"/>
      <ellipse cx="50" cy="23" rx="31" ry="6" fill="#0d1f33"/><path d="M14 24c4-26 68-26 72 0" stroke="#9aa0a8" stroke-width="3" fill="none"/><path d="M22 40c4 30 8 40 12 46" stroke="#fff" stroke-opacity=".15" stroke-width="5" fill="none"/></svg>`,
    hobal: `<svg viewBox="0 0 160 110"><rect x="4" y="20" width="152" height="86" rx="6" fill="#c9a24e"/><path d="M4 30h152M4 50h152M4 72h152M4 92h152" stroke="#a37c2e" stroke-width="2" opacity=".6"/>
      <path d="M10 26l6 6M30 40l8 4M60 60l6 6M100 34l8 3M130 70l6 6M80 86l8 4M120 52l7 2M40 76l7 5" stroke="#e6cb83" stroke-width="2"/><rect x="40" y="18" width="6" height="90" fill="#7d5320"/><rect x="112" y="18" width="6" height="90" fill="#7d5320"/>
      <path d="M8 22c10-14 30-10 40-4M90 20c14-10 40-8 56 2" stroke="#e2c47a" stroke-width="3" fill="none"/></svg>`,
    grep: `<svg viewBox="0 0 60 230"><path d="M30 0v170" stroke="#a6743d" stroke-width="7" stroke-linecap="round"/><path d="M14 170h32" stroke="#8a8f97" stroke-width="6"/>
      <path d="M16 170v56M26 170v58M34 170v58M44 170v56" stroke="#b9bdc4" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    karra: `<svg viewBox="0 0 220 130"><path d="M40 30h130l-18 62H58z" fill="#2f6b4f"/><path d="M40 30h130" stroke="#3f8a66" stroke-width="6"/><path d="M60 92l-40-50M150 92l60-60" stroke="#55585e" stroke-width="7" stroke-linecap="round"/>
      <circle cx="100" cy="106" r="20" fill="#16181b"/><circle cx="100" cy="106" r="7" fill="#8a8f97"/><path d="M70 92v30M140 92v30" stroke="#55585e" stroke-width="6"/>
      <path d="M58 32c20-14 60-16 90-6" stroke="#c9a24e" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`,
    hjalm: `<svg viewBox="0 0 120 90"><path d="M12 70c0-40 22-62 50-62s48 22 48 52c0 6-4 10-10 10z" fill="#13213a"/><path d="M26 40c10-20 28-28 44-28" stroke="#fff" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M8 70h100" stroke="#0a1220" stroke-width="8" stroke-linecap="round"/><path d="M40 20v20M60 12v24M80 16v22" stroke="#d8b26a" stroke-width="2.4"/><path d="M30 74c4 10 10 14 18 14" stroke="#3a3f47" stroke-width="3" fill="none"/></svg>`,
    lampa: `<svg viewBox="0 0 80 90"><path d="M4 8h30c10 0 14 6 14 14v8" stroke="#2b2f35" stroke-width="5" fill="none"/><path d="M30 30h36l-6 18H36z" fill="#2b2f35"/><ellipse cx="48" cy="48" rx="13" ry="4" fill="#fff4d6"/></svg>`,
  };

  function el(tagg, klass, html) { const e = document.createElement(tagg); if (klass) e.className = klass; if (html != null) e.innerHTML = html; return e; }
  const placera = (e, x, y, z, extra = '') => { e.style.transform = `translate3d(${x}px, ${y}px, ${z}px) ${extra}`; return e; };

  function montera(rot, opts = {}) {
    const hastar = opts.hastar || [];
    const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rot.classList.add('st'); rot.innerHTML = '';
    const kamera = el('div', 'st-kamera'), varld = el('div', 'st-varld'); kamera.append(varld); rot.append(kamera);
    // golv, tak, väggar och slutväggen med fönstret
    varld.append(placera(el('div', 'st-golv'), -W / 2, H / 2, -L, 'rotateX(90deg)'));
    varld.append(placera(el('div', 'st-tak'), -W / 2, -H / 2, 0, 'rotateX(-90deg)'));
    const vV = placera(el('div', 'st-vagg st-vagg-v'), -W / 2, -H / 2, 0, 'rotateY(90deg)');
    const vH = placera(el('div', 'st-vagg st-vagg-h'), W / 2, -H / 2, -L, 'rotateY(-90deg)');
    varld.append(vV, vH);
    const slut = placera(el('div', 'st-slut', '<i class="st-fonster"></i><i class="st-stralar"></i>'), -W / 2, -H / 2, -L); varld.append(slut);
    // boxarna längs väggarna (i väggens plan): pelare, träpanel, galler och en öppen lucka där hästen tittar ut
    const N = Math.floor(L / BOX);
    for (let i = 0; i < N; i++) {
      for (const [vagg, sida] of [[vV, 'v'], [vH, 'h']]) {
        const b = el('div', 'st-box', `<i class="st-pelare"></i><i class="st-tra"></i><i class="st-galler"></i><i class="st-skylt"></i>`);
        b.style.left = (sida === 'v' ? i * BOX : L - (i + 1) * BOX) + 'px'; vagg.append(b);
      }
    }
    // takbjälkar och lampor
    for (let i = 0; i < N + 1; i++) {
      varld.append(placera(el('i', 'st-balk'), -W / 2, -H / 2 + 2, -i * BOX));
      if (i % 1 === 0 && i < N) { const l = placera(el('div', 'st-lampa', REDSKAP.lampa + '<i class="st-ljus"></i>'), W / 2 - 64, -H / 2 + 18, -i * BOX - BOX * .55); l.style.setProperty('--d', (i * .37 % 1).toFixed(2)); varld.append(l); }
    }
    // hästarna: varannan box, omväxlande sidor
    const hastEl = [];
    hastar.forEach((h, i) => {
      const sida = h.sida || (i % 2 ? 'h' : 'v'), box = h.box ?? i, z = -(box + .5) * BOX;
      const x = sida === 'v' ? -W / 2 + 46 : W / 2 - 46; const boxEl = (sida === 'v' ? vV : vH).children[sida === 'v' ? box : (N - 1 - box)]; if (boxEl) boxEl.classList.add('st-oppen');
      const e = el('button', 'st-hast', hastSvg(h) + `<span class="st-namn">${h.namn}</span>`);
      e.type = 'button'; e.setAttribute('aria-label', `${h.namn} – ${h.ras || 'häst'}`); e.dataset.sida = sida;
      e.style.setProperty('--fas', (i * .83 % 3).toFixed(2) + 's'); e.style.setProperty('--vrid', sida === 'v' ? '8deg' : '-8deg');
      e.style.setProperty('--djup', Math.min(1, box / 8).toFixed(2));
      placera(e, x - 59, -H / 2 + 36, z, `rotateY(${sida === 'v' ? 34 : -34}deg)`); varld.append(e); hastEl.push(e);
      e.addEventListener('click', () => { hastEl.forEach((x) => x.removeAttribute('data-vald')); e.dataset.vald = ''; opts.onHast && opts.onHast(h, i); });
    });
    // redskapen
    const R = opts.redskap || [
      ['sadel', 'v', 1.05, 0, 92], ['trans', 'v', 1.0, -40, 44], ['hink', 'h', .95, 82, 40], ['hobal', 'v', 2.1, 70, 92], ['grep', 'h', 2.55, -8, 46],
      ['karra', 'h', 3.4, 52, 108], ['hink', 'v', 4.2, 84, 38], ['sadel', 'h', 5.1, 2, 92], ['hobal', 'h', 6.15, 70, 92],
    ];
    for (const [typ, sida, pos, y, b] of R) {
      const e = el('i', `st-sak st-${typ}`, REDSKAP[typ]); e.style.width = b + 'px';
      placera(e, sida === 'v' ? -W / 2 + 8 : W / 2 - 8 - b, y, -pos * BOX); varld.append(e);
    }
    // damm i ljuset och en mjuk dimma mot fönstret
    const damm = el('div', 'st-damm'); for (let i = 0; i < 26; i++) { const p = el('i'); p.style.cssText = `--x:${(Math.sin(i * 12.9) * .5 + .5) * 100}%;--y:${(Math.cos(i * 7.1) * .5 + .5) * 100}%;--t:${(6 + (i * 37 % 9)).toFixed(1)}s;--f:${(i * .61 % 5).toFixed(2)}s`; damm.append(p); }
    rot.append(el('div', 'st-dimma'), damm, el('div', 'st-vinjett'));

    // kameran: går in vid start, gungar lätt och lutar efter pekaren
    let px = 0, py = 0, mx = 0, my = 0, z = lugn ? 0 : -1, t0 = performance.now(), raf = 0, syns = true, vald = null;
    const IN = lugn ? 0 : 3200;
    const ritaKam = (nu) => {
      const t = Math.min(1, (nu - t0) / (IN || 1)); const e = 1 - Math.pow(1 - t, 3);
      mx += (px - mx) * .05; my += (py - my) * .05;
      const gang = lugn ? 0 : Math.sin(nu / 900) * 1.4;
      const fram = (vald != null ? vald : 0);
      zNu += ((-480 + e * 480 + fram) - zNu) * (vald != null ? .06 : 1);
      varld.style.transform = `translateZ(${(zNu + 260).toFixed(1)}px) translateY(${gang.toFixed(2)}px) rotateY(${(mx * 4).toFixed(2)}deg) rotateX(${(-my * 2).toFixed(2)}deg)`;
      if (syns && !lugn) raf = requestAnimationFrame(ritaKam);
    };
    let zNu = lugn ? 0 : -480;
    const flytta = (ev) => { const r = rot.getBoundingClientRect(); px = ((ev.clientX - r.left) / r.width - .5) * 2; py = ((ev.clientY - r.top) / r.height - .5) * 2; };
    rot.addEventListener('pointermove', flytta); rot.addEventListener('pointerleave', () => { px = 0; py = 0; });
    if (window.DeviceOrientationEvent) addEventListener('deviceorientation', (e) => { if (e.gamma != null) { px = Math.max(-1, Math.min(1, e.gamma / 25)); py = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); } });
    const io = new IntersectionObserver(([x]) => { syns = x.isIntersecting; rot.toggleAttribute('data-vilar', !syns); cancelAnimationFrame(raf); if (syns) raf = requestAnimationFrame(ritaKam); });
    io.observe(rot); requestAnimationFrame(ritaKam);
    rot.dataset.in = '';
    return {
      gaTill(i) { const h = hastar[i]; if (!h) { vald = null; return; } vald = (h.box ?? i) * BOX * .8; if (lugn) ritaKam(performance.now()); },
      tillbaka() { vald = null; hastEl.forEach((x) => x.removeAttribute('data-vald')); },
      stoppa() { cancelAnimationFrame(raf); io.disconnect(); },
    };
  }
  window.UPStall = { montera, hastSvg };
})();

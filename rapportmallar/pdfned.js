/* PDF som laddas ner direkt (2026-12-15, användaren: "gör så pdf:en laddas ner direkt när den är klar").
   Utan generatorn på datorn finns ingen headless-webbläsare som kan skriva PDF:en – bladen ritas därför av i webbläsaren:
   UPBygg.forbered(lista) ritar bladen i full storlek (samma som utskriften), varje blad läggs i en SVG-bild med sidans egna
   stilmallar och typsnitt inbäddade, ritas av webbläsaren själv i tre gånger skärmens täthet och läggs som A4-sida i en
   PDF som skrivs här – inget bibliotek, ingenting hämtas utifrån och ingen data lämnar datorn. Texten i PDF:en är alltså
   bild (går inte att markera) – vill man ha text som text används Bygg PDF → utskriften.
   API: window.UPPdfNed = { skapa(lista, { steg }) → { blob, titel, sidor }, ladda(blob, namn) }. */
(function () {
  'use strict';
  const TATHET = 3, KVALITET = 0.9;
  const VY = 1440; // bildens bredd: sidans mediafrågor ska se ett datorfönster (som generatorns 1440 px), inte ett 794 px smalt blad
  const dataUrl = (blob) => new Promise((ok, fel) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fel; r.readAsDataURL(blob); });
  const somData = async (url) => { try { const r = await fetch(url); if (!r.ok) return ''; return await dataUrl(await r.blob()); } catch { return ''; } };
  const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // sidans egna stilmallar som text, med typsnitten som faktiskt är laddade inbäddade (en SVG-bild får inte hämta något själv)
  let cssLofte = null;
  function stilar() {
    if (cssLofte) return cssLofte;
    cssLofte = (async () => {
      // alla snitt av de familjer som sidan använder (minst ett snitt laddat) – ett saknat snitt ger annan radbrytning
      const familjer = new Set();
      document.fonts.forEach((f) => { if (f.status === 'loaded') familjer.add(f.family.replace(/["']/g, '').trim()); });
      const ut = [];
      for (const ark of Array.from(document.styleSheets)) {
        let regler; try { regler = ark.cssRules; } catch { continue; } // annan värd: går inte att läsa
        const bas = ark.href || location.href;
        for (const r of Array.from(regler)) {
          if (r.type !== CSSRule.FONT_FACE_RULE) { ut.push(r.cssText); continue; }
          if (!familjer.has(r.style.getPropertyValue('font-family').replace(/["']/g, '').trim())) continue;
          let t = r.cssText; const m = t.match(/url\((["']?)([^"')]+)\1\)/);
          if (m) { const d = await somData(new URL(m[2], bas).href); if (!d) continue; t = t.replace(m[0], 'url("' + d + '")'); }
          ut.push(t);
        }
      }
      // stillbild: inga entréer eller övergångar halvvägs, och utskriftsytan synlig i bilden
      ut.push('*, *::before, *::after { animation: none !important; transition: none !important; }');
      ut.push('#bp-utskrift { position: static !important; height: auto !important; overflow: visible !important; opacity: 1 !important; z-index: auto !important; }');
      ut.push('html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; overflow: hidden !important; min-height: 0 !important; height: auto !important; }');
      return ut.join('\n');
    })();
    cssLofte.catch(() => { cssLofte = null; });
    return cssLofte;
  }

  // ett blad → duk: bladet läggs i en SVG (foreignObject) i samma sammanhang som på sidan (html/body med sina attribut,
  // utskriftsytan, ikonspriten), så att webbläsaren själv ritar det med sidans riktiga CSS
  async function ritaBlad(ram, css) {
    const kopia = ram.cloneNode(true);
    for (const img of Array.from(kopia.querySelectorAll('img'))) { const src = img.currentSrc || img.src; if (src && !src.startsWith('data:')) img.setAttribute('src', await somData(new URL(src, location.href).href)); }
    const r = ram.getBoundingClientRect(); const B = Math.round(r.width), H = Math.round(r.height);
    const attr = (el) => Array.from(el.attributes).filter((x) => /^(data-|class$|lang$)/.test(x.name)).map((x) => x.name + '="' + xml(x.value) + '"').join(' ');
    const X = new XMLSerializer();
    const sprite = Array.from(document.querySelectorAll('body > svg')).filter((s) => s.querySelector('symbol')).map((s) => X.serializeToString(s)).join('');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + VY + '" height="' + H + '" viewBox="0 0 ' + VY + ' ' + H + '"><foreignObject x="0" y="0" width="' + VY + '" height="' + H + '">'
      + '<html xmlns="http://www.w3.org/1999/xhtml" ' + attr(document.documentElement) + '><head><style>' + xml(css) + '</style></head><body ' + attr(document.body) + '>'
      + sprite + '<div id="bp-utskrift">' + X.serializeToString(kopia) + '</div></body></html></foreignObject></svg>';
    const bild = new Image();
    await new Promise((ok, fel) => { bild.onload = ok; bild.onerror = () => fel(new Error('bladet kunde inte ritas av')); bild.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    try { await bild.decode(); } catch { /* ritas ändå */ }
    const duk = document.createElement('canvas'); duk.width = B * TATHET; duk.height = H * TATHET;
    const g = duk.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, duk.width, duk.height); g.drawImage(bild, 0, 0, VY * TATHET, duk.height); // bladet står längst till vänster i den breda bilden
    return duk;
  }

  // en PDF med en JPEG-bild per A4-sida (PDF 1.4, DCTDecode)
  function byggPdf(sidor, titel) {
    const enc = new TextEncoder(); const delar = []; let langd = 0; const lagen = [];
    const skriv = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; delar.push(b); langd += b.length; };
    const obj = (nr, kropp) => { lagen[nr] = langd; skriv(nr + ' 0 obj\n'); kropp(); skriv('\nendobj\n'); };
    const B = 595.28, H = 841.89, n = sidor.length;
    const hex = (t) => 'FEFF' + Array.from(String(t)).map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase();
    skriv('%PDF-1.4\n'); skriv(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A])); // binärmarkören: läsare ska behandla filen som binär
    obj(1, () => skriv('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => skriv('<< /Type /Pages /Count ' + n + ' /Kids [' + sidor.map((_, i) => (3 + i * 3) + ' 0 R').join(' ') + '] >>'));
    sidor.forEach((s, i) => {
      const sida = 3 + i * 3, bild = sida + 1, inneh = sida + 2;
      const strom = 'q ' + B + ' 0 0 ' + H + ' 0 0 cm /B Do Q';
      obj(sida, () => skriv('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + B + ' ' + H + '] /Resources << /XObject << /B ' + bild + ' 0 R >> >> /Contents ' + inneh + ' 0 R >>'));
      obj(bild, () => { skriv('<< /Type /XObject /Subtype /Image /Width ' + s.b + ' /Height ' + s.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + s.jpg.length + ' >>\nstream\n'); skriv(s.jpg); skriv('\nendstream'); });
      obj(inneh, () => skriv('<< /Length ' + strom.length + ' >>\nstream\n' + strom + '\nendstream'));
    });
    const info = 3 + n * 3;
    obj(info, () => skriv('<< /Title <' + hex(titel || 'UP Personal Best') + '> /Producer <' + hex('UPerformance rapportmallar') + '> >>'));
    const xref = langd;
    skriv('xref\n0 ' + (info + 1) + '\n0000000000 65535 f \n');
    for (let i = 1; i <= info; i++) skriv(String(lagen[i]).padStart(10, '0') + ' 00000 n \n');
    skriv('trailer\n<< /Size ' + (info + 1) + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(delar, { type: 'application/pdf' });
  }

  async function skapa(lista, o = {}) {
    const BY = window.UPBygg; if (!BY) throw new Error('Bygg PDF är inte laddat');
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch { /* rita ändå */ } }
    const css = await stilar();
    if (!BY.forbered(lista)) throw new Error('inga blad att rita');
    const titel = document.title; const sidor = [];
    try {
      const c = document.getElementById('bp-utskrift');
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const ramar = Array.from(c.querySelectorAll('.papper-ram'));
      for (let i = 0; i < ramar.length; i++) {
        if (o.steg) o.steg(i + 1, ramar.length);
        const duk = await ritaBlad(ramar[i], css);
        const blob = await new Promise((ok) => duk.toBlob(ok, 'image/jpeg', KVALITET));
        sidor.push({ jpg: new Uint8Array(await blob.arrayBuffer()), b: duk.width, h: duk.height });
        duk.width = duk.height = 0;
      }
    } finally { BY.stada(); }
    return { blob: byggPdf(sidor, titel), titel, sidor: sidor.length };
  }
  function ladda(blob, namn) {
    // sparas som fil (octet-stream: webbläsaren ska ladda ner, inte försöka visa den i en flik) och adressen får leva
    // så länge sidan är öppen – en webbläsare som öppnar filen från adressen i efterhand fick annars "kan inte visas"
    const fil = new Blob([blob], { type: 'application/octet-stream' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(fil); a.download = namn; a.rel = 'noopener'; a.style.display = 'none';
    document.body.append(a); a.click(); setTimeout(() => a.remove(), 1000);
  }
  window.UPPdfNed = { skapa, ladda, byggPdf, ritaBlad, stilar, TATHET };
})();

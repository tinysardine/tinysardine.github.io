/* Large lettering whose letters can move. Every letter is drawn once, its dark line and its face apart, and then only laid down: so they can jump, fly and be bitten for next to nothing.
   const W = KIT.word(text, size, k, style): k pixels to a unit. W.wide, W.high; W.list: [{ c, x, y, a, k, w }], its middle at 0, 0. A letter is drawn when it is first needed; W.ahead(): [what draws one letter ahead of that, ...]. W.put(g, move): move(i, letter) may give { x, y, a, sx, sy } or null for one that is not there. W.bite(i, x, r), W.heal(i). */
(function () {
  'use strict';
  const K = window.KIT, unit = K.unit, lerp = K.lerp, sheet = K.sheet;
  // the marks that six teeth leave, r to each side of x, from above down into what stands below y
  const hole = K.hole = (x, y, r, deep) => {
    const n = 6, d = deep || 1, a = (i) => Math.PI * (1 - i / n), at = (i, f) => [x + Math.cos(a(i)) * r * f, y + Math.sin(a(i)) * r * f * d], p = new Path2D(), s = at(0, 1); p.moveTo(s[0] - r * 0.1, y - r * 3); p.lineTo(s[0], s[1]);
    for (let i = 1; i <= n; i++) { const c = at(i - 0.5, 1.3), e = at(i, i === n ? 1 : 0.94); p.quadraticCurveTo(c[0], c[1], e[0], e[1]); } p.lineTo(x + r * 1.1, y - r * 3); p.closePath(); return p;
  };
  const STYLES = {
    // as in the games' own comic pages: two colours, the upper and the lower half
    sound: (q, t, size, o, part) => {
      q.font = size + 'px ' + K.FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.miterLimit = 2;
      if (part === 'line') { q.strokeStyle = q.fillStyle = o.ink; q.lineWidth = size * (o.lw || 0.16) * 2; for (const [x, y] of [[0, 0], [size * 0.03, size * 0.085]]) { q.strokeText(t.c, x, y); q.fillText(t.c, x, y); } } else { const f = q.createLinearGradient(0, -size * 0.36, 0, size * 0.4); f.addColorStop(0, o.hi); f.addColorStop(0.52, o.hi); f.addColorStop(0.521, o.low); f.addColorStop(1, o.low); q.fillStyle = f; q.fillText(t.c, 0, 0); }
    },
    // the studio's own: its name as it is printed on the tin
    name: (q, t, size, o, part) => { q.translate(0, size * 0.33); K.NAME.letter(q, t.c, size, part === 'line' ? o.ink : null, part === 'line' ? null : o.hi, o.lw || 0.085, 0.045); }
  };
  K.word = (text, size, k, o) => {
    const style = STYLES[o.style || 'sound'], probe = sheet(4, 4).getContext('2d'), grow = o.grow || 1, L = [...text], f = (i) => L.length < 2 ? 1 : lerp(1, grow, i / (L.length - 1)), hop = o.hop == null ? 1 : o.hop; let list, all;
    if (o.style === 'name') { const s = K.NAME.set(probe, text, size, o.gap == null ? 0.03 : o.gap); all = s.all; list = L.map((c, i) => ({ c: c, x: s.at[i], y: 0, a: 0, k: 1, w: s.w[i] })); } else {
      probe.font = size + 'px ' + K.FONT; const gap = o.gap == null ? 0.02 : o.gap, w = L.map((c, i) => ((c === ' ' ? size * 0.3 : probe.measureText(c).width) + size * gap) * f(i)); all = w.reduce((a, b) => a + b, 0); let q = -all / 2; list = L.map((c, i) => { const m = q + w[i] / 2, s = i % 2 ? 1 : -1; q += w[i]; return { c: c, x: m, y: s * size * 0.035 * hop, a: s * 0.05 * hop, k: f(i), w: w[i] }; });
    }
    const draw = (t, part) => { const z = k * t.k, w = t.w / t.k + size * 0.62, h = size * 1.42, c = sheet(w * z, h * z), q = c.getContext('2d'); q.scale(z, z); q.translate(w / 2, h / 2); style(q, t, size, o, part); return { c: c, w: w, h: h }; }, PARTS = ['line', 'face'], full = list.filter((t) => t.c !== ' '); for (const t of full) for (const q of PARTS) K.late(t, q, () => draw(t, q));
    const W = { wide: all, high: size * 0.72, size: size, list: list, ahead: () => full.map((t) => () => t.line && t.face),
      put: (g, move, pass) => { for (const part of ['line', 'face']) { if (pass && pass !== part) continue; for (let i = 0; i < list.length; i++) { const t = list[i], p = t[part]; if (!p) continue; const m = move ? move(i, t) : undefined; if (m === null) continue; g.save(); g.translate(t.x + (m && m.x || 0), t.y + (m && m.y || 0)); g.rotate(t.a + (m && m.a || 0)); g.scale(t.k * (m && m.sx || 1), t.k * (m && m.sy || 1)); g.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); } } },
      // a piece of letter i is gone: r to each side of x (from the letter's middle). One sees what it is made of, and a dark edge
      bite: (i, x, r) => {
        const t = list[i], top = -size * 0.37, lw = size * 0.05, on = (p, work) => { const q = p.c.getContext('2d'), z = k * t.k; q.save(); q.setTransform(z, 0, 0, z, p.w / 2 * z, p.h / 2 * z); work(q); q.restore(); }; if (!t || !t.face) return; t.bitten = true;
        on(t.face, (q) => { const h = hole(x, top, r); q.globalCompositeOperation = 'source-atop'; q.lineJoin = 'round'; q.strokeStyle = o.inside || '#fff3c9'; q.lineWidth = lw * 5; q.stroke(h); q.globalCompositeOperation = 'destination-out'; q.lineWidth = lw * 2; q.stroke(h); q.fill(h); }); on(t.line, (q) => { q.globalCompositeOperation = 'destination-out'; q.fill(hole(x, top, r)); });
      },
      heal: (i) => { const t = list[i]; if (t && t.bitten) { t.bitten = false; for (const q of PARTS) { K.drop(t[q].c); t[q] = draw(t, q); } } } };
    return W;
  };
  // a letter that is bitten where nobody sees it: the very first time it costs the graphics card a fifth of a second
  K.word.rehearse = (g) => { const w = K.word('D', 24, 1, { ink: '#000000', hi: '#ffffff', low: '#ffffff' }); w.bite(0, 0, 6); w.put(g); };
  // the letters of Donut Dynasty, of dough and frosting; the first O is a donut, as in the game's own name
  K.doughWord = (text, size, k, seed, first) => {
    const L = []; let x = 0; [...text].forEach((c, i) => { const d = K.dough(c, size * k, (seed || 5) + i * 7), ring = first && c === 'O' && !L.some((t) => t.ring); L.push({ c: c, x: x, d: d, ring: ring, w: d.w / k }); x += d.w * 0.97 / k; }); const all = x, asc = L[0].d.asc / k;
    return { wide: all, high: asc, size: size, list: L, ahead: () => L.map((t) => () => t.d.c), put: (g, move) => [0, 1].forEach((last) => L.forEach((t, i) => {
      if (!t.ring === !!last) return; const m = move ? move(i, t) : undefined; if (m === null) return; const d = t.d; g.save(); g.translate(t.x - all / 2 + t.w / 2 + (m && m.x || 0), asc / 2 + (m && m.y || 0)); g.rotate(m && m.a || 0); g.scale(m && m.sx || 1, m && m.sy || 1);
      if (t.ring) { const r = asc * 0.545; K.at(g, 0, -asc * 0.5, r, 0, () => K.still('ring' + Math.round(r), 2.5, 2.6, 1.25, 1.25, r * k, (q) => K.donut(q, { line: 0.135, hole: 0.3, n: 9, len: 0.26, gap: 0.4, seed: 8 })).put(g)); } else g.drawImage(d.c, -t.w / 2 - d.pad / k, -d.by / k, d.c.width / k, d.c.height / k); g.restore();
    })) };
  };
  // dots along a way, white with a dark line: [[x, y, how large]]
  K.way = (g, dots, ink, lw) => {
    const a = new Path2D(), b = new Path2D(), ring = (p, x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, K.TAU); };
    for (const [x, y, r] of dots) { if (r <= 0.2) continue; ring(a, x, y, r + Math.min(lw, r * 0.8)); ring(b, x, y, r); }   // the line shrinks with its dot
    g.fillStyle = ink; g.fill(a); g.fillStyle = '#ffffff'; g.fill(b);
  };
})();

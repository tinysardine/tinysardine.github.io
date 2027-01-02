/* How everything on this page is drawn: flat colour, one shade, one light, a thick dark line round it. The same hand as in the studio's games.
   Lengths are whatever the canvas is set to; the light comes from the upper left. */
(function (root) {
  'use strict';
  // for the browser of a television that is some years old
  if (!Array.prototype.flat) { const flat = function () { return [].concat(...this); }; Object.defineProperties(Array.prototype, { flat: { value: flat, configurable: true, writable: true }, flatMap: { value: function (f, t) { return flat.call(this.map(f, t)); }, configurable: true, writable: true } }); }
  const K = root.KIT = {}, TAU = K.TAU = Math.PI * 2;

  /* ---------- numbers ---------- */
  const clamp = K.clamp = (v, a, b) => v < a ? a : v > b ? b : v, unit = K.unit = (v) => v < 0 ? 0 : v > 1 ? 1 : v, lerp = K.lerp = (a, b, u) => a + (b - a) * u;
  K.ease = { in: (u) => u * u * u, out: (u) => 1 - Math.pow(1 - u, 3), both: (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2, soft: (u) => { u = unit(u); return u * u * (3 - 2 * u); }, back: (u) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) };
  K.near = (a, b, tau, dt) => b + (a - b) * Math.exp(-dt / tau);   // a glides towards b, the same at any frame rate
  // a spring: o[x] swings back to `to`, o[v] is its speed. Worked out exactly, so no slow frame can blow it up (c * c < 4 * k)
  K.swing = (o, x, v, to, k, c, dt) => { const z = c / 2, w = Math.sqrt(k - z * z), a = o[x] - to, u = o[v], e = Math.exp(-z * dt), p = Math.cos(w * dt), q = Math.sin(w * dt) / w; o[x] = to + e * (a * p + (u + z * a) * q); o[v] = e * (u * p - (k * a + z * u) * q); };
  K.rng = (seed) => { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mixed = new Map();
  K.mix = (a, b, u) => { const key = a + b + Math.round(u * 64); let m = mixed.get(key); if (!m) { const p = hex(a), q = hex(b); mixed.set(key, m = '#' + p.map((v, i) => Math.round(v + (q[i] - v) * u).toString(16).padStart(2, '0')).join('')); } return m; };

  /* ---------- shapes: each gives a Path2D ---------- */
  K.box = (x, y, w, h, r) => { const p = new Path2D(); r = Math.max(0, Math.min(r || 0, w / 2, h / 2)); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; };
  K.oval = (x, y, rx, ry, rot) => { const p = new Path2D(); p.ellipse(x, y, rx, ry == null ? rx : ry, rot || 0, 0, TAU); return p; };
  K.poly = (pts) => { const p = new Path2D(); pts.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); p.closePath(); return p; };
  K.star = (x, y, r, n, inner, rot) => K.poly(Array.from({ length: n * 2 }, (_, i) => { const a = (rot || 0) - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
  // a soft line through points; closed: a blob. k: how round, 1 by default, 0 gives straight sides
  K.smooth = (pts, closed, k) => {
    const p = new Path2D(), n = pts.length, q = (k == null ? 1 : k) / 6, at = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) * q, b[1] + (c[1] - a[1]) * q, c[0] - (d[0] - b[0]) * q, c[1] - (d[1] - b[1]) * q, c[0], c[1]); } if (closed) p.closePath(); return p;
  };
  // the points along the same soft line, m of them between each two
  K.along = (pts, m) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n - 1; i++) { const a = pts[i ? i - 1 : 0], b = pts[i], c = pts[i + 1], d = pts[i + 2 < n ? i + 2 : n - 1]; for (let j = 0; j < m; j++) { const u = j / m, v = u * u, w = v * u, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * v + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * w); out.push([f(0), f(1)]); } }
    out.push(pts[n - 1].slice(0, 2)); return out;
  };
  // a round-ended tube along points: arms, tails. w: how thick, one number or a list from its root to its tip
  K.tube = (pts, w) => {
    const P = K.along(pts, 8), n = P.length, list = typeof w === 'number' ? [w, w] : w, m = list.length - 1, L = [], R = []; let first = 0, last = 0, r0 = 0, r = 0;
    for (let i = 0; i < n; i++) { const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, u = i / (n - 1) * m, j = Math.min(m - 1, Math.floor(u)); r = (list[j] + (list[j + 1] - list[j]) * (u - j)) / 2; L.push([P[i][0] + nx * r, P[i][1] + ny * r]); R.push([P[i][0] - nx * r, P[i][1] - ny * r]); if (!i) { first = Math.atan2(ny, nx); r0 = r; } last = Math.atan2(ny, nx); }
    const p = new Path2D(); L.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); p.arc(P[n - 1][0], P[n - 1][1], r, last, last - Math.PI, true); for (let i = n - 2; i >= 0; i--) p.lineTo(R[i][0], R[i][1]); p.arc(P[0][0], P[0][1], r0, first + Math.PI, first, true); p.closePath(); return p;
  };
  // a drawing's own outline ('M340 712C430 ...', only M, L, C, Z in large letters) as a shape whose points can be moved before it is used
  K.outline = (d) => { const L = []; d.replace(/([MLCZ])([^MLCZ]*)/g, (_, c, n) => { const v = (n.match(/-?[\d.]+/g) || []).map(Number), size = { M: 2, L: 2, C: 6, Z: 0 }[c]; if (!size) L.push(['Z']); for (let i = 0; size && i < v.length; i += size) L.push([c === 'M' && i ? 'L' : c, ...v.slice(i, i + size)]); }); return (at) => { const p = new Path2D(), q = [0, 0]; for (const s of L) { if (s[0] === 'Z') { p.closePath(); continue; } const v = []; for (let i = 1; i < s.length; i += 2) { if (at) { at(s[i], s[i + 1], q); v.push(q[0], q[1]); } else v.push(s[i], s[i + 1]); } p[{ M: 'moveTo', L: 'lineTo', C: 'bezierCurveTo' }[s[0]]](...v); } return p; }; };

  /* ---------- drawing ---------- */
  // one thing made of several shapes: the line round all of them, then the fill over it, so that no line crosses where they join. lw: how wide the line is
  K.ink = (g, paths, fill, line, lw, rule) => { if (!Array.isArray(paths)) paths = [paths]; g.lineJoin = g.lineCap = 'round'; if (line && lw) { g.strokeStyle = line; g.lineWidth = lw * 2; for (const p of paths) g.stroke(p); } if (fill) { g.fillStyle = fill; for (const p of paths) g.fill(p, rule || 'nonzero'); } };
  // the one flat shade (or light) of a shape: the strip that is left when it is moved by dx, dy
  K.tone = (g, path, colour, dx, dy) => { const q = new Path2D(); q.rect(-4000, -4000, 9000, 9000); q.addPath(path, new DOMMatrix([1, 0, 0, 1, -dx, -dy])); g.save(); g.clip(path); g.fillStyle = colour; g.fill(q, 'evenodd'); g.restore(); };
  // a shape with its line and its shade, right also for shapes that lie over themselves
  K.solid = (g, p, fill, shade, line, lw, dx, dy) => { K.ink(g, p, fill, line, lw); if (!shade) return; g.save(); g.clip(p); g.fillStyle = shade; g.fill(p); g.translate(-dx, -dy); g.fillStyle = fill; g.fill(p); g.restore(); };
  K.inside = (g, path, draw) => { g.save(); g.clip(path); draw(); g.restore(); };
  K.line = (g, pts, colour, lw, closed) => { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = colour; g.lineWidth = lw; g.stroke(pts instanceof Path2D ? pts : K.smooth(pts, closed)); };
  K.dot = (g, x, y, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  K.ovals = (g, colour, list) => { g.fillStyle = colour; for (const q of list) { g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3] == null ? q[2] : q[3], q[4] || 0, 0, TAU); g.fill(); } };
  K.at = (g, x, y, k, rot, draw) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (k !== 1) g.scale(k, k); draw(g); g.restore(); };
  K.movedTo = (g, x, y, k) => { g.translate(x, y); g.scale(k, k); return g; };
  // whatever draw(g) draws is only a sketch: its lines thin and as pale as a pencil's, all the rest white as the paper. So a picture can be there before it is inked and coloured: KIT.sketch(g, draw, line, paper)
  let pen = null; const dark = (c) => typeof c === 'string' && c[0] === '#' && c.length === 7 && (0.2126 * parseInt(c.slice(1, 3), 16) + 0.7152 * parseInt(c.slice(3, 5), 16) + 0.0722 * parseInt(c.slice(5, 7), 16)) < 58;
  const lend = (g) => { const P = Object.getPrototypeOf(g), to = pen, d = (n) => Object.getOwnPropertyDescriptor(P, n), F = d('fillStyle'), S = d('strokeStyle'), L = d('lineWidth'), pale = (c) => typeof c === 'string' && /^rgba/.test(c); let thin = 1; Object.defineProperties(g, { fillStyle: { configurable: true, get: () => F.get.call(g), set: (c) => F.set.call(g, pale(c) ? 'rgba(0,0,0,0)' : dark(c) ? to.line : to.paper) }, strokeStyle: { configurable: true, get: () => S.get.call(g), set: (c) => { S.set.call(g, pale(c) ? 'rgba(0,0,0,0)' : dark(c) ? to.line : to.paper); } }, lineWidth: { configurable: true, get: () => L.get.call(g) / to.thin, set: (v) => L.set.call(g, v * to.thin) } }); return () => { delete g.fillStyle; delete g.strokeStyle; delete g.lineWidth; }; };
  K.sketch = (g, draw, line, paper, thin) => { const was = pen; pen = { line: line || '#9dc3dd', paper: paper || '#fffaf0', thin: thin || 0.5 }; const back = lend(g); try { draw(g); } finally { back(); pen = was; } };
  // every picture made here is let go when all of them are forgotten: an iPhone that is turned again and again has no room for the old ones too
  const made = new Set(), sheet = K.sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); if (c.width * c.height > 99) made.add(c); return c; }; K.drop = (c) => { made.delete(c); c.width = c.height = 0; };
  // a picture that stays as it is, drawn once for these pixels and then only laid down: K.still(key, w, h, ox, oy, k, draw) is w x h units large, its 0, 0 at ox, oy, k pixels to a unit
  const stills = new Map(); K.still = (key, w, h, ox, oy, k, draw) => { if (pen) key += '~' + pen.line + pen.paper; let s = stills.get(key); if (!s || s.k !== k) { if (s) for (const c of halves.get(s.c) || [s.c]) made.delete(c); const c = sheet(w * k, h * k), q = c.getContext('2d'); if (pen) lend(q); q.scale(k, k); q.translate(ox, oy); draw(q); s = { k: k, c: c, put: (g) => { const m = g.getTransform(), q = smaller(c, Math.hypot(m.a, m.b) / k); g.drawImage(q, -ox, -oy, c.width / k, c.height / k); } }; stills.set(key, s); } return s; };
  // a picture put down much smaller than it was made gets rough edges: then a half, a quarter ... of it is used, each made once
  const halves = new WeakMap(), smaller = (c, by) => { let n = 0; while (by < 0.62 && n < 4) { by *= 2; n++; } if (!n) return c; let L = halves.get(c); if (!L) halves.set(c, L = [c]); while (L.length <= n) { const o = L[L.length - 1], q = sheet(Math.max(1, o.width / 2), Math.max(1, o.height / 2)), h = q.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(o, 0, 0, q.width, q.height); L.push(q); } return L[n]; };
  K.forget = () => { stills.clear(); for (const c of made) c.width = c.height = 0; made.clear(); };
  // o[name] is made when somebody asks for it the first time
  K.late = (o, name, make) => Object.defineProperty(o, name, { configurable: true, enumerable: true, get: () => { const v = make(); Object.defineProperty(o, name, { value: v, writable: true, configurable: true, enumerable: true }); return v; } });

  /* ---------- a word one can hear: every letter stands a little differently ---------- */
  K.FONT = '"Titan One","Arial Rounded MT Bold","Arial Black",sans-serif';
  // where the letters of a word stand, its middle at 0, 0: [{ c, x, y, a (turned), k (how large), w (wide) }]. grow: the last one so much larger than the first
  K.letters = (g, str, size, o) => { o = o || {}; const L = [...str], grow = o.grow || 1, k = (i) => L.length < 2 ? 1 : lerp(1, grow, i / (L.length - 1)), gap = o.gap == null ? 0.02 : o.gap; g.save(); g.font = size + 'px ' + K.FONT; const w = L.map((c, i) => (c === ' ' ? size * 0.3 : g.measureText(c).width) * k(i) + size * gap * k(i)); g.restore(); const all = w.reduce((a, b) => a + b, 0); let q = -all / 2; return { wide: all, list: L.map((c, i) => { const m = q + w[i] / 2, s = i % 2 ? 1 : -1; q += w[i]; return { c: c, x: m, y: s * size * 0.035 * (o.hop == null ? 1 : o.hop), a: s * 0.05 * (o.hop == null ? 1 : o.hop), k: k(i), w: w[i] }; }) }; };
  // draws them: pass 1 only the lines, 2 only the letters, so that no line covers the letter before. move(i) may move one: { x, y, a, sx, sy }
  K.spell = (g, L, size, ink, hi, low, o) => {
    o = o || {}; const lw = o.lw || 0.16; g.save(); g.font = size + 'px ' + K.FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.miterLimit = 2;
    const each = (draw) => L.list.forEach((t, i) => { if (t.c === ' ') return; const m = o.move && o.move(i, t); if (m === null) return; g.save(); g.translate(t.x + (m ? m.x || 0 : 0), t.y + (m ? m.y || 0 : 0)); g.rotate(t.a + (m ? m.a || 0 : 0)); g.scale(t.k * (m && m.sx || 1), t.k * (m && m.sy || 1)); draw(t.c, i); g.restore(); });
    if (o.pass !== 2) { g.strokeStyle = ink; g.lineWidth = size * lw * 2; each((c) => { g.strokeText(c, 0, 0); g.strokeText(c, size * 0.03, size * 0.085); }); }
    if (o.pass !== 1) { const f = g.createLinearGradient(0, -size * 0.36, 0, size * 0.4); f.addColorStop(0, hi); f.addColorStop(0.52, hi); f.addColorStop(0.521, low); f.addColorStop(1, low); g.fillStyle = f; each((c) => g.fillText(c, 0, 0)); } g.restore();
  };
  // short lines round a place where something has just happened, a long one and a short one by turns, from the angle a to b, r1 to r2 away from it. u: 0 to 1, how far it is over: they shoot out, then their inner ends run after them, and they are gone while they are still lines
  // holds(x, y, d): is a place in the panel, d from its frame? A line that would reach out of it is left out
  K.pop = (g, x, y, r1, r2, a, b, n, w, ink, u, holds) => { const v = u == null ? 0.35 : u; if (v < 0 || v >= 0.82) return; const s = K.ease.out(unit(v / 0.3)), e = unit((v - 0.4) / 0.42); g.lineCap = 'round'; for (const [col, lw] of [[ink, w * 2.1], ['#ffffff', w]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const q = lerp(a, b, i / (n - 1)), near = i % 2 ? lerp(r1, r2, 0.34) : r1, end = i % 2 ? lerp(r1, r2, 0.74) : r2, far = lerp(near, end, s), from = lerp(near, end, 0.58 * e * e), X = x + Math.cos(q) * end, Y = y + Math.sin(q) * end; if (holds && !holds(X, Y, w * 2.4)) continue; g.moveTo(x + Math.cos(q) * from, y + Math.sin(q) * from); g.lineTo(x + Math.cos(q) * far, y + Math.sin(q) * far); } g.stroke(); } };
  // the studio's hand in a glove. The tip of its finger at 0, 0; rot: minus points to the upper left. s: how large, arm: how much of the sleeve: it goes on to the edge of its panel; out: how far it is drawn back along its sleeve
  K.hand = (g, s, rot, ink, arm, out) => {
    const k = 40 * s, lw = 2.5 * s, cap = (x1, y1, x2, y2, r) => { const p = new Path2D(), a = Math.atan2(y2 - y1, x2 - x1); p.arc(x2 * k, y2 * k, r * k, a - Math.PI / 2, a + Math.PI / 2); p.arc(x1 * k, y1 * k, r * k, a + Math.PI / 2, a + Math.PI * 1.5); p.closePath(); return p; }; g.save(); g.rotate(rot); g.translate(0, (out || 0) * k);
    const all = [cap(0, 0.12, 0, 0.66, 0.12), cap(0.235, 0.455, 0.235, 0.72, 0.112), cap(0.445, 0.515, 0.445, 0.74, 0.1), cap(0.625, 0.58, 0.625, 0.76, 0.085), K.box(-0.12 * k, 0.52 * k, 0.83 * k, 0.45 * k, 0.2 * k), cap(-0.04, 0.8, -0.19, 0.64, 0.095)], sleeve = K.box(-0.02 * k, 0.98 * k, 0.6 * k, (arm || 0.5) * k, 0.02 * k);
    K.ink(g, sleeve, '#3b7fe6', ink, lw); K.inside(g, sleeve, () => { g.fillStyle = '#2f66bd'; g.fillRect(0.4 * k, 0.9 * k, 0.3 * k, 9 * k); }); K.ink(g, all, '#ffffff', ink, lw); g.fillStyle = '#e6e1f2'; K.inside(g, all[4], () => g.fillRect(-0.12 * k, 0.84 * k, 0.9 * k, 0.2 * k)); g.fill(K.box(0.045 * k, 0.05 * k, 0.05 * k, 0.6 * k, 0.025 * k));
    g.strokeStyle = ink; g.lineWidth = lw * 0.8; g.beginPath(); for (const l of [[0.122, 0.43, 0.122, 0.66], [0.343, 0.5, 0.343, 0.69], [0.54, 0.57, 0.54, 0.71], [-0.1, 0.65, 0, 0.74]]) { g.moveTo(l[0] * k, l[1] * k); g.lineTo(l[2] * k, l[3] * k); } g.stroke(); K.ink(g, K.box(-0.15 * k, 0.9 * k, 0.86 * k, 0.21 * k, 0.09 * k), '#ffb14d', ink, lw); g.restore();
  };
})(typeof window === 'undefined' ? globalThis : window);

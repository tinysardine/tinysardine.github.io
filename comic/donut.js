/* The donuts of Donut Dynasty as its icon has them, the crown, and the letters of its name made of dough and frosting.
   KIT.donut(g, o): one of radius 1 round 0, 0, seen from the front. KIT.crown(g): the middle of its foot at 0, 0, one unit wide. KIT.dough(size, letter, seed): a letter of the name as a picture */
(function () {
  'use strict';
  const K = window.KIT, INK = '#4a2614', TAU = K.TAU, PI = Math.PI;
  const GLAZE = { pink: ['#ff6fa6', '#ffa3c6', '#ef4d8b', '#c93a78'], choc: ['#7a4527', '#9a5e38', '#5c3019', '#43210f'], mint: ['#4fd6ae', '#8ff0d0', '#2fb890', '#1f8f70'], blue: ['#5b8cff', '#93b4ff', '#3d6be0', '#2c50b0'], lemon: ['#ffd23f', '#ffe680', '#f0ae1c', '#c98a10'], violet: ['#a26bff', '#c6a3ff', '#8148e0', '#6133b0'], cream: ['#fff4df', '#ffffff', '#f2dcb8', '#d6b88c'] }, SPR = ['#ffd23f', '#4fe0a8', '#5b7bff', '#ffffff', '#ff9940', '#b46bff'];
  const polar = (f) => K.poly(Array.from({ length: 200 }, (_, i) => { const a = i / 200 * TAU, r = f(a); return [Math.cos(a) * r, Math.sin(a) * r]; })), bumps = (list) => (a) => list.reduce((s, b) => { const d = Math.atan2(Math.sin(a - b[0]), Math.cos(a - b[0])); return s + b[1] * Math.exp(-(d * d) / (b[2] * b[2])); }, 0);
  const cap = (g, x, y, a, len, w, col) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w; const c = Math.cos(a) * (len - w) / 2, s = Math.sin(a) * (len - w) / 2; g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.stroke(); };
  const OUT = bumps([[0.35, 0.11, 0.2], [0.95, 0.13, 0.2], [1.55, 0.09, 0.17], [2.1, 0.135, 0.2], [2.75, 0.1, 0.2], [3.5, 0.08, 0.22], [4.2, 0.075, 0.25], [4.95, 0.08, 0.25], [5.65, 0.085, 0.22]]), INN = bumps([[0.5, 0.05, 0.3], [1.6, 0.075, 0.28], [2.7, 0.045, 0.3], [3.9, 0.05, 0.35], [5.2, 0.055, 0.35]]);
  // o: glaze, line (how thick), hole, n (sprinkles), len, gap, seed, top: nothing above that height, the crown sits there
  // part: only the dough, only the frosting, or only the light and the shade on it: so a donut that rolls turns its frosting and keeps its light
  K.donut = (g, o) => {
    o = o || {}; const r = o.hole || 0.34, ext = 0.09, lw = o.line || 0.085, C = GLAZE[o.glaze || 'pink'], rnd = K.rng(o.seed || 21), mid = (1 + r) / 2, th = 1 - r;
    const part = o.part, shine = () => { g.lineCap = 'round'; g.strokeStyle = C[1]; g.lineWidth = th * 0.19; g.beginPath(); g.arc(-0.02, -0.03, mid + th * 0.13, 3.38, 4.45); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = th * 0.085; g.beginPath(); g.arc(-0.02, -0.03, mid + th * 0.15, 3.5, 4.1); g.stroke(); if (o.top == null) K.dot(g, -0.02 + Math.cos(4.36) * (mid + th * 0.15), -0.03 + Math.sin(4.36) * (mid + th * 0.15), th * 0.045, '#ffffff'); };
    const ring = (dy) => { const p = new Path2D(); p.arc(0, dy, 1, 0, TAU); p.moveTo(r, dy); p.arc(0, dy, r, 0, TAU, true); return p; }, side = ring(ext), face = ring(0); g.save(); g.lineJoin = 'round';
    if (!part || part === 'dough') {
      g.strokeStyle = INK; g.lineWidth = lw * 2; g.stroke(side); g.stroke(face); g.fillStyle = '#a65d2b'; g.fill(side, 'evenodd');
      g.save(); g.clip(face, 'evenodd'); g.fillStyle = '#e39a4c'; g.fillRect(-2, -2, 4, 4); K.dot(g, -0.05, -0.07, 0.985, '#f9c57c'); K.dot(g, -0.02, -0.02, r + th * 0.13, '#e39a4c'); g.restore(); if (part) return g.restore();
    }
    if (part === 'light') { g.save(); g.clip(face, 'evenodd'); g.fillStyle = 'rgba(70,20,40,.17)'; const q = new Path2D(); q.rect(-2, -2, 4, 4); q.arc(-0.07, -0.09, 0.93, 0, TAU); g.fill(q, 'evenodd'); g.restore(); shine(); return g.restore(); }
    const a = polar((a) => 1 - th * 0.215 + OUT(a) * th * 1.15), b = polar((a) => r + th * 0.17 - INN(a) * th * 1.2), icing = (dy) => { const p = new Path2D(), m = new DOMMatrix([1, 0, 0, 1, 0, dy]); p.addPath(a, m); p.addPath(b, m); return p; }, ice = icing(0);
    g.save(); g.clip(face, 'evenodd'); g.fillStyle = C[3]; g.fill(icing(0.035), 'evenodd'); g.restore(); g.save(); g.clip(ice, 'evenodd'); g.fillStyle = part ? C[0] : C[2]; g.fillRect(-2, -2, 4, 4); if (!part) { g.strokeStyle = C[0]; g.lineWidth = th * 0.8; g.beginPath(); g.arc(-0.04, -0.055, mid, 0, TAU); g.stroke(); }
    // the sprinkles, spread evenly, none under the light
    const pts = [], N = o.n || 14, len = o.len || 0.2, wid = len * 0.4; for (let i = 0; pts.length < N && i < 3000; i++) { const a = rnd() * TAU, q = r + th * (0.27 + rnd() * 0.44), x = Math.cos(a) * q, y = Math.sin(a) * q; if (!part && a > 3.3 && a < 4.75 && q > mid - th * 0.06) continue; if (pts.every((p) => Math.hypot(p[0] - x, p[1] - y) > (o.gap || 0.27))) pts.push([x, y, rnd() * PI]); }
    pts.forEach((p, i) => { if (o.top != null && p[1] < o.top) return; cap(g, p[0] + 0.012, p[1] + 0.022, p[2], len, wid, C[3]); cap(g, p[0], p[1], p[2], len, wid, SPR[i % 6]); });
    if (!part) shine(); g.restore(); g.restore();
  };
  // the one with the crown, always the same picture; one unit is its radius
  K.king = (g, W) => { K.still('king', 2.9, 3.3, 1.45, 1.95, (W.king || 120) * W.k, (q) => { K.donut(q, { top: -0.62, line: 0.072 }); K.at(q, 0.045, -0.8, 1.06, 0.09, (q) => K.crown(q, 0.062)); }).put(g); };
  K.crown = (g, line) => {
    const lw = line || 0.066, S = new Path2D('M-.42 -.02Q0 .13 .42 -.02L.55 -.5Q.36 -.42 .265 -.25 .12 -.42 0 -.66 -.12 -.42 -.265 -.25 -.36 -.42 -.55 -.5Z'), B = new Path2D('M-.36 -.16L-.27 -.53Q-.14 -.4 0 -.3 .14 -.4 .27 -.53L.36 -.16Z'), balls = [[-0.55, -0.52, 0.07], [0, -0.69, 0.085], [0.55, -0.52, 0.07]], far = [[-0.27, -0.54, 0.055], [0.27, -0.54, 0.055]], dots = (l, grow, col) => l.forEach((b) => K.dot(g, b[0], b[1], b[2] + grow, col)), poly = (c, pts) => { g.fillStyle = c; g.fill(K.poly(pts)); };
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = lw * 2; g.stroke(B); dots(far, lw, INK); g.fillStyle = '#d98713'; g.fill(B); dots(far, 0, '#f0a822'); g.stroke(S); dots(balls, lw, INK);
    K.inside(g, S, () => { g.fillStyle = '#ffc62e'; g.fillRect(-1, -1, 2, 2); poly('#f0a51c', [[0.2, 0.3], [0.3, -0.3], [0.7, -0.7], [0.8, 0.3]]); poly('#f0a51c', [[0.02, -0.7], [0.3, -0.24], [0.09, -0.26]]); poly('#ffe887', [[-0.5, -0.47], [-0.36, -0.36], [-0.31, -0.02], [-0.44, -0.1]]); g.strokeStyle = '#e8941a'; g.lineWidth = 0.028; g.stroke(new Path2D('M-.47 -.17Q0 -.02 .47 -.17')); });
    dots(balls, 0, '#ffd651'); balls.forEach((b) => K.dot(g, b[0] - b[2] * 0.3, b[1] - b[2] * 0.32, b[2] * 0.34, '#fff3b8')); for (const q of [[0, -0.005, 0.062, '#ff4f86', '#ffb3cc'], [-0.23, -0.035, 0.045, '#2fc9c0', '#b3fff6'], [0.23, -0.035, 0.045, '#7c6bff', '#d3ccff']]) { K.dot(g, q[0], q[1], q[2] + 0.02, INK); K.dot(g, q[0], q[1], q[2], q[3]); K.dot(g, q[0] - q[2] * 0.3, q[1] - q[2] * 0.35, q[2] * 0.36, q[4]); } g.restore();
  };
  Object.assign(K.donut, { INK: INK, KINDS: Object.keys(GLAZE), GLAZE: GLAZE });

  /* ---------- a letter of the name: dough, a toffee side, pink frosting that drips, sprinkles ---------- */
  K.dough = (ch, size, seed) => {
    const font = size.toFixed(2) + 'px ' + K.FONT, m = K.sheet(4, 4).getContext('2d'); m.font = font; const mt = m.measureText(ch), asc = mt.actualBoundingBoxAscent || size * 0.72, tw = mt.width, sw = size * 0.075, ext = size * 0.08, pad = Math.ceil(sw * 2 + ext + size * 0.1), W = Math.ceil(tw + pad * 2), H = Math.ceil(asc + pad * 2 + size * 0.06), x = pad, by = pad + asc;
    return K.late({ w: tw, pad: pad, by: by, asc: asc }, 'c', () => { const cv = K.sheet(W, H), g = cv.getContext('2d'); let a = seed >>> 0 || 1; const rnd = () => { a = a * 1664525 + 1013904223 >>> 0; return a / 4294967296; }, put = (q) => { q.font = font; q.textBaseline = 'alphabetic'; q.lineJoin = 'round'; }; put(g); g.strokeStyle = INK; g.lineWidth = sw * 2; g.strokeText(ch, x, by + ext); g.fillStyle = '#9a5426'; g.fillText(ch, x, by + ext); g.strokeText(ch, x, by);
    const gr = g.createLinearGradient(0, by - asc, 0, by); gr.addColorStop(0, '#ffd592'); gr.addColorStop(1, '#e09443'); g.fillStyle = gr; g.fillText(ch, x, by); const t = K.sheet(W, H), q = t.getContext('2d'); put(q); q.fillStyle = '#000'; q.fillText(ch, x, by); q.globalCompositeOperation = 'source-in';
    const fy = by - asc * (0.5 + rnd() * 0.08), fp = new Path2D(); fp.moveTo(0, 0); fp.lineTo(W, 0); fp.lineTo(W, fy); for (let i = 12; i >= 0; i--) fp.lineTo(W * i / 12, fy + Math.sin(i * 1.9 + seed) * asc * 0.05); fp.closePath();
    const nd = 1 + Math.floor(rnd() * 2); for (let k = 0; k < nd; k++) { const dx = x + tw * (0.2 + 0.6 * (k + rnd() * 0.8) / nd), dw = asc * (0.15 + rnd() * 0.07), L = asc * (0.16 + rnd() * 0.24); fp.moveTo(dx - dw / 2, fy - 2); fp.lineTo(dx - dw / 2, fy + L - dw / 2); fp.arc(dx, fy + L - dw / 2, dw / 2, PI, 0, true); fp.lineTo(dx + dw / 2, fy - 2); fp.closePath(); }
    q.fillStyle = '#ff6fa6'; q.fill(fp); q.globalCompositeOperation = 'source-atop'; q.strokeStyle = '#b9356d'; q.lineWidth = size * 0.035; q.stroke(fp); q.fillStyle = '#ffa9c9'; q.fillRect(0, 0, W, by - asc + asc * 0.16);
    for (let j = 0; j < 4; j++) cap(q, x + rnd() * tw, by - asc + asc * (0.12 + rnd() * 0.3), rnd() * PI, size * 0.1, size * 0.034, SPR[(j + seed) % 6]); K.ovals(q, 'rgba(255,255,255,0.9)', [[x + tw * 0.25, by - asc * 0.86, size * 0.05, size * 0.028, -0.4]]); g.drawImage(t, 0, 0); K.drop(t); return cv; });
  };
})();

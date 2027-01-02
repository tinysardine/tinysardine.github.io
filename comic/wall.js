/* What the octopus of Thwop! holds on to, drawn as the game draws it. KIT.branch(g, w, h): round its middle, 0, 0.
   KIT.pigeon(g, P): round the middle of its body, 0, 0, about 62 wide. P: t; flap: 0 asleep, 1 awake, staring and flapping; wing: where its wings are, -1 to 1; look [x, y]; peek: asleep with one eye open */
(function () {
  'use strict';
  const K = window.KIT, INK = '#2b2350', lines = (g, c, w, list) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const l of list) { g.moveTo(l[0], l[1]); if (l.length > 4 && !l.bent) for (let i = 2; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); else g.lineTo(l[2], l[3]); } g.stroke(); };
  const leaf = (x, y, l, a) => { const p = new Path2D(), q = new Path2D('M0 0C' + l * 0.25 + ' ' + -l * 0.42 + ' ' + l * 0.72 + ' ' + -l * 0.36 + ' ' + l + ' 0C' + l * 0.72 + ' ' + l * 0.36 + ' ' + l * 0.25 + ' ' + l * 0.42 + ' 0 0Z'), c = Math.cos(a), s = Math.sin(a); p.addPath(q, new DOMMatrix([c, s, -s, c, x, y])); return p; }, vein = (x, y, l, a) => [x + Math.cos(a) * l * 0.2, y + Math.sin(a) * l * 0.2, x + Math.cos(a) * l * 0.78, y + Math.sin(a) * l * 0.78];
  K.branch = (g, w) => {
    const a = w / 2, n = Math.max(4, Math.round(w / 20)), top = [], low = []; for (let i = 0; i < n; i++) { const x = -a + 10 + i * (2 * a - 20) / (n - 1); top.push(K.oval(x, -9 - i % 2 * 4, 13.5, 10.5)); if (i % 2) low.push([x - 2, 9, 20, i * 2 < n ? 2.35 : 0.8]); }
    K.ink(g, low.map((q) => leaf(...q)), '#57c06f', INK, 3.4); lines(g, '#2f8d4a', 2, low.map((q) => vein(...q))); K.ink(g, top, '#3fae5c', INK, 3.6); K.ovals(g, '#6bd384', top.map((_, i) => [-a + 7 + i * (2 * a - 20) / (n - 1), -13 - i % 2 * 4, 6.5, 3.6]));
    const wood = K.tube([[-a + 6, 5], [-a * 0.35, 2], [a * 0.3, 7], [a - 6, 2]], [14, 17, 16, 11]); K.ink(g, wood, '#b06f3e', INK, 4); K.tone(g, wood, '#8a5230', 0, 5); lines(g, '#d99a63', 2.6, [[-a * 0.5, 0, -a * 0.2, -1], [a * 0.1, 3, a * 0.42, 4]]); const tip = [a - 14, 1, 21, -0.55]; K.ink(g, leaf(...tip), '#6bd384', INK, 3.2); lines(g, '#2f8d4a', 2, [vein(...tip)]);
  };
  // an awning, and a box full of flowers, w wide and h high, round their middle
  K.awning = (g, w, h, colour) => {
    const n = Math.max(3, Math.round(w / 21) | 1), a = w / 2 - 9, b = w / 2, y0 = -h / 2 + 4, y1 = h / 2 - 15, all = [new Path2D(), new Path2D()], fringe = new Path2D();
    for (let i = 0; i < n; i++) { const p = all[i % 2], x0 = -b + 2 * b * i / n, x1 = x0 + 2 * b / n, r = b / n; p.moveTo(-a + 2 * a * i / n, y0); p.lineTo(-a + 2 * a * (i + 1) / n, y0); p.lineTo(x1, y1); p.ellipse(x0 + r, y1, r, 15, 0, 0, Math.PI); p.closePath(); fringe.moveTo(x1, y1); fringe.ellipse(x0 + r, y1, r, 15, 0, 0, Math.PI); fringe.closePath(); }
    K.ink(g, all, null, INK, 4); g.fillStyle = colour; g.fill(all[0]); g.fillStyle = '#fff6ea'; g.fill(all[1]); g.fillStyle = 'rgba(43,35,80,0.17)'; g.fill(fringe); lines(g, INK, 2.6, [[-b, y1, b, y1]]); K.ink(g, K.box(-a - 5, -h / 2 - 2, 2 * a + 10, 9, 4.5), '#fff6ea', INK, 3.4);
  };
  K.flowers = (g, w, h) => {
    const y = -1, tub = K.smooth([[-w / 2, y], [w / 2, y], [w / 2 - 6, h / 2], [-w / 2 + 6, h / 2]], true, 0.12), n = Math.max(3, Math.round(w / 21)), leaves = [], cols = ['#f0453f', '#ffd23e', '#ffffff', '#ff6f9f', '#ff9d3c'];
    const bloom = (x, y, r, rot) => { const p = new Path2D(); for (let i = 0; i < 5; i++) { const a = rot + i * K.TAU / 5, cx = x + Math.cos(a) * r * 0.58, cy = y + Math.sin(a) * r * 0.58; p.moveTo(cx + r * 0.5, cy); p.arc(cx, cy, r * 0.5, 0, K.TAU); } return p; };
    for (let i = 0; i <= n; i++) leaves.push(K.oval(-w / 2 + 9 + i * (w - 18) / n, y - 6 - (i % 2) * 5, 13, 12)); K.ink(g, leaves, '#4aae62', INK, 3.6); K.ovals(g, '#3a9651', leaves.map((_, i) => [-w / 2 + 12 + i * (w - 18) / n, y - 1 - (i % 2) * 3, 8, 6]));
    for (let i = 0; i < n; i++) { const x = -w / 2 + 9 + (i + 0.5) * (w - 18) / n, q = y - 12 - ((i + 1) % 2) * 7, c = cols[i % 5]; K.ink(g, bloom(x, q, 9.5, i), c, INK, 2.4); K.dot(g, x, q, 3.6, c === '#ffd23e' ? '#ff8a3c' : '#ffd23e'); }
    K.ink(g, tub, '#ff8f4a', INK, 4); K.tone(g, tub, '#e8703a', 0, 9); K.ink(g, K.box(-w / 2 - 3, y - 4, w + 6, 10, 4), '#ffb173', INK, 3.4);
  };
  // a window with a pale line only, like the wall, so that what one can hold on to stands out. w, h: its glass; sill: with the board below it
  K.pane = (g, w, h, sill) => { const f = 8, line = '#f2b488'; K.ink(g, K.box(-w / 2 - f, -h / 2 - f, w + 2 * f, h + 2 * f, 4), '#ffffff', line, 2.2); if (sill) { g.fillStyle = 'rgba(226,130,70,.3)'; g.fillRect(-w / 2 - f - 2, h / 2 + f + 8, w + 2 * f + 4, 6); K.ink(g, K.box(-w / 2 - f - 6, h / 2 + f - 1, w + 2 * f + 12, 9, 3), '#ffffff', line, 2.2); } const p = K.box(-w / 2, -h / 2, w, h, 3); g.fillStyle = '#bfe6f5'; g.fill(p); K.inside(g, p, () => { g.fillStyle = '#d9f2fb'; for (const [x, b] of [[-w * 0.3, w * 0.3], [w * 0.16, w * 0.12]]) g.fill(K.poly([[x, -h], [x + b, -h], [x + b - h * 0.5, h], [x - h * 0.5, h]].map((q) => [q[0] + h * 0.25, q[1]]))); }); g.fillStyle = '#ffffff'; g.fillRect(-3.5, -h / 2, 7, h); g.fillRect(-w / 2, -h * 0.1, w, 7); };
  K.pigeon = (g, P) => {
    const up = P.flap > 0, w = P.wing || 0, look = P.look || [0, 1]; g.save(); if (!up) { const u = Math.sin(P.t * 2); g.translate(0, 29); g.scale(1 + 0.012 * u, 1 + 0.028 * u); g.translate(0, -29); }
    if (up) for (const s of [-1, 1]) { const p = K.smooth([[s * 20, -12], [s * 48, -22 - 26 * w], [s * 66, -10 - 34 * w], [s * 58, 2 - 22 * w], [s * 46, 6 - 12 * w], [s * 22, 12]], true, 0.8); K.ink(g, p, '#b4c1e0', INK, 4); lines(g, '#6f7fae', 2.6, [[s * 36, -4 - 10 * w, s * 56, -8 - 26 * w]]); }
    for (const s of [-1, 1]) K.ink(g, K.box(s * 10 - 5.5, 24, 11, 9.5, 4), '#ff9d3c', INK, 3); const body = K.oval(0, 2, 31, 25), head = K.oval(0, up ? -30 : -17, 18, 17); K.ink(g, [body, head], '#93a3cc', INK, 4); K.tone(g, body, '#7586b5', 5, 5); g.fillStyle = '#5cc7a5'; g.fill(K.box(-15, up ? -18 : -7, 30, 5, 2.5)); g.fillStyle = '#b083dd'; g.fill(K.box(-18, up ? -13 : -2, 36, 5, 2.5));
    if (!up) for (const s of [-1, 1]) K.ink(g, K.smooth([[s * 30, -10], [s * 35, 8], [s * 24, 24], [s * 19, 8]], true), '#b4c1e0', INK, 3);
    const y = up ? -32 : -19, eye = (x, r) => { const e = K.oval(x, y, r * 0.94, r), q = r * 0.36, far = r * 0.86 - q; K.ink(g, e, '#ffffff', INK, 2.4); K.dot(g, x + look[0] * far, y + look[1] * far, q, INK); }; for (const s of [-1, 1]) if (up || (P.peek && s < 0)) eye(s * 9, up ? 7 : 5.6); else { g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 9 - 5.6, y - 0.6); g.bezierCurveTo(s * 9 - 3.4, y + 4.4, s * 9 + 3.4, y + 4.4, s * 9 + 5.6, y - 0.6); g.stroke(); }   // asleep: two calm bows
    K.ink(g, K.smooth([[-5, y + 6], [5, y + 6], [0, y + 14]], true, 0.6), '#ffa63c', INK, 2.4); g.restore();
  };
})();

/* Grandma's false teeth and the dog who wants them, drawn as the game draws them.
   KIT.teeth(g, open, turn, o): the set round 0, 0, its mouth to the right, about 90 wide. open: how far apart the jaws are (radians); turn: how the whole set is turned on the screen, so that the shade stays at the lower right.
   KIT.dog(g, P): the dog's head, the middle of his mouth at 0, 14. P: t; grin: her teeth are in his mouth; look [x, y]; brow: 0 to 1; lid; lick: how far his tongue is out */
(function () {
  'use strict';
  const K = window.KIT, INK = '#46223a', GOLD = ['#ffd257', '#eaa92f'], solid = (g, p, fill, shade, lw, dx, dy) => K.solid(g, p, fill, shade, INK, lw || 4, dx, dy);

  /* ---------- a jaw lies on the line y = 0, its hinge at the left, its front at the right; the lower one is made the same way, upside down ---------- */
  // a tooth: wide at the edge that bites, a little narrower at the gum. q: [middle, width, height]
  const tooth = (p, q) => { const x = q[0], w = q[1] / 2, h = q[2] + 7, r = Math.min(4.5, w * 0.7); p.moveTo(x - w * 0.86, -h); p.lineTo(x + w * 0.86, -h); p.lineTo(x + w, -r); p.quadraticCurveTo(x + w, 0, x + w - r, 0); p.lineTo(x - w + r, 0); p.quadraticCurveTo(x - w, 0, x - w, -r); p.closePath(); };
  const TEETH = [[-22, 13, 13], [-8, 15, 17], [7, 15, 20], [21.5, 14, 22], [37, 17, 25]], TOP = [[47.5, -20], [47, -28], [38, -36], [18, -39], [-6, -35.5], [-26, -27], [-39, -16], [-37, -6], [-29, -6]], HINGE = -34;
  let J = null; const jaw = () => {
    if (J) return J; const white = new Path2D(), gum = K.smooth(TOP, false), edge = new Path2D(), all = new Path2D(), gold = new Path2D(), back = TEETH[0][0] - TEETH[0][1] / 2, between = (i) => { const a = TEETH[Math.max(0, i - 1)], b = TEETH[Math.min(TEETH.length - 1, i)]; return -(a[2] + b[2]) / 2 + 3.5; };
    TEETH.forEach((q) => tooth(white, q)); tooth(gold, TEETH[2]); gum.lineTo(back, between(0)); edge.moveTo(back, between(0)); TEETH.forEach((q, i) => { for (const p of [gum, edge]) p.quadraticCurveTo(q[0], -q[2] - 5.5, q[0] + q[1] / 2, between(i + 1)); }); gum.closePath(); all.addPath(gum); all.addPath(white); return J = { white: white, gum: gum, edge: edge, all: all, gold: gold };
  };
  K.teeth = (g, open, turn, o) => {
    const q = jaw(), c = Math.cos(turn || 0), s = Math.sin(turn || 0), each = (draw) => { for (const k of [1, -1]) { g.save(); g.translate(HINGE, 0); g.rotate(-k * open / 2); g.scale(1, k); g.translate(-HINGE, 0); draw(k); g.restore(); } };
    each(() => { g.translate(-7, 11); g.scale(0.88, 0.88); K.ink(g, q.all, null, INK, 3.4); g.fillStyle = '#cfc9e0'; g.fill(q.white); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(q.white); g.fillStyle = '#bd5973'; g.fill(q.gum); });   // the far side, seen through the open mouth
    if (o && o.between) { g.save(); o.between(g); g.restore(); }
    each((k) => { K.ink(g, q.all, null, INK, 4); g.fillStyle = '#fffdf4'; g.fill(q.white); if (k > 0) { g.fillStyle = '#ffcf4d'; g.fill(q.gold); } g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(q.white); g.fillStyle = '#ff8fa3'; g.fill(q.gum); K.tone(g, q.gum, '#f0708c', 4 * c + 5 * s, (5 * c - 4 * s) * k); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(q.edge); });
    K.ink(g, K.oval(HINGE, 0, 6.5), '#ffc94a', INK, 3); K.line(g, [[HINGE - 3, -2], [HINGE + 3, 2]], INK, 2);
  };
  K.teeth.INK = INK; K.teeth.HINGE = HINGE;

  /* ---------- the dog ---------- */
  const FUR = '#f3b766', FUR2 = '#dd9440', EAR = '#a9643a', EAR2 = '#8a4c2b', MUZ = '#fff6e6', MUZ2 = '#ecd9c4', NOSE = [[-19, -30], [0, -35], [19, -30], [17, -18], [6, -9], [-6, -9], [-17, -18]];
  const SKULL = [[0, -93], [30, -84], [53, -50], [60, -6], [50, 24], [0, 40], [-50, 24], [-60, -6], [-53, -50], [-30, -84]], MUZZLE = [[0, -24], [26, -26], [54, -12], [68, 10], [58, 32], [30, 44], [0, 46], [-30, 44], [-58, 32], [-68, 10], [-54, -12], [-26, -26]];
  // his smile with her teeth in it. A row of teeth goes up towards the corners of the mouth
  const bow = (x) => -0.0036 * x * x, row = (y, k, n) => Array.from({ length: n }, (_, i) => { const x = -58 + 116 * i / (n - 1); return [x, y + bow(x) * k]; }), WIDE = [10, 13, 14, 16, 16, 14, 13, 10];
  const fronts = (y, k, h, only) => { const q = new Path2D(), z = 1; let x = -53; WIDE.forEach((w, i) => { const a = x + 0.3, b = x + w * z - 0.3, d = Math.sign(h), m = (a + b) / 2, e = b - a, ya = y + bow(a) * k, yb = y + bow(b) * k, ym = y + bow(m) * k; x += w * z; if (only != null && only !== i) return; q.moveTo(a, ya + 7 * d); q.bezierCurveTo(a + 0.5, ya - 0.5 * d, m - e * 0.22, ym - 1.5 * d, m, ym - 1.5 * d); q.bezierCurveTo(m + e * 0.22, ym - 1.5 * d, b - 0.5, yb - 0.5 * d, b, yb + 7 * d); q.lineTo(b, yb + h - 3 * d); q.quadraticCurveTo(b, yb + h, b - 3, yb + h); q.lineTo(a + 3, ya + h); q.quadraticCurveTo(a, ya + h, a, ya + h - 3 * d); q.closePath(); }); return q; };
  const grin = (g) => {
    const mouth = K.smooth(row(-19, 0.9, 7).concat(row(29, 2.5, 7).reverse()), true, 0.9), both = (q, c) => { g.fillStyle = c; g.fill(q); g.stroke(q); }; K.ink(g, mouth, '#ff8fa3', INK, 4);
    K.inside(g, mouth, () => { g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; both(fronts(22, 1.35, -14), '#ebe5f3'); both(fronts(-12, 1, 20), '#fffdf4'); both(fronts(-12, 1, 20, 2), '#ffcf4d'); g.lineWidth = 3.4; g.beginPath(); row(8, 1, 9).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.stroke(); });
    g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 60, -28, 9, k > 0 ? -0.5 : Math.PI - 1.4, k > 0 ? 1.4 : Math.PI + 0.5); g.stroke(); }
  };
  const lips = (g, lick) => {
    K.line(g, [[-34, 8], [-24, 22], [-8, 22], [0, 6], [8, 22], [24, 22], [34, 8]], INK, 4); if (lick <= 0.02) return;
    const d = 29 * lick, l = new Path2D(); l.moveTo(5, 19); l.bezierCurveTo(8, 19 + d * 0.52, 10, 19 + d * 0.93, 20, 19 + d); l.bezierCurveTo(33, 20 + d, 32, 19 + d * 0.52, 27, 20); const f = new Path2D(l); f.quadraticCurveTo(16, 28, 5, 19); f.closePath(); g.fillStyle = '#ff7597'; g.fill(f); K.line(g, l, INK, 4); K.line(g, [[8, 22], [16, 25], [24, 22]], INK, 4); if (lick > 0.5) K.line(g, [[17, 30], [20, 19 + d * 0.69]], '#e65378', 3);
  };
  K.dog = (g, P) => {
    const t = P.t || 0, flap = P.flap || 0, look = P.look || [0, 0];
    solid(g, K.smooth([[-45, 34], [0, 46], [45, 34], [45, 49], [0, 62], [-45, 49]], true, 0.8), '#3fb7e0', '#2592bd', 3.5, 3, 3); solid(g, K.oval(0, 63, 9.5), GOLD[0], GOLD[1], 3.5, 3, 3);
    solid(g, K.smooth(SKULL, true), FUR, FUR2, 4, 8, 6); g.fillStyle = MUZ; g.fill(K.smooth([[0, -90], [9, -62], [12, -24], [0, -10], [-12, -24], [-9, -62]], true)); solid(g, K.smooth(MUZZLE, true), MUZ, MUZ2, 4, 6, 6);
    for (const s of [-1, 1]) { const f = Math.sin(t * 2.4 + s) * 3 + flap * 16, u = flap * 26; solid(g, K.smooth([[s * 36, -76], [s * 60, -72], [s * 82, -38 - u * 0.3], [s * (89 + f), 4 - u], [s * (78 + f), 30 - u * 1.4], [s * 63, 14 - u * 0.5], [s * 54, -26]], true), EAR, EAR2, 4, 5, 6); }
    g.save(); g.translate(0, 14); if (P.grin) grin(g); g.restore(); if (!P.grin) lips(g, P.lick == null ? 1 : P.lick);
    solid(g, K.smooth(NOSE, true), '#5a3046', INK, 4, 4, 4); K.ovals(g, '#ffffff', [[-7, -27, 5, 2.8, -0.2]]); const brow = P.brow || 0;
    for (const s of [-1, 1]) {
      if (P.grin) { const x = s * 27, y = -44, e = K.oval(x, y, 12.5, 14); K.ink(g, e, '#ffffff', INK, 3.2); K.inside(g, e, () => { K.dot(g, x - s * 1.5, y + 0.5, 7.6, INK); K.dot(g, x - s * 1.5 - 2.6, y - 3, 2.6, '#ffffff'); K.ink(g, K.oval(x + s * 2, y + 17, 17, 9), FUR, INK, 2.6); }); } else {
        const x = s * 27, y = -46, e = K.oval(x, y, 14, 16.5); if (P.lid > 0.55) { K.line(g, [[x - 11, y + 2], [x, y + 8], [x + 11, y + 2]], INK, 4.6); K.line(g, [[s * 38, -65 - brow * 4], [s * 28, -71 - brow * 5], [s * 16, -69 - brow * 5]], EAR2, 6); continue; } K.ink(g, e, '#ffffff', INK, 3.4); K.inside(g, e, () => { const px = x + look[0] * 5, py = y + look[1] * 7; K.dot(g, px, py, 8.6, INK); K.dot(g, px - 2.8, py - 3.4, 3, '#ffffff'); if (P.lid > 0.02) { g.fillStyle = FUR; g.fillRect(x - 20, y - 20, 40, 36 * P.lid); g.fillStyle = INK; g.fillRect(x - 20, y - 20 + 36 * P.lid, 40, 3.4); } }); }
      K.line(g, [[s * 38, -65 - brow * 4], [s * 28, -71 - brow * 5], [s * 16, -69 - brow * 5]], EAR2, 6);
    }
  };
})();

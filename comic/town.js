/* The places of Donut Dynasty, each as small as a toy: a shop, a mill, a harbor crane, a ship. Every one stands on y = 0, its middle at x = 0, its width and height in its own units (said below).
   K.shop(g, o): 120 wide, 128 high with its sign. K.mill(g, t): 150 wide, 150 high. K.crane(g, t): 130 wide, 170 high. K.ship(g, o): 420 wide, its deck at y = -74, its waterline at y = -14 */
(function () {
  'use strict';
  const K = window.KIT, INK = '#4a2614', LW = 4, ink = (g, p, c, w) => K.ink(g, p, c, INK, w || LW), box = K.box, solid = (g, p, c, s, dx, dy, w) => K.solid(g, p, c, s, INK, w || LW, dx == null ? 6 : dx, dy == null ? 5 : dy);
  const LOOK = { pink: ['#ffe3cf', '#f7c3a3', '#ff6fa6', '#fff6ea'], mint: ['#fff3d6', '#f2d8a4', '#2fc2a0', '#fff6ea'], blue: ['#fde7f0', '#f2c3d6', '#5b8cff', '#fff6ea'] };
  const ring = (g, x, y, r, kind, seed) => K.at(g, x, y, r, 0, (g) => K.donut(g, { glaze: kind, line: 4.2 / r, n: 8, len: 0.3, gap: 0.42, seed: seed || 8 }));
  // an awning with a fringe, from x0 to x1, y0 to y1
  const awning = (g, x0, x1, y0, y1, a, b, n) => { const all = [new Path2D(), new Path2D()], fr = new Path2D(), w = (x1 - x0) / n, in_ = 7; for (let i = 0; i < n; i++) { const p = all[i % 2], l = x0 + i * w, r = l + w, tl = x0 + in_ + (x1 - x0 - 2 * in_) * i / n, tr = x0 + in_ + (x1 - x0 - 2 * in_) * (i + 1) / n; p.moveTo(tl, y0); p.lineTo(tr, y0); p.lineTo(r, y1); p.ellipse(l + w / 2, y1, w / 2, 9, 0, 0, Math.PI); p.closePath(); fr.moveTo(r, y1); fr.ellipse(l + w / 2, y1, w / 2, 9, 0, 0, Math.PI); fr.closePath(); } K.ink(g, all, null, INK, LW); g.fillStyle = a; g.fill(all[0]); g.fillStyle = b; g.fill(all[1]); g.fillStyle = 'rgba(74,38,20,.16)'; g.fill(fr); K.line(g, K.poly([[x0, y1], [x1, y1]]), INK, 2.6); };
  K.shop = (g, o) => {
    o = o || {}; const c = LOOK[o.look || 'pink'];
    ring(g, 0, -104, 23, o.sign || 'pink', 8); ink(g, box(-5, -84, 10, 10, 2), '#a65d2b', 3);
    solid(g, box(-54, -76, 108, 76, 5), c[0], c[1], 7, 0);
    // the window with its donuts, and the door
    const win = box(-44, -42, 52, 28, 4); ink(g, win, '#bfe9f4', 3.4); K.inside(g, win, () => { g.fillStyle = '#e2f7fb'; g.fill(K.poly([[-40, -42], [-24, -42], [-40, -14], [-56, -14]])); }); [['pink', -32], ['choc', -18], ['lemon', -4]].forEach(([k, x], i) => K.at(g, x, -21, 6.4, 0, (g) => K.donut(g, { glaze: k, line: 0.3, n: 0 }))); ink(g, box(-48, -14, 60, 7, 3), c[3], 3);
    const door = box(18, -44, 26, 44, 4); solid(g, door, '#a65d2b', '#8a4a20', 4, 0, 3.4); ink(g, box(23, -38, 16, 16, 3), '#bfe9f4', 2.6); K.dot(g, 24, -14, 2.3, '#ffd257');
    awning(g, -60, 60, -72, -50, c[2], c[3], 7); ink(g, box(-58, -82, 116, 11, 5), c[3], 3.6);
  };
  const wheat = (g, x, y, s, a) => K.at(g, x, y, s, a || 0, (g) => { K.line(g, K.poly([[0, 0], [0, -30]]), INK, 6); K.line(g, K.poly([[0, 0], [0, -30]]), '#e0a02c', 2.6); const l = []; for (let i = 0; i < 4; i++) for (const k of [-1, 1]) l.push(K.oval(k * 5, -20 - i * 7.5, 3.6, 6.4, k * 0.55)); l.push(K.oval(0, -53, 3.8, 7)); K.ink(g, l, '#ffcf4d', INK, 2.6); });
  K.wheat = wheat;
  K.mill = (g, t) => {
    // two silos and the mill house, a sack before it
    for (const [x, w, h] of [[-46, 40, 112], [-10, 40, 126]]) { const r = w / 2, body = new Path2D(); body.moveTo(x - r, 0); body.lineTo(x - r, -h + 16); body.bezierCurveTo(x - r, -h - 6, x + r, -h - 6, x + r, -h + 16); body.lineTo(x + r, 0); body.closePath(); solid(g, body, '#eef4f6', '#c3d3da', 8, 0); K.inside(g, body, () => { for (const y of [-h + 20, -h + 50, -h + 80]) K.line(g, [[x - r, y], [x, y + 5], [x + r, y]], '#a9bec7', 2.6); }); K.line(g, body, INK, LW); }
    wheat(g, -10, -52, 0.86); const house = box(12, -78, 64, 78, 4); solid(g, house, '#ff8f6b', '#e46d4b', 7, 0); ink(g, K.poly([[4, -76], [44, -108], [84, -76]]), '#8a4a20'); ink(g, box(30, -40, 28, 40, 4), '#7a4527', 3.4); ink(g, K.oval(44, -62, 9), '#bfe9f4', 3.2);
    ink(g, K.smooth([[-34, 0], [-36, -20], [-28, -30], [-12, -30], [-4, -20], [-6, 0]], true, 0.7), '#fff3dc', 3.6); ink(g, K.smooth([[-28, -29], [-32, -38], [-20, -36], [-8, -38], [-12, -29]], true, 0.7), '#fff3dc', 3.2); wheat(g, -20, -6, 0.3);
  };
  // the arm of a harbor: legs, a long arm over the water, the box on its rope
  K.crane = (g, t) => {
    const s = Math.sin((t || 0) * 1.1) * 3, red = '#ff5d5d', dark = '#d93f49'; for (const x of [-34, 12]) solid(g, box(x, -98, 13, 98, 2), red, dark, 4, 0, 3.6); ink(g, box(-34, -52, 59, 9, 2), red, 3.4); K.line(g, K.poly([[-28, -46], [18, -92]]), INK, 7); K.line(g, K.poly([[-28, -46], [18, -92]]), red, 2.6);
    solid(g, box(-46, -112, 124, 16, 4), red, dark, 0, 5); ink(g, box(-30, -142, 40, 32, 5), '#fff3dc', 3.6); ink(g, box(-24, -136, 18, 14, 3), '#bfe9f4', 2.8); K.line(g, K.poly([[10, -138], [74, -110]]), INK, 3.4); K.line(g, K.poly([[62 + s * 0.3, -96], [62 + s, -62]]), INK, 3); K.at(g, 62 + s, -62, 1, 0, (g) => { solid(g, box(-21, 0, 42, 27, 3), '#ffcf4d', '#eaa92f', 5, 3, 3.4); K.at(g, 0, 13.5, 8.4, 0, (g) => K.donut(g, { line: 0.24, n: 0 })); });
  };
  // the ship. o: t, cargo(g): what lies on its deck, drawn between the hull and the rail
  K.ship = (g, o) => {
    o = o || {}; const t = o.t || 0, hull = new Path2D('M-206 -78L-186 -78 -182 -66 128 -66 138 -92 214 -92C206 -52 186 -14 168 26L-166 26C-186 2 -200 -40 -206 -78Z');
    // the bridge at the stern, its chimney with a donut's ring
    const fun = K.poly([[-176, -170], [-146, -170], [-142, -128], [-180, -128]]); solid(g, fun, '#ff6fa6', '#e14d86', 6, 0); K.inside(g, fun, () => { g.fillStyle = '#fff6ea'; g.fillRect(-190, -158, 60, 11); }); K.line(g, fun, INK, LW); solid(g, box(-192, -130, 74, 66, 6), '#fff6ea', '#ecd3b0', 8, 0); ink(g, box(-198, -136, 86, 12, 5), '#ffcf4d', 3.6); for (const x of [-180, -154]) ink(g, box(x, -112, 18, 17, 4), '#bfe9f4', 3);
    if (o.cargo) o.cargo(g);
    solid(g, hull, '#ff5d5d', '#d93f49', 0, -18); K.inside(g, hull, () => { g.fillStyle = '#fff6ea'; g.fillRect(-230, -52, 470, 9); }); K.line(g, hull, INK, LW + 1); for (const x of [-150, -116, -82]) ink(g, K.oval(x, -24, 7.5), '#bfe9f4', 3);
  };
})();

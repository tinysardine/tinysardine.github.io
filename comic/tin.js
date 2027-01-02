/* The sardine tin: a real thing in three dimensions, drawn with lines. It is seen from straight ahead and very far away, so whatever lies flat in it stays a drawing that is only pushed, leaned and squeezed, and every line stays as sharp as it was drawn.
   One unit is a centimetre. In the tin: u along its long side, v along its short side, z out of it, to whoever looks. Lying: u goes to the right, v down the screen. Standing (tall): u down, v to the right.
   const T = KIT.tin(tall); T.turn(yaw, pitch); then T.shadow(g, ...), T.back(g), what is in it, T.front(g), T.lid(g, open), what hangs over its rim. T.at(u, v, z) gives the place on the screen in units. */
(function () {
  'use strict';
  const K = window.KIT, INK = '#143c47', TAU = K.TAU, PI = Math.PI, L = 12.6, W = 6.9, H = 2.7, R = 2.3, CUT = 0.5, DEEP = 0.32, TOP = H - DEEP, LW = 0.15;
  const METAL = ['#dbe7ea', '#a8bec6', '#ffffff'], GOLD = ['#ffcf57', '#e39a2d', '#fff0b3'], PRINT = ['#2f8f96', '#1f6a74', '#f6c35a'];
  // a rounded frame, so far inside the outer one (minus: outside)
  const frame = (lx, ly, i) => K.box(-lx / 2 + i, -ly / 2 + i, lx - 2 * i, ly - 2 * i, Math.max(0.1, R - i));
  K.tin = (tall) => {
    const lx = tall ? W : L, ly = tall ? L : W, T = { tall: tall, lx: lx, ly: ly, LW: LW }; let a = 1, b = 0, c = 0, d = 1, zx = 0, zy = -0.3, yaw = 0, pitch = 0;
    T.turn = (y, p) => { yaw = y; pitch = p; a = Math.cos(y); b = Math.sin(y) * Math.sin(p); c = 0; d = Math.cos(p); zx = Math.sin(y); zy = -Math.sin(p) * Math.cos(y); };
    const spot = T.spot = (x, y, z) => [a * x + c * y + zx * z, b * x + d * y + zy * z], at = T.at = (u, v, z) => tall ? spot(v, u, z) : spot(u, v, z), flat = (z) => new DOMMatrix([a, b, c, d, zx * z, zy * z]), on = (path, z) => { const p = new Path2D(); p.addPath(path, flat(z)); return p; };
    // lays the canvas down flat at the height z: then x, y are centimetres of the tin
    T.lay = (g, z, draw) => { g.save(); g.transform(a, b, c, d, zx * z, zy * z); draw(g); g.restore(); };
    // a frame that goes straight up from z0 to z1: both ends of it and what joins them
    const wall = (i, z0, z1) => {
      const det = a * d - b * c, dx = zx * (z1 - z0), dy = zy * (z1 - z0), vx = (dx * d - dy * c) / det, vy = (dy * a - dx * b) / det, l = Math.hypot(vx, vy); if (l < 1e-6) return [on(frame(lx, ly, i), z1)];
      const r = Math.max(0.1, R - i), nx = -vy / l, ny = vx / l, px = (lx / 2 - i - r) * Math.sign(nx || 1) + nx * r, py = (ly / 2 - i - r) * Math.sign(ny || 1) + ny * r; return [on(frame(lx, ly, i), z0), K.poly([spot(px, py, z0), spot(px, py, z1), spot(-px, -py, z1), spot(-px, -py, z0)]), on(frame(lx, ly, i), z1)];
    };
    T.shadow = (g, colour, x, y) => { const p = new Path2D(); for (const q of wall(-0.1, 0, 0.01)) p.addPath(q); g.save(); g.translate(x, y); g.fillStyle = colour; g.fill(on(frame(lx, ly, -0.1), 0)); g.restore(); };
    /* ---------- the tin itself: its printed wall, the seam, and its golden inside ---------- */
    // the narrow ledge that stays when the lid is gone, and its sharp edge; then the seam round it: one layer over the other
    const rim = (g, each) => {
      const p = on(frame(lx, ly, -0.02), H), shelf = on(frame(lx, ly, 0.16), H - 0.16), q = new Path2D(shelf); q.addPath(T.hole); each(() => { g.fillStyle = METAL[0]; g.fill(q, 'evenodd'); }); each(() => K.line(g, shelf, INK, LW * 0.6)); each(() => K.line(g, T.hole, INK, LW * 1.3));
      each(() => K.line(g, p, INK, 0.34 + LW * 2)); each(() => K.line(g, p, METAL[1], 0.34)); each(() => { g.save(); g.translate(-0.045, -0.05); K.line(g, p, METAL[0], 0.24); g.restore(); }); each(() => { g.save(); g.translate(-0.07, -0.085); K.line(g, p, METAL[2], 0.085); g.restore(); });
    };
    T.back = (g, o) => {
      o = o || {}; K.ink(g, wall(0.12, 0, H - 0.25).concat(wall(0, 0.3, H - 0.25)), PRINT[1], INK, LW); const band = (z, colour) => { g.fillStyle = colour; for (const p of wall(0, z, H - 0.2)) g.fill(p); }; band(0.36, PRINT[2]); band(0.56, PRINT[0]);
      if (o.side) { const n = (tall ? ly : ly) / 2; g.save(); const e = spot(0, n, 0); g.transform(a, b, -zx, -zy, e[0], e[1]); o.side(g, lx - 2 * R, H); g.restore(); } 
      T.hole = on(frame(lx, ly, CUT), TOP); g.fillStyle = GOLD[1]; g.fill(T.hole); K.inside(g, T.hole, () => { for (const [z, i, f] of [[1.5, CUT - 0.34, '#d98e27'], [1.34, CUT - 0.34, GOLD[1]], [0.12, 0.2, GOLD[0]]]) { g.fillStyle = f; g.fill(on(frame(lx, ly, i), z)); } const s = on(frame(lx, ly, 0.2), 0.12); K.inside(g, s, () => { for (const [u, w] of [[-lx * 0.2, 0.9], [-lx * 0.2 + 1.3, 0.35], [lx * 0.3, 0.6]]) { g.fillStyle = '#ffdf8a'; g.fill(K.poly([[u, -ly], [u + w, -ly], [u + w - ly * 0.9, ly], [u - ly * 0.9, ly]].map((p) => spot(p[0] + ly * 0.45, p[1], 0.12)))); } }); }); rim(g, (draw) => draw());
    };
    // the near half of it once more, over what stands in the tin: from there down. Every layer begins a little higher than the one below it, so that no line shows where it begins
    T.front = (g, from) => { let y = from; rim(g, (draw) => { g.save(); g.beginPath(); g.rect(-20, y, 40, 40); g.clip(); draw(); g.restore(); y -= 0.05; }); };

    /* ---------- the lid winds itself up on the key, from the far end of u to the near one ---------- */
    const long = L / 2 - CUT, wide = W / 2 - CUT, RI = 0.32, GAP = 0.15, MOST = 2 * long - (tall ? 0.02 : 0.5);
    const size = (s) => Math.sqrt(RI * RI + s * GAP / PI), dir = (t) => { const p = at(Math.cos(t), 0, Math.sin(t)), q = at(0, 0, 0); return [p[0] - q[0], p[1] - q[1]]; };
    T.roll = (v) => { const S = v * MOST, r = size(S); return { u: long - S - 0.02, r: r, turned: (Math.sqrt(RI * RI + S * GAP / PI) - RI) * TAU / GAP }; };
    T.lid = (g, v, label) => {
      const Q = T.roll(v), lidPath = on(frame(lx, ly, CUT + 0.05), TOP + 0.02), e = long * 1.2, half = [at(-e, -wide * 1.3, TOP), at(Q.u, -wide * 1.3, TOP), at(Q.u, wide * 1.3, TOP), at(-e, wide * 1.3, TOP)];
      g.save(); if (v > 0) g.clip(K.poly(half)); K.ink(g, lidPath, PRINT[0], INK, LW * 0.8); K.inside(g, lidPath, () => T.lay(g, TOP + 0.02, label)); g.restore();
      if (v > 0) K.line(g, [at(Q.u, -wide * 0.97, TOP), at(Q.u, wide * 0.97, TOP)], INK, LW);
    };
    T.winder = (g, v, part) => {
      // standing, one would see its ends from the side only: they are turned a little to whoever looks
      const Q = T.roll(v), z = TOP + Q.r + 0.04, end = (s, r, t) => { const o = at(Q.u, s * (wide + 0.02), z), q = dir(t); return [o[0] + q[0] * r - (tall ? Math.sin(t + 0.32) * 0.34 * r : 0), o[1] + q[1] * r]; }, ring = (s, r) => K.poly(Array.from({ length: 48 }, (_, i) => end(s, r, i / 48 * TAU)));
      const A = at(0, 1, 0), O = at(0, 0, 0), ax = [A[0] - O[0], A[1] - O[1]], e1 = dir(0), e2 = dir(PI / 2), cross = (p, q) => p[0] * q[1] - p[1] * q[0], t0 = Math.atan2(cross(e2, ax), cross(e1, ax)), strip = (r, t1, t2) => K.poly([end(-1, r, t1), end(1, r, t1), ...Array.from({ length: 7 }, (_, i) => end(1, r, K.lerp(t1, t2, i / 6))), end(-1, r, t2)]);
      if (part !== 'key') {
        const r = Q.r, body = [ring(-1, r), ring(1, r), K.poly([end(-1, r, t0), end(1, r, t0), end(1, r, t0 + PI), end(-1, r, t0 + PI)])]; K.ink(g, body, METAL[0], INK, LW); const s = Math.sign(cross(e1, ax)) || 1;
        // one light, one shade along it
        const from = tall ? -PI * 0.5 : 0; for (const [t1, t2, f] of tall ? [[PI * -0.12, PI * 0.18, METAL[1]], [PI * 0.56, PI * 0.72, METAL[2]], [PI * 0.47, PI * 0.51, METAL[2]]] : [[PI * -0.02, PI * 0.28, METAL[1]], [PI * 0.66, PI * 0.8, METAL[2]], [PI * 0.57, PI * 0.61, METAL[2]]]) { g.fillStyle = f; g.fill(strip(r, t1, t2)); }
        K.line(g, body[1], INK, LW * 0.8); const pts = []; for (let i = 0, t = 0; ; i++, t += 0.22) { const q = r - t * GAP / TAU; if (q < RI * 0.5) break; pts.push(end(1, q, -t + Q.turned * 0 + PI * 0.1)); } g.fillStyle = PRINT[0]; g.fill(ring(1, r - 0.02)); K.line(g, K.smooth(pts), INK, 0.14); K.line(g, K.smooth(pts), METAL[0], 0.07);
      }
      if (part !== 'roll') {   // the key: a wire, its loop turns with the roll
        const phi = T.face == null ? -Q.turned : T.face, out = dir(phi), rl = tall ? 0.82 : 0.86, neck = wide + (tall ? 0.3 : 0.55), P = (s, r) => { const o = at(Q.u, s, z); return [o[0] + out[0] * r, o[1] + out[1] * r]; }, loop = []; for (let i = 0; i <= 26; i++) { const t = -PI / 2 + 0.24 + i / 26 * (TAU - 0.48); loop.push(P(neck + rl + Math.sin(t) * rl, Math.cos(t) * rl * 0.86)); }
        const wire = K.smooth([P(wide + 0.02, 0), P(neck - 0.2, 0), ...loop, P(neck - 0.2, 0)]); g.save(); if (T.dangle) { const n = P(neck - 0.2, 0); g.translate(n[0], n[1]); g.rotate(T.dangle); g.translate(-n[0], -n[1]); } K.line(g, wire, INK, 0.27 + LW * 2); K.line(g, wire, GOLD[1], 0.27); g.save(); g.translate(-0.035, -0.045); K.line(g, wire, GOLD[0], 0.17); g.restore(); g.restore(); T.loop = P(neck + rl, 0);
      }
    };
    T.turn(0, 0.33); return T;
  };
  Object.assign(K.tin, { L: L, W: W, H: H, R: R, CUT: CUT, TOP: TOP, INK: INK, GOLD: GOLD, METAL: METAL, PRINT: PRINT });
})();

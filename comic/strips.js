/* The page of this design: four slanted strips, packed like sardines, and the panel of the words after them. One strip is wide, the others are pressed narrow. On a computer they stand side by side, on a phone they lie one above the other.
   u runs across the strips, v along them: on a computer u is x and v is y, on a phone u is y and v is x. Between two strips lies a border: a cream gap with an ink line on both sides. A border is a weight on springs: it swings to its place, pushes its neighbours and bends like a string; and whoever lives beside it can press a belly into it.
   const S = KIT.strips(W): S.open, S.place(end): work it out anew, the words begin at end; S.go(i); S.over: the mouse is on strip i, which swells a little; S.step(dt); S.a(i, v), S.b(i, v): the two sides of strip i; S.path(i); S.box(i): { l, t, r, b, x, y, w, h }; S.s(i): 0 pressed, 1 wide, a little more or less while it swings */
(function () {
  'use strict';
  const K = window.KIT, { clamp, lerp, unit } = K, N = 17;
  // a line through points, drawn on from where p is; the corners in between are rounded off
  const trace = K.trace = (p, pts, first) => { const n = pts.length; if (first) p.moveTo(pts[0][0], pts[0][1]); else p.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); p.lineTo(pts[n - 1][0], pts[n - 1][1]); return p; };
  const belly = (z) => { z = 1 - z * z; return z > 0 ? z * z : 0; };
  K.strips = (W) => {
    const S = { open: 0, over: -1, B: Array.from({ length: 6 }, () => ({ x: 0, v: 0, f: 0, bow: 0, bv: 0 })), rest: [0, 0, 0, 0], on: [1, 1, 1, 1], words: 1, push: [0, 1, 2, 3].map(() => ({ a: 0, v: 0, r: 100 })), tall: false }, B = S.B, goal = [0, 0, 0, 0, 0, 0]; let u0, u1, v0, v1, lean, end, made = {};
    S.place = (stop) => {
      const w = W.w, h = W.h; S.tall = W.tall; S.m = Math.round(clamp(w * 0.0125, 8, 24)); S.q = Math.round(clamp(w * 0.0097, 7, 16)); S.lw = clamp(w * 0.0042, 4, 7); u0 = S.m; u1 = (S.tall ? h : w) - S.m; v0 = S.m; v1 = (S.tall ? w : h) - S.m; S.u0 = u0; S.u1 = u1; S.v0 = v0; S.v1 = v1;
      lean = S.lean = S.tall ? -clamp(w * 0.022, 7, 18) : (v1 - v0) * 0.032; end = stop; const all = end - u0 + S.q / 2; S.thin = Math.round(S.tall ? clamp(all * 0.162, 42, 104) : Math.min(all * 0.168, clamp(w * 0.089, 86, 156))); S.wide = all - 3 * S.thin; aim(); S.settle();
    };
    // where every border wants to be. on[i]: 0 as long as strip i is not there; words: 0 as long as the panel of the words is not there
    const aim = () => { const thin = (i) => S.on[i] * S.thin * (i === S.over ? 1.13 : 1); let others = 0; for (let i = 0; i < 4; i++) if (i !== S.open) others += thin(i); const last = lerp(u1 + S.q / 2, end, S.words), first = u0 - S.q / 2; for (let i = 0; i < 4; i++) S.rest[i] = i === S.open ? last - first - others : thin(i); goal[0] = first; for (let i = 0; i < 4; i++) goal[i + 1] = goal[i] + S.rest[i]; goal[5] = u1 + S.q / 2; };
    S.settle = () => { aim(); B.forEach((b, j) => { b.x = goal[j]; b.v = b.bow = b.bv = b.f = 0; }); made = {}; };
    S.go = (i) => { S.open = i; aim(); if (W.still) S.settle(); };
    S.kick = (j, v) => { if (j > 0 && j < 5 && !W.still) B[j].v += v; }; S.jolt = (i, f) => { S.kick(i, -f); S.kick(i + 1, f); };   // somebody knocks at his sides
    S.step = (dt) => {
      aim(); made = {}; B[0].x = goal[0]; B[5].x = goal[5]; if (W.still) return; const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, hard = (i) => S.on[i] > 0.5 ? Math.max(0, 0.7 * S.thin - B[i + 1].x + B[i].x) * 1500 : 0;   // whoever is pressed can only be pressed so far
      for (let s = 0; s < n; s++) {
        for (let j = 1; j < 5; j++) { const b = B[j], l = b.x - B[j - 1].x - S.rest[j - 1], r = B[j + 1].x - b.x - (j < 4 ? S.rest[j] : goal[5] - goal[4]); b.f = -190 * (b.x - goal[j]) - 90 * l + 90 * r - (j === 4 ? 21 : 13.5) * b.v + hard(j - 1) - (j < 4 ? hard(j) : 0); }
        for (let j = 1; j < 5; j++) { const b = B[j]; b.v += b.f * h; b.x += b.v * h; b.bv += (-620 * b.bow - 17 * b.bv - b.f * 0.3) * h; b.bow = clamp(b.bow + b.bv * h, -34, 34); }
      }
      for (let i = 3; i > 0; i--) if (!S.on[i]) { const b = B[i], c = B[i + 1]; b.x = c.x; b.v = c.v; b.bow = c.bow; b.bv = c.bv; }   // a strip that is not there yet: both its sides are one
    };
    // the middle of border j at v. The first and the last are the sides of the page: straight, and hardly moved by anybody
    const side = (j, v) => { const t = (v - v0) / (v1 - v0), b = B[j], L = j > 0 ? S.push[j - 1] : null, R = j < 4 ? S.push[j] : null; let u = b.x; if (j > 0 && j < 5) u += lean * (0.5 - t) * unit((u1 + S.q / 2 - b.x) / 60) + b.bow * 4 * t * (1 - t); const f = j ? 1 : 0.35; if (L && L.a && S.on[j - 1] > 0.5) u += L.a * belly((v - L.v) / L.r); if (R && R.a) u -= R.a * f * belly((v - R.v) / R.r); return u; };
    S.a = (i, v) => side(i, v) + S.q / 2; S.b = (i, v) => side(i + 1, v) - S.q / 2; S.mid = (i, v) => (side(i, v) + side(i + 1, v)) / 2; S.in = (i, v) => side(i + 1, v) - side(i, v) - S.q - S.lw;   // how much room there is between the two ink lines
    S.pitch = (i) => B[i + 1].x - B[i].x; S.s = (i) => (S.pitch(i) - S.thin) / (S.wide - S.thin); S.moves = (j) => Math.abs(B[j].v) + Math.abs(B[j].bv) + Math.abs(B[j].bow); S.there = (i) => S.pitch(i) > S.q + S.lw * 2;
    const at = (u, v) => S.tall ? [v, u] : [u, v], points = (j, d) => { const l = []; for (let i = 0; i < N; i++) { const v = v0 + (v1 - v0) * i / (N - 1); l.push(at(side(j, v) + d, v)); } return l; };
    // strip i, or the panel of the words (4)
    S.path = (i) => { if (made[i]) return made[i]; const p = new Path2D(); trace(p, points(i, S.q / 2), true); trace(p, points(i + 1, -S.q / 2).reverse()); p.closePath(); return made[i] = p; };
    S.box = (i) => { const v = (v0 + v1) / 2, a = S.a(i, v), b = S.b(i, v); return S.tall ? { l: v0, r: v1, t: a, b: b, x: v, y: (a + b) / 2, w: v1 - v0, h: b - a } : { l: a, r: b, t: v0, b: v1, x: (a + b) / 2, y: v, w: b - a, h: v1 - v0 }; };
    S.frame = (g, i) => { g.strokeStyle = S.INK; g.lineWidth = S.lw; g.lineJoin = 'round'; g.stroke(S.path(i)); }; S.INK = '#143c47'; return S;
  };
})();

/* The opening: the tin is shut, and everybody is in it. It rattles, the letters of the name hop off its label and into the panel of the words, the lid winds itself open, and one after the other they shoot out in high bows into their strips, which open under them. Then the tin falls on the sea, and the sardine has it for itself.
   KIT.start(W, S, all, say, T): begin(), step(dt), end(): everything is in its place at once; on */
(function () {
  'use strict';
  const K = window.KIT, A = K.cast, O = K.octopus, { clamp, lerp, unit, ease } = K, PI = Math.PI;
  // who lies where in the tin, in centimetres from its middle: x, y, how large, turned
  const PACK = [[3.1, 1.95, 0.0455, -0.05], [-2.4, 0.12, 2.08, -0.1], [0.8, -0.38, 0.0645, 0], [4.95, -0.75, 0.0465, 0]], IN = [[-34, 2], [-26, 18], [-32, 20], [-12, 30], [34, 2], [26, 18], [30, 22], [12, 30]], OUT = [[-40, -12, 0], [-34, 20, 0], [-71, 27, 0, 0.95], [-47, 60, 0, 0.95], [40, -20, 0], [40, 20, 0], [54, 56, 0, 0.9], [-9, 61, 0, 0.9]];
  const QUIET = 0.42, RATTLE = 0.58, NAME = 0.96, LID = 1.14, LATE = 0.054, HOP = 0.6, TEXT = 'Tiny Sardine';
  K.start = (W, S, all, say, T, V) => {
    const fish = all[0], tin = K.tin(false), M = { on: false, t: 0, v: 0 }, at = { x: 0, y: 0, u: 1 }, who = [], off = []; let fly = [], hop = 0, big = 1, out = 0, size = 1, held = 0;
    M.begin = () => {
      M.on = true; M.ready = false; M.t = M.v = hop = out = 0; S.on = [1, 0, 0, 0]; S.words = 0; S.settle(); for (let i = 0; i < 4; i++) { who[i] = { p: 0, v: 0, free: 0, gone: false }; if (i) all[i].me.is = 'away'; } say.t = -99; say.coming = coming; fish.tide = 0; fish.intro = draw; fish.from = null;
      big = S.tall ? 0.86 * W.w / 12.6 : Math.min(0.52 * W.w / 12.6, 0.62 * W.h / 7.6); const b = S.box(0); at.x = b.x; at.y = b.y; at.u = big; size = say.rows(0)[0].size; fly = say.name().map(() => 0); off.length = 0;
      const probe = K.sheet(2, 2).getContext('2d'), [[text, x, y, s]] = K.label.letters(false), N = K.NAME.set(probe, text, s, 0.03); [...TEXT].forEach((c, i) => { if (c !== ' ') off.push({ x: x + N.at[i], y: y - 0.33 * s, k: s / size }); });
    };
    // everything is in its place at once
    M.end = () => { if (!M.on) return; M.on = false; fish.intro = fish.from = null; fish.tide = 1; say.coming = null; say.t = 9; T.still(); S.on = [1, 1, 1, 1]; S.words = 1; S.settle(); for (const s of all) s.settle(); };

    /* ---------- where the tin is ---------- */
    const shake = () => { const t = (M.t - QUIET) / RATTLE; return t <= 0 || t >= 1 ? -1 : t; }, tilt = (t) => t < 0 ? 0 : Math.sin(t * PI * 4) * (1 - 0.3 * t), lift = (t) => t < 0 ? 0 : Math.abs(Math.sin(t * PI * 2)) * (1 - 0.3 * t), spun = () => tilt(shake()) * 0.065 + Math.sin(M.t * 1.1) * 0.004;
    const page = (p) => { const r = spun(), c = Math.cos(r), s = Math.sin(r), y = at.y - lift(shake()) * 0.4 * at.u; return { x: at.x + (p[0] * c - p[1] * s) * at.u, y: y + (p[0] * s + p[1] * c) * at.u, r: r }; };

    /* ---------- the letters, from the label to the words ---------- */
    const spots = []; const coming = (n, x, y) => { const p = fly[n]; if (!p) return null; if (p >= 1) return true; tin.turn(0.02, 0.32); const o = off[n], q = page(tin.spot(o.x, o.y, K.tin.TOP)), e = ease.both(p), up = Math.sin(p * PI), z = lerp(o.k * at.u, 1, p * p) * (1 + up * 0.16); spots[n] = [q.x, q.y]; return { x: lerp(q.x, x, e), y: lerp(q.y, y, ease.out(p)) - up * (S.tall ? 0.05 : 0.1) * W.h, a: lerp(q.r, 0, e) + up * (n % 2 ? 0.34 : -0.34), z: z }; };

    /* ---------- out they go ---------- */
    const shoot = (i) => {
      const P = PACK[i], q = page(P), z0 = P[2] * at.u / T.size[i](), f = T.air[i] = { i: i, x: q.x, y: q.y, a: i === 3 ? 0 : i === 2 ? PI / 2 : -0.1, dir: 1, s: 1, full: 1, sq: 0, sv: 9, t: 0, open: 0.62, mood: 'fly', crown: i === 1, zoom: z0 }; who[i].gone = true; out++; if (i === 1) all[1].me.crown = 1;
      T.play((function* () { yield* T.home(i, { takes: [0, 0.8, 0.82, 0.86][i], up: (S.tall ? 0.03 : i === 1 ? 0.1 : 0.17) * W.h, also: (u) => { f.zoom = lerp(z0, 1, ease.both(u)); if (u > 0.46 && !S.on[i]) { S.on[i] = 1; S.kick(i, -260); } } }); })(), 'start'); if (out === 3) V.calm(3.2);
    };

    M.step = (dt) => {
      if (!M.on) return; if (M.t > QUIET - 0.06 && M.t < QUIET && M.left() && held < 0.7) { held += dt; return; } M.t += dt; const t = M.t; if (t > NAME - 0.06 && !S.words) { S.words = 1; say.dirty(); } if (t > NAME) fly = fly.map((p, n) => { const q = clamp(p + (t > NAME + n * LATE ? dt / HOP : 0), 0, 1); if (p < 1 && q >= 1) say.land(n); return q; }); if (say.t < -9 && t > NAME + HOP + 0.16) say.t = 0;
      // the lid; whoever is free springs up a little, and is gone
      if (t > LID && M.v < 1) M.v = Math.min(1, M.v + dt * (0.2 + 1.24 * Math.sin(PI * clamp(M.v * 0.94 + 0.05, 0, 1)))); const edge = M.v > 0 ? tin.roll(M.v).u : 99; for (let i = 1; i < 4; i++) { const w = who[i], free = edge < PACK[i][0] - (i === 1 ? 1.5 : 0.7); K.swing(w, 'p', 'v', free ? 1 : 0, 190, 12, dt); if (free) { w.free += dt; if (w.free > 0.13 && !w.gone) shoot(i); } } if (edge < 4.3) hop = Math.min(1, hop + dt / 0.62);
      // it keeps to the middle of its strip, and gets smaller with it
      const b = S.box(0), long = (t > NAME - 0.38 ? (S.words ? S.rest[0] : S.wide + 3 * S.thin) + [1, 2, 3].reduce((n, i) => n + (S.on[i] ? S.thin : 0), 0) - out * S.thin : S.u1 - S.u0) - S.q, mid = S.u0 + long / 2, u = S.tall ? Math.min(big, 0.8 * long / 7.6) : Math.min(big, 0.83 * long / 12.9); at.x = K.near(at.x, S.tall ? b.x : mid - 0.012 * long, 0.07, dt); at.y = K.near(at.y, S.tall ? mid : b.y, 0.07, dt); at.u = K.near(at.u, u, 0.07, dt);
      // empty: it tips over and falls on the sea, which comes up; the sardine is thrown out of it and dives in
      if (M.v >= 1 && out === 3 && hop >= 1 && !fish.from) { fish.from = { x: at.x, y: at.y, u: at.u, e: 0, seat: PACK[0] }; fish.intro = null; fish.me.startled = 0.7; } const f = fish.from; if (f) { f.e = Math.min(1, f.e + dt / 0.56); fish.tide = ease.out(unit(f.e * 1.1)); if (f.e >= 1) { fish.from = null; fish.tide = 1; fish.boat.v += 9 * fish.u; fish.boat.w += 1.1; const s = fish.sway(); for (const d of [-1, 1]) T.drops(s.x + d * 5.6 * fish.u, fish.level(), 6, 0.9); fish.wash(5); fish.leap(); M.on = false; say.coming = null; } }
    };

    /* ---------- the picture, inside the first strip ---------- */
    const blink = () => { const t = (W.t + 1) % 2.3; return t < 0.13 ? Math.sin(t / 0.13 * PI) : 0; };
    const inside = (g) => {
      const t = M.t, put = (i, draw) => { const w = who[i], q = PACK[i]; if (w.gone) return; const k = q[2] * lerp(0.8, 1, w.p); g.save(); if (w.p < 0.5) g.clip(tin.hole); g.translate(q[0], q[1]); g.rotate(q[3]); g.scale(k, k); draw(g, w); g.restore(); };
      put(1, (g) => { A.donut(g, 0, 0, 1, 1, { top: -0.62, lw: 0.066 }); A.crown(g, W, 0.045, -0.8, 1.06, 0.09); }); put(3, (g) => { g.scale(-1, 1); g.rotate(-0.13); K.teeth(g, 0.6 + Math.sin(t * 9) * 0.06, 0.2); });
      put(2, (g, w) => O(g, { m: O.shape(0, 1, 0, 1.1, 0.98), tips: OUT.map((p, j) => { const s = unit(w.p * 1.1), e = [lerp(IN[j][0], p[0], s), lerp(IN[j][1], p[1], s), 0]; if (p[3] != null) e[3] = p[3]; return e; }), u: 0, mood: 'reach', look: [0.2, -0.3], lid: blink(), t: W.t, wave: 1.1, beat: 1.7, ink: 0.72, ways: O.inTin(false, W.t, w.p) }));
    };
    const label = () => K.still('label', 13, 7.3, 6.5, 3.65, big * W.q, (g) => { g.beginPath(); g.rect(-6.5, -3.65, 13, 7.3); g.clip(); K.label(g, false, { nameless: true, fishless: true }); }); M.warm = [label]; const printed = K.label.fish(false);
    // everything that is still to come, drawn once under the first picture: the first time a graphics card draws a thing it takes its time over it
    M.rehearse = (g) => { M.ready = true; const keep = [M.v, hop, fly]; g.save(); g.clip(S.path(0)); for (const v of [0.12, 0.55, 1]) { M.v = v; hop = v < 0.2 ? 0 : 0.5; fly = fly.map(() => v > 0.2 ? 0.5 : 0); for (let i = 1; i < 4; i++) who[i].p = v < 0.2 ? 0.2 : 1; draw(g); } for (let i = 1; i < 4; i++) who[i].p = 0; [M.v, hop, fly] = keep; g.restore(); };
    const draw = (g) => {
      const p = page([0, 0]), L = say.name(); g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(at.u, at.u); tin.turn(0.02, 0.32); tin.face = M.v > 0 && M.v < 1 ? null : 0; tin.dangle = -tilt(shake()) * 0.5; const up = lift(shake()); tin.shadow(g, 'rgba(140,58,10,.24)', 0.28 + up * 0.2, 0.34 + up * 0.4); tin.back(g, { side: K.diamonds }); if (M.v > 0.02) { inside(g); tin.front(g, 1.15); }
      tin.lid(g, M.v, (g) => { label().put(g); if (!hop) K.at(g, printed[0], printed[1], printed[2], K.sardine.LEAP, (g) => K.sardine(g, { lw: 2.6 })); for (const part of ['line', 'face']) L.forEach((q, n) => { if (fly[n]) return; const d = q.l[part], o = off[n]; g.drawImage(d.c, o.x - d.w * o.k / 2, o.y - d.h * o.k / 2, d.w * o.k, d.h * o.k); }); }); tin.winder(g, M.v);
      // the printed sardine has hopped off the label, over the edge and into the tin
      if (hop) { const q = PACK[0], e = ease.soft(hop), a = tin.spot(printed[0], printed[1], K.tin.TOP), h = Math.sin(hop * PI); K.at(g, lerp(a[0], q[0], e), lerp(a[1], q[1], hop * hop) - h * 2.2, lerp(printed[2], q[2], e) * (1 + h * 0.35), lerp(K.sardine.LEAP, q[3], e) - Math.sin(hop * PI * 2) * 0.5, (g) => K.sardine(g, { lw: 3, tail: Math.sin(W.t * (hop < 1 ? 26 : 3)) * (hop < 1 ? 0.4 : 0.16), fin: hop < 1 ? -0.4 : 0.1, mouth: hop < 1 ? 'cheer' : 'smile', look: [0.5, -0.2] })); } g.restore();
    };
    return M;
  };
})();

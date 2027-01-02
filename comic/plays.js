/* What one can touch in the strip that is open, and the hand that shows it once: the sardine leaps, the donut bakes another one, the octopus is pulled and flung, the teeth are flicked. */
(function () {
  'use strict';
  const K = window.KIT, { clamp, lerp, unit, ease } = K, PI = Math.PI, TAU = K.TAU;
  K.plays = (W, S, all, say, T, V) => {
    const [fish, donut, octo, teeth] = all, { wait, during, both } = T, P = { shown: [0, 0, 0, 0], idle: 0 }, pull = octo.pull; let flips = 0, baked = 0, flung = 0, marks = [];
    const begin = (script) => { T.stop('visit'); T.play(script, 'play'); V.calm(1.6); };

    /* ---------- the donut: another one, and off it hops over the frames ---------- */
    P.hopper = function* (n) { const b = T.bake(); T.star = b; const way = n % 3; if (way === 1 && !S.tall) { yield* T.hop(b, V.head(0, b.r)); all[0].hit(0.8); yield* T.hop(b, () => ({ x: -b.r * 2.4, y: 0.5 * W.h })); b.gone = true; return; } const i = way === 2 ? 3 : 2; if (T.air[i]) { yield* T.hop(b, () => ({ x: W.w + 60, y: 0.3 * W.h })); b.gone = true; return; } yield* T.hop(b, V.head(i, b.r)); all[i].hit(0.8); yield* V.down(b); yield* T.hop(b, () => { const x = S.tall ? 0.62 * W.w : S.b(3, S.v1 - 30) + S.q + S.lw + b.r + 0.03 * W.w; return { x: x, y: say.lane.y(x) - b.r }; }, { up: 0.014 * W.h, takes: 0.34 }); yield* T.roll(b); };

    /* ---------- the octopus ---------- */
    P.grab = () => { if (octo.me.is !== 'home' || S.open !== 2) return false; T.held = true; T.stop('visit'); T.stop('demo'); octo.me.is = 'pull'; P.shown[2] = 1; return true; };
    P.drag = (x, y) => { const d = Math.hypot(x, y), far = S.tall ? 74 : 142, f = d ? far * (1 - Math.exp(-d / octo.k / far * 1.15)) / d : 0; pull.x = x * f; pull.y = Math.max(y * f, -34); pull.vx = pull.vy = 0; };
    P.let = () => { T.held = false; if (octo.me.is !== 'pull') return; octo.me.is = 'home'; const d = Math.hypot(pull.x, pull.y); if (d < (S.tall ? 18 : 26)) { pull.vy += 160; octo.feel('happy', 0.7); return; } T.play(P.fling(), 'play'); V.calm(1.8); };
    // he flies where he was not pulled to, over the frame, and sticks to whoever he meets
    P.fling = function* () {
      const d = Math.hypot(pull.x, pull.y) || 1, n = [-pull.x / d, -pull.y / d], q = octo.spot(), side = S.tall ? n[0] * 0.3 + 0.2 * (flung % 2 ? 1 : -1) : n[0], goal = side < -0.12 ? flung % 3 === 2 ? 0 : 1 : 4; flung++; octo.me.is = 'away'; const f = T.air[2] = { i: 2, x: q.x, y: q.y, a: Math.atan2(n[1], n[0]) + PI / 2, dir: 1, s: 1, full: 1, sq: 0, sv: 0, t: 0, mood: 'fly', z: 1 }; pull.x = pull.y = pull.vx = pull.vy = 0; octo.bend.v -= 6; T.star = f;
      if (goal === 4) { yield* V.onGlass(f); yield* V.drops(); octo.feel('happy', 1); return; } else {
        const on = all[goal], at = () => goal ? { x: on.me.x, y: on.me.y } : on.spot(), z = goal ? clamp(donut.spot().r * 2.1 / (octo.k * 150), 0.42, 0.9) : S.tall ? 0.5 : 0.62; yield* T.fly(f, at, { a: 0, also: (u) => { f.z = lerp(1, z, u); } }); f.pose = 'flat'; f.mood = 'splat'; f.out = 0.5; f.sv += 8; f.z = z; on.hit(1.5); S.jolt(goal, 240); T.pop(f.x, f.y, z * octo.k * 92, K.octopus.INK);
        yield* during(1.25, (u) => { const p = at(); f.out = Math.min(1, 0.5 + u * 4); f.mood = u > 0.3 ? 'happy' : 'splat'; f.x = p.x + Math.sin(u * 46) * (u > 0.55 ? 3.5 : 0); f.y = p.y; f.a = Math.sin(u * 30) * 0.05 * unit((u - 0.5) * 4); }); on.me.sv += goal ? 14 : -12; S.jolt(goal, 300); T.pop(f.x, f.y, z * octo.k * 92, K.octopus.INK, [-PI * 0.9, -PI * 0.1, 9]);
      }
      f.pose = 'fly'; f.mood = 'fall'; yield* T.home(2, { also: (u) => { f.z = lerp(f.z, 1, u); } }); octo.feel('happy', 1);
    };
    // a tap: he is pulled and let go without a hand. show: a hand comes and does it
    P.pulls = function* (show) {
      if (show) { const h = T.hand = { i: 2, ink: K.octopus.INK, z: (S.tall ? 1.25 : 1.35) * octo.k, rot: S.tall ? -0.95 : -0.7, far: 3, at: () => { const q = octo.spot(); return { x: q.x + 17 * octo.k, y: q.y + 13 * octo.k }; } }; yield* during(0.34, (u) => { h.far = 3 * (1 - ease.out(u)); }); yield* wait(0.14); }
      if (octo.me.is !== 'home') return; octo.me.is = 'pull'; const y = S.tall ? 62 : 112, x = (flung % 2 ? 1 : -1) * (S.tall ? 30 : 34); yield* during(show ? 0.85 : 0.3, (u) => { const e = ease.both(u); pull.x = x * e; pull.y = y * e; pull.vx = pull.vy = 0; }); yield* wait(show ? 0.22 : 0.08); octo.me.is = 'home'; if (T.hand) { const p = T.hand.at(); T.hand.at = () => p; T.hand.end = true; } yield* P.fling();
    };

    /* ---------- the teeth ---------- */
    // what they can bite: { at(): its top, where they come down; r: how large the bite is; k: how large the teeth are there; bite(), heal(), jolt(v), crumbs, ink }
    // the letters, one after the other: [row, letter, how far beside its middle]
    const WAY = [[0, 4, 0.1], [1, 3, 0], [0, 8, 0.03], [1, 2, 0], [0, 1, 0], [1, 4, 0]], ROW = [[0, 4, 0.1], [0, 6, 0], [0, 1, 0], [0, 12, 0], [0, 8, 0.03]]; let nth = 0;   // WAY: the name stands in two lines, ROW: in one
    const letter = () => { const l = say.rows().length < 2 ? ROW : WAY, q = l[nth++ % l.length], r = say.rows()[q[0]], i = q[1], t = r.w.list[i], hop = r.hop[i], size = r.size, d = q[2] * size; return { r: size * 0.25, k: clamp(size * 0.0112, 0.5, 1.4), crumbs: ['#ffffff', '#ffe9bd', '#ffe45c'], jolt: (v) => { hop.v += size * v; hop.w += v * 0.5; r.hop.forEach((h, j) => { if (j !== i) h.v -= size * v * 0.28 / (1 + Math.abs(j - i) * 0.5); }); }, bite: () => r.w.bite(i, d / t.k, size * 0.25 / t.k), heal: () => { r.w.heal(i); hop.v -= size * 2.6; }, at: () => { const c = Math.cos(r.rot), s = Math.sin(r.rot), a = r.rot + t.a, x = t.x + Math.sin(t.a) * size * 0.36 + Math.cos(t.a) * d, y = t.y - Math.cos(t.a) * size * 0.36 + Math.sin(t.a) * d; return { x: r.x + x * c - y * s, y: r.y + x * s + y * c + hop.y, a: a }; } }; };
    const piece = () => { const C = teeth.cake, z = teeth.cakeAt().z; return { r: 26 * z, k: z * 1.06, crumbs: K.crumbs('party'), jolt: (v) => { C.sv += v * 2; }, bite: () => { C.bite = -16; }, heal: () => { C.bite = null; C.sv -= 9; }, at: () => { const c = teeth.cakeAt(); return { x: c.x - 16 * z, y: c.top + C.sq * 3 * z, a: 0 }; } }; };
    const heal = () => { for (const m of marks) m.heal(); marks = []; }, KINDS = [['cake', 'letter', 'miss', 'donut', 'frame'], ['letter', 'miss', 'donut', 'frame']];
    P.flick = function* (how) {
      const g = teeth.gran, D = teeth.dog; if (teeth.me.is !== 'home' || S.open !== 3) return; const l = KINDS[S.tall ? 1 : 0], kind = how || l[flips++ % l.length]; g.sv -= 7; const f = yield* T.leave(3); g.gone = 0.5; T.star = f; f.open = 0.6; const m = teeth.mouth(); T.pop(m.x + 10 * teeth.kg, m.y + 4 * teeth.kg, 46 * teeth.kg, K.teeth.INK, [-1.1, -0.45, 3], [0.1, 0.65, 3]);
      if (kind === 'donut') { yield* V.chomp(f); yield* T.home(3); return; }
      const wrong = kind === 'miss', to = wrong && !S.tall || kind === 'cake' ? piece() : letter(), p0 = to.at(), k = kind === 'frame' ? T.size[3]() * 0.85 : to.k, z = k / T.size[3](), r = to.r, above = (far) => { const p = to.at(); return { x: p.x + Math.sin(p.a) * far, y: p.y - Math.cos(p.a) * far }; }, grow = (u) => { f.z = lerp(1, z, u); };
      if (kind === 'frame') {   // the frame itself
        const y = (S.tall ? 0 : S.v0 + 0.3 * (S.v1 - S.v0)), at = () => S.tall ? { x: 0.62 * W.w, y: S.b(3, 0.62 * W.w) - 24 * k } : { x: S.b(3, y) - 26 * k, y: y }; yield* T.fly(f, at, { a: S.tall ? PI / 2 : 0, spin: -1, also: grow }); yield* during(0.07, (u) => { f.open = lerp(1.02, 0.1, u); }); S.kick(4, S.tall ? 260 : 380); const q = at(); T.pop(q.x + (S.tall ? 0 : 26 * k), q.y + (S.tall ? 24 * k : 0), 50 * k, S.INK, ...(S.tall ? [[-PI * 1.02, -PI * 0.8, 3], [-PI * 0.2, PI * 0.02, 3]] : [[-PI * 0.75, -PI * 0.45, 4], [PI * 0.45, PI * 0.75, 4]])); yield* during(0.85, (u) => { const q = at(); f.x = q.x + Math.sin(u * 60) * 2.5 * (1 - u); f.y = q.y; f.open = 0.1 + 0.05 * Math.sin(u * 40); }); yield* T.home(3, { also: (u) => { f.z = lerp(z, 1, u); } }); return;
      }
      // one backflip, or one too many
      yield* T.fly(f, () => above(wrong ? 37 * k : 47 * k - r * 0.8), { a: (wrong ? -PI / 2 : PI / 2) + p0.a, spin: wrong ? -2 : -1, takes: wrong ? 1.05 : 0.85, up: kind === 'letter' ? 0.1 * W.h : 0.24 * W.h, r: 50 * k, also: (u) => { grow(u); if (u > 0.8) f.open = lerp(0.6, 1.02, (u - 0.8) / 0.2); } });
      if (!wrong) {
        yield* during(0.07, (u) => { f.open = lerp(1.02, 0.02, u); }); to.bite(); marks.push(to); to.jolt(5.2); const p = to.at(); T.crumbs(p.x, p.y, 8, to.crumbs, K.teeth.INK, 0.85); T.pop(p.x, p.y - 14 * k, 60 * k, K.teeth.INK, [-PI * 1.04 + p.a, -PI * 0.74 + p.a, 4], [-PI * 0.26 + p.a, PI * 0.04 + p.a, 4]);
        yield* during(0.87, (u) => { const t = u * 0.94, c = above(47 * k - r * 0.8); f.open = t > 0.25 && t < 0.81 ? 0.02 + 0.2 * Math.abs(Math.sin((t - 0.25) / 0.56 * PI * 2)) : 0.02; f.x = c.x; f.y = c.y; }); yield* T.home(3, { also: (u) => { f.z = lerp(z, 1, u); } }); yield* wait(0.5); heal(); return;
      }
      // the wrong way round: they stand on their hinge, tip over and fall to the dog, who puts them in and grins
      to.jolt(2.6); yield* during(0.74, (u) => { const t = u * 0.74, q = Math.sin(t * 15) * 0.1 * (0.4 + t * 1.6) - ease.in(unit((t - 0.42) / 0.3)) * 0.9, c = above(37 * k); f.a = -PI / 2 + p0.a + q; f.x = c.x + Math.sin(q) * 37 * k; f.y = c.y + (1 - Math.cos(q)) * 37 * k; f.open = 0.5; });
      const d = () => teeth.inDog(); yield* T.fly(f, d, { a: PI / 2, spin: -1, up: 0.03 * W.h, takes: 0.62, also: (u) => { f.z = lerp(z, d().k / T.size[3](), u); } }); T.air[3] = null; teeth.me.is = 'dog'; D.sv -= 8; D.fv += 16; D.hv -= 260; const s = teeth.snout(); T.star = { x: s.x, y: s.y }; T.pop(s.x, s.y, 92 * teeth.kd, K.teeth.INK, [-PI * 0.86, -PI * 0.66, 3], [-PI * 0.34, -PI * 0.14, 3]); yield* wait(0.35); T.glint(() => { const q = teeth.snout(); return { x: q.x - 31 * teeth.kd, y: q.y + teeth.kd }; }, 13 * teeth.kd); yield* wait(1.9);
      const q = teeth.inDog(); D.sv += 6; teeth.me.is = 'away'; T.air[3] = { i: 3, x: q.x, y: q.y, a: 0.1, dir: 1, s: 1, full: 1, sq: 0, sv: 0, t: 0, open: 0.5, z: q.k / T.size[3]() }; yield* T.home(3, { up: 0.16 * W.h, also: (u) => { const f = T.air[3]; if (f) f.z = lerp(q.k / T.size[3](), 1, u); } });
    };
    // the finger that flicks them: in from below, one flick, and it is gone
    P.flicks = function* () { const k = teeth.kg, low = S.tall, h = T.hand = { i: 3, ink: K.teeth.INK, z: (low ? 1.12 : 1.24) * k, rot: low ? -0.95 : -0.12, far: 3.4, jab: 0, at: () => { const m = teeth.mouth(); return { x: m.x + ((low ? 38 : 30) - h.jab * 10) * k, y: m.y + ((low ? 38 : 52) - h.jab * (low ? 16 : 24)) * k }; } };   // on a phone there is no room below her: it comes from the corner
      teeth.gran.wake = 1.2; T.star = { x: 0, y: 0 }; Object.defineProperties(T.star, { x: { get: () => h.at().x }, y: { get: () => h.at().y } }); yield* during(0.36, (u) => { h.far = 3.4 * (1 - ease.out(u)); }); yield* wait(0.12); yield* during(0.09, (u) => { h.jab = ease.in(u); }); h.end = true; yield* P.flick(); };

    /* ---------- a tap in the open strip ---------- */
    P.tap = (x, y) => {
      const i = S.open; P.shown[i] = 1; if (T.hand) T.hand.end = true; if (i === 0) { if (!T.air[0] && !(fish.me.t < 0 && flips++ % 3 === 2 && !T.busy() && (T.play(V.leap(3), 'play'), true))) fish.leap(); V.calm(1.4); } else if (i === 1) { if (T.buns.length < 9) { T.stop('visit'); T.play(P.hopper(baked++), 'play'); } V.calm(1.5); } else if (i === 2) { if (octo.me.is === 'home' && !T.busy('play')) begin(P.pulls(false)); } else if (!T.busy('play')) { const d = teeth.snout(), on = Math.hypot(x - d.x, y - d.y) < 90 * teeth.kd; begin(on && teeth.me.is === 'home' ? P.flick('miss') : P.flick()); }
    };
    // whoever only looks is shown once how it is done
    V.own = () => T.play(S.open === 2 ? P.pulls(false) : P.flick(), 'visit'); P.step = (dt) => { if (W.still || S.open < 2 || P.shown[S.open] || T.busy()) { P.idle = 0; return; } P.idle += dt; if (P.idle > 0.75) { P.shown[S.open] = 1; T.play(S.open === 2 ? P.pulls(true) : P.flicks(), 'demo'); } };
    P.leave = () => { heal(); T.held = false; P.idle = 0; T.stop(); };
    return P;
  };
})();

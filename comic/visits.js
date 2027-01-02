/* The visits: small jokes that happen over the frames, one at a time, each with a beginning, a middle and an end. Whoever is visited feels it, and everybody else looks on. Which one comes next depends on whose strip is open.
   V.step(dt) begins them by itself; V[name]() is the script of one: three, crown, bite, leap, glass, lick */
(function () {
  'use strict';
  const K = window.KIT, { clamp, lerp, unit, ease } = K, PI = Math.PI, DOUGH = ['#ff8fbc', '#f9c57c', '#e39a4c'];
  K.visits = (W, S, all, say, T) => {
    const [fish, donut, octo, teeth] = all, { wait, during, both } = T, V = { on: true, gap: 1.2, n: [0, 0, 0, 0] }, INK = K.donut.INK;
    // the place from which something r large knocks at the head of i
    const head = V.head = (i, r) => () => { const p = all[i].top(); return { x: p.x, y: p.y - (r || 0) * 0.9 }; };
    const foot = (n) => S.tall ? S.v0 + (0.3 + 0.1 * n) * W.w : S.b(3, S.v1 - 30) + S.q + S.lw + say.lane.r + 0.012 * W.w + 0.05 * W.w * n, star = () => say.spots[say.now].star;

    // from a head down to the foot of the last strip: from there it is only a small hop over the frame, and no word is in its way
    const corner = (r) => ({ x: S.open === 3 ? S.b(3, S.v1 - 30) - r * 1.35 : S.mid(3, S.v1 - 30), y: S.v1 - S.lw / 2 - r }); V.down = function* (b) { if (S.tall) return; if (S.open === 3) { yield* T.hop(b, () => { const d = teeth.snout(); return { x: d.x + 14 * teeth.kd, y: d.y - 88 * teeth.kd - b.r }; }); teeth.dog.sv -= 7; teeth.dog.fv += 10; } yield* T.hop(b, () => corner(b.r)); };
    // he is pressed so hard that three small donuts pop out of him. They bounce on somebody's head and roll away along the foot of the words; one knocks at the star, one the dog snaps
    V.three = function* (who) {
      const one = function* (n) {
        yield* wait(n * 0.52); const b = T.bake(); T.star = b; yield* T.hop(b, head(who, b.r), { up: (S.tall ? 0.055 : 0.14) * W.h }); all[who].hit(0.8); T.pop(b.x, b.y + b.r * 0.6, b.r * 1.5, S.INK, [-PI * 0.95, -PI * 0.72, 3], [-PI * 0.28, -PI * 0.05, 3]); T.star = b;
        if (n === 2 && S.open === 3) { const D = teeth.dog; D.busy = true; yield* T.hop(b, () => { const d = teeth.muzzle(); return { x: d.x, y: d.y }; }, { up: 0.07 * W.h }); b.gone = true; D.sv -= 9; D.fv += 16; D.hv -= 220; const d = teeth.muzzle(); T.crumbs(d.x, d.y - 8 * d.z, 6, DOUGH, INK, 0.7); T.pop(d.x, d.y - 20 * d.z, 92 * d.z, K.teeth.INK, [-PI * 0.86, -PI * 0.66, 3], [-PI * 0.34, -PI * 0.14, 3]); yield* wait(0.5); D.busy = false; return; }
        const s = star(), knocks = n === 1 && s && !S.tall;
        const to = () => { const x = S.tall ? Math.max(foot(n), Math.min(all[who].top().x + 0.12 * W.w, 0.72 * W.w)) : foot(n); return { x: x, y: say.lane.y(x) - b.r }; }; yield* V.down(b); yield* T.hop(b, to, { up: 0.014 * W.h, takes: 0.34 }); if (knocks) { const v = yield* T.roll(b, 0, s.x - 0.03 * W.w), y = b.y; yield* T.hop(b, () => ({ x: s.x, y: y - 0.026 * W.h }), { up: 0, takes: 0.14 }); say.bump(-4.6); yield* T.hop(b, () => ({ x: s.x + 0.03 * W.w, y: y }), { up: 0, takes: 0.16 }); yield* T.roll(b, v); } else yield* T.roll(b);
      }; yield* both(one(0), one(1), one(2));
    };

    // the octopus wants to be king too: an arm comes slowly over the frame and takes the crown. Until the donut jumps over and has it back
    V.crown = function* () {
      const z = octo.k * (S.tall ? 0.72 : 0.86), C = () => donut.crown(), grip = (c) => [c.w * 0.34, -c.w * 0.3], root = () => S.tall ? octo.root(-16, -24) : octo.root(-22, 2); octo.feel('sly', 2.6); { const c = C(); T.star = { x: c.x, y: c.y }; } yield* wait(0.4);
      const arm = T.arm = { u: 0, z: z, root: root, to: () => { const c = C(), d = grip(c); return { x: c.x + d[0], y: c.y + d[1] }; }, up: (S.tall ? 0.05 : 0.13) * W.h, curl: 0.5, sway: 1.5 }, tip = () => { const p = T.limb(arm, arm.u); return p[p.length - 1]; };
      yield* during(1.15, (u) => { arm.u = u < 0.55 ? 0.62 * ease.soft(u / 0.55) : 0.62 + 0.38 * ease.soft((u - 0.55) / 0.45); }); arm.curl = -1.3; donut.me.w += 1.6; yield* wait(0.16);
      const c = C(), d = grip(c); donut.me.crown = 0; T.crown = { x: c.x, y: c.y, w: c.w, a: c.a }; donut.me.sv -= 5; yield* during(0.62, (u) => { arm.u = Math.max(0.06, 1 - ease.both(u)); const e = tip(), h = octo.hat(), v = ease.soft((u - 0.72) / 0.28); T.crown.x = lerp(e[0] - d[0], h.x, v); T.crown.y = lerp(e[1] - d[1], h.y, v); T.crown.w = lerp(c.w, h.w, v); T.crown.a = lerp(c.a + Math.sin(u * PI) * 0.35, h.a, v); });
      T.arm = null; T.crown = null; octo.me.crown = 1; octo.me.sv -= 7; octo.feel('happy', 3); T.star = octo.hat(); T.glint(() => { const h = octo.hat(); return { x: h.x + h.w * 0.2, y: h.y - h.w * 0.62 }; }, octo.hat().w * 0.3); yield* wait(1); donut.me.w += 3.4; S.jolt(1, 110); yield* wait(0.2); donut.me.w -= 6; S.jolt(1, 110); yield* wait(0.24);
      const f = yield* T.leave(1); T.star = f; yield* T.fly(f, () => { const p = octo.top(), h = octo.hat(); return { x: p.x - h.w * 0.1, y: p.y - T.size[1]() * 0.95 - h.w * 0.35 }; }, { takes: 0.56 }); octo.hit(1.4); octo.feel('splat', 0.7); f.sv += 10; yield* both(T.crowned(), T.home(1, { up: 0.12 * W.h })); octo.feel('sulk', 1.5); T.glint(() => { const q = donut.crown(); return { x: q.x + q.w * 0.16, y: q.y - q.w * 0.6 }; }, donut.crown().w * 0.24); yield* wait(0.4);
    };

    // the teeth climb over and bite the donut, who jumps
    V.bite = function* () { const f = yield* T.leave(3); if (S.open === 3) teeth.gran.sv -= 7; T.star = f; yield* V.chomp(f); yield* T.home(3); };
    V.chomp = function* (f) {
      const a = S.tall ? -0.62 : -0.66, z = T.size[3], at = () => { const e = donut.edge(a); return { x: e.x + Math.cos(a) * z() * 27, y: e.y + Math.sin(a) * z() * 27 }; }; yield* T.fly(f, at, { a: a + PI, spin: -1 }); f.open = 1.02; yield* during(0.07, (u) => { f.open = lerp(1.02, 0.04, u); });
      const e = donut.edge(a), r = z() * 54; donut.bite(a); donut.hit(1.7); S.jolt(1, 260); T.crumbs(e.x, e.y, 9, DOUGH, INK); T.pop(e.x, e.y, r, INK, [a - 1.9, a - 1.25, 4], [a + 1.25, a + 1.9, 4]); yield* during(0.7, (u) => { const p = at(); f.x = p.x + Math.cos(a) * 5 * u; f.y = p.y + Math.sin(a) * 5 * u; f.open = 0.04 + 0.22 * Math.abs(Math.sin(u * PI * 2)); }); donut.me.sv += 12; S.jolt(1, 200);
    };

    // the sardine leaps out of its strip over the others, bounces on a head and splashes down at home
    V.leap = function* (who) {
      while (fish.me.t >= 0) yield;       const f = yield* T.leave(0), y0 = Math.min(f.y, fish.level()); T.star = f; if (S.open) T.drops(f.x, y0, 7, 0.75); else fish.splash(7, 0.75); fish.wash(3); const r = T.size[0]() * 17; yield* T.fly(f, head(who, r), { a: 0.1 }); all[who].hit(1.1); f.sv += 9; f.mouth = 'cheer'; T.pop(f.x, f.y + r * 0.7, r * 1.7, S.INK, [-PI * 0.98, -PI * 0.8, 3], [-PI * 0.2, -PI * 0.02, 3]); yield* T.home(0); if (S.open) T.drops(fish.seat().x, fish.level(), 9, 1); yield* wait(0.3);
    };

    // his neighbours press him until he shoots out, and he hits the glass of the screen: beside the words, where there is none, or before the strips. He slides down it a little, looks out, and goes home
    const pane = V.pane = () => { const s = star(), z0 = T.size[2](), b = S.box(S.open); if (s && !S.tall && S.open !== 2) { const z = Math.min(s.r * 0.0162, (s.y + s.r * 0.08 - say.spots[say.now].free[1]) / 100); return { x: s.x, y: s.y + s.r * 0.08, z: z / z0, star: true }; } return { x: b.x, y: S.tall ? b.t + 0.45 * b.h : S.open === 2 ? S.v0 + 0.3 * b.h : 0.47 * W.h, z: S.tall ? Math.min(W.w * 0.0026, b.h * 0.0052) / z0 : 1.12, far: (S.tall ? 0.24 : S.open === 2 ? 0.47 : 0.1) * b.h }; };
    V.onGlass = function* (f) {
      const p = pane(), z = p.z * T.size[2](); if (p.star) { const z1 = p.z * 0.85, r = 34 * z1 * T.size[2](); yield* T.fly(f, () => corner(r), { a: 0, also: (u) => { f.z = lerp(1, z1, u); } }); f.sv -= 10; S.jolt(3, 120); yield* T.fly(f, () => ({ x: p.x - 0.085 * W.w, y: S.v1 - S.lw / 2 - r }), { up: 0.012 * W.h, a: 0.5, takes: 0.5 }); f.sv -= 9; }   // to the star he goes along the foot, below the words
      yield* T.fly(f, () => p, { up: p.star ? 0.03 * W.h : undefined, a: -0.06, also: (u) => { f.z = lerp(p.star ? p.z * 0.85 : 1, p.z * 0.85, u * u); } }); f.pose = 'flat'; f.mood = 'splat'; f.z = p.z; f.out = 0.5; f.slip = 0; f.sv += 9; f.a = -0.06; f.shine = p.star ? null : { x: p.x, y: p.y, u: 0 }; say.jump(S.tall ? 0.5 : 0.9, p.x); T.pop(p.x, p.y, z * 104, K.octopus.INK); if (p.star) say.bump(5); else S.kick(4, 120); if (!S.open) fish.hit(0.4);
      yield* during(0.16, (u) => { f.out = lerp(0.5, 1, ease.out(u)); if (f.shine) f.shine.u = ease.out(u); }); yield* wait(0.55); f.mood = 'calm'; f.look = [0, 0]; yield* wait(0.3);
      // nothing holds for long: he slides, slowly, and has plenty of time to think. He looks down, he looks at you, and then he falls out of the page
      if (p.star) { yield* during(1.15, (u) => { const a = say.knock.a; say.knock.v += Math.sin(u * 26) * 0.9; f.a = -0.06 + a * 0.8; f.slip = ease.soft(u) * 0.7; f.y = p.y + ease.in(u) * 0.34 * z * 100; f.look = [0, u > 0.4 ? 0.9 : 0]; }); say.bump(-4); }
      else { const takes = S.open === 2 ? 2.7 : 1.5, steps = S.open === 2 ? 3 : 2; yield* during(takes, (u) => { const n = u * steps, e = (Math.floor(n) + ease.both(unit((n % 1) * 1.25))) / steps; f.slip = Math.min(1, u * 2.2) * 0.9; f.y = p.y + p.far * Math.min(1, e); f.look = u < 0.3 ? [0, 0.9] : u < 0.62 ? [0, 0] : [0.5, -0.8]; f.a = -0.06 + Math.sin(u * 9) * 0.05; }); f.look = [0, 0]; yield* wait(0.25); }
      f.mood = 'splat'; yield* during(0.14, (u) => { if (f.shine) f.shine.u = 1 - u; f.sq = -3 * u; }); f.shine = null; f.look = [0, 0.8]; f.pose = 'fly'; f.mood = 'fall'; f.a = 0; f.upside = 1; let v = -0.25 * W.h; while (f.y < W.h + 110 * z) { const dt = yield; v += 2.7 * W.h * dt; f.y += v * dt; }
    };
    // and comes in again at the top, head over arms, into his strip or on to his branch
    V.drops = function* () { const f = T.air[2]; if (!f) return; const q = octo.seat(); f.x = q.x; f.y = -60 * T.size[2](); f.z = 1; f.mood = 'fall'; f.upside = 1; const y = f.y; let t = 0; while (t < 0.46) { t += yield; const s = octo.seat(), u = Math.min(1, t / 0.46); f.x = s.x; f.y = lerp(y, s.y, u * u); if (u > 0.7) f.full = S.open === 2 ? 1 : 0; } T.into(2); octo.pull.y = 30; octo.pull.vy = 420; S.jolt(2, 120); };
    V.glass = function* () { octo.feel('panic', 0.9); for (const v of [200, 330]) { S.kick(2, v); S.kick(3, -v); yield* wait(0.26); } const f = yield* T.leave(2); T.star = f; yield* V.onGlass(f); yield* V.drops(); octo.feel('sulk', 1); };

    // the dog licks over the frame: the octopus when he hangs beside him, else the frame of the words
    V.lick = function* () {
      const big = S.open === 3, P = teeth.peek, D = teeth.dog; if (!big) { P.to = 1; yield* wait(0.55); } D.busy = true; const m = teeth.muzzle(); T.star = { x: m.x, y: m.y }; yield* wait(big ? 0.1 : 0.4); let lift = 0;
      const to = big ? () => S.tall ? { x: m.x - 60 * m.z, y: S.b(3, m.x) + 34 * m.z - lift * 0.3 } : (() => { const y = m.y - (20 + lift * 70) * m.z; return { x: Math.min(S.b(3, y) + S.q + 62 * m.z, say.box.x - 24 * m.z), y: y }; })() : () => { const q = octo.spot(); return S.tall ? { x: q.x + (44 - lift * 50) * octo.k, y: q.y + 6 * octo.k } : { x: q.x + 20 * octo.k, y: Math.min(q.y + 172 * octo.k, m.y - 40 * m.z) - lift * 74 * m.z }; }, a = T.tongue = { u: 0, z: m.z * (big ? 1 : 1.05), root: teeth.muzzle, to: to, over: (r, e) => S.tall && !big ? [e.x + 20 * m.z, r.y - 20 * m.z] : S.tall ? [lerp(r.x, e.x, 0.5), r.y + 10 * m.z] : [e.x, r.y + 12 * m.z], sway: 1 };
      for (let n = 0; n < 2; n++) { lift = 0; yield* during(0.2, (u) => { a.u = ease.out(u); }); if (big) S.kick(4, 170); else { octo.hit(0.9); octo.feel('panic', 0.8); } yield* during(0.3, (u) => { lift = ease.both(u); }); if (n < 1) yield* during(0.16, (u) => { a.u = 1 - 0.55 * u; }); } yield* during(0.2, (u) => { a.u = 1 - u; }); T.tongue = null; D.busy = false; D.sv -= 5; D.fv += 9; yield* wait(0.5); P.to = 0; yield* wait(0.3);
    };

    /* ---------- which one comes next ---------- */
    const NEXT = [['glass', 'three', 'crown', 'leap', 'bite', 'lick'], ['bite', 'crown', 'leap', 'three', 'glass', 'lick'], ['three', 'leap', 'bite', 'own'], ['lick', 'three', 'bite', 'leap', 'glass', 'crown', 'own']], WHO = { three: [0, 2, 2, 3], leap: [3, 1, 2, 3] };
    V.next = (name) => { const i = S.open, l = NEXT[i], n = name || l[V.n[i]++ % l.length]; if (n === 'own') { if (V.own) V.own(); return; } T.play(V[n](WHO[n] && WHO[n][i]), 'visit'); }; V.calm = (t) => { V.gap = Math.max(V.gap, t); };
    V.step = (dt) => { if (W.still || !V.on) return; if (T.busy()) { V.gap = Math.max(V.gap, 1.15); return; } V.gap -= dt; if (V.gap < 0) V.next(); };
    return V;
  };
})();

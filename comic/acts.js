/* Everything that leaves its strip: whoever jumps over the frames, the small donuts, crumbs and drops, the crown in the air, a long arm, a tongue, the hand that shows how it is done. It is drawn over the whole page.
   What happens is told by scripts. A script is a generator: it yields once for every picture and is given the time that went by. T.play(script) runs one, T.busy() says whether one runs, T.stop() ends them and everybody goes home.
   T.air[i]: whoever lives in strip i, while he is out of it: { x, y, a: turned, dir: 1 or -1, s: 0 as his strip presses him, 1 in his full shape, sq: pressed by a landing }
   T.star: { x, y }: what everybody looks at */
(function () {
  'use strict';
  const K = window.KIT, A = K.cast, O = K.octopus, { clamp, lerp, unit, ease } = K, PI = Math.PI, TAU = K.TAU;
  const wait = function* (t) { while (t > 0) t -= yield; }, during = function* (t, f) { let q = 0; while (q < t) { q += yield; f(Math.min(1, q / t)); } }, both = function* (...l) { l = l.filter((s) => !s.next().done); while (l.length) { const dt = yield; l = l.filter((s) => !s.next(dt).done); } };
  const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  K.acts = (W, S, all, say) => {
    const [fish, donut, octo, teeth] = all, T = { air: [null, null, null, null], star: null, crown: null, arm: null, tongue: null, hand: null, buns: [], wait: wait, during: during, both: both }, runs = [], bits = T.bits = [], pops = T.pops = []; let kinds = 0;
    T.play = (s, kind, i) => { if (!s.next().done) runs.push({ s: s, kind: kind || 'visit', i: i }); }; T.busy = (kind) => runs.some((r) => !kind || r.kind === kind);

    /* ---------- how large they are out there, and how they look ---------- */
    const mean = (q) => Math.sqrt(q.l * q.h), size = T.size = [() => S.open ? mean(fish.upright()) * 0.8 : fish.size(), () => { const o = S.open === 1, w = (o ? S.wide : S.thin) - S.q - S.lw * 0.3; return donut.R * Math.pow(clamp(w / 2 / donut.R, 0.2, 1), 0.265) * (o ? 1 : 0.9); }, () => octo.k * 0.96, () => S.open === 3 ? teeth.kg * 0.9 : (S.thin - S.q - S.lw * 0.5) * 0.0129];
    const LOOKS = [
      (g, f) => { const z = size[0](), q = S.open ? fish.upright() : { l: z, h: z }; g.scale(f.dir, 1); g.rotate(f.a); g.scale(lerp(q.l, z, f.s) * (1 + f.sq * 0.05), lerp(q.h, z, f.s) * (1 - f.sq * 0.05)); fish.fish(g, { mouth: f.mouth || 'cheer', bend: f.bend || 0, tail: Math.sin(W.t * 18) * 0.32, fin: -0.5 + Math.sin(W.t * 14) * 0.25, look: [0.6, 0.1], lw: 2.8 }); },
      (g, f) => { const P = donut.shape(), r = size[1](), rx = lerp(P.rx, r, f.s) * (1 + f.sq * 0.06), ry = lerp(P.ry, r, f.s) * (1 - f.sq * 0.06); g.rotate(f.a); g.translate(0, r * f.sq * 0.06); A.donut(g, 0, 0, rx, ry, { n: lerp(P.n, 2, f.s), top: f.crown ? -0.62 : null, bites: donut.me.bites }); if (f.crown) A.crown(g, W, 0.045 * r, -ry + 0.2 * r, 1.06 * r, 0.09); },
      (g, f) => {
        const z = (f.z || 1) * size[2](), n = octo.tight(); g.rotate(f.a); if (f.pose === 'flat') { g.scale(z * (1 + f.sq * 0.04), z * (1 - f.sq * 0.04)); O.flat(g, { t: W.t, out: f.out == null ? 1 : f.out, slip: f.slip || 0, mood: f.mood, look: f.look || [0, 0], lid: 0 }); return; }
        const k = lerp(S.open === 2 ? octo.k : n.z, z, f.s), m0 = S.open === 2 ? O.shape(PI / 2, 1.05, 0) : n.m, m1 = f.upside ? O.shape(PI / 2, 1.16, 0) : O.shape(-PI / 2, 1.28, 0); g.scale(k * (1 + f.sq * 0.05), k * (1 - f.sq * 0.05)); O(g, { m: m0.map((v, j) => lerp(v, m1[j], f.s)), tips: O.TRAIL.map((p, i) => f.upside ? [p[0] * 1.5, -p[1] * 0.95, 0] : [p[0] * lerp(0.9, 1, f.s) + Math.sin(W.t * 20 + i) * 3, p[1] * lerp(1.35, 1, f.s), 0]), u: 0, mood: f.mood || 'fly', look: f.look || [0, -0.8], lid: 0, t: W.t, ink: 0.9 });
      },
      (g, f) => { const q = S.open === 3 ? { l: teeth.kg * 0.9, h: teeth.kg * 0.9 } : teeth.squeezed(), z = size[3](); g.rotate(f.a); A.teeth(g, f.open, lerp(q.l, z, f.s) * (1 + f.sq * 0.04), lerp(q.h, z, f.s) * (1 - f.sq * 0.04), f.a); }
    ];

    /* ---------- leaving, flying, coming home ---------- */
    const CROUCH = [-10, 12, -9, -9]; T.crouch = (i) => { all[i].me.sv += CROUCH[i]; S.jolt(i, 70); };
    // he crouches, and then he is out: in the air where he stood
    T.leave = function* (i, o) { T.crouch(i); yield* wait(0.17); const q = all[i].seat(); all[i].me.is = 'away'; return T.air[i] = Object.assign({ i: i, x: q.x, y: q.y, a: q.a || (i || !S.open && i === 0 ? 0 : S.tall ? 0 : -PI / 2), dir: 1, s: 0, full: 1, sq: 0, sv: 0, t: 0, open: 0.55, mood: 'fly', crown: i === 1 && donut.me.crown }, o); };
    T.into = (i, f) => { const m = all[i].me; T.air[i] = null; m.is = 'home'; if (i === 3) { m.p = S.open === 3 ? 1 : 0; if (m.p) { teeth.gran.sv += 7; teeth.gran.t = 0; } } if (i === 1 && f) { m.sv += 9; } if (i === 2) { m.sv -= 7; octo.pull.vy += 200; octo.bend.v += 3; } if (i === 0 && S.open) m.sv -= 8; S.jolt(i, S.open === i ? 60 : 190); };
    // a throw: from where b is in a bow to to(), which may move meanwhile. o: takes, up: how far above the higher end, r: how large it is, each(u, vx, vy, dt)
    T.toss = function* (b, to, o) {
      o = o || {}; const x = b.x, y = b.y, e = to(), d = Math.hypot(e.x - x, e.y - y), takes = o.takes || clamp(0.42 + d / (W.w + W.h) * 1.05, 0.48, 0.98), up = o.up == null ? (S.tall ? 0.06 : 0.1) * W.h + 0.15 * d : o.up; let t = 0, px = x, py = y;
      while (t < takes) { const dt = yield; t += dt; const u = Math.min(1, t / takes), p = to(), top = Math.min(y - 2, p.y - 2, Math.max(S.m + (o.r || b.r || 30), Math.min(y, p.y) - up)), h = y - top, c = Math.sqrt(h) / (Math.sqrt(h) + Math.sqrt(p.y - top)); b.x = lerp(x, p.x, u); b.y = top + h * Math.pow((u - c) / c, 2); if (o.each) o.each(u, b.x - px, b.y - py, dt); px = b.x; py = b.y; }
    };
    const REACH = [() => size[0]() * 30, () => size[1]() * 1.5, () => size[2]() * 50, () => size[3]() * 50];
    // one of them flies. o: as above, and spin: how often he turns over; a: how he is turned when he gets there; home: he is pressed again at the end
    T.fly = function* (f, to, o) {
      o = o || {}; const a0 = f.a, i = f.i, a1 = o.a || 0, spin = (o.spin || 0) * TAU; f.pose = 'fly';
      yield* T.toss(f, to, Object.assign({ r: REACH[i]() * (f.zoom || 1) }, o, { each: (u, vx, vy, dt) => {
        if (o.home && u > 0.8) f.full = 0; const end = ease.soft((u - 0.68) / 0.32); if (i === 3) { f.a = lerp(a0, a1 + spin, u); f.open = 0.5 + 0.2 * Math.sin(W.t * 24); } else if (i === 1) f.a = lerp(a0, a1, u) + Math.sin(u * PI) * clamp(vx / dt / W.w, -1, 1) * 0.5;
        else if (i === 2) { const way = turned(Math.atan2(vy, vx) + PI / 2); f.a = K.near(f.a, lerp(way, a1, end), 0.05, dt); } else { const way = Math.atan2(vy, Math.abs(vx)); if (Math.abs(vx) > 0.3) f.dir = vx < 0 ? -1 : 1; f.a = lerp(way, o.a == null ? way : a1, o.a == null ? 0 : end); f.bend = lerp(-0.4, 0.6, u); } if (o.also) o.also(u);
      } }));
    };
    // back into his strip. The sardine: into its tin, or on to its tail; the teeth: between their frames or into Grandma's mouth
    T.home = function* (i, o) { const f = T.air[i]; if (!f) return; f.mood = f.mood === 'flat' ? 'fly' : f.mood; if (i === 0) { const tin = !S.open; yield* T.fly(f, () => tin ? fish.above() : fish.seat(), Object.assign({ home: !tin, a: tin ? 0.75 : S.tall ? 0 : -PI / 2 }, o)); T.into(0); if (tin && !S.open) fish.dive(); else { fish.splash(9, 0.5, fish.seat().x, fish.level()); fish.wash(3); } return; } const q = all[i].seat(); yield* T.fly(f, () => all[i].seat(), Object.assign({ home: !(i === 3 && S.open === 3), a: q.a || 0, spin: i === 3 ? (f.x > q.x ? -1 : 1) : 0 }, o)); T.into(i, f); };
    // ends the scripts of one kind (visit, play, demo) or all of them: what was half done is undone as a movement
    T.stop = (kind) => {
      for (let n = runs.length; n--;) if (!kind || runs[n].kind === kind) runs.splice(n, 1); const plays = runs.some((r) => r.kind === 'play' || r.kind === 'demo'), homing = (i) => runs.some((r) => r.kind === 'home' && r.i === i); if (T.arm) T.arm.end = true; if (T.tongue) T.tongue.end = true; teeth.peek.to = 0; if (plays) return;
      if (T.hand) T.hand.end = true; T.star = null; teeth.dog.busy = false; for (const b of T.buns) if (!b.loose) { const low = b.y > floor(b) - 2 * b.r; b.loose = true; b.vy = low ? 0 : -0.35 * W.h; b.vx = low ? 0.6 * W.w : b.vx || 0.1 * W.w; } if ((octo.me.crown || T.crown) && !homing(9)) T.play(T.crowned(), 'home', 9); if (octo.me.is === 'pull' && !T.held) octo.me.is = 'home';
      if (teeth.me.is === 'dog') { const q = teeth.inDog(); teeth.me.is = 'away'; T.air[3] = { i: 3, x: q.x, y: q.y, a: 0.1, dir: 1, s: 1, full: 1, sq: 0, sv: 0, t: 0, open: 0.5 }; } T.air.forEach((f, i) => { if (f && !homing(i)) { f.shine = null; T.play(T.home(i, { also: (u) => { if (f.z) f.z = lerp(f.z, 1, u); } }), 'home', i); } });
    };

    /* ---------- the crown, wherever it is, flies back on to the donut ---------- */
    T.crowned = function* (o) { const q = donut.crown(), h = octo.hat(), c = T.crown || { x: h.x, y: h.y, a: h.a, w: h.w }, w = c.w, a = c.a; octo.me.crown = 0; T.crown = c; const f = () => T.air[1], to = () => { const f = T.air[1]; if (!f) return donut.crown(); const r = size[1](), x = 0.045 * r, y = -r * (1 - 0.06 * f.sq) + 0.2 * r, s = Math.sin(f.a), k = Math.cos(f.a); return { x: f.x + x * k - y * s, y: f.y + x * s + y * k, w: 1.06 * r, a: 0.09 + f.a }; }; yield* T.toss(c, to, Object.assign({ r: q.w, takes: 0.5, each: (u) => { c.w = lerp(w, to().w, u); c.a = a + (to().a - a) * u + Math.sin(u * PI) * 0.9; } }, o)); T.crown = null; donut.me.crown = 1; if (f()) { f().crown = 1; f().sv += 5; } else donut.me.sv += 6; };

    /* ---------- small donuts ---------- */
    // whoever is left alone when the strips change bounces on the foot of the strips and rolls out of the page, never through the words
    const floor = (b) => (S.tall ? say.lane.y(b.x) : S.v1 - S.lw / 2) - b.r; T.round = () => Math.min(donut.small, say.lane.r); const bun = T.bun = (o) => { const b = Object.assign({ x: 0, y: 0, r: T.round(), kind: A.KINDS[kinds++ % A.KINDS.length], a: 0, sq: 0, sv: 0, z: 1, grow: 0, loose: false, vx: 0, vy: 0 }, o); T.buns.push(b); return b; };
    // he is pressed so hard that one pops out of his hole
    T.bake = () => { const f = T.air[1], m = f || donut.me; m.sv -= 13; S.jolt(1, 110); return bun({ x: m.x, y: m.y, z: 0.42, grow: 1 }); };
    T.hop = function* (b, to, o) { const a = b.a; yield* T.toss(b, to, Object.assign({ r: b.r, each: (u, vx, vy, dt) => { b.a += (Math.abs(vx) + 1) / b.r * 0.55 * Math.sign(vx || 1); b.vx = vx / dt; } }, o)); b.sv += 9; };
    // it rolls along the foot of the words (on a phone along their upper edge) and out of the page
    T.roll = function* (b, v, stop) { v = v || 0.24 * W.w; while (b.x < (stop || W.w + b.r * 1.5)) { const dt = yield; v += 0.16 * W.w * dt; b.x += v * dt; b.a += v * dt / b.r; b.y = say.lane.y(b.x) - b.r; b.vx = v; } if (!stop) b.gone = true; return v; };

    /* ---------- crumbs, drops and short lines ---------- */
    T.crumbs = (x, y, n, c, ink, f) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, v = (0.13 + (i * 5 % 4) * 0.05) * W.h * (f || 1); bits.push({ x: x + s * (i % 3) * 4, y: y, vx: s * v, vy: -(0.28 + i * 3 % 4 * 0.07) * W.h * (f || 1), r: (S.tall ? 3.6 : 6) * (1 + i * 3 % 4 * 0.24), a: i, w: s * 9, c: c[i % c.length], ink: ink }); } };
    T.drops = (x, y, n, f) => { for (let i = 0; i < n; i++) { const a = lerp(-1, 1, i / (n - 1)); bits.push({ drop: 1, x: x + a * 22, y: y, vx: a * 0.16 * W.h * f, vy: -(0.42 + (i * 7 % 5) * 0.06 - Math.abs(a) * 0.12) * W.h * f, r: (S.tall ? 4 : 7.5) * (1 + i * 3 % 4 * 0.16), c: '#9adbd2', ink: K.tin.INK }); } };
    T.pop = (x, y, r, ink, ...rows) => pops.push({ x: x, y: y, r: r, ink: ink, rows: rows.length ? rows : [[0, TAU * 15 / 16, 16]], t: 0 }); T.glint = (at, r) => pops.push({ at: at, r: r, t: 0, glint: 1 });

    /* ---------- the clock ---------- */
    // the window has another size: everybody is at home at once
    T.still = () => { runs.length = bits.length = pops.length = T.buns.length = 0; T.star = T.crown = T.arm = T.tongue = T.hand = null; donut.me.crown = 1; octo.me.crown = 0; T.held = false; teeth.peek.to = teeth.peek.p = 0; T.air.forEach((f, i) => { if (f) T.air[i] = null; if (i) all[i].me.is = 'home'; }); fish.me.is = 'home'; };
    const eyes = (dt) => {
      const s = T.star && T.star.x != null ? T.star : W.ptr.on ? W.ptr : null, see = (o, p, turn, n) => { let v = [Math.sin(W.t * 0.7 + n) * 0.55, 0.12]; if (s) { const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / (0.1 * W.h)); v = [dx / d * f, dy / d * f]; } if (turn) v = turn(v); o.look[0] = K.near(o.look[0], v[0], 0.07, dt); o.look[1] = K.near(o.look[1], v[1], 0.07, dt); };
      see(fish.me, fish.spot(), S.open ? S.tall ? fish.upright().right ? null : (v) => [-v[0], v[1]] : (v) => [-v[1], v[0]] : null, 0); see(octo.me, octo.spot(), null, 1); const m = teeth.mouth(), d = teeth.snout(); see(teeth.gran, { x: m.x - 20 * teeth.kg, y: m.y - 45 * teeth.kg }, null, 2); see(teeth.dog, { x: d.x, y: d.y - 46 * teeth.kd }, s || S.tall ? null : () => [0.3, -0.85], 3); see(teeth.peek, teeth.muzzle(), null, 4);
    };
    T.step = (dt) => {
      for (const r of runs.slice()) if (runs.includes(r) && r.s.next(dt).done) { const n = runs.indexOf(r); if (n >= 0) runs.splice(n, 1); } if (!runs.length) T.star = null;
      for (const f of T.air) if (f) { f.t += dt; f.s = K.near(f.s, f.full, 0.045, dt); K.swing(f, 'sq', 'sv', 0, 300, 12, dt); }
      for (const b of T.buns) { K.swing(b, 'sq', 'sv', 0, 420, 15, dt); if (b.grow) b.z = K.near(b.z, 1, 0.07, dt); if (b.loose) { b.vy += 2.4 * W.h * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r; const y = floor(b), wall = S.b(3, clamp(b.y, S.v0, S.v1)) - b.r; if (!S.tall && b.y < y - b.r && b.x > wall && b.x < wall + 3 * b.r) { b.x = wall; if (b.vx > 0) { b.vx *= -0.45; S.kick(4, 90); } } if (b.vy >= 0 && b.y > y) { b.y = y; b.vy = b.vy > 0.3 * W.h ? (S.tall ? -0.34 : -0.18) * b.vy : 0; b.vx = (b.vx < 0 ? -1 : 1) * Math.max(Math.abs(b.vx), 0.6 * W.w); b.sv += 5; } if (b.x < -2 * b.r || b.x > W.w + 2 * b.r) b.gone = true; } } for (let n = T.buns.length; n--;) if (T.buns[n].gone) T.buns.splice(n, 1);
      for (const b of bits) { b.vy += 1.9 * W.h * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += (b.w || 0) * dt; } for (let n = bits.length; n--;) if (bits[n].y > W.h + 30 || S.tall && bits[n].y > S.a(4, clamp(bits[n].x, S.v0, S.v1)) + 10) bits.splice(n, 1); for (const p of pops) p.t += dt; while (pops.length && pops[0].t > 0.75) pops.shift();
      for (const n of ['arm', 'tongue']) { const a = T[n]; if (a && a.end) { a.u -= dt * 4; if (a.u <= 0) T[n] = null; } } if (T.hand && T.hand.end) { T.hand.far += dt * 9; if (T.hand.far > 3.4) T.hand = null; } eyes(dt);
    };

    /* ---------- the picture ---------- */
    // a limb along a bow from its root to its tip, as far as u
    const limb = T.limb = (a, u) => { const r = a.root(), e = a.to(), c = a.over ? a.over(r, e) : [lerp(r.x, e.x, 0.5), Math.min(r.y, e.y) - a.up], n = 7, P = []; for (let i = 0; i <= n; i++) { const q = u * i / n, v = 1 - q; P.push([v * v * r.x + 2 * v * q * c[0] + q * q * e.x + Math.sin(W.t * 9 + i) * (a.sway || 0) * i / n, v * v * r.y + 2 * v * q * c[1] + q * q * e.y]); } return P; };
    const arm = (g, a) => { const z = a.z, P = limb(a, Math.max(0.02, a.u)), n = P.length - 1, e = P[n], q = P[n - 1], w = Math.atan2(e[1] - q[1], e[0] - q[0]); if (a.curl) for (let i = 1; i <= 3; i++) P.push([P[P.length - 1][0] + Math.cos(w + a.curl * i * 0.8) * 7 * z, P[P.length - 1][1] + Math.sin(w + a.curl * i * 0.8) * 7 * z]); K.ink(g, K.tube(P, [19 * z, 16 * z, 13 * z, 10 * z, 7.5 * z]), '#ef6f52', O.INK, 3.2 * z); const l = K.along(P, 5), cups = []; for (let i = l.length - 3, s = 1.7; i > 6 && cups.length < 9; i -= 4, s += 0.16) cups.push([l[i][0], l[i][1], s * z, s * z]); K.ovals(g, 'rgba(255,255,255,.62)', cups); const o = S.path(2); g.save(); g.clip(o); octo.body(g, 'head'); g.restore(); S.frame(g, 2); };
    const tongue = (g, a) => { const z = a.z, P = limb(a, Math.max(0.05, a.u)); if (P.length < 2) return; K.ink(g, K.tube(P, [15 * z, 17 * z, 19 * z, 21 * z, 17 * z]), '#ff7d95', K.teeth.INK, 3.4 * z); K.line(g, P.slice(0, -1), '#d9506f', 2.6 * z); };
    T.glass = (g, x, y, z, u) => K.at(g, x, y, z, -0.06, (g) => O.glass(g, u));
    T.draw = (g) => {
      if (T.tongue) tongue(g, T.tongue); if (T.arm) arm(g, T.arm); for (const b of T.buns) A.bun(g, W, b.x, b.y, b.r * b.z, b.kind, b.a, b.sq);
      for (const i of [1, 0, 3, 2]) { const f = T.air[i]; if (!f) continue; K.at(g, f.x, f.y, f.zoom || 1, 0, (g) => LOOKS[i](g, f)); if (f.shine) T.glass(g, f.shine.x, f.shine.y, size[2]() * (f.z || 1), f.shine.u); } if (octo.me.crown && !T.air[2]) { const h = octo.hat(); A.crown(g, W, h.x, h.y, h.w, h.a); } if (T.crown) A.crown(g, W, T.crown.x, T.crown.y, T.crown.w, T.crown.a);
      for (const b of bits) if (b.drop) K.ink(g, A.drop(b.x, b.y, b.r, Math.atan2(b.vy, b.vx)), b.c, b.ink, Math.max(1.8, b.r * 0.34)); else K.at(g, b.x, b.y, 1, b.a, (g) => K.ink(g, K.box(-b.r, -b.r * 0.8, b.r * 2, b.r * 1.6, b.r * 0.45), b.c, b.ink, Math.max(1.8, b.r * 0.3)));
      for (const p of pops) { if (p.glint) { const u = unit(p.t / 0.62), z = Math.sin(u * PI), q = p.at(); if (z > 0.15) K.at(g, q.x, q.y, 1, u * 0.9, (g) => K.ink(g, K.star(0, 0, p.r * z, 4, 0.34), '#ffffff', S.INK, Math.max(1.6, p.r * 0.13 * z))); } else for (const q of p.rows) K.pop(g, p.x, p.y, p.r * 1.04, p.r * 1.44, q[0], q[1], q[2], p.r * 0.05, p.ink, p.t / 0.55, (x, y, d) => !say.reads(x, y, d)); }
      const h = T.hand; if (h) { const p = h.at(); K.inside(g, S.path(h.i), () => K.at(g, p.x, p.y, 1, 0, (g) => K.hand(g, h.z, h.rot, h.ink, 7, h.far))); S.frame(g, h.i); }
    };
    return T;
  };
})();

/* The octopus's strip. Wide: he hangs from his branch before the tall house by the sea, and whoever pulls him and lets go flings him out of it. Narrow: he is pressed long and thin, and he does not like it.
   me.is: home (he hangs, or he is stuck), pull (somebody has him), away (he is somewhere else: see visits.js) */
(function () {
  'use strict';
  const K = window.KIT, A = K.cast, O = K.octopus, { clamp, lerp, unit, ease } = K, PI = Math.PI, INK = O.INK; K.scene = K.scene || {};
  const HOLD = [[-50, 0], [-26, 3], [-39, 2], [-10, 4], [50, 2], [26, 4], [39, 3], [10, 4]];   // where his arms hold the branch, from its middle
  const FREE = { 2: [-58, 8], 3: [-24, 62], 6: [60, -2], 7: [20, 66] };   // four of them hold him, and these he has to spare: they dangle
  const DOWN = [[-22, 66], [-25, 104], [-21, 138], [-7, 158], [22, 70], [25, 110], [19, 146], [8, 170]], FLAT = [[-88, 8], [-132, 14], [-106, 15], [-158, 15], [88, 9], [134, 13], [108, 15], [160, 15]];   // how they lie when he is pressed: hanging down, or to his sides
  const SEA = [['#3aa9d6', '#b9ecfb'], ['#2b8fc0', '#86d0ee']];
  K.scene.octopus = (W, S) => {
    const T = {}, me = T.me = { is: 'home', x: 0, y: 0, sq: 0, sv: 0, p: 0, pv: 0, look: [0, 0], mood: null, mt: 0, crown: 0, t: 0 }, pull = T.pull = { x: 0, y: 0, vx: 0, vy: 0 }, bend = T.bend = { a: 0, v: 0 }, view = { p: 0, v: 0 }; let OW, OH, tall, k, kb, rest, branch, hz;
    T.place = () => {
      tall = S.tall; OW = tall ? S.v1 - S.v0 : S.wide - S.q; OH = tall ? S.wide - S.q : S.v1 - S.v0; k = T.k = tall ? Math.min(OH / 196, OW / 260) : Math.min(OW / 234, OH / 390); kb = k * 0.86; hz = tall ? OH / 205 : Math.min(OH * 0.94 / 640, OW / 372); pull.x = pull.y = pull.vx = pull.vy = 0; if (S.open === 2 || W.still) settle();
    };
    const settle = T.settle = () => { const o = S.open === 2 ? 1 : 0; me.p = view.p = o; me.pv = view.v = 0; }, wideNow = () => clamp(me.p, 0, 1.06);
    const where = () => { const B = S.box(2), u = wideNow(), by = tall ? B.t + 0.16 * OH : S.v0 + 0.165 * OH; branch = { x: lerp(B.x, B.l + (tall ? 0.3 : 0.42) * OW, u), y: by }; rest = { x: branch.x, y: by + 84 * k }; };
    // pressed: how long and how large he is, so that he just fills the strip
    const tight = () => { const B = S.box(2), y = tall ? B.y : S.v0 + 0.47 * OH; if (tall) { const room = S.in(2, B.x) + S.lw * 0.2, z = k * 1.12, sy = clamp(room / (64 * z), 0.3, 1); return { x: B.x, y: B.y + 0.172 * room, z: z, m: O.shape(0, 1, 0, Math.pow(sy, -0.62), sy), kk: 1 }; } const room = S.in(2, y) + S.lw * 0.8, z = k * 1.1, q = clamp(room / (63 * z), 0.3, 1), kk = Math.pow(1 / q, 1.82); return { x: S.mid(2, y), y: y, z: z, m: O.shape(PI / 2, kk, 0), kk: kk, room: room }; };
    T.step = (dt) => {
      const o = S.open === 2 ? 1 : 0; me.t += dt; if (W.still) settle(); else { K.swing(me, 'p', 'pv', o, 190, 15, dt); K.swing(view, 'p', 'v', o, 150, 17, dt); K.swing(me, 'sq', 'sv', 0, 300, 12, dt); K.swing(bend, 'a', 'v', 0, 260, 9, dt); if (me.is !== 'pull') { K.swing(pull, 'x', 'vx', 0, 210, 8, dt); K.swing(pull, 'y', 'vy', 0, 210, 8, dt); } }
      if (me.mt > 0) { me.mt -= dt; if (me.mt <= 0) me.mood = null; } where(); const q = T.spot(); if (me.is !== 'away') { me.x = q.x; me.y = q.y; }
      const p = S.push[2], s = unit(1 - S.s(2)) * (me.is === 'away' ? 0 : 1); p.a = s * (tall ? 4 : 6.5) * (1 + 0.45 * Math.sin(W.t * 1.5 + 2)) + s * Math.max(0, me.sq) * 3; p.v = tall ? q.x : q.y; p.r = (tall ? 60 : 78) * k;
    };
    T.seat = () => T.spot(); T.tight = tight; T.root = (x, y) => { const n = tight(), q = T.spot(), o = S.open === 2, m = o ? O.shape(PI / 2, 1, 0) : n.m, z = o ? k : n.z; return { x: q.x + (m[0] * x + m[2] * y) * z, y: q.y + (m[1] * x + m[3] * y) * z }; }; T.hat = () => { const n = tight(), w = 63 * n.m[0] * n.z * 0.78, p = T.root(3, -43); return { x: p.x, y: p.y + w * 0.16, w: w, a: 0.1 + Math.sin(W.t * 5) * 0.03 }; }; T.spot = () => { const u = wideNow(), n = tight(); return { x: lerp(n.x, rest.x + pull.x * k, u), y: lerp(n.y, rest.y + pull.y * k, u), r: 34 * k, k: k }; }; T.rest = () => rest; T.branch = () => branch; T.top = () => { const q = T.spot(), n = tight(); return S.open === 2 ? { x: branch.x + 6 * kb, y: branch.y + bend.a * 7 * kb - 15 * kb } : { x: q.x, y: q.y - 43 * n.m[3] * n.z }; }; T.hit = (f) => { me.sv -= 8 * f; bend.v += 4 * f; pull.vy += 190 * f; pull.vx += 60 * f; if (me.is === 'home') S.jolt(2, 120 * f); T.feel(S.open === 2 ? 'reach' : 'splat', 0.5); };
    T.feel = (mood, t) => { me.mood = mood; me.mt = t; };
    const blink = T.blink = () => { const t = (W.t + 1.3) % 3.9; return t < 0.13 ? Math.sin(t / 0.13 * PI) : 0; };
    // how he looks while he hangs on his branch or is stuck between his frames
    T.pose = () => {
      const u = wideNow(), n = tight(), d = Math.hypot(pull.x, pull.y), hard = me.is === 'pull' ? unit(d / 110) : 0, a = Math.atan2(pull.y, pull.x), far = hard > 0.02, free = O.shape(far ? a : PI / 2, 1 + 0.3 * hard + me.sq * 0.02, 0), q = T.spot(), z = lerp(n.z, k, unit(u)), m = free.map((v, i) => lerp(n.m[i], v, unit(u))); if (!far) { m[3] *= 1 + me.sq * 0.03 * (1 - u); }
      const c = Math.cos(bend.a * 0.05), s = Math.sin(bend.a * 0.05), L = tall ? FLAT : DOWN, late = (i) => ease.soft(unit((unit(u) - 0.12 - (i % 4) * 0.09) / 0.55));
      const tips = HOLD.map((h, i) => { const x = h[0] * kb, y = (h[1] + 5) * kb, f = FREE[i], up = f ? [f[0] * (1 + 0.2 * hard) + Math.sin(W.t * 1.9 + i * 1.7) * 4, f[1] * (1 - 0.62 * hard) + Math.sin(W.t * 2.3 + i) * 4] : [(branch.x + x * c - y * s - q.x) / z, (branch.y + bend.a * 7 * kb + x * s + y * c - q.y) / z], l = L[i], sway = Math.sin(W.t * 1.7 + i * 1.3) * (tall ? 2 : 1.6), down = [l[0] + sway, l[1] * (tall ? 1 : n.kk / 1.55) + (tall ? Math.sin(W.t * 2 + i) * 1.5 : 0)], e = late(i); return [lerp(down[0], up[0], e), lerp(down[1], up[1], e), e > 0.98 && !f ? 1 : 0]; });
      const mood = me.mood || (me.is === 'pull' ? (hard > 0.16 ? 'strain' : 'reach') : u < 0.5 ? 'sulk' : 'calm'), look = me.is === 'pull' ? [-pull.x / (d || 1) * 0.5, -0.9] : me.look;
      return { x: q.x, y: q.y, z: z, P: { m: m, tips: tips, u: hard, mood: mood, look: look, lid: hard > 0.05 ? 0 : blink(), t: W.t, thin: 0.42, ink: lerp(0.86, 0.95, u), cups: 0, wave: lerp(1.6, 2, u), beat: 1.6 } };
    };
    const house = (g) => K.still('house', 320, tall ? 420 : 640, 160, tall ? 410 : 630, hz * W.q, (g) => K.house(g, tall ? 2 : 4, { flag: 0 })).put(g);   // without its flag: the branch is there
    T.warm = () => house(K.sheet(4, 4).getContext('2d'));
    T.draw = (g) => {
      const B = S.box(2), v = view.p, foot = tall ? B.b : S.v1, lw = Math.max(2.6, 2.8 * hz), rise = ease.out(unit(v)); if (v > 0.02) {
        const ys = lerp(foot + 30, foot - (tall ? 0.1 : 0.085) * OH, rise); if (!tall) A.sea(g, B.l - 20, B.r + 20, ys - 0.032 * OH, foot + 4, 62 * hz, 8 * hz, W.t * 8, SEA[0], INK, lw);
        K.at(g, B.l + (tall ? 0.74 : 0.665) * OW + (1 - v) * OW * 0.9, tall ? foot + 128 * hz : foot - 0.045 * OH, hz, 0, house); if (!tall) A.sea(g, B.l - 20, B.r + 20, ys, foot + 4, 74 * hz, 9 * hz, -W.t * 10, SEA[1], INK, lw);
      }
      const grow = unit(v); if (v > 0.02) K.at(g, lerp(B.l - 90 * kb, branch.x, ease.out(grow)), branch.y + bend.a * 7 * kb, kb, bend.a * 0.05, (g) => { g.translate(-144, 0); K.branch(g, 420); });
      if (me.is !== 'away') T.body(g);
    };
    T.body = (g, part) => { const p = T.pose(); K.at(g, p.x, p.y, p.z, me.is === 'home' ? Math.sin(W.t * 1.3) * 0.02 * me.p : 0, (g) => O(g, p.P, part)); };
    T.ground = (g, w, h, cx, cy) => { g.fillStyle = '#ffc42e'; g.fillRect(0, 0, w, h); A.rays(g, cx, cy, w + h, tall ? 30 : 26, 0.03, '#ffd966'); A.dots(g, 0, 0, w, h, tall ? 11 : 19, tall ? -PI / 2 : PI / 2, 0.5, 1.5, 'rgba(255,140,30,.36)'); }; T.heart = () => tall ? [0.5, 0.5] : [0.5, 0.42];
    return T;
  };
})();

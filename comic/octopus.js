/* The octopus of Thwop!, drawn as the game draws it: round the middle of its body, 0, 0, its head about 63 wide and 64 high.
   KIT.octopus(g, P). P: m [a, b, c, d]: how its body is stretched and leans; tips: where its eight arms end [x, y, holds: 0 to 1]; u: how hard it is pulled; mood; look [x, y]: where its eyes go; lid: a blink; t: the clock.
   cups: one sees what it holds on with, 0 to 1 (else only when it is pulled); ink: how thick its lines are, 1 as in the game.
   KIT.octopus.flat(g, P): it has hit the glass, seen through it. */
(function () {
  'use strict';
  const K = window.KIT, TAU = K.TAU, INK = '#2b2350', CORAL = '#ff7a59', ARM = '#ef6f52', DIM = 'rgba(43,35,80,0.17)', lerp = K.lerp, unit = K.unit;
  const HEAD = [[0, -43], [16, -40], [28, -29], [31.5, -13], [27, 5], [16, 17], [0, 21], [-16, 17], [-27, 5], [-31.5, -13], [-28, -29], [-16, -40]];
  // its eight arms at rest [root, two points between, tip], those of the left side: the two behind, the two in front
  const LEGS = [[[-20, 2], [-33, 11], [-46, 6], [-49, -9]], [[-12, 14], [-22, 28], [-35, 35], [-46, 28]], [[-19, 10], [-32, 22], [-47, 23], [-55, 11]], [[-6, 15], [-10, 30], [-18, 40], [-31, 42]]], ARMS = LEGS.concat(LEGS.map((l) => l.map((p) => [-p[0], p[1]])));
  const at = (P, x, y) => [P.m[0] * x + P.m[2] * y, P.m[1] * x + P.m[3] * y];
  // k times as long in the direction a and thinner across it, leaning by tilt; sx, sy: flat like a pancake
  const shape = (a, k, tilt, sx, sy) => { const q = Math.pow(k, -0.55), c = Math.cos(a), s = Math.sin(a), A = k * c * c + q * s * s, B = (k - q) * c * s, D = k * s * s + q * c * c, C = Math.cos(tilt || 0), S = Math.sin(tilt || 0); sx = sx || 1; sy = sy || 1; return [(A * C + B * S) * sx, (B * C + D * S) * sx, (-A * S + B * C) * sy, (-B * S + D * C) * sy]; };
  // an arm from r to e. way: how it curls at rest; pulled it gets straight, long and thin, and trembles
  const limb = (P, i, way, r, e, w) => {
    const [r0, a0, b0, e0] = way, d = Math.hypot(e[0] - r[0], e[1] - r[1]) || 1, d0 = Math.hypot(e0[0] - r0[0], e0[1] - r0[1]), slack = e[3] == null ? unit(1.35 - d / d0 * 0.6) : e[3], thin = K.clamp(Math.sqrt(d0 * 1.15 / d), P.thin || 0.3, 1.04), shake = P.u > 0.05 ? Math.sin(P.t * 70 + i * 2.3) * 2.2 * P.u : 0, wave = e[2] ? 0 : (P.wave == null ? 5 : P.wave) * Math.sin(P.t * (P.beat || 15) + i * 1.7);
    const mid = (m, u) => [lerp(r[0], e[0], u) + (m[0] - lerp(r0[0], e0[0], u)) * slack + shake + wave * (u > 0.5 ? 1 : -0.6), lerp(r[1], e[1], u) + (m[1] - lerp(r0[1], e0[1], u)) * slack + shake * 0.6];
    const pts = [r, mid(a0, 0.36), mid(b0, 0.74), e]; return { path: K.tube(pts, w.map((q) => q * thin)), pts: pts, slack: slack };
  };

  /* ---------- faces ---------- */
  // how each mood looks: [size of the eyes, size of the pupils, lid, mouth]
  const MOODS = { calm: [1, 1, 0, 'smile'], reach: [1.06, 1.08, 0, 'oh'], sly: [1, 0.9, 0.3, 'dot'], strain: [1.16, 0.74, 0, 'teeth'], fly: [1.08, 1, 0, 'cheer'], fall: [1.22, 0.5, 0, 'scream'], splat: [1, 1, 0, 'flat'], happy: [1, 1, 0, 'cheer'], panic: [1.2, 0.55, 0, 'teeth'], sulk: [0.96, 0.9, 0.46, 'frown'] };
  const eye = (g, x, y, r, pupil, look, lid, lw) => {
    if (lid > 0.55) { g.strokeStyle = INK; g.lineWidth = lw * 1.35; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 0.78, y + r * 0.1); g.quadraticCurveTo(x, y + r * 0.86, x + r * 0.78, y + r * 0.1); return g.stroke(); }   // shut: one thick line
    const e = K.oval(x, y, r * 0.94, r), p = r * 0.6 * pupil, far = r * 0.86 - p, px = x + look[0] * far, py = y + look[1] * far; K.ink(g, e, '#ffffff', INK, lw); K.dot(g, px, py, p, INK); K.dot(g, px - p * 0.34, py - p * 0.4, p * 0.34, '#ffffff');
    if (lid > 0.02) K.inside(g, e, () => { g.fillStyle = ARM; g.fillRect(x - r, y - r - 1, r * 2, r * 2 * lid + 1); g.fillStyle = INK; g.fillRect(x - r, y - r + r * 2 * lid - lw * 0.5, r * 2, lw); });
  };
  const eyes = (g, P, ex, ey, r, lw) => {
    const M = MOODS[P.mood]; lw = (lw || 2.6) * (P.ink || 1);
    if (P.mood === 'splat' || P.mood === 'happy') {   // squeezed shut: > <   or smiling: two arches
      g.strokeStyle = INK; g.lineWidth = lw * 1.35; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const s of [-1, 1]) if (P.mood === 'splat') { g.moveTo(s * (ex + r * 0.62), ey - r * 0.6); g.lineTo(s * (ex - r * 0.55), ey); g.lineTo(s * (ex + r * 0.62), ey + r * 0.6); } else { g.moveTo(s * ex - r * 0.72, ey + r * 0.3); g.quadraticCurveTo(s * ex, ey - r * 1.05, s * ex + r * 0.72, ey + r * 0.3); } g.stroke(); return;
    }
    const lid = Math.max(M[2], P.lid || 0); for (const s of [-1, 1]) eye(g, s * ex, ey, r * M[0], M[1], P.look, lid, lw);
    if (P.mood === 'sulk') { g.strokeStyle = INK; g.lineWidth = lw * 1.5; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * (ex + r * 0.95), ey - r * 1.35); g.lineTo(s * (ex - r * 0.8), ey - r * 0.72); } g.stroke(); }
  };
  const mouth = (g, x, y, s, kind, t, ink) => {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.6 * (ink || 1); g.beginPath();
    if (kind === 'oh') return K.dot(g, x, y, 3.3 * s, INK);
    if (kind === 'teeth') { const q = Math.sin(t * 60) * 0.5; K.ink(g, K.box(x - 9 * s, y - 4.4 * s + q, 18 * s, 9 * s, 4 * s), '#ffffff', INK, 2.4); g.lineWidth = 1.7; g.moveTo(x - 8.5 * s, y + q); g.lineTo(x + 8.5 * s, y + q); for (const i of [-4.2, 0, 4.2]) { g.moveTo(x + i * s, y - 4 * s + q); g.lineTo(x + i * s, y + 4 * s + q); } g.stroke(); return; }
    if (kind === 'dot') { g.moveTo(x - 2.5 * s, y); g.lineTo(x + 2.5 * s, y); } else if (kind === 'smile') { g.moveTo(x - 5 * s, y - 1.4 * s); g.quadraticCurveTo(x, y + 4.2 * s, x + 5 * s, y - 1.4 * s); } else if (kind === 'frown') { g.moveTo(x - 6 * s, y + 2.4 * s); g.quadraticCurveTo(x, y - 3.4 * s, x + 6 * s, y + 2.4 * s); } else if (kind === 'flat') { g.moveTo(x - 8 * s, y); g.quadraticCurveTo(x, y + 1.5 * s, x + 8 * s, y); } else {   // cheer: a big open smile; scream: a tall open mouth
      const p = new Path2D(); if (kind === 'cheer') { p.moveTo(x - 7 * s, y - 2.5 * s); p.quadraticCurveTo(x, y - 0.5 * s, x + 7 * s, y - 2.5 * s); p.bezierCurveTo(x + 6 * s, y + 7.5 * s, x - 6 * s, y + 7.5 * s, x - 7 * s, y - 2.5 * s); p.closePath(); } else p.ellipse(x, y + 1.5 * s, 4.8 * s, 6.6 * s + Math.sin(t * 34) * 0.7, 0, 0, TAU);
      K.ink(g, p, '#8a2446', INK, 2.2); K.ovals(g, '#ff8fa3', [[x, y + (kind === 'cheer' ? 3 : 5.2) * s, 3.2 * s, 1.9 * s]]); return;
    }
    g.stroke();
  };

  /* ---------- the whole octopus ---------- */
  const order = [0, 4, 1, 5, 2, 6, 3, 7];   // 0..3 left, 4..7 right; 0 and 1 of each side lie behind
  const CUPS = [[1, 1.4], [5.4, 1.7], [10.4, 2], [16, 2.25], [22.2, 2.45], [29, 2.6]];
  const arm = (g, P, i) => {
    const way = ARMS[i], e = P.tips[i], up = unit((way[0][1] - 6 - e[1]) / 34), r = at(P, way[0][0] * (1 + 0.25 * up), way[0][1] - (way[0][1] + 6) * up), back = i % 4 < 2, own = P.ways && P.ways[i], l = own ? { path: K.tube(own, [14.5, 13.8, 12.6, 11, 9.4, 7.8, 6.2]), pts: own, slack: 1 } : limb(P, i, way, r, e, [15, 14, 11, 7.5]), cup = (P.cups == null ? unit((P.u || 0) * 6) : P.cups) * (e[2] || 0);
    if (cup > 0) K.ink(g, K.oval(e[0], e[1], 7 * cup, 6 * cup), '#ffe3d6', INK, 3 * (P.ink || 1));
    K.ink(g, l.path, back ? K.mix(ARM, INK, 0.13) : ARM, INK, 3.4 * (P.ink || 1));
    if (l.slack > 0.4 || (P.dots && i % 4 === 2)) { const way = K.along(l.pts, 12), z = P.dots ? 0.82 : 1; K.ovals(g, 'rgba(255,255,255,.62)', (own ? CUPS : [[0.4, 2 * z], [6, 2.4 * z], [12.4, 2.7 * z]]).map(([far, size]) => { let j = way.length - 1, d = 0; while (j > 1 && d < far) { d += Math.hypot(way[j][0] - way[j - 1][0], way[j][1] - way[j - 1][1]); j--; } return [way[j][0], way[j][1], size]; })); }   // three along its end
  };
  const head = (g, P) => {
    const h = K.smooth(HEAD.map((p) => at(P, p[0], p[1])), true); K.ink(g, h, CORAL, INK, 4 * (P.ink || 1)); const turn = () => g.transform(P.m[0], P.m[1], P.m[2], P.m[3], 0, 0);
    K.inside(g, h, () => { turn(); K.ovals(g, '#ff9576', [[3.5, -35, 3, 2.5], [14, -26, 5, 4, 0.5], [19, -17, 2.5, 2]]); }); K.tone(g, h, DIM, 5, 6);
    g.save(); turn(); K.ovals(g, 'rgba(255,255,255,.75)', [[-18, -28, 6, 3.4, -0.75]]); g.translate(P.look[0] * 2.2, P.look[1] * 1.6); K.ovals(g, 'rgba(240,60,90,.32)', [[-21.5, 8.5, 4.3, 2.8], [21.5, 8.5, 4.3, 2.8]]); eyes(g, P, 14.5, -4, 10); mouth(g, 0, 11, 1, MOODS[P.mood][3], P.t, P.ink); g.restore();
  };
  const octopus = K.octopus = (g, P, part) => { if (part !== 'head') for (const i of order) if (!part || part(i)) arm(g, P, i); if (typeof part !== 'function') head(g, P); };

  // an arm that goes its own way (P.ways[i]) and curls up at its end: from x, y it sets out in the direction a, is so long, bends over its whole length and curls; t: it sways
  octopus.way = (x, y, a, long, bend, curl, t) => { const m = 12, l = long / m, pts = [[x, y]], k = x; for (let i = 0; i < m; i++) { const u = (i + 0.5) / m, q = a + bend * u + curl * Math.pow(K.clamp((u - 0.4) / 0.6, 0, 1), 1.5) + Math.sin(t * 1.7 + k) * 0.07 * u; x += Math.cos(q) * l; y += Math.sin(q) * l; pts.push([x, y]); } return pts; };
  // how its arms lie in the open tin, lying and standing. P.ways = KIT.octopus.inTin(tall, t, u); u: how far it is out of it, 0 to 1
  const TIN = [{ 2: [-17, 9, 2.2, 92, 0.85, 3.9], 3: [-6, 14, 1.85, 82, 0, 4.6], 6: [17, 8, 1, 108, -0.6, -4.2], 7: [6, 14, 1.4, 78, 0, -4.9] }, { 0: [-20, 0, 3.75, 74, 0, 4.2], 1: [-20, 4, 3.25, 80, 0, 4.4], 2: [-18, 8, 2.7, 86, 0, 4.4], 3: [-10, 14, 2.3, 66, 0, -4.4], 4: [20, 0, -0.6, 74, 0, -4.2], 5: [20, 4, -0.15, 78, 0, -4.4], 6: [18, 8, 0.4, 80, 0, -4.4], 7: [10, 14, 0.9, 60, 0, 4.4] }];
  octopus.inTin = (tall, t, u) => { const out = {}, Z = TIN[tall ? 1 : 0], k = 0.45 + 0.55 * (u == null ? 1 : Math.max(0, u)); for (const i in Z) { const z = Z[i]; out[i] = octopus.way(z[0], z[1], z[2], z[3] * k, z[4], z[5], t); } return out; };

  /* ---------- flat on the glass: all eight arms spread, and one sees what it holds on with ---------- */
  // [where it goes, how long, how it curls at its end], one after the other round his body
  const SPREAD = [[-2.5, 88, 1.05], [-3.12, 92, 1.3], [-3.78, 92, 1.15], [-4.42, 84, 1.5], [-4.96, 82, -1.45], [0.6, 90, -1.1], [-0.04, 94, -1.3], [-0.66, 88, -1.15]];
  // P: t, out: how far its arms are spread, 0 to 1; slip: how far it has slid down, 0 to 1, so its arms trail above it; mood, lid, look
  octopus.flat = (g, P) => {
    const out = P.out == null ? 1 : P.out, slip = P.slip || 0, arms = SPREAD.map((a, n) => {
      const m = 7, l = a[1] * lerp(0.62, 1, out) * (1 + 0.16 * slip) / m, pts = [[Math.cos(a[0]) * 24, Math.sin(a[0]) * 17]], up = Math.atan2(Math.sin(-Math.PI / 2 - a[0]), Math.cos(-Math.PI / 2 - a[0])); let x = pts[0][0], y = pts[0][1];
      for (let i = 1; i <= m; i++) { const u = i / m, q = a[0] + a[2] * (u * u * 1.15 - 0.16) * (1 - 0.7 * slip) * lerp(1.5, 1, out) + up * slip * (0.25 + 0.6 * u) + Math.sin(P.t * 3 + n * 1.9) * 0.05 * u; x += Math.cos(q) * l; y += Math.sin(q) * l; pts.push([x, y]); } return pts; });
    for (const i of [1, 6, 3, 4, 0, 7, 2, 5]) {
      const pts = arms[i], path = K.tube(pts, [27, 23, 18.5, 13.5, 9.5]); K.ink(g, path, CORAL, INK, 4); K.tone(g, path, DIM, 2.5, 3);
      const m = K.along(pts, 6), cups = [14, 20, 26, 31.5, 36.5, 40.6].map((j, n) => { const q = m[Math.round(j)]; return [q[0], q[1], 6 - n * 0.78, 5.6 - n * 0.74]; }); K.ovals(g, '#ffe0d5', cups); K.ovals(g, '#f0957c', cups.map((c) => [c[0], c[1], c[2] * 0.42, c[3] * 0.42]));
    }
    g.save(); g.translate(0, 4); g.scale(1.36, 1.22); const h = K.smooth(HEAD.map((q) => [q[0], q[1] + 8]), true); K.ink(g, h, CORAL, INK, 3.1); K.inside(g, h, () => K.ovals(g, '#ff9576', [[0, 9, 25, 14], [15, -19, 4, 3, 0.5], [21, -9, 2.4, 2]]));
    K.ovals(g, 'rgba(255,255,255,.75)', [[-18, -20, 6, 3.4, -0.75]]); K.ovals(g, 'rgba(240,60,90,.34)', [[-23, 14, 5, 3.4], [23, 14, 5, 3.4]]); eyes(g, { mood: P.mood || 'splat', lid: P.lid || 0, look: P.look || [0, 0] }, 14, 1, 11, 2.3); K.ink(g, K.oval(0, 17, 10.5, 6.4), '#ef6a55', INK, 2.3); K.ink(g, K.oval(0, 17.4, 5.6, 3), '#8a2446', null, 0); g.restore();
  };
  // the glass itself, of which one sees only the light in it: slanted strips over whoever sticks to it. u: 0 to 1, how much of them
  octopus.glass = (g, u) => { if (u <= 0) return; g.save(); g.rotate(0.42); g.lineCap = 'butt'; for (const [x, a, b, w, c] of [[-50, -104, 70, 26, 0.3], [-20, -112, 84, 9, 0.3], [72, -40, 92, 15, 0.26]]) { const l = (b - a) * u; g.strokeStyle = 'rgba(255,255,255,' + c + ')'; g.lineWidth = w; g.beginPath(); g.moveTo(x, b); g.lineTo(x, b - l); g.stroke(); } g.restore(); };
  Object.assign(octopus, { INK: INK, shape: shape, REST: ARMS.map((l) => l[3]), TRAIL: [[-20, 62], [-12, 74], [-28, 70], [-5, 80], [20, 62], [12, 74], [28, 70], [5, 80]], HANG: [[-42, -104], [-18, -102], [-30, -96], [4, -103], [74, -104], [46, -103], [60, -97], [28, -104]] });
})();

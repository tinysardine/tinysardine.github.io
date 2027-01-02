/* What is printed on the tin. KIT.label(g, tall, o): the lid, 0, 0 its middle, in centimetres; KIT.label.side(g, wide, high): the long side, 0, 0 the middle of its foot, up is minus. */
(function () {
  'use strict';
  const K = window.KIT, TAU = K.TAU, T = K.tin, INK = T.INK, GOLD = '#f6c35a', TEAL = '#2f8f96', DEEP = '#1f6a74';
  const box = (w, h, r) => K.box(-w, -h, w * 2, h * 2, r);
  // a point of a rounded frame, s from 0 to 1 round it, and the way out there
  const round = (w, h, r) => { const a = w - r, b = h - r, q = r * Math.PI / 2, L = [[a, 0, -h, 1, 0], [q, a, -b, 0], [2 * b, w, -b, 0, 1], [q, a, b, 1], [2 * a, a, h, -1, 0], [q, -a, b, 2], [2 * b, -w, b, 0, -1], [q, -a, -b, 3], [a, -a, -h, 1, 0]], all = 4 * (a + b + q); return { all: all, at: (s, d) => { let v = (s % 1 + 1) % 1 * all; for (const e of L) { if (v <= e[0] + 1e-9) { if (e.length > 4) return [e[1] + e[3] * v + e[4] * d, e[2] + e[4] * v - e[3] * d]; const t = (e[3] - 1) * Math.PI / 2 + v / r; return [e[1] + Math.cos(t) * (r + d), e[2] + Math.sin(t) * (r + d)]; } v -= e[0]; } return [0, -h - d]; } }; };
  // the studio's name, letter by letter, its middle at x, standing on y. o.skip(i): that letter is not there (any more)
  const NAME = K.NAME = { font: (s) => '900 ' + s + 'px Fraunces,Georgia,serif',
    // where each letter of a word stands: { all, at: [the middle of each], w: [how wide each is] }
    set: (g, text, size, apart) => { g.save(); g.font = NAME.font(200); const k = size / 200, L = [...text], ends = L.map((_, i) => g.measureText(text.slice(0, i + 1)).width), w = L.map((c) => g.measureText(c).width), extra = (apart || 0) * 200, all = ends[L.length - 1] + extra * (L.length - 1); g.restore(); return { all: all * k, w: w.map((v) => v * k), at: L.map((c, i) => (ends[i] - w[i] / 2 + i * extra - all / 2) * k) }; },
    letter: (g, c, size, ink, fill, lw, drop) => { g.save(); g.scale(size / 200, size / 200); g.font = NAME.font(200); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (ink) { g.strokeStyle = ink; g.lineWidth = lw * 400; if (drop) g.strokeText(c, 0, drop * 200); g.strokeText(c, 0, 0); } if (fill) { g.fillStyle = fill; g.fillText(c, 0, 0); } g.restore(); } };
  const word = (g, text, x, y, size, from, o) => { const S = NAME.set(g, text, size, 0.03); for (const pass of [1, 2]) [...text].forEach((c, i) => { if (c === ' ' || (o && o.gone && o.gone(from + i))) return; K.at(g, x + S.at[i], y, 1, 0, (g) => NAME.letter(g, c, size, pass === 1 ? INK : null, pass === 2 ? '#fff6e0' : null, 0.085, 0.045)); }); };
  K.label = (g, tall, o) => {
    const w = (tall ? T.W : T.L) / 2 - T.CUT, h = (tall ? T.L : T.W) / 2 - T.CUT, r = T.R - T.CUT; g.fillStyle = TEAL; g.fillRect(-w - 1, -h - 1, w * 2 + 2, h * 2 + 2);
    const M = tall ? { sun: -1.55, r: [1.35, 2.05, 2.8, 3.6, 4.5], fish: [0.05, -1.5, 0.0365], sea: [1.02, 1.5], wave: 2.2 } : { sun: -0.55, r: [1.35, 2.1, 2.95, 3.9, 5], fish: [0, -1.1, 0.056], sea: [0.28, 0.72], wave: 2.76 };
    const win = box(w - 0.66, h - 0.66, r - 0.5); K.ink(g, win, '#fde7b6', INK, 0.09); K.line(g, box(w - 0.66, h - 0.66, r - 0.5), GOLD, 0.05);
    K.inside(g, win, () => {
      ['#fff3d4', '#fde4ae', '#fbd48c', '#f9c06a', '#f5a64c'].forEach((c, i) => K.dot(g, 0, M.sun, M.r[4 - i], c));
      const wave = (y, a, colour) => { const p = new Path2D(); p.moveTo(-w, h); for (let i = 0; i <= 80; i++) { const x = (i / 80 * 2 - 1) * w; p.lineTo(x, y + a * Math.cos(x / M.wave * TAU)); } p.lineTo(w, h); p.closePath(); K.ink(g, p, colour, INK, 0.07); }; wave(M.sea[0], 0.13, '#9adbd2'); wave(M.sea[1], -0.12, DEEP);
    });
    if (!(o && o.fishless)) K.at(g, M.fish[0], M.fish[1], M.fish[2], K.sardine.LEAP, (g) => K.sardine(g, { lw: 2.6 }));
    if (!(o && o.nameless)) { if (tall) { word(g, 'Tiny', 0, 3, 1.17, 0, o); word(g, 'Sardine', 0, 4.2, 1.1, 5, o); } else word(g, 'Tiny Sardine', 0, 1.86, 1.36, 0, o); }
    // a cord of gold round it
    const F = round(w - 0.34, h - 0.34, r - 0.28), n = Math.round(F.all / 0.42); g.lineCap = 'round'; for (const [c, t] of [[INK, 0.3], [GOLD, 0.16]]) { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); for (let i = 0; i < n; i++) { const p = F.at((i - 0.3) / n, -0.055), q = F.at((i + 0.3) / n, 0.055); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke(); }
  };
  // on its side: GAMES FOR ANDROID between two rows of scales. It is seen from high above, so the letters stand tall
  K.label.side = (g, wide, high) => {
    const mid = -high * 0.5 - 0.02, text = 'GAMES FOR ANDROID', size = Math.min(0.62, wide / 9.4); g.save(); g.translate(0, mid); g.scale(1, 2.35); g.font = '900 ' + 100 + 'px Fraunces,Georgia,serif'; g.textBaseline = 'middle'; const k = size / 100, L = [...text], ws = L.map((c) => g.measureText(c).width + 9), all = ws.reduce((a, b) => a + b, 0); g.scale(k, k); g.fillStyle = '#fff6e0'; let x = -all / 2; L.forEach((c, i) => { g.fillText(c, x, 4); x += ws[i]; }); g.restore();
    const from = all * k / 2 + 0.35; for (const s of [-1, 1]) for (let i = 0; from + i * 0.5 < wide / 2 + 0.9; i++) { g.save(); g.translate(s * (from + i * 0.5 + 0.1), mid); g.scale(1, 2.35); g.fillStyle = GOLD; g.fill(K.poly([[0, -0.15], [0.17, 0], [0, 0.15], [-0.17, 0]])); g.restore(); }
  };
  K.label.letters = (tall) => tall ? [['Tiny', 0, 3, 1.17, 0], ['Sardine', 0, 4.2, 1.1, 5]] : [['Tiny Sardine', 0, 1.86, 1.36, 0]];
  K.label.fish = (tall) => tall ? [0.05, -1.5, 0.0365] : [0, -1.1, 0.056];   // where the printed sardine is, and how large
})();

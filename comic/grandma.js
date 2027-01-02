/* Grandma, drawn as her game draws her, in profile, looking to the right. KIT.grandma(g, P): round the middle of her teeth, 0, 0; her head about 115 wide and 190 high with her bun.
   P: gone: 0 while she has her teeth, 1 when they are out: then she covers her mouth (hand: how far up it is) and looks after them; t: the clock; look [x, y]; low: how far below the page cuts her off; teeth(g): draws what she has in her mouth */
(function () {
  'use strict';
  const K = window.KIT, INK = '#46223a', lerp = K.lerp, unit = K.unit, TAU = K.TAU, solid = (g, p, fill, shade, lw, dx, dy) => K.solid(g, p, fill, shade, INK, lw || 4, dx, dy);
  const SKIN = '#ffd9bd', SKIN2 = '#f3b795', HAIR = '#f6f1ff', HAIR2 = '#cfc3ea', DRESS = '#8f8be8', DRESS2 = '#7470cf', LACE = ['#ffffff', '#dfe3f5'], GOLD = ['#ffd257', '#eaa92f'], MOUTH = [[9, 36], [28, 20], [60, 10], [68, 16], [66, 52], [52, 56], [26, 48]], OPEN = [[16, 40], [22, 25], [36, 21], [47, 30], [47, 46], [39, 59], [25, 59], [17, 51]];
  const puff = (list) => { const p = new Path2D(); for (const q of list) { p.moveTo(q[0] + q[2], q[1]); p.arc(q[0], q[1], q[2], 0, TAU); } return p; }, bone = (g, pts, col, lw, wide) => { K.line(g, pts, INK, wide); K.line(g, pts, col, lw); };
  const gown = (g, low, waist) => {   // the dress with its dots, the apron and its belt, her neck, the collar
    const dress = K.smooth([[-28, 48], [2, 42], [32, 50], [50, 84], [54, waist], [66, low - 40], [68, low - 16], [2, low - 9], [-64, low - 16], [-62, low - 40], [-50, waist], [-46, 84]], true, 0.75), belt = [[-46, waist - 4], [4, waist + 4], [52, waist - 4]];
    solid(g, dress, DRESS, DRESS2, 4, 10, 6); K.inside(g, dress, () => { for (let i = 0; i < 40; i++) { const row = Math.floor(i / 5), y = 74 + row * 27; if (y < low) K.dot(g, -58 + (i % 5) * 30 + (row % 2) * 15, y, 4.2, '#c9c6ff'); } });
    solid(g, K.smooth([[-22, 84], [4, 88], [34, 84], [46, waist + 8], [50, low - 38], [6, low - 30], [-40, low - 38], [-40, waist + 8]], true, 0.6), LACE[0], LACE[1], 3.5, 7, 6); bone(g, belt, '#ffe07a', 4, 9);
    solid(g, K.smooth([[-31, -14], [-29, 30], [-34, 60], [24, 62], [19, 30], [20, -14]], true, 0.7), SKIN2, '#e39f7c', 4, 9, 0);
    solid(g, K.smooth([[-34, 50], [-6, 42], [34, 48], [40, 62], [16, 60], [4, 72], [-10, 60], [-38, 64]], true, 0.7), LACE[0], LACE[1], 3.5, 4, 4);
  };
  const bun = (g) => {   // with a knitting needle through it, and the hair behind her face
    bone(g, [[-52, -98], [6, -70]], GOLD[0], 3.4, 8); solid(g, K.oval(-54, -99, 7), GOLD[0], GOLD[1], 3, 2, 2); solid(g, K.oval(-20, -78, 27, 24), HAIR, HAIR2, 4, 7, 6); K.line(g, [[-36, -78], [-24, -92], [-8, -80], [-18, -70], [-26, -78]], HAIR2, 3.4);
    solid(g, puff([[-48, -36, 22], [-58, -6, 21], [-52, 24, 18], [-24, -56, 24], [10, -58, 24], [38, -44, 19]]), HAIR, HAIR2, 4, 6, 6);
  };
  const head = (g, u) => {   // without the teeth her chin comes up to her nose
    const chin = lerp(90, 64, u), bone = [lerp(50, 46, u), lerp(66, 46, u)]; solid(g, K.smooth([[-10, -52], [26, -48], [48, -28], [55, -2], [57, 16], bone, [30, chin - 3], [4, chin], [-26, chin - 16], [-44, 22], [-48, -10], [-36, -38]], true), SKIN, SKIN2, 4, 7, 6);
    g.fillStyle = HAIR; g.fill(puff([[-26, -48, 13], [-4, -54, 15], [20, -52, 13], [38, -42, 9]]));
  };
  const glasses = (g, wide, look) => {
    K.line(g, [[-44, -8], [-22, -11]], INK, 4);
    for (const [x, y, r] of [[-2, -12, 19], [40, -14, 16]]) {
      const e = K.oval(x, y, r); g.fillStyle = '#ffffff'; g.fill(e); if (wide < 0.5) { g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(x + 1, y + 6, r * 0.55, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { const px = x + look[0] * r * 0.36, py = y + look[1] * r * 0.36; K.dot(g, px, py, r * 0.5, INK); K.dot(g, px - r * 0.16, py - r * 0.2, r * 0.17, '#ffffff'); }
      g.strokeStyle = INK; g.lineWidth = 8.5; g.stroke(e); g.strokeStyle = '#35c2b4'; g.lineWidth = 3.6; g.stroke(e);
    }
    solid(g, K.smooth([[20, -5], [27, -1], [31, 7], [26, 14], [16, 13], [13, 6]], true), SKIN, SKIN2, 3.2, 3, 3);   // her nose
  };
  const sleeve = (g, s, waist, Y) => {   // her arm. s: 0 on her belly while she laughs, 1 before her empty mouth
    const x = lerp(22, 38, s), y = lerp(waist * 0.93, Y + 50, s), E = [lerp(66, 72, s), lerp(waist * 0.98, 122, s)], a = Math.atan2(y - E[1], x - E[0]); solid(g, K.tube([[36, 72], [lerp(36, E[0], 0.55) + 4, lerp(72, E[1], 0.5)], E], [30, 31, 30]), DRESS, DRESS2, 4, 5, 4); solid(g, K.tube([E, [lerp(E[0], x, 0.5), lerp(E[1], y, 0.5)], [x - Math.cos(a) * 15, y - Math.sin(a) * 15]], [30, 28, 24]), DRESS, DRESS2, 4, 5, 4);
    g.translate(x, y); g.rotate(a + Math.PI / 2 + 0.25 * s); g.scale(1.14, 1.14); solid(g, K.oval(0, 13, 14, 7), LACE[0], LACE[1], 2.7, 3, 3); K.ink(g, [[-15, -3, -0.8, 4.9, 9.5], [-8.5, -11, -0.3, 5.4, 11], [0.5, -14, -0.05, 5.4, 11], [9, -12, 0.25, 5.4, 11]].map((q) => K.oval(q[0], q[1], q[3], q[4], q[2])).concat(K.oval(0, 0, 14.5, 12)), SKIN, INK, 2.7);
    g.lineWidth = 2; g.strokeStyle = INK; g.beginPath(); for (const l of [[-4.2, -8, -4.2, -15], [5, -8, 5, -16], [-10.5, -1.5, -7, 3]]) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); } g.stroke();
  };
  K.grandma = (g, P) => {
    const u = P.gone, low = P.low || 300, laugh = Math.sin(P.t * (u ? 2.2 : 17)) * (u ? 0.6 : P.laugh == null ? 1.5 : P.laugh), Y = -33 + laugh, waist = Math.min(150, low * 0.55), wide = unit(u * 1.6 + (P.wide || 0)); g.save(); g.translate(-44, 0); gown(g, low, waist); g.save(); g.translate(0, Y); bun(g); head(g, u);
    solid(g, K.oval(-46, 8, 9, 12), SKIN, SKIN2, 3.5, 3, 3); solid(g, K.oval(-47, 25, 5.5), '#ffffff', '#d7d3ea', 3, 2, 2);   // her ear and its pearl
    if (u < 0.5 && !P.teeth) { K.ink(g, K.smooth(OPEN, true), '#7d2a45', INK, 3.5); K.ovals(g, '#c94a66', [[32, 55, 9, 4.5, -0.1]]); } if (P.teeth) { g.fillStyle = '#7d2a45'; g.fill(K.smooth(MOUTH, true, 0.6)); } if (P.teeth) { g.save(); g.translate(44, -Y + laugh); P.teeth(g); g.restore(); }
    if (P.teeth) { g.fillStyle = SKIN; g.fill(K.smooth([[-14, 10], [13, 9], [3, 26], [1.5, 40], [2, 48], [-2, 58], [-12, 62], [-22, 40]], true, 0.7)); K.line(g, [[15, 9], [5, 20], [1.5, 36], [6, 53]], INK, 3.5); } else if (u >= 0.5) { K.line(g, [[27, 41], [34, 38], [42, 40]], INK, 3.5); for (const q of [[25, 33, 29, 37], [35, 31, 35, 35], [44, 33, 41, 37], [27, 47, 30, 44], [41, 47, 39, 44]]) K.line(g, [[q[0], q[1]], [q[2], q[3]]], INK, 2); }
    K.dot(g, -17, 24, 11, '#ffb3a7'); glasses(g, wide, P.look || [0.6, 0]); const up = 9 * wide; K.line(g, [[-16, -38 - up], [-4, -43 - up], [8, -39 - up]], HAIR2, 5); K.line(g, [[32, -38 - up], [41, -41 - up], [50, -36 - up]], HAIR2, 5); g.restore();
    sleeve(g, P.hand == null ? K.ease.out(unit(u * 1.5 - 0.2)) : P.hand, waist, Y); g.restore();
  };
  K.grandma.INK = INK;
})();

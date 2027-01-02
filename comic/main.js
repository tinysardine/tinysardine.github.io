/* One page: it puts the strips, whoever lives in them, the words and the visits together, and listens to the mouse, the finger, the wheel and the keys. */
(function () {
  'use strict';
  const K = window.KIT, A = K.cast, $ = (q) => document.querySelector(q), { clamp } = K, HASH = ['top', 'donut-dynasty', 'thwop', 'grandmas-teeth'], touch = [...document.querySelectorAll('#touch button')], nav = [...document.querySelectorAll('#top nav a')]; let W, S, all, say, T, V, P, B, grounds = [], clock = 0, was = '', todo = [], begun = false;
  const wanted = () => Math.max(0, HASH.indexOf(location.hash.slice(1))), size = (w, anew) => {
    if (!W) { W = w; S = K.strips(W); all = [K.scene.sardine(W, S), K.scene.donut(W, S), K.scene.octopus(W, S), K.scene.teeth(W, S)]; say = K.say(W, S); S.open = say.now = wanted(); T = K.acts(W, S, all, say); V = K.visits(W, S, all, say, T); P = K.plays(W, S, all, say, T, V); B = K.start(W, S, all, say, T, V); window.FOUR = { S: S, all: all, say: say, go: go, T: T, V: V, P: P, B: B, left: () => todo.length }; }
    const now = [W.w, W.h, W.u, devicePixelRatio].join(); if (now === was && !anew) return true; was = now; W.q = W.k; B.end(); T.still(); let end = say.share(); if (end == null) { was = ''; return false; } for (let n = 0; n < 5; n++) { S.place(Math.round(end * (1 - n * 0.02))); if (say.place() !== false) break; if (n === 4) { was = ''; return false; } } for (const s of all) s.place(); grounds = all.map(() => null); for (const s of all) s.step(0);
    todo = [...say.ahead(0), ...[1, 2, 3].map((i) => () => ground(i)), ...A.layers(W), ...all[1].towns.map((f) => () => f(K.sheet(4, 4).getContext('2d'))), () => all[2].warm(), ...all[3].warm(), ...[1, 2, 3].reduce((l, i) => l.concat(say.ahead(i)), [])]; if (!begun && !W.still && !W.late && !S.open) { B.left = () => todo.length; B.begin(); ground(0); todo.unshift(...B.warm); } begun = true; return true;
  };
  // the ground of every strip is drawn once, a little wider than the strip ever gets, and the strip looks at the middle of it. The first one fills the whole page at the beginning
  const ground = (i) => grounds[i] || (grounds[i] = (() => { const t = S.tall, w0 = t ? S.v1 - S.v0 + 8 : S.wide * 1.36 + 30, h0 = t ? S.wide * 1.36 + 20 : S.v1 - S.v0 + 8, w = i ? w0 : Math.max(w0, W.w + 40), h = i ? h0 : Math.max(h0, t ? W.h + 40 : 0), c = K.sheet(w * W.q, h * W.q), g = c.getContext('2d'); g.scale(W.q, W.q); const q = all[i].heart(); all[i].ground(g, w, h, w / 2 + (q[0] - 0.5) * w0, h / 2 + (q[1] - 0.5) * h0); return { c: c, w: w, h: h }; })());
  // fewer pixels on a phone that cannot keep up: the pictures that are there stay as they are, only the canvas gets smaller. So nothing has to be drawn anew in the middle of a movement
  { const forget = K.forget; K.forget = (all) => { if (all || !W || [W.w, W.h, W.u, devicePixelRatio].join() !== was) forget(); }; }
  // what will be needed soon is drawn ahead, a little in every picture, and only while nobody moves. The opening waits for it with the tin still shut
  const ahead = () => { if (!todo.length || T.busy() || (B.on ? B.t > 0.4 : say.t < 0.8)) return; const t = performance.now(); do todo.shift()(); while (todo.length && performance.now() - t < 9); };
  const go = (i, how) => {
    i = clamp(i, 0, 3); B.end(); W.wake(); if (i === S.open) return; P.leave(); const q = all[i].spot(); say.from = { x: q.x, y: q.y }; S.go(i); say.go(i); V.calm(1.7); tell(); $('main').setAttribute('aria-live', how === 'link' ? 'off' : 'polite');
    // one of the three names is a step in the history of the browser, a strip is none. Who goes back to the sardine by hand takes that step back, or Back would seem to do nothing once
    if (how !== 'back') { const to = i ? '#' + HASH[i] : location.pathname + location.search; try { if (how === 'link') history.pushState('name', '', to); else if (!i && history.state === 'name') history.back(); else history.replaceState(history.state, '', to); } catch (e) { } }
  }, tell = () => touch.forEach((e, i) => e.setAttribute('aria-pressed', i === S.open));
  const step = (dt) => { clock += dt; B.step(dt); near(); S.step(dt); for (const s of all) s.step(dt); T.step(dt); if (!B.on) { P.step(dt); V.step(dt); } say.step(dt); ahead(); };
  const draw = (g) => {
    if (B.on && !B.ready) { B.rehearse(g); const b = S.box(0); g.save(); g.clip(S.path(0)); g.translate(b.x, b.y); K.word.rehearse(g); g.restore(); } say.paint(); for (let i = 0; i < 4; i++) { if (!S.there(i)) continue; const b = S.box(i), q = ground(i); g.save(); g.clip(S.path(i)); g.drawImage(q.c, b.x - q.w / 2, b.y - q.h / 2, q.w, q.h); all[i].draw(g); if (S.key === i) { g.strokeStyle = '#fff6e0'; g.lineWidth = S.lw + 18; g.stroke(S.path(i)); } g.restore(); S.frame(g, i); } say.draw(g); T.draw(g); over();
  };
  // the strip under the mouse, or the one the keys have reached, swells a little, and whoever lives there notices
  let keyed = false; addEventListener('keydown', () => { keyed = true; }, true); addEventListener('pointerdown', () => { keyed = false; }, true); const hovers = matchMedia('(hover: hover)').matches, near = () => { const p = W.ptr, a = document.activeElement, k = touch.indexOf(a); let i = k >= 0 && keyed ? k : -1; S.key = i; if (hovers && p.on && !press) { const u = S.tall ? p.y : p.x, v = S.tall ? p.x : p.y; for (let n = 0; n < 4; n++) if (u > S.a(n, v) && u < S.b(n, v) && v > S.v0 && v < S.v1) i = n; } if (i === S.open || B.on || W.still) i = -1; if (i !== S.over && i >= 0 && !T.air[i]) { all[i].me.sv += [6, -8, 6, 6][i]; if (i === 2) all[2].feel('reach', 0.8); S.jolt(i, 40); } S.over = i; const q = all[2].spot(), c = S.open === 2 && all[2].me.is !== 'away' && Math.hypot(q.x - p.x, q.y - p.y) < 78 * all[2].k ? press && press.pull ? 'grabbing' : 'grab' : ''; if (touch[2].style.cursor !== c) touch[2].style.cursor = c; };
  // the buttons lie over the strips
  const over = () => touch.forEach((e, i) => { const b = S.box(i), key = [b.l, b.t, Math.max(0, b.w), Math.max(0, b.h)].map(Math.round).join(); if (e.key === key) return; e.key = key; const [x, y, w, h] = key.split(','); e.style.transform = 'translate(' + x + 'px,' + y + 'px)'; e.style.width = w + 'px'; e.style.height = h + 'px'; });

  /* ---------- a finger or the mouse: a tap, a swipe, a pull ---------- */
  // the letters that no browser can make pale: where it is dark, and always in Samsung's browser, which does not say so
  { const dark = matchMedia('(prefers-color-scheme: dark)'), ink = () => document.documentElement.classList.toggle('inked', dark.matches || /SamsungBrowser/.test(navigator.userAgent)); ink(); if (dark.addListener) dark.addListener(ink); }
  // one finger never moves the page. So no browser takes a swipe for its own, and the tap that follows counts at once. Only who has zoomed in moves about with it
  const eye = window.visualViewport, zoomed = () => !!eye && eye.width < document.documentElement.clientWidth * 0.985; if (eye) eye.addEventListener('resize', () => document.documentElement.classList.toggle('zoomed', zoomed()));
  addEventListener('touchmove', (e) => { if (W && W.on && e.cancelable && e.touches.length === 1 && !zoomed()) e.preventDefault(); }, { passive: false });
  let press = null, skip = -1;
  addEventListener('pointerdown', (e) => { if (!W || !W.on || e.button || press && press.pull) return; if (!e.isPrimary) { press = null; return; } const at = W.at(e); if (B.on) { B.end(); skip = clock; } const i = touch.indexOf(e.target), q = all[2].spot(); press = { id: e.pointerId, i: i, x: at.x, y: at.y, t: clock, pull: false }; if (i === 2 && S.open === 2 && Math.hypot(q.x - at.x, q.y - at.y) < 78 * all[2].k && P.grab()) { press.pull = true; try { e.target.setPointerCapture(e.pointerId); } catch (x) { } } });
  addEventListener('pointermove', (e) => { if (!press || !press.pull || e.pointerId !== press.id) return; const at = W.at(e); P.drag(at.x - press.x, at.y - press.y); });
  const up = (e) => { if (!press || e.pointerId !== press.id) return; const p = press, at = W.at(e), dx = at.x - p.x, dy = at.y - p.y, d = Math.max(Math.abs(dx), Math.abs(dy)); press = null; if (p.pull) { if (d > 7) skip = clock; P.let(); return; } if (e.type === 'pointerup' && e.pointerType !== 'mouse' && d > 38 && clock - p.t < 0.9 && !zoomed()) { skip = clock; go(S.open + ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1)); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  touch.forEach((e, i) => e.addEventListener('click', (ev) => { if (skip >= 0 && clock - skip < 0.35) { skip = -1; return; } if (i !== S.open) go(i); else { const b = S.box(i), at = W.at(ev); P.tap(ev.detail ? at.x : b.x, ev.detail ? at.y : b.y); } }));
  nav.forEach((a, i) => a.addEventListener('click', (e) => { if (!W || !W.on || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(i + 1, 'link'); if (!e.detail) { const s = document.getElementById(HASH[i + 1]); s.tabIndex = -1; s.focus({ preventScroll: true }); } }));

  /* ---------- the wheel and the keys ---------- */
  // one turn, one strip; then it rests until the wheel has come to a stop, or is turned anew
  let sum = 0, last = -9, rest = 0, size0 = 0;
  addEventListener('wheel', (e) => { if (!W || !W.on || e.ctrlKey) return; e.preventDefault(); const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1), a = Math.abs(d), pause = clock - last; last = clock; if (pause > 0.2) { sum = 0; size0 = 0; } if (clock < rest || (pause < 0.14 && a <= size0 * 1.5 + 4 && rest > 0 && clock < rest + 0.9)) { size0 = a; return; } size0 = a; sum = sum * d < 0 ? d : sum + d; if (Math.abs(sum) < 28) return; go(S.open + Math.sign(sum)); sum = 0; rest = clock + 0.45; }, { passive: false });
  // the keys, and the remote control of a television: the arrows change the strip, OK goes to the links of the open one. From there the arrows go along them (the three names stand one under the other, the two links of a game side by side), and on to the next strip after the last
  const hold = (e) => e.focus({ preventScroll: true }), links = () => [...document.querySelectorAll(S.open ? '#' + HASH[S.open] + ' .links a' : '#top nav a')];
  addEventListener('keydown', (e) => {
    if (!W || !W.on || e.altKey || e.ctrlKey || e.metaKey || (e.shiftKey && e.key !== ' ')) return; const a = document.activeElement, none = !a || a === document.body || a.tagName === 'SECTION', L = links(), n = L.indexOf(a);
    if (e.key === 'Enter' && none) { e.preventDefault(); hold(L[0]); return; } if (e.key === 'Escape' && n >= 0) { a.blur(); return; }
    const d = e.key === ' ' && none ? e.shiftKey ? -1 : 1 : { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Home: -9, End: 9 }[e.key]; if (!d) return; e.preventDefault();
    if (n >= 0 && L[n + d] && (S.open ? /Left|Right/ : /Up|Down/).test(e.key)) { hold(L[n + d]); return; } if (n >= 0) a.blur(); go(S.open + d); if (touch.includes(a)) hold(touch[S.open]);
  });
  for (const n of ['popstate', 'hashchange']) addEventListener(n, () => { if (W && W.on) go(wanted(), 'back'); else if (S) { S.open = say.now = wanted(); tell(); } });
  K.play({ canvas: $('#c'), words: $('main'), opens: () => !!B && B.on, size: size, step: step, draw: draw, plain: () => { if (say) say.undo(); }, busy: () => T.busy(), calm: () => { B.end(); T.still(); S.settle(); say.calm(); for (const s of all) { s.place(); s.step(0); } } }); tellFirst(); function tellFirst() { touch.forEach((e, i) => e.setAttribute('aria-pressed', i === wanted())); }
})();

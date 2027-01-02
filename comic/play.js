/* The stage: one canvas over the window, one clock, the pointer, the lettering loaded before anything is drawn.
   KIT.play({ canvas, words, size(W, anew), step(dt), draw(g), plain(), busy(), opens(), calm() }) gives W when it is ready:
     W.w, W.h   the window in units of the page; W.h is the height that stays the same while a phone's address bar comes and goes; W.view: what one sees right now
     W.u        how many pixels of the window one unit is: 1, and more on a television or a very large window. The page is laid out for W.w x W.h and shown that much larger
     W.k        pixels of the canvas to one unit (fewer where the machine cannot keep up); W.tall: higher than wide, a phone held upright; W.phone: a finger, no mouse
     W.late     the drawing came after the ordinary page had been shown: no opening any more
     W.on       false while the window is too small for the drawing: then the ordinary page is there, with all its words
     W.t        the clock, in seconds; W.still: no movement is wanted, or none is possible (then W.t stands still and things simply change)
     W.wake()   something has changed: where nothing moves by itself, pictures are made again for a while
     W.ptr      { on, x, y, nx, ny }: the mouse or finger in the page, nx and ny from -1 to 1; W.at(event): where an event happened
   size(W, anew) is called at the start and whenever the window has another size: work out every place there; all KIT.still pictures are forgotten before it. anew: also if the size is the same. It gives false if the page has no room. calm(): from now on W.still, so everything goes to its place; busy(): somebody is on his way; opens(): the opening still runs. words: the element whose text is watched, see below. step(dt) moves everything, draw(g) draws it; g is cleared and already in units.
   All that moves, also the HTML, moves in step(dt), never by a CSS transition or a timer: so a test can move the clock. A test opens the page with ?hand: then nothing runs by itself, and window.SITE.frame(dt) makes the next picture. */
(function () {
  'use strict';
  const K = window.KIT, clamp = K.clamp, root = document.documentElement;
  // the largest windows the page is laid out for, lying and upright, and the most pixels a canvas gets
  const LYING = [1920, 1000], UPRIGHT = [1024, 1366], MOST = 12e6;
  K.play = async (o) => {
    const hand = /[?&]hand\b/.test(location.search), cv = o.canvas, g = cv.getContext('2d'), mouse = { on: false, x: 0, y: 0 }, asks = (q) => !!window.matchMedia && matchMedia(q).matches;
    const W = { w: 0, h: 0, view: 0, high: 0, u: 1, k: 1, t: 0, on: false, tall: false, phone: asks('(pointer: coarse)'), still: asks('(prefers-reduced-motion: reduce)'), hand: hand, ptr: { on: false, x: 0, y: 0, nx: 0, ny: 0 }, at: (e) => ({ x: e.clientX / W.u, y: e.clientY / W.u }), wake: () => { awake = Math.max(awake, 1.5); } };
    let real = {}, broken = false, last = 0, awake = 3; const pace = { now: 0, n: 0, sum: -1, rest: false };
    const plain = (e) => { if (e) { broken = true; console.error(e); } W.on = false; last = 0; root.classList.remove('wait', 'opening', 'drawn', 'tall'); document.body.style.transform = ''; if (o.plain) o.plain(); };
    try {
      let late = true; const fonts = Promise.all(['900 40px Fraunces', '600 20px Fraunces', '40px "Titan One"'].map((f) => document.fonts.load(f, 'Tiny'))).then(() => { late = false; }, () => {}); await Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]);
      // it took so long that the ordinary page is there: whoever has begun to read it goes on reading. Without an opening it may still change
      W.late = !root.classList.contains('wait'); if (W.late && window.pageYOffset > 60) { broken = true; return null; }
      // how sharp: as the screen is, up to two pixels to one. Less only where fewer than about 26 pictures a second are made (30 are what a phone makes that saves its battery)
      const sharp = () => { const d = Math.min(devicePixelRatio || 1, 2); return d > 1.5 ? [d, 1.5] : d > 0.8 ? [d, d * 0.7] : [d]; }, slow = () => (devicePixelRatio || 1) > 1.5 ? 0.038 : 0.045;
      const pixels = () => { const S = sharp(); W.k = Math.min(S[Math.min(pace.now, S.length - 1)] * W.u, Math.sqrt(MOST / (W.w * W.high))); cv.width = Math.round(W.w * W.k); cv.height = Math.round(W.high * W.k); cv.style.width = W.w + 'px'; cv.style.height = W.high + 'px'; };
      const seen = () => { const p = document.createElement('div'); p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden'; root.appendChild(p); const h = p.offsetHeight || innerHeight; p.style.height = '100lvh'; const high = Math.max(p.offsetHeight, innerHeight); root.removeChild(p); return { w: root.clientWidth, h: h, high: high, view: innerHeight, d: devicePixelRatio }; }, same = (a, b) => a.w === b.w && a.h === b.h && a.d === b.d;
      const measure = (anew) => {
        const first = root.classList.contains('wait'); if (!first) root.classList.add('drawn'); const r = real = seen(); root.classList.add('drawn'); const most = (W.tall = r.w < r.h * 1.02) ? UPRIGHT : LYING; W.on = true; W.u = Math.max(1, Math.min(r.w / most[0], r.h / most[1])); W.w = r.w / W.u; W.h = r.h / W.u; W.high = r.high / W.u; W.view = r.view / W.u; document.body.style.transform = W.u > 1 ? 'scale(' + W.u + ')' : '';
        root.classList.toggle('tall', W.tall); pixels(); K.forget(anew === true); if (o.size(W, anew === true) === false) plain();
      };
      const frame = (dt, blind) => { if (!W.on) return; if (!W.still) W.t += dt; const p = W.ptr; p.on = mouse.on; p.x = mouse.x / W.u; p.y = mouse.y / W.u; p.nx = clamp(p.x / W.w * 2 - 1, -1, 1); p.ny = clamp(p.y / W.view * 2 - 1, -1, 1); o.step(dt); if (blind) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(W.k, 0, 0, W.k, 0, 0); g.save(); o.draw(g); g.restore(); };
      // a machine that cannot keep up gets fewer pixels; one that still cannot move the page lets it stand still, and things simply change. After a second it is watched for a second and a half, then for as long again
      const keepUp = (dt) => { if (pace.rest || W.still || dt > 2) return; dt = Math.min(dt, 0.3); if (pace.sum < 0) { pace.sum = Math.min(0, pace.sum + dt); return; } pace.sum += dt; pace.n++; if (pace.sum < 1.5) return; const d = pace.sum / pace.n; pace.n = 0; pace.sum = -0.3; if (d > slow() && pace.now < sharp().length - 1) { pace.now++; pixels(); o.size(W); } else { pace.rest = true; if (d > 0.08) { W.still = true; awake = 1.5; pace.now = 0; pixels(); o.calm(); } } };
      const see = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; clearTimeout(mouse.off); if (e.pointerType !== 'mouse') mouse.off = setTimeout(() => { mouse.on = false; }, 1600); }; addEventListener('pointermove', see, { passive: true }); addEventListener('pointerdown', see, { passive: true }); root.addEventListener('pointerleave', () => { mouse.on = false; });
      let paper = false; const again = (anew) => { if (broken || paper) return; W.view = innerHeight / W.u; if (anew !== true && same(seen(), real)) return; awake = 1.5; try { measure(anew); frame(0); } catch (e) { plain(e); } };
      // the window is laid out anew when it has come to rest. A phone that is turned tells its new size sometimes a little late
      let soon = 0, later = 0; addEventListener('resize', () => { if (hand) return again(); clearTimeout(soon); clearTimeout(later); soon = setTimeout(again, 80); later = setTimeout(again, 600); });
      addEventListener('beforeprint', () => { if (W.on) { paper = true; plain(); } }); addEventListener('afterprint', () => { if (paper) { paper = false; again(true); } });   // on paper: the ordinary page, with all its words
      measure(); root.classList.remove('wait', 'opening'); window.SITE = { W: W, K: K, frame: frame, mouse: mouse, measure: measure, pace: pace };
      // a browser that translates the page puts other words into it, mostly longer ones: everything is laid out anew for them, after the opening
      let told = 0; const reads = () => { clearTimeout(told); told = setTimeout(() => { if (o.opens && o.opens()) reads(); else again(true); }, 250); }; if (o.words && window.MutationObserver) new MutationObserver(reads).observe(o.words, { childList: true, characterData: true, subtree: true });
      if (late) fonts.then(() => { if (!late) again(true); });   // the lettering came after all
      addEventListener('contextrestored', () => again(true), true);   // the graphics card had thrown the pictures away, those of the page or the kept ones
      if (hand) { frame(0); return W; }
      // another sharpness alone, as when the window goes to another screen, is told by no event.
      // Where nothing moves by itself, a picture is only made when somebody does something, and as long as that lasts
      for (const n of ['pointerdown', 'pointermove', 'pointerup', 'click', 'keydown', 'wheel', 'focusin', 'hashchange', 'popstate', 'resize']) addEventListener(n, W.wake, { passive: true, capture: true });
      const loop = (t) => { if (broken) return; requestAnimationFrame(loop); if (devicePixelRatio !== real.d) again(); if (!W.on) return; const dt = last ? (t - last) / 1000 : 1 / 60; last = t; if (W.still) { if (o.busy && o.busy()) awake = 0.5; if (awake <= 0) return; awake -= dt; } try { keepUp(dt); frame(Math.min(Math.max(dt, 0), 0.05)); } catch (e) { plain(e); } }; requestAnimationFrame(loop); return W;
    } catch (e) { plain(e); return null; }
  };
  // the star with words on it, as a picture behind real text: an SVG as wide as it is high, filling its box
  K.starSVG = (fill, ink, n, inner) => { const r = 44, pts = (x, y) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r; return (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }).join('L'), one = (x, y, f) => '<path d="M' + pts(x, y) + 'Z" fill="' + f + '" stroke="' + ink + '" stroke-width="4.6" stroke-linejoin="round"/>'; return '<svg viewBox="0 0 100 100" aria-hidden="true">' + one(51.4, 52.6, ink) + one(50, 50, fill) + '</svg>'; };
})();

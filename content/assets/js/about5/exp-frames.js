// /about/five/work/experience/: which camera frame goes to the cloud (#fig-frames). Drawn again on 2026-12-11 after
// her note "non mi piace l'animazione del good frame classifier, stona con il resto", then rendered in Blender (her
// notes of the same evening), then on 2026-12-12 ("aggiungi l'animazione di andare poi con il good frame nel cloud",
// "va fatto capire meglio la selection del frame ... fallo più bello", "vorrei molto più in HD", "toglierei la riga
// di frames ... togliere anche il Scan(d) it"): the frames of the camera (about-preview/work-page/real/gfc.py, 720 x
// 960) are played on a canvas, and the page draws the rest. While the phone comes in, each frame has its score, under
// 0.5; once it is still the frames are good, shown slower so that they can be counted, and each takes its place
// among five in a row; the fifth, as a card, rises into the cloud over the label, the cloud lights up, and the words
// say so. The scores are the page's own, for the picture (the caption says so).
// Without this script, or for someone who asks for less motion, the figure is its last moment, as written in the page.
(function () {
  'use strict';
  var fig = document.getElementById('fig-frames');
  if (!fig) return;
  // The label of an iPhone box, seen with the phone held sideways (gfc.py --thing lp --wide), is the page as written
  // since 2026-12-12 ("usa un label orizzontale per vedere se la pagina è meno bianca", then "ok va bene questa
  // seconda gif"). The label of the cheese block it replaced is kept ("questo label salvalo"): ?label=tall shows it.
  var wide = !/[?&]label=tall\b/.test(location.search);
  if (!wide) {
    var from = /\/gfc\/wide2?\/(f\d\d\.webp)\?v=\d+/, to = '/gfc/hd/$1?v=1', film = fig.querySelector('.gf__film');
    fig.setAttribute('data-base', fig.getAttribute('data-base').replace(/\/gfc\/wide2?\//, '/gfc/hd/')); fig.setAttribute('data-v', '1');
    fig.querySelector('.gf').classList.remove('gf--wide');
    film.src = film.getAttribute('src').replace(from, to); film.width = 720; film.height = 960;
    film.alt = film.alt.replace('the label on the box of an iPhone', 'the label of a cheese block');
    [].forEach.call(fig.querySelectorAll('.gf__slots i'), function (sl) { sl.setAttribute('style', sl.getAttribute('style').replace(from, to)); });
    var cap = fig.querySelector('.es-cap');
    cap.innerHTML = cap.innerHTML.replace('the label on the box of an iPhone', 'a label with forty lines of print');
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = fig.querySelector('.gf'), stage = fig.querySelector('.gf__stage'), view = fig.querySelector('.gf__view'), cv = fig.querySelector('.gf__cv');
  var cloud = fig.querySelector('.gf__cloud'), card = fig.querySelector('.gf__card'), num = fig.querySelector('.gf__num'), bar = fig.querySelector('.gf__bar i');
  var slots = [].slice.call(fig.querySelectorAll('.gf__slots i'));
  var base = fig.getAttribute('data-base'), ver = '?v=' + fig.getAttribute('data-v');
  var N = 32, GOOD = 22, SENT = 26;          // (the frames rendered, the first good one, the fifth good one: the one sent)
  var STEP = 67, SLOW = 260, PAUSE = 260, FLY = 900, IN = 160, REST = 1900;          // ms: a frame of the camera (15 a second), a good one, the fifth before it goes, its flight, its going into the cloud, the end held
  // the scores: those of the stills of the figure before 2026-12-12, and between them a steady rise, under 0.5 until the first good frame
  var KNOWN = [[0, .06], [2, .12], [7, .24], [12, .35], [17, .46], [21, .49], [22, .58], [23, .66], [24, .74], [25, .81], [26, .87]];
  function score(f) {
    for (var i = 1; i < KNOWN.length; i++) if (f <= KNOWN[i][0]) { var a = KNOWN[i - 1], b = KNOWN[i]; return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]); }
    return KNOWN[KNOWN.length - 1][1];
  }
  var pics = [], ctx = cv.getContext('2d'), timers = [], playing = false, visible = false, ready = false;

  var shown = N - 1;          // (the frame on the canvas: drawn again when the canvas is resized, which empties it, as a phone does when its address bar comes and goes)
  function size() { var r = view.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 3), w = Math.round(r.width * d), h = Math.round(r.height * d); if (w === cv.width && h === cv.height) return; cv.width = w; cv.height = h; draw(shown); }
  function draw(f) { var p = pics[f]; if (!p) return; shown = f; ctx.imageSmoothingQuality = 'high'; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(p, 0, 0, cv.width, cv.height); }          // ('high': the frames are larger than the canvas, and a plain reduction blurs small print and barcodes unevenly)
  function state(f, n, sent, said) {
    var s = score(Math.min(f, SENT));
    root.classList.toggle('is-low', !n); root.classList.toggle('is-good', n > 0 && !sent); root.classList.toggle('is-sent', !!sent);
    root.classList.toggle('is-pass', s >= .5); root.classList.toggle('is-said', !!said); root.classList.toggle('is-lit', !!said);
    root.style.setProperty('--s', s.toFixed(3)); num.textContent = s.toFixed(2);
    slots.forEach(function (sl, j) { sl.classList.toggle('is-on', j < n); });
  }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

  // the card of the fifth frame: from the view, smaller and smaller, into the cloud
  function fly() {
    // (measured on the screen, and drawn in the stage's own pixels: the figure may be scaled as a whole, es-wide)
    var s = stage.getBoundingClientRect(), v = view.getBoundingClientRect(), c = cloud.getBoundingClientRect(), k = s.width / stage.offsetWidth || 1;
    var x0 = (v.left - s.left) / k, y0 = (v.top - s.top) / k, w0 = v.width / k, h0 = v.height / k;
    var w1 = wide ? 28 : 21, h1 = wide ? 21 : 28, x1 = (c.left - s.left + c.width / 2) / k - w1 / 2, y1 = (c.top - s.top + c.height * .6) / k - h1 / 2;
    card.style.backgroundImage = 'url("' + pics[SENT].src + '")';
    var go = card.animate([
      { left: x0 + 'px', top: y0 + 'px', width: w0 + 'px', height: h0 + 'px', opacity: 1, backgroundColor: 'rgba(241,239,234,0)' },
      { offset: .3, backgroundColor: 'rgba(241,239,234,1)' },
      { left: x1 + 'px', top: y1 + 'px', width: w1 + 'px', height: h1 + 'px', opacity: 1, backgroundColor: 'rgba(241,239,234,1)' }
    ], { duration: FLY, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards' });
    go.onfinish = function () {
      card.animate([
        { left: x1 + 'px', top: y1 + 'px', width: w1 + 'px', height: h1 + 'px', opacity: 1 },
        { left: x1 + w1 * .35 + 'px', top: y1 + h1 * .35 + 'px', width: w1 * .3 + 'px', height: h1 * .3 + 'px', opacity: 0 }
      ], { duration: IN, easing: 'ease-in', fill: 'forwards' });
    };
  }

  // one pass of the whole story, then again while the figure is in sight
  function play() {
    if (playing || !ready || !visible) return;
    playing = true; root.classList.add('is-play');
    card.getAnimations().forEach(function (a) { a.cancel(); });
    var t = 0, f;
    for (f = 0; f <= SENT; f++) (function (f) {
      var n = f >= GOOD ? f - GOOD + 1 : 0;
      at(t, function () { draw(f); state(f, n, n >= 5, false); });
      t += n ? SLOW : STEP;
    })(f);
    t += PAUSE - SLOW;
    var t0 = t;
    at(t0, fly);
    for (f = SENT + 1; f < N; f++) (function (f) { at(t0 + (f - SENT) * STEP, function () { draw(f); }); })(f);          // (the phone goes on taking frames under the card)
    at(t0 + FLY + IN, function () { state(N - 1, 5, true, true); });
    at(t0 + FLY + IN + REST, function () { playing = false; timers = []; play(); });
  }
  function stop() { timers.forEach(clearTimeout); timers = []; playing = false; }

  // the frames are asked for when the page is at rest, and the story starts when they are all there and it is seen
  function load() {
    var left = N;
    for (var i = 0; i < N; i++) (function (i) {
      var im = new Image();
      im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { if (!--left) { ready = true; size(); play(); } }); };
      im.onerror = function () { left = -1; };          // (one missing: the figure stays as it is written)
      im.src = base + 'f' + (i < 10 ? '0' : '') + i + '.webp' + ver;
      pics[i] = im;
    })(i);
  }
  (window.requestIdleCallback || function (fn) { return setTimeout(fn, 300); })(load);
  window.addEventListener('resize', function () { if (ready) size(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) play();
      else if (playing) { stop(); state(N - 1, 5, true, true); root.classList.remove('is-play'); card.getAnimations().forEach(function (a) { a.cancel(); }); }
    }, { threshold: .25 }).observe(view);
  } else { visible = true; }
  fig.classList.add('is-live');
})();

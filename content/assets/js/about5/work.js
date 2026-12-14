// What moves on three pages, each of which has only some of what is below (every part looks for its own figure):
//   /about/five/work/               the About page, brief: the pen, the picture of the author, the seal of the
//                                   award, the passport and the phone that are read in the entry that leads to
//                                   Experience, and the cards of the side projects (their films; a maze learned
//                                   live; the transformer at work; the shelf of notes)
//   /about/five/work/experience/    the work at length: the pen, and the figures numbered here as they are there
//   /about/five/work-one/           the one-page version the two were split from
//   the pen      words circled, underlined and highlighted, notes written in the margin, as each comes into view;
//                the sections numbered
//   the author   the picture cut out of its grey, arrows drawn from the notes to what they are about
//   figure 1     where I have worked: the bars grow from their dates
//   table 1      numbers that count up
//   figure 2     frames arriving every 33 ms, and how long a press of the button lasted against them
//   figure 3     a shelf of packs and a phone to drag over it: the labels it sees whole are read
//   figure 4     a document read (a line goes down it, every field is boxed and typed out) or forged (the print
//                on one side of a line that can be dragged, the layout it is printed from on the other)
//   figure 6     two anchors that can be dragged, the frame they fix, and the templates laid over what was read
//   figure 7     a network whose faintest filters are struck out, round after round
//   figure 8     a night of proposals: the few that beat the baseline raise it
//   figure 9     Cefriel: four frames, and the heat maps of where a model looked, uncovered by a scan
//   figure 10    Cefriel: the rig found, its mask grown and the hole filled, played on a canvas; then a frame
//                before and after, split by a line that can be dragged
// The theme draws the whole page at 90% (html { zoom }), so anything dragged goes through glass() below.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function el(name, attrs, parent) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function tx(name, attrs, parent, text) { var n = el(name, attrs, parent); n.textContent = text; return n; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function seen(node, fn, o) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { fn(es[0].isIntersecting); }, o || { threshold: 0.2 }).observe(node);
  }
  function once(node, fn, o) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, o || { threshold: 0.35 });
    io.observe(node);
  }
  function ease(k) { return 1 - Math.pow(1 - k, 3); }

  // where an element is, in the pointer's pixels: browsers do not agree on what a rectangle is on a zoomed page,
  // so a probe 100 pixels wide in the corner of the window says which way this one goes (as hockey-game.js does)
  var probe = null, pageZoom = 0;
  function zoomOf() { return pageZoom || (pageZoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1); }
  function glass(node) {
    if (!probe) {
      probe = document.createElement('i'); probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:100px;margin:0;padding:0;border:0;visibility:hidden;pointer-events:none';
      document.documentElement.appendChild(probe);
    }
    var p = probe.getBoundingClientRect(), r = node.getBoundingClientRect(), k = p.width ? (100 * zoomOf()) / p.width : 1;
    return { left: (r.left - p.left) * k, top: (r.top - p.top) * k, width: r.width * k, height: r.height * k };
  }

  // ------------------------------------------------------------ the pen

  var R = rng(41);
  function j(a) { return (R() - .5) * 2 * a; }
  function f(v) { return v.toFixed(1); }
  // a line as a hand draws it: bent a little, never quite straight
  function stroke(x1, y1, x2, y2, bend, amp) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    amp = amp == null ? 1.2 : amp;
    return 'M' + f(x1) + ' ' + f(y1) + ' C' + f(x1 + dx * .3 + nx * (bend + j(amp))) + ' ' + f(y1 + dy * .3 + ny * (bend + j(amp))) + ' ' +
      f(x1 + dx * .7 + nx * (bend + j(amp))) + ' ' + f(y1 + dy * .7 + ny * (bend + j(amp))) + ' ' + f(x2) + ' ' + f(y2);
  }
  function inked(p, delay) { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2); if (delay != null) p.style.setProperty('--d', delay.toFixed(2) + 's'); return p; }
  // an arrow: the curve, and the two strokes of its head, turned the way the curve arrives
  function arrow(svg, x1, y1, x2, y2, bend, delay, cls) {
    var d = stroke(x1, y1, x2, y2, bend);
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    // the direction of arrival: from the second control point to the end
    var cx = x1 + dx * .7 + nx * bend, cy = y1 + dy * .7 + ny * bend, a = Math.atan2(y2 - cy, x2 - cx), h = 11;
    [d,
      'M' + f(x2) + ' ' + f(y2) + ' L' + f(x2 - h * Math.cos(a - .46) + j(.8)) + ' ' + f(y2 - h * Math.sin(a - .46) + j(.8)),
      'M' + f(x2) + ' ' + f(y2) + ' L' + f(x2 - h * Math.cos(a + .46) + j(.8)) + ' ' + f(y2 - h * Math.sin(a + .46) + j(.8))
    ].forEach(function (p, i) { var n = el('path', { d: p }, svg); if (cls) n.setAttribute('class', cls); inked(n, (delay || 0) + (i ? .55 : 0)); });
  }

  function mark(span) {
    var old = $('svg', span); if (old) span.removeChild(old);
    var kind = span.getAttribute('data-mark'), hl = kind === 'hl', pad = hl ? 8 : 14;
    var w = span.offsetWidth + pad, h = span.offsetHeight + 10, svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true' }), d = '';
    if (kind === 'circle') {
      // once round and a little more, the end not meeting the beginning
      var cx = w / 2, cy = h / 2 + 1, rx = w / 2 - 3, ry = h / 2 - 3, a0 = -2.7, n = 46;
      for (var i = 0; i <= n; i++) {
        var a = a0 + (Math.PI * 2 + .55) * i / n, k = 1 + .05 * Math.sin(a * 2 + 1) + (i / n) * .07;
        d += (i ? 'L' : 'M') + f(cx + rx * k * Math.cos(a)) + ' ' + f(cy + ry * k * Math.sin(a));
      }
    } else if (hl) {
      // a highlighter: one pass, a little wider than the words and not quite square
      var t = 5 + (h - 10) * .16, b = 5 + (h - 10) * .93;
      d = 'M' + f(2 + j(1)) + ' ' + f(t + 1.5 + j(.8)) + ' L' + f(w * .46) + ' ' + f(t + j(.9)) + ' L' + f(w - 2 + j(1)) + ' ' + f(t + .8 + j(.8)) +
        ' L' + f(w - .5) + ' ' + f(b - 1 + j(.8)) + ' L' + f(w * .52) + ' ' + f(b + j(.9)) + ' L' + f(3 + j(1)) + ' ' + f(b - .6 + j(.8)) + ' Z';
    } else {
      // under the words, there and most of the way back
      var y = h - 6;
      d = stroke(5, y + j(1), w - 5, y + j(1.5), 1.6) + ' ' + stroke(w - 9, y + 3.6, w * .34, y + 4.4 + j(1), -1.2);
    }
    var p = el('path', { d: d }, svg);
    span.appendChild(svg);
    if (!hl) inked(p);
  }
  function pen() {
    $$('.mk').forEach(mark);
    $$('.mn > svg:last-child').forEach(function (svg) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      // from beside the note to the words it is about: towards the column of text
      // (a note that sits a little below its words points up at them: mn--up)
      if (svg.parentNode.classList.contains('mn--l')) arrow(svg, 4, 9, 45, 21, -9, .1);
      else if (svg.parentNode.classList.contains('mn--up')) arrow(svg, 46, 20, 6, 2, -9, .1);
      else arrow(svg, 46, 9, 5, 21, 9, .1);
    });
  }
  // the sections are numbered by the same pen, in the margin: a figure with a ring round it
  $$('.post h1[id]').forEach(function (h, i, all) {
    var n = document.createElement('span');
    n.className = 'mk sec'; n.setAttribute('data-mark', 'circle'); n.setAttribute('aria-hidden', 'true');
    n.textContent = h.id === 'appendix' ? 'A' : String(i + 1);
    h.appendChild(n);
  });
  pen();
  // (and again once the lettering is in. A mark or a note that was already drawn by then is drawn again, not shown whole at once)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    pen();
    $$('.mk.is-in, .mn.is-in').forEach(function (n) { n.classList.remove('is-in'); void n.getBoundingClientRect(); requestAnimationFrame(function () { n.classList.add('is-in'); }); });
  });
  // (not quite 1: a mark that is turned a little is never, to the last hundredth of a pixel, wholly in view)
  $$('.mk').forEach(function (n) { once(n, function () { n.classList.add('is-in'); }, { threshold: .9, rootMargin: '0px 0px -12% 0px' }); });
  // (a note is hidden by a clip until it is written, and what is clipped away is never "in view": its paragraph is watched instead)
  $$('.mn').forEach(function (n) { once(n.parentNode, function () { n.classList.add('is-in'); }, { threshold: .5 }); });

  // ------------------------------------------------------------ figure 1: the author

  (function () {
    var fig = $('#fig-agent'); if (!fig) return;
    var stage = $('.agent', fig), me = $('.agent__me', fig), cv = $('canvas', me), ink = $('.agent__ink', fig), notes = $$('.agent__note', fig);

    // the picture, cut out of its grey: the grey that can be reached from the edges is the background
    var img = new Image();
    img.onload = function () {
      var W = cv.width, H = cv.height, c = cv.getContext('2d', { willReadFrequently: true });
      c.drawImage(img, 0, 0, W, H);
      var im = c.getImageData(0, 0, W, H), d = im.data, bg = new Uint8Array(W * H), todo = [], i, k;
      function far(q) { return Math.hypot(d[q * 4] - 230, d[q * 4 + 1] - 230, d[q * 4 + 2] - 230); }
      function seed(q) { if (!bg[q] && far(q) < 22) { bg[q] = 1; todo.push(q); } }
      for (i = 0; i < W; i++) { seed(i); seed((H - 1) * W + i); }
      for (i = 0; i < H; i++) { seed(i * W); seed(i * W + W - 1); }
      while (todo.length) { k = todo.pop(); var x = k % W; if (x > 0) seed(k - 1); if (x < W - 1) seed(k + 1); if (k >= W) seed(k - W); if (k < (H - 1) * W) seed(k + W); }
      for (k = 0; k < W * H; k++) {
        if (bg[k]) { d[k * 4 + 3] = 0; continue; }
        var kx = k % W, edge = (kx > 0 && bg[k - 1]) || (kx < W - 1 && bg[k + 1]) || (k >= W && bg[k - W]) || (k < (H - 1) * W && bg[k + W]);
        if (!edge) continue;
        var a = clamp((far(k) - 8) / 60, .12, 1);
        for (var q = 0; q < 3; q++) d[k * 4 + q] = clamp((d[k * 4 + q] - (1 - a) * 230) / a, 0, 255);
        d[k * 4 + 3] = a * 255;
      }
      c.putImageData(im, 0, 0);
    };
    img.src = cv.getAttribute('data-src');

    // an arrow from each note to the part of the picture it is about
    function arrows() {
      while (ink.firstChild) ink.removeChild(ink.firstChild);
      var W = stage.offsetWidth, H = stage.offsetHeight;
      if (!W || getComputedStyle(ink).display === 'none') return;
      ink.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      notes.forEach(function (n, i) {
        var to = n.getAttribute('data-to').split(','), tx0 = me.offsetLeft + me.offsetWidth * +to[0], ty0 = me.offsetTop + me.offsetHeight * +to[1];
        var right = n.offsetLeft > W / 2, sx = right ? n.offsetLeft - 19 : n.offsetLeft + n.offsetWidth + 17, sy = n.offsetTop + n.offsetHeight * (+n.getAttribute('data-from') || .5) + 2;          // (data-from: how far down the note the arrow leaves from; its middle if not said)
        // (a note may name the word its arrow leaves from: then it starts just under that word)
        var word = $('[data-anchor]', n); if (word) { sx = n.offsetLeft + word.offsetLeft + word.offsetWidth / 2; sy = n.offsetTop + word.offsetTop + word.offsetHeight + 3; }
        // (or say that it leaves from under the note, and how far along it: data-foot)
        var foot = n.getAttribute('data-foot'); if (foot) { sx = n.offsetLeft + n.offsetWidth * +foot; sy = n.offsetTop + n.offsetHeight + 5; }
        var dx = tx0 - sx, dy = ty0 - sy, L = Math.hypot(dx, dy) || 1;
        var d = .5 + i * .22;
        n.style.setProperty('--d', d.toFixed(2) + 's');
        arrow(ink, sx, sy, tx0 - dx / L * 7, ty0 - dy / L * 7, +n.getAttribute('data-bend') || 16, d + .45);
      });
    }
    arrows();
    // (drawn again once the lettering is in, which moves the notes. If the figure is already in view by then, what
    // has just been drawn would be there at once, whole: so it is put back to not yet drawn, and drawn)
    function replay(n) { if (!n.classList.contains('is-in')) return; n.classList.remove('is-in'); void n.getBoundingClientRect(); requestAnimationFrame(function () { n.classList.add('is-in'); }); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { arrows(); replay(fig); });
    var again = 0;
    window.addEventListener('resize', function () { clearTimeout(again); again = setTimeout(arrows, 120); });
    once(fig, function () { fig.classList.add('is-in'); }, { threshold: .3 });

    // (the phone in the pocket plays its clip once, as its note is written, and then stays on its last
    // picture, the game's logo: on a loop it tires. Pointed at, it plays again)
    var clip = $('.bs-phone video', fig);
    if (clip && !still) {
      var play = function () { try { clip.currentTime = 0; } catch (e) {} var p = clip.play(); if (p && p.catch) p.catch(function () {}); };
      // (from the moment its note starts to be written, so that what is seen first is the clip's beginning: the note's
      // writing is a transition of its clip, which begins --d after it is set going)
      var note = clip.closest('.agent__note'), wait = note ? parseFloat(getComputedStyle(note).getPropertyValue('--d')) || 1 : 1;
      if (note) note.addEventListener('transitionrun', function go(e) { if (e.propertyName !== 'clip-path') return; note.removeEventListener('transitionrun', go); setTimeout(play, wait * 1000 + 120); });
      else once(fig, function () { setTimeout(play, 1000); }, { threshold: .3 });
      clip.parentNode.addEventListener('pointerenter', function () { if (clip.paused || clip.ended) play(); });
    }

    // the detector is live: the box breathes a little, and it is never quite sure
    var det = $('.agent__det', fig), tab = $('b', det);
    if (!still) setTimeout(function () {
      det.classList.add('is-live');
      setInterval(function () {
        tab.textContent = 'paulina 0.' + (96 + Math.floor(Math.random() * 4));
        det.style.transform = 'translate(' + (Math.random() * 3 - 1.5).toFixed(1) + 'px,' + (Math.random() * 3 - 1.5).toFixed(1) + 'px) scale(' + (1 + (Math.random() - .5) * .016).toFixed(3) + ')';
      }, 900);
    }, 2600);
  })();

  // ------------------------------------------------------------ Experience, figure 1: the bars grow from their dates

  (function () {
    var fig = $('#fig-time'); if (!fig) return;
    once(fig, function () { fig.classList.add('is-in'); }, { threshold: .4 });
  })();

  // ------------------------------------------------------------ table 1: numbers that count up

  $$('#fig-numbers [data-count]').forEach(function (b) {
    if (still) return;
    var to = +b.getAttribute('data-count'), pre = b.getAttribute('data-pre') || '', suf = b.getAttribute('data-suf') || '', small = $('small', b), tail = small ? small.outerHTML : '';
    once(b, function () {
      var t0 = 0;
      (function tick(now) {
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / 900);
        b.innerHTML = pre + Math.round(to * ease(k)) + suf + tail;
        if (k < 1) requestAnimationFrame(tick);
      })(performance.now());
    }, { threshold: 1 });
  });

  // ------------------------------------------------------------ figure 2: thirty-three milliseconds

  (function () {
    var fig = $('#fig-ms'); if (!fig) return;
    var cells = $$('.ms__track i', fig), bar = $('.ms__press i', fig), tip = $('.ms__press span', fig), btn = $('.ms__btn', fig), say = $('.ms__say', fig);
    var FRAME = 1000 / 30, SPAN = FRAME * cells.length, on = false, raf = 0, last = -1, t0 = 0, best = Infinity;

    // the frames, arriving at the speed they really do
    function tick(now) {
      raf = 0; if (!on) return; raf = requestAnimationFrame(tick);
      var i = Math.floor((now % SPAN) / FRAME);
      if (i === last) return;
      if (last >= 0) cells[last].classList.remove('is-now');
      cells[i].classList.add('is-now'); last = i;
    }
    if (!still) seen(fig, function (v) { on = v; if (v && !raf) raf = requestAnimationFrame(tick); });

    function down(t) { t0 = t; btn.classList.add('is-down'); }
    function up(t) {
      if (!t0) return;
      var dt = Math.max(1, Math.round(t - t0)); t0 = 0; btn.classList.remove('is-down');
      if (dt < best) best = dt;
      var k = dt / FRAME, shown = Math.min(dt, SPAN);
      cells.forEach(function (c, i) { c.classList.toggle('is-hit', i < Math.ceil(shown / FRAME)); });
      bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth;
      bar.style.transition = 'width .35s cubic-bezier(.2, .8, .2, 1)'; bar.style.width = (shown / SPAN * 100).toFixed(2) + '%';
      tip.textContent = dt + ' ms' + (dt > SPAN ? ' →' : ''); tip.style.left = clamp(shown / SPAN * 100, 6, 94).toFixed(2) + '%'; tip.style.opacity = 1;
      var tail = '<small>Best so far: ' + best + ' ms. One frame is 33.</small>';
      if (dt <= 34) say.innerHTML = '<b>' + dt + ' ms.</b> One frame or less: you are as fast as the camera. The models do this thirty times a second, for as long as the phone is pointed at something.' + tail;
      else if (dt > SPAN) say.innerHTML = 'Your press lasted <b>' + dt + ' ms</b>: more than fifteen frames, each of them found, read and finished with before the next. Try a quicker one.' + tail;
      else say.innerHTML = 'Your press lasted <b>' + dt + ' ms</b>. In that time <b>' + k.toFixed(1) + ' frames</b> arrived, and each of them had to be found, read and finished with before the next.' + tail;
    }
    btn.addEventListener('pointerdown', function (e) { if (e.button) return; btn.setPointerCapture && btn.setPointerCapture(e.pointerId); down(e.timeStamp); });
    btn.addEventListener('pointerup', function (e) { up(e.timeStamp); });
    btn.addEventListener('pointercancel', function () { t0 = 0; btn.classList.remove('is-down'); });
    btn.addEventListener('keydown', function (e) { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); down(e.timeStamp); } else if (e.code === 'Space' || e.code === 'Enter') e.preventDefault(); });
    btn.addEventListener('keyup', function (e) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); up(e.timeStamp); } });
    btn.addEventListener('click', function (e) { e.preventDefault(); });
  })();

  // ------------------------------------------------------------ figure 3: one frame of a shelf

  // (the figure itself, and its small copy in a card of the About page: there it has no buttons, no list and no
  // hint, and the phone only wanders)
  function shelf(fig) {
    var root = $('.shelf', fig), box = $('.shelf__box', fig), inner = $('.shelf__in', fig), phone = $('.phone', fig), chips = $('.chips', fig), nEl = $('[data-n]', fig), frameEl = $('[data-frame]', fig), hint = $('.shelf__hint', fig) || document.createElement('i');
    var W = 900, H = 470, PW = 520, PH = 288, B = 11, r = rng(7);
    var GOODS = [
      ['Salmon fillet', 28.9, '#f6b8a2'], ['Chicken thighs', 9.8, '#f3d6c6'], ['Beef ribeye', 39.5, '#d9736b'], ['Pork chops', 12.4, '#efc0b8'], ['Minced beef', 13.9, '#d6635c'],
      ['Cod loin', 24.5, '#f1ebe0'], ['Turkey breast', 14.2, '#f0d2c4'], ['Lamb cutlets', 32.0, '#cf6a66'], ['Rainbow trout', 19.9, '#f2a995'], ['Sausages', 11.5, '#e6b4a4'],
      ['Tuna steak', 36.0, '#c95560'], ['Duck breast', 27.4, '#c9615a'], ['Veal escalope', 29.8, '#eab7ae'], ['King prawns', 22.6, '#f5b59a'], ['Smoked bacon', 15.3, '#e39a8c']
    ];
    var items = GOODS.map(function (g, i) {
      var col = i % 5, row = (i / 5) | 0, x = 39 + col * 168, y = 30 + row * 146;
      var kg = Math.round((0.18 + r() * 0.46) * 1000) / 1000, price = Math.round(kg * g[1] * 100) / 100, day = 3 + Math.floor(r() * 9);
      var it = { name: g[0], kg: kg.toFixed(3), ppk: g[1].toFixed(2), price: price.toFixed(2), best: (day < 10 ? '0' : '') + day + '.12', col: col, row: row,
        tx: x + 12 + Math.round(r() * 22), ty: y + 18 + Math.round(r() * 14), turn: (r() - .5) * 5 };
      var pack = document.createElement('div'); pack.className = 'pack'; pack.style.left = x + 'px'; pack.style.top = y + 'px'; pack.style.setProperty('--food', g[2]);
      var tag = document.createElement('div'); tag.className = 'tag'; tag.style.left = it.tx + 'px'; tag.style.top = it.ty + 'px'; tag.style.transform = 'rotate(' + it.turn.toFixed(2) + 'deg)';
      tag.innerHTML = '<b>' + it.name + '</b><span>' + it.kg + ' kg&ensp;' + it.ppk + ' &euro;/kg</span><span>best before ' + it.best + '</span><i></i><strong>' + it.price + '</strong><em>EUR</em>';
      var mk = document.createElement('div'); mk.className = 'seen'; mk.style.left = (it.tx - 6) + 'px'; mk.style.top = (it.ty - 6) + 'px'; mk.style.width = '116px'; mk.style.height = '72px';
      inner.insertBefore(pack, phone); inner.insertBefore(tag, phone); inner.insertBefore(mk, phone);
      it.mark = mk;
      return it;
    });
    [136, 282, 428].forEach(function (y) { var rail = document.createElement('div'); rail.className = 'shelf__rail'; rail.style.top = (y + 3) + 'px'; inner.insertBefore(rail, inner.firstChild); });

    var s = 1, px = 190, py = 90, tx0 = px, ty0 = py, auto = !still, mode = 'all', key = '', on = false, raf = 0, t0 = performance.now(), grab = null;
    var X0 = 6, X1 = W - PW - 6, Y0 = 6, Y1 = H - PH - 6;
    function fit() { s = box.offsetWidth / W; inner.style.transform = 'scale(' + s.toFixed(4) + ')'; box.style.height = Math.round(H * s) + 'px'; }

    // what the phone sees whole is read: all of it now, the one nearest the middle before
    function read() {
      var l = px + B, t = py + B, rgt = px + PW - B, btm = py + PH - B, inside = [], cx = px + PW / 2, cy = py + PH / 2, nearest = null, nd = 1e9;
      items.forEach(function (it) {
        var whole = it.tx >= l && it.ty >= t && it.tx + 104 <= rgt && it.ty + 60 <= btm;
        it.in = whole;
        if (!whole) return;
        inside.push(it);
        var d = Math.hypot(it.tx + 52 - cx, it.ty + 30 - cy); if (d < nd) { nd = d; nearest = it; }
      });
      var got = mode === 'all' ? inside : nearest ? [nearest] : [];
      items.forEach(function (it) {
        var isGot = got.indexOf(it) >= 0;
        it.mark.classList.toggle('is-on', isGot); it.mark.classList.toggle('is-skip', it.in && !isGot);
      });
      var k = got.map(function (it) { return it.name; }).join('|');
      if (k === key) return;
      key = k;
      if (!nEl) return;
      nEl.textContent = got.length;
      phone.setAttribute('aria-valuetext', got.length + (got.length === 1 ? ' label' : ' labels') + ' read in this frame');
      chips.innerHTML = got.map(function (it) { return '<li><b>' + it.name + '</b><strong>&euro; ' + it.price + '</strong><span>' + it.kg + ' kg&ensp;best before ' + it.best + '</span></li>'; }).join('');
    }
    function place() { phone.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; read(); }

    function loop(now) {
      raf = 0; if (!on) return; raf = requestAnimationFrame(loop);
      var t = (now - t0) / 1000;
      if (auto) { tx0 = (X0 + X1) / 2 + (X1 - X0) / 2 * Math.sin(t * .42 + .4); ty0 = (Y0 + Y1) / 2 + (Y1 - Y0) / 2 * Math.sin(t * .31 + 2.1); }
      px += (tx0 - px) * (grab ? .5 : .12); py += (ty0 - py) * (grab ? .5 : .12);
      if (frameEl) frameEl.textContent = String(Math.floor(t * 30) % 100000);
      place();
    }

    phone.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault(); auto = false; hint.style.opacity = 0;
      phone.setPointerCapture(e.pointerId);
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, px: tx0, py: ty0, k: W / (glass(box).width || W) };
    });
    phone.addEventListener('pointermove', function (e) {
      if (!grab || e.pointerId !== grab.id) return;
      tx0 = clamp(grab.px + (e.clientX - grab.x) * grab.k, X0, X1); ty0 = clamp(grab.py + (e.clientY - grab.y) * grab.k, Y0, Y1);
    });
    function drop() { grab = null; }
    phone.addEventListener('pointerup', drop); phone.addEventListener('pointercancel', drop);
    phone.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (!d) return;
      e.preventDefault(); auto = false; hint.style.opacity = 0;
      tx0 = clamp(tx0 + d[0], X0, X1); ty0 = clamp(ty0 + d[1], Y0, Y1);
    });
    $$('[data-mode]', fig).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode'); key = '';
        $$('[data-mode]', fig).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        root.classList.toggle('is-one', mode === 'one');
        read();
      });
    });

    fit(); place();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box); else window.addEventListener('resize', fit);
    seen(fig, function (v) { on = v; if (v && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0.05 });
  }
  $$('#fig-shelf, [data-mini="shelf"]').forEach(shelf);

  // ------------------------------------------------------------ a note in the margin: the display of a scale

  $$('.lcd[data-lcd]').forEach(function (box) {
    // the seven segments of a digit, in a cell 20 wide and 36 high
    var SEG = { a: '3,1 17,1 14,4.5 6,4.5', b: '18,2.5 18,17 16,18 14.5,15.5 14.5,5.5', c: '18,19 18,33.5 14.5,30.5 14.5,20.5 16,18', d: '3,35 17,35 14,31.5 6,31.5',
      e: '2,19 4,18 5.5,20.5 5.5,30.5 2,33.5', f: '2,2.5 5.5,5.5 5.5,15.5 4,18 2,17', g: '5,18 6.5,16.3 13.5,16.3 15,18 13.5,19.7 6.5,19.7' };
    var ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
    var goal = box.getAttribute('data-lcd'), digits = goal.replace('.', '').length, dot = goal.indexOf('.'), cells = [];
    var svg = el('svg', { viewBox: '0 0 ' + (digits * 24 + 4) + ' 36', 'aria-hidden': 'true' }), g = el('g', { transform: 'skewX(-5) translate(5 0)' }, svg);
    for (var i = 0; i < digits; i++) {
      var cell = {}, x = i * 24;
      for (var k in SEG) cell[k] = el('polygon', { points: SEG[k].split(' ').map(function (p) { var q = p.split(','); return (+q[0] + x) + ',' + q[1]; }).join(' ') }, g);
      cells.push(cell);
      if (dot === i + 1) el('circle', { cx: x + 21.4, cy: 33.6, r: 1.9 }, g);
    }
    box.appendChild(svg);
    var unit = document.createElement('em'); unit.textContent = box.getAttribute('data-unit') || ''; box.appendChild(unit);
    function show(s) { s = s.replace('.', ''); cells.forEach(function (c, i) { var on = ON[+s[i]] || ''; for (var k in c) c[k].setAttribute('class', on.indexOf(k) >= 0 ? 'is-on' : ''); }); }
    show(goal);
    // put something on the scale: it wavers, then settles
    if (!still) once(box, function () {
      var n = 0, to = parseFloat(goal), dec = goal.length - dot - 1;
      var id = setInterval(function () {
        n++;
        var v = n >= 14 ? to : to * (1 - Math.exp(-n / 3)) + (Math.random() - .5) * .12 * Math.exp(-n / 5);
        show(clamp(v, 0, 9.999).toFixed(dec));
        if (n >= 14) clearInterval(id);
      }, 95);
      show((0).toFixed(dec));
    }, { threshold: 1 });
  });

  // ------------------------------------------------------------ the worked example: a check digit

  // ICAO 9303: a digit is itself, a letter is 10 to 35, the filler is 0; weights 7, 3, 1
  function mrzValue(c) { return c >= '0' && c <= '9' ? +c : c >= 'A' && c <= 'Z' ? c.charCodeAt(0) - 55 : 0; }
  function checkDigit(s) { var sum = 0; for (var i = 0; i < s.length; i++) sum += mrzValue(s[i]) * [7, 3, 1][i % 3]; return sum % 10; }

  (function () {
    var box = $('#ck'); if (!box) return;
    var input = $('input', box), trs = $$('tbody tr', box), out = $('[data-ck-out]', box);
    function draw() {
      var s = input.value.toUpperCase().replace(/[^A-Z0-9<]/g, '').slice(0, 9);
      if (s !== input.value) input.value = s;
      var rows = [[], [], [], []], sum = 0;
      for (var i = 0; i < 9; i++) {
        var c = s[i] || '<', v = mrzValue(c), w = [7, 3, 1][i % 3]; sum += v * w;
        rows[0].push(c === '<' ? '&lt;' : c); rows[1].push(v); rows[2].push('&times;' + w); rows[3].push(v * w);
      }
      trs.forEach(function (tr, k) {
        while (tr.children.length > 1) tr.removeChild(tr.lastChild);
        rows[k].forEach(function (v) { var td = document.createElement('td'); td.innerHTML = v; tr.appendChild(td); });
      });
      out.innerHTML = rows[3].join(' + ') + ' = <b>' + sum + '</b>, and ' + sum + ' mod 10 is <b class="ck__d">' + (sum % 10) + '</b>' +
        (s === 'FRAME0033' ? ': the tenth character of the second line, right after the number.' : ': the digit that has to follow it.');
    }
    input.addEventListener('input', draw);
    draw();
  })();

  // ------------------------------------------------------------ figure 4: a document, both ways

  (function () {
    var fig = $('#fig-desk'); if (!fig) return;
    // What is read and forged is a visa made out to me by the generator of the text above: its sticker drawn by code, its
    // passport rendered in Blender, the booklet lifted off the desk (five of them, to choose from; how they are made is
    // in the page's top comment). ?desk=flat in the address shows the flat sheets the figure had before.
    var cutout = !/[?&]desk=flat(&|$)/.test(location.search);
    var base = fig.getAttribute(cutout ? 'data-base-photo' : 'data-base'), stage = $('.desk__stage', fig), doc = $('.doc', fig), bp = $('.doc__bp', fig), img = $('.doc__img', fig), boxes = $('.doc__boxes', fig),
      head = $('.doc__head', fig), rows = $('.desk__rows', fig), foot = $('[data-desk-foot]', fig), title = $('[data-desk-title]', fig), again = $('[data-desk-again]', fig), pills = $('.pills', fig), note = $('.desk__note', fig);
    // the sheets, in millimetres, so that all of them are at one scale; r is the radius of the corners
    var NOTE = 'drawn by code, rendered in Blender. never issued.';
    var DOCS = cutout ? ['One', 'Two', 'Three', 'Four', 'Five'].map(function (n, i) {
      return { id: 'f' + i, name: n, what: 'an open passport seen from above, a visa sticker on its lower page, made out to Paulina Moskwa, machine learning engineer', w: 100, h: 137, r: 0, note: NOTE, checks: [[0, 9, 9], [13, 19, 19], [21, 27, 27]] };
    }) : [
      { id: 'sota', name: 'My passport', what: 'the data page of a passport of the State of the Art, made out to Paulina Moskwa', w: 125, h: 88, r: 1.4, note: 'every field on this one is true. read the last one.',
        mrz: ['P<SOTMOSKWA<<PAULINA<<<<<<<<<<<<<<<<<<<<<<<<', 'FRAME00334SOT2203<<1<<<<<<<033MS<30FPS<<<<76'], checks: [[0, 9, 9], [13, 19, 19], [21, 27, 27], [28, 42, 42]] },
      { id: 'visa', name: 'A visa', what: 'a visa sticker of the State of the Art, on a passport page', w: 125, h: 88, r: 1.4, note: 'the stamps are worth a look.',
        mrz: ['V<SOTMOSKWA<<PAULINA<<<<<<<<<<<<<<<<<<<<<<<<', 'V576340602OVF0001018F2611309<<<<<<<<<<<<<<<<'], checks: [[0, 9, 9], [13, 19, 19], [21, 27, 27]] },
      { id: 'idcard', name: 'An identity card', what: 'an identity card of the Kingdom of Softmax', w: 85.6, h: 54, r: 3.2, note: 'the Kingdom of Softmax does not exist. its cards do.' },
      { id: 'licence', name: 'A driving licence', what: 'a driving licence of the Free State of Dropout', w: 85.6, h: 54, r: 3.2, note: 'issued by the Dept. of Regularisation, naturally.' },
      { id: 'permit', name: 'A residence permit', what: 'a residence permit of the Free City of Gradient', w: 85.6, h: 54, r: 3.2, note: 'remarks: teaches phones to read.' }
    ];
    var NAMES = { issuing_state: 'issuing state', document_no: 'document no.', given_names: 'given names', since: 'in the field since', date_of_expiry: 'date of expiry', date_of_birth: 'date of birth',
      date_of_issue: 'date of issue', date_and_place_of_birth: 'born', place_of_birth: 'place of birth', valid_for: 'valid for', valid_from: 'from', valid_until: 'until', visa_type: 'type of visa',
      issued_in: 'issued in', passport_no: 'passport no.', licence_no: 'licence no.', permit_type: 'type of permit', can: 'access no.', mrz: 'machine-readable zone',
      document_number: 'visa no.', geographic_validity: 'valid for', geographic_validity_0: 'valid for', geographic_validity_1: 'and', date_of_entry: 'from', duration_of_stay: 'duration of stay',
      number_of_entries: 'entries', issuing_authority: 'issued in', passport_number: 'passport no.', full_name: 'name', full_name_0: 'name', remarks_0: 'remarks' };
    if (cutout) { NAMES.date_of_expiry = 'until'; NAMES.date_of_issue = 'issued on'; }
    var gt = null, cur = DOCS[0], mode = 'read', timers = [], p = 0, raf = 0, fields = [], shown = false;
    function label(k) { return NAMES[k] || k.replace(/_/g, ' '); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }

    function fit() {
      var w = stage.clientWidth, wide = w > 520;
      stage.style.setProperty('--mm', Math.min((w - (wide ? 84 : 28)) / 125, wide ? 4.9 : 9).toFixed(3));
    }

    DOCS.forEach(function (d, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = d.name; b.setAttribute('aria-pressed', String(!i));
      b.addEventListener('click', function () { if (cutout) return show(i); $$('button', pills).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); pick(d); });
      pills.appendChild(b);
    });

    // the five booklets are gone through with a rail under the one that is shown: a small picture of each, an arrow at
    // either end. The one shown leaves to one side and the next comes in from the other; the arrow keys and a swipe
    // across the booklet do the same
    var at = 0, rail = null, sliding = false;
    function show(i, dir) {
      i = (i + DOCS.length) % DOCS.length;
      if (i === at || sliding || !gt) return;
      dir = dir || (i > at ? 1 : -1); at = i;
      $$('button', pills).forEach(function (o, k) { o.setAttribute('aria-pressed', String(k === i)); });
      $$('li', rail).forEach(function (o, k) { o.classList.toggle('is-on', k === i); $('button', o).setAttribute('aria-current', String(k === i)); });
      if (still || !doc.animate) return pick(DOCS[i]);
      sliding = true; stop(); doc.classList.remove('is-scan');
      doc.animate([{ transform: 'none' }, { transform: 'translateX(' + (-dir * 115) + '%) rotate(' + (-dir * 3) + 'deg)' }], { duration: 260, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' }).onfinish = function () {
        var im = new Image();          // (the next one comes in when its picture is there, not before)
        im.onload = im.onerror = function () {
          pick(DOCS[i]); stop(); doc.classList.remove('is-scan');
          doc.animate([{ transform: 'translateX(' + (dir * 115) + '%) rotate(' + (dir * 3) + 'deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .8, .25, 1)', fill: 'forwards' }).onfinish = function () { sliding = false; if (shown) go(); };
        };
        im.src = base + DOCS[i].id + '.webp';
      };
    }
    if (cutout) {
      rail = document.createElement('div'); rail.className = 'rail';
      var arrow = function (dir, name) { var b = document.createElement('button'); b.type = 'button'; b.className = 'rail__go'; b.setAttribute('aria-label', name); b.textContent = dir < 0 ? '\u2039' : '\u203A'; b.addEventListener('click', function () { show(at + dir, dir); }); return b; };
      var ol = document.createElement('ol');
      DOCS.forEach(function (d, i) {
        var li = document.createElement('li'), b = document.createElement('button'), im = document.createElement('i');          // (not an img: the theme opens every picture of a post large when it is clicked)
        b.type = 'button'; b.setAttribute('aria-label', 'Visa ' + (i + 1) + ' of ' + DOCS.length); b.setAttribute('aria-current', String(!i));
        im.style.backgroundImage = 'url("' + base + 't' + i + '.webp")';
        b.appendChild(im); li.appendChild(b); ol.appendChild(li); if (!i) li.className = 'is-on';
        b.addEventListener('click', function () { show(i); });
      });
      rail.appendChild(arrow(-1, 'The one before')); rail.appendChild(ol); rail.appendChild(arrow(1, 'The next one'));
      stage.appendChild(rail);
      fig.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); show(at + d, d); } });
      var sx = null;
      doc.addEventListener('pointerdown', function (e) { sx = e.clientX; });
      doc.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 40) show(at + (e.clientX < sx ? 1 : -1), e.clientX < sx ? 1 : -1); sx = null; });
      doc.addEventListener('pointercancel', function () { sx = null; });
    }

    // one document: its picture, a box on each field, the layout it is printed from, and a line for each field
    function pick(d) {
      cur = d; stop();
      var meta = gt._docs && gt._docs[d.id];          // (a picture cut to its booklet: its own shape, and the lines printed on it)
      if (meta) { d.h = d.w * meta.h / meta.w; d.mrz = meta.mrz; }
      doc.classList.toggle('is-cut', cutout); fig.classList.toggle('is-cutout', cutout);
      doc.classList.remove('is-swap'); void doc.offsetWidth; doc.classList.add('is-swap');
      doc.style.setProperty('--w', d.w); doc.style.setProperty('--h', d.h); doc.style.setProperty('--r', d.r);
      img.style.backgroundImage = 'url("' + base + d.id + '.webp")'; img.setAttribute('aria-label', 'A document: ' + d.what);
      while (boxes.firstChild) boxes.removeChild(boxes.firstChild);
      rows.innerHTML = ''; bp.innerHTML = '';
      var W = d.w * 10, H = d.h * 10, svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none' }, bp), g = '', x, y;
      for (x = 50; x < W; x += 50) g += 'M' + x + ' 0V' + H; for (y = 50; y < H; y += 50) g += 'M0 ' + y + 'H' + W;
      el('path', { 'class': 'bp-grid', d: g }, svg);
      fields = (gt[d.id] || []).map(function (q, i) {
        var fd = { key: q[0], x: q[1], y: q[2], w: q[3], h: q[4], text: q[5] }, big = fd.key === 'photo' || fd.key === 'mrz', px0 = big ? 0 : .005, py0 = big ? 0 : .009;
        if (fd.key === 'mrz' && d.mrz) fd.lines = d.mrz;
        // (a face and a signature are not read: the reader says where they are, and the forger is handed them)
        fd.say = fd.key === 'photo' ? 'a face, located' : /^(signature|firma)$/.test(fd.key) ? 'a signature, located' : fd.text;
        fd.given = fd.key === 'photo' ? 'a face, rendered' : /^(signature|firma)$/.test(fd.key) ? 'a signature, drawn' : fd.text;
        // the box on the picture: found when the line reaches it
        fd.rect = el('rect', { x: fd.x - px0, y: fd.y - py0, width: fd.w + 2 * px0, height: fd.h + 2 * py0, rx: .005, ry: .005 * d.w / d.h }, boxes);
        fd.t = Math.round(110 + (fd.y + fd.h / 2) * 1300);
        fd.rect.style.setProperty('--t', fd.t);
        // the same field on the layout: a box, and its name
        var fx = fd.x * W, fy = fd.y * H, fw = fd.w * W, fh = fd.h * H, pad = big ? 0 : 5, mx = fd.key === 'mrz' ? 16 : 0;
        el('rect', { 'class': 'bp-box', x: fx - pad + mx, y: fy - pad + (mx ? 10 : 0), width: fw + 2 * pad - 2 * mx, height: fh + 2 * pad - (mx ? 20 : 0), rx: 4 }, svg);
        if (fd.key === 'photo') el('path', { 'class': 'bp-x', d: 'M' + fx + ' ' + fy + 'l' + fw + ' ' + fh + 'M' + (fx + fw) + ' ' + fy + 'l' + (-fw) + ' ' + fh }, svg);
        else if (fd.key === 'mrz') { var n = fd.text.length > 80 ? 3 : 2, l, d2 = ''; for (l = 1; l <= n; l++) d2 += 'M' + (fx + 44) + ' ' + (fy + fh * l / (n + 1)) + 'H' + (fx + fw - 44); el('path', { 'class': 'bp-txt', d: d2 }, svg); }
        else el('path', { 'class': 'bp-txt', d: 'M' + (fx + 3) + ' ' + (fy + fh / 2) + 'H' + (fx + fw - 3) }, svg);
        tx('text', { x: fx - pad + mx + (big ? 10 : 0), y: big ? fy + 24 + (mx ? 10 : 0) : fy - pad - 6 }, svg, label(fd.key));
        // and its line in the list
        var li = document.createElement('li'), em = document.createElement('span'), b = document.createElement('b');
        em.textContent = label(fd.key); li.appendChild(em); li.appendChild(b);
        if (fd.key === 'mrz') li.className = 'is-mrz';
        rows.appendChild(li); fd.li = li; fd.b = b;
        function hot(v) { fd.rect.classList.toggle('is-hot', v); li.classList.toggle('is-hot', v); }
        [fd.rect, li].forEach(function (n) { n.addEventListener('pointerenter', function () { hot(true); }); n.addEventListener('pointerleave', function () { hot(false); }); });
        return fd;
      });
      if (shown) go();
    }
    function html(fd) { return fd.lines ? fd.lines.map(esc).join('<br>') : esc(mode === 'forge' ? fd.given : fd.say); }

    // read: the line goes down the page, and each field is typed out as it is found
    function scan() {
      stop(); doc.classList.remove('is-scan', 'is-forge'); void doc.offsetWidth;
      title.textContent = 'What the reader returns'; again.textContent = 'Scan again'; foot.innerHTML = ''; note.textContent = cur.note;
      fields.forEach(function (fd) { fd.li.classList.remove('is-todo'); });
      if (still) { fields.forEach(function (fd) { fd.b.innerHTML = html(fd); }); doc.classList.add('is-scan'); return done(); }
      fields.forEach(function (fd) { fd.li.classList.add('is-wait'); fd.b.textContent = ''; });
      doc.classList.add('is-scan');
      fields.forEach(function (fd) {
        later(function () {
          fd.li.classList.remove('is-wait');
          var full = fd.lines ? fd.lines.join('\n') : fd.say, n = 0, step = Math.max(1, Math.ceil(full.length / 16));
          (function type() {
            n = Math.min(full.length, n + step);
            fd.b.innerHTML = esc(full.slice(0, n)).replace(/\n/g, '<br>');
            if (n < full.length) later(type, 22);
          })();
        }, fd.t);
      });
      later(done, 1950);
    }
    function done() {
      var n = fields.length, s = '<b>' + n + ' fields</b>, each where it was found.';
      if (cur.mrz) {
        var l2 = cur.mrz[1], ds = [], ok = true;
        cur.checks.forEach(function (c) { var want = checkDigit(l2.slice(c[0], c[1])); ds.push(l2[c[2]]); if (String(want) !== l2[c[2]]) ok = false; });
        s += ' Check digits ' + ds.join(', ') + (ok ? ': <i>all valid &#10003;</i>' : ': not valid');
      }
      foot.innerHTML = s;
    }

    // forge: the fields are given, and the picture is printed from them as far as the line
    function setP(v) {
      p = clamp(v, 0, 100); doc.style.setProperty('--p', p.toFixed(2) + '%'); head.setAttribute('aria-valuenow', Math.round(p));
      var k = 0;
      fields.forEach(function (fd) { var out = (fd.x + fd.w) * 100 <= p + .6; if (out) k++; fd.li.classList.toggle('is-todo', !out); });
      foot.innerHTML = '<b>' + k + ' of ' + fields.length + '</b> fields printed. Where each one is was known before the first pixel: that is the ground truth.';
    }
    function forge() {
      stop(); doc.classList.remove('is-scan'); doc.classList.add('is-forge');
      title.textContent = 'What the forger is given'; again.textContent = 'Print again'; note.textContent = '← drag across it, to print →';
      fields.forEach(function (fd) { fd.li.classList.remove('is-wait'); fd.b.innerHTML = html(fd); });
      if (still) return setP(56);
      setP(0);
      var t0 = 0;
      raf = requestAnimationFrame(function tick(now) {
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / 1500);
        setP(56 * ease(k));
        raf = k < 1 ? requestAnimationFrame(tick) : 0;
      });
    }
    function go() { if (mode === 'read') scan(); else forge(); }

    var drag = null;
    function at(e) { var g = glass(doc); return (e.clientX - g.left) / (g.width || 1) * 100; }
    doc.addEventListener('pointerdown', function (e) {
      if (mode !== 'forge' || e.button) return;
      e.preventDefault(); stop(); drag = e.pointerId; doc.setPointerCapture(e.pointerId); setP(at(e));
    });
    doc.addEventListener('pointermove', function (e) { if (drag === e.pointerId) setP(at(e)); });
    function drop() { drag = null; }
    doc.addEventListener('pointerup', drop); doc.addEventListener('pointercancel', drop);
    head.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key];
      if (d) { e.preventDefault(); stop(); setP(p + d); }
    });
    $$('[data-mode]', fig).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        $$('[data-mode]', fig).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        go();
      });
    });
    again.addEventListener('click', go);

    // the other sheets are sent for when the list of them is first approached, so that a change of document is not a wait
    var fetched = false;
    function fetchAll() { if (fetched) return; fetched = true; DOCS.forEach(function (d) { new Image().src = base + d.id + '.webp'; }); }
    ['pointerenter', 'focusin', 'touchstart'].forEach(function (ev) { pills.addEventListener(ev, fetchAll, { passive: true }); });

    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else window.addEventListener('resize', fit);
    // nothing is sent for until the figure is near
    once(fig, function () {
      fetch(fig.getAttribute(cutout ? 'data-gt-photo' : 'data-gt')).then(function (r) { return r.json(); }).then(function (data) {
        gt = data; pick(cur);
        once(fig, function () { shown = true; go(); }, { threshold: .35 });
      }).catch(function () { img.style.backgroundImage = 'url("' + base + cur.id + '.webp")'; });
    }, { rootMargin: '900px 0px', threshold: 0 });
  })();

  // ------------------------------------------------------------ figure 6: two fields fix the frame

  (function () {
    var fig = $('#fig-anchor'); if (!fig) return;
    var svg = $('.anc__svg', fig), pills = $('.pills', fig), cands = $('.anc__cands', fig), read = $('.anc__read', fig), say = $('.anc__say', fig), hint,
      head = $('[data-anc-title]', fig), face = fig.getAttribute('data-face');
    var W = 440, H = 480;
    // what is written on the licence, and what each field is called
    var VALUE = { title: 'Driver Licence', licno: '0330 3006', name: 'Paulina Moskwa', cls: 'ML', expiry: 'No expiry', address: 'Tampere, Finland' };
    var FIELD = [['name', 'name'], ['cls', 'class'], ['expiry', 'expiry'], ['address', 'address'], ['photo', 'photo']];
    // five layouts, each in its own units: the size of the screen, and a box for each field
    var T = [
      { name: 'New South Weights', fit: .97, hue: '#1d86b8', size: [100, 190], code: 'bar', f: { title: [10, 22, 58, 11], photo: [10, 46, 30, 38], name: [46, 46, 44, 11], licno: [46, 68, 34, 10], expiry: [46, 89, 28, 9], cls: [10, 96, 16, 9], address: [10, 116, 54, 9], code: [12, 138, 76, 26] } },
      { name: 'Queryland', fit: .96, hue: '#8a2846', size: [100, 190], code: 'qr', f: { title: [18, 20, 64, 11], photo: [33, 42, 34, 34], name: [20, 86, 60, 11], cls: [40, 106, 20, 8], licno: [8, 124, 40, 11], expiry: [56, 124, 34, 11], address: [8, 146, 54, 9], code: [38, 162, 24, 24] } },
      { name: 'Vectoria', fit: .94, hue: '#22336b', size: [100, 190], code: 'bar', f: { title: [8, 18, 42, 8], name: [10, 38, 46, 12], photo: [62, 36, 28, 34], licno: [10, 60, 36, 10], cls: [10, 82, 16, 9], expiry: [34, 82, 28, 9], code: [10, 100, 80, 22], address: [10, 134, 50, 9] } },
      { name: 'South Activation', fit: .91, hue: '#e9a23b', size: [100, 190], code: 'qr', f: { title: [10, 30, 46, 9], photo: [10, 50, 30, 36], name: [46, 50, 44, 9], licno: [46, 69, 34, 10], cls: [46, 90, 14, 9], expiry: [66, 90, 26, 9], address: [10, 108, 50, 9], code: [36, 128, 28, 28] } },
      { name: 'Vectoria, unfolded', fit: .95, hue: '#22336b', size: [180, 150], code: 'qr', fold: true, f: { photo: [12, 24, 60, 76], name: [12, 112, 60, 11], title: [98, 22, 62, 11], licno: [98, 46, 42, 11], cls: [98, 68, 16, 9], expiry: [124, 68, 30, 9], address: [98, 90, 56, 9], code: [98, 112, 24, 24] } }
    ];
    T.forEach(function (t) { t.s0 = Math.min(290 / t.size[0], 366 / t.size[1]); t.u = 9.8 / t.s0; });
    function mid(b) { return [b[0] + b[2] / 2, b[1] + b[3] / 2]; }
    // complex numbers do the geometry: a point is x + iy, and a frame is z' = a z + b
    function sub(p, q) { return [p[0] - q[0], p[1] - q[1]]; }
    function add(p, q) { return [p[0] + q[0], p[1] + q[1]]; }
    function mul(p, q) { return [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; }
    function div(p, q) { var d = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; }
    function len(p) { return Math.hypot(p[0], p[1]); }
    // the frame that carries the two anchors of a layout onto where they were read
    function frame(t, A, B) { var a = mid(t.f.title), b = mid(t.f.licno), al = div(sub(B, A), sub(b, a)); return { a: al, b: sub(A, mul(al, a)) }; }
    function matrix(m) { return 'matrix(' + [m.a[0], m.a[1], -m.a[1], m.a[0], m.b[0], m.b[1]].map(function (v) { return v.toFixed(4); }).join(' ') + ')'; }
    function n2(v) { return (+v).toFixed(2); }

    var cur = 0, pickd = 0, A = [0, 0], B = [0, 0], A0, B0, C0, auto = !still, on = false, raf = 0, t0 = performance.now(), grab = null, scores = [];

    var gObs = el('g', { 'class': 'anc__obs' }, svg), gPred = el('g', { 'class': 'anc__pred' }, svg), gAnc = el('g', {}, svg), gAx = el('g', {}, svg);
    var axis = el('path', { 'class': 'anc__axis' }, gAx), axX = tx('text', { 'class': 'anc__hand', 'text-anchor': 'middle' }, gAx, 'x′'), axY = tx('text', { 'class': 'anc__hand', 'text-anchor': 'middle' }, gAx, 'y′'),
      note = tx('text', { 'class': 'anc__hand', x: W - 14, y: H - 40, 'text-anchor': 'end' }, svg, ''), note2 = tx('text', { 'class': 'anc__hand', x: W - 14, y: H - 17, 'text-anchor': 'end' }, svg, '');
    // what to do with it, written under the phone until it has been done
    hint = tx('text', { 'class': 'anc__hand anc__hint', x: W / 2 - 14, y: H - 13, 'text-anchor': 'middle' }, svg, '↑ drag a red field');
    var anchors = [0, 1].map(function (i) {
      var g = el('g', { 'class': 'anc__anchor', tabindex: 0, role: 'slider', 'aria-label': 'Anchor ' + (i + 1) + ': move it with the arrow keys', 'aria-valuetext': '' }, gAnc);
      g._hit = el('rect', { 'class': 'hit', rx: 2 }, g); g._val = tx('text', { 'class': 'val', 'text-anchor': 'middle' }, g, '');
      g._tab = el('rect', { 'class': 'tab', rx: 1.2 }, g); g._tabt = tx('text', { 'class': 'tabt' }, g, 'anchor ' + (i + 1));
      return g;
    });
    // a box with its name on a tab, as a detector draws it
    function tab(g, b, word, u, rect, text) {
      var tw = word.length * u * .56 + u * .9, x = b[0] - 1.6, y = b[1] - 1.6;
      rect = rect || el('rect', { 'class': 'tab', rx: 1.2 }, g); text = text || tx('text', {}, g, word);
      rect.setAttribute('x', n2(x - .5)); rect.setAttribute('y', n2(y - u * 1.42)); rect.setAttribute('width', n2(tw)); rect.setAttribute('height', n2(u * 1.42));
      text.setAttribute('x', n2(x + u * .36)); text.setAttribute('y', n2(y - u * .42)); text.setAttribute('font-size', n2(u));
    }
    function fontFor(b, s) { return Math.min(b[3] * .6, b[2] / (s.length * .54)); }
    function code(g, b, kind, seed) {
      var r = rng(seed), d = '', x, y;
      if (kind === 'bar') { x = b[0]; while (x < b[0] + b[2] - 1.6) { var w = .6 + r() * 1.5; d += 'M' + n2(x) + ' ' + b[1] + 'h' + n2(w) + 'v' + b[3] + 'h-' + n2(w) + 'z'; x += w + .55 + r() * 1.2; } }
      else {
        var n = 11, c = b[2] / n;
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
          var corner = (x < 4 && y < 4) || (x > n - 5 && y < 4) || (x < 4 && y > n - 5);
          if (!corner && r() < .48) d += 'M' + n2(b[0] + x * c) + ' ' + n2(b[1] + y * c) + 'h' + n2(c) + 'v' + n2(c) + 'h-' + n2(c) + 'z';
        }
        [[0, 0], [n - 3, 0], [0, n - 3]].forEach(function (q) {
          var fx = b[0] + q[0] * c, fy = b[1] + q[1] * c;
          d += 'M' + n2(fx) + ' ' + n2(fy) + 'h' + n2(3 * c) + 'v' + n2(3 * c) + 'h-' + n2(3 * c) + 'zM' + n2(fx + c) + ' ' + n2(fy + c) + 'v' + n2(c) + 'h' + n2(c) + 'v-' + n2(c) + 'z';
        });
      }
      el('path', { 'class': 'is-code', d: d, fill: '#3b3b3b', 'fill-rule': 'evenodd' }, g);
    }

    // what the camera sees: a phone, the licence on its screen, and a box around every piece of text
    function build() {
      var t = T[cur], w = t.size[0], h = t.size[1], k;
      while (gObs.firstChild) gObs.removeChild(gObs.firstChild);
      el('rect', { 'class': 'anc__body', x: -5, y: -5, width: w + 10, height: h + 10, rx: 13 }, gObs);
      el('rect', { 'class': 'anc__screen', x: 0, y: 0, width: w, height: h, rx: 8.5 }, gObs);
      el('path', { d: 'M0 9V8.5a8.5 8.5 0 0 1 8.5-8.5H' + (w - 8.5) + 'a8.5 8.5 0 0 1 8.5 8.5V9Z', fill: t.hue }, gObs);
      if (t.fold) el('path', { d: 'M' + w / 2 + ' 0V' + h, stroke: '#dedbd3', 'stroke-width': .8, fill: 'none' }, gObs);
      for (k in t.f) {
        var b = t.f[k];
        if (k === 'title' || k === 'licno') continue;
        if (k === 'photo') {
          if (face) { var im = el('image', { x: b[0], y: b[1], width: b[2], height: b[3], preserveAspectRatio: 'xMidYMin slice' }, gObs); im.setAttribute('href', face); }
          el('rect', { 'class': 'is-photo', x: b[0], y: b[1], width: b[2], height: b[3] }, gObs);
        } else if (k === 'code') code(gObs, b, t.code, 5 + cur);
        else {
          el('rect', { 'class': 'is-text', x: b[0], y: b[1], width: b[2], height: b[3], rx: 1.2 }, gObs);
          var fs = fontFor(b, VALUE[k]);
          tx('text', { x: b[0] + b[2] / 2, y: n2(b[1] + b[3] / 2 + fs * .35), 'text-anchor': 'middle', 'font-size': n2(fs) }, gObs, VALUE[k]);
        }
      }
      ['title', 'licno'].forEach(function (key, i) {
        var bx = t.f[key], g = anchors[i], fs = fontFor(bx, VALUE[key]);
        g._hit.setAttribute('x', bx[0] - 1.6); g._hit.setAttribute('y', bx[1] - 1.6); g._hit.setAttribute('width', bx[2] + 3.2); g._hit.setAttribute('height', bx[3] + 3.2);
        g._val.setAttribute('x', bx[0] + bx[2] / 2); g._val.setAttribute('y', n2(bx[1] + bx[3] / 2 + fs * .35)); g._val.setAttribute('font-size', n2(fs)); g._val.textContent = VALUE[key];
        tab(g, bx, 'anchor ' + (i + 1), t.u, g._tab, g._tabt);
        g.setAttribute('aria-valuetext', t.name + ': ' + (i ? 'the licence number' : 'the title'));
      });
      // where it starts: in the middle, upright
      var off = [W / 2 - t.s0 * w / 2, H / 2 - 10 - t.s0 * h / 2];
      A0 = add(mul([t.s0, 0], mid(t.f.title)), off); B0 = add(mul([t.s0, 0], mid(t.f.licno)), off); C0 = [W / 2, H / 2 - 10];
      A = A0.slice(); B = B0.slice();
    }

    // a template laid over what was read: where it expects each field, and what is really there
    function lay(c) {
      var t = T[cur], tc = T[c], a = mid(t.f.title), ac = mid(tc.f.title), al = div(sub(mid(t.f.licno), a), sub(mid(tc.f.licno), ac));
      return FIELD.map(function (fd) {
        var q = add(a, mul(al, sub(mid(tc.f[fd[0]]), ac))), want = t.f[fd[0]], d = len(sub(q, mid(want))) / Math.hypot(want[2], want[3]), hit = null, k;
        for (k in t.f) { var bx = t.f[k]; if (q[0] >= bx[0] && q[0] <= bx[0] + bx[2] && q[1] >= bx[1] && q[1] <= bx[1] + bx[3]) hit = k; }
        return { key: fd[0], label: fd[1], hit: hit, ok: hit === fd[0], s: Math.exp(-Math.pow(d / .8, 2)) };
      });
    }
    function score() {
      scores = T.map(function (tc, c) { var l = lay(c), s = 0; l.forEach(function (x) { s += x.s; }); return s / l.length * T[cur].fit; });
      $$('li', cands).forEach(function (li, c) {
        li.classList.toggle('is-best', c === cur);
        $('b', li).textContent = scores[c].toFixed(2);
        $('em i', li).style.width = (scores[c] * 100).toFixed(1) + '%';
        $('button', li).setAttribute('aria-pressed', String(c === pickd));
      });
    }
    function overlay() {
      var tc = T[pickd], l = lay(pickd), good = 0;
      // the names are written at one size on the page, whatever the scale the template is laid at
      var u = T[cur].u * len(sub(mid(tc.f.licno), mid(tc.f.title))) / len(sub(mid(T[cur].f.licno), mid(T[cur].f.title)));
      while (gPred.firstChild) gPred.removeChild(gPred.firstChild);
      l.forEach(function (x) {
        var b = tc.f[x.key], g = el('g', { 'class': x.ok ? '' : 'is-miss' }, gPred);
        el('rect', { x: b[0] - 1.6, y: b[1] - 1.6, width: b[2] + 3.2, height: b[3] + 3.2, rx: 2 }, g);
        tab(g, b, x.label, u);
        if (x.ok) good++;
      });
      read.innerHTML = l.map(function (x) {
        var v = x.hit ? (VALUE[x.hit] || (x.hit === 'photo' ? 'a face' : 'a code')) : 'nothing there';
        return '<li class="' + (x.ok ? '' : 'is-bad') + '"><span>' + x.label + '</span><b>' + esc(v) + '</b><i>' + (x.ok ? '&#10003;' : '&#10007;') + '</i></li>';
      }).join('');
      head.textContent = pickd === cur ? 'What the chosen one says each piece of text is' : 'What this one would say each piece of text is';
      say.textContent = pickd === cur ? 'the right template: every field is where the layout says.' : good ? 'the wrong template: only ' + good + ' of ' + l.length + ' where they should be. the score knows.' : 'the wrong template: nothing is where it says. the score knows.';
    }

    function draw() {
      var t = T[cur], m = frame(t, A, B), mp = frame(T[pickd], A, B), tr = matrix(m);
      gObs.setAttribute('transform', tr); gAnc.setAttribute('transform', tr); gPred.setAttribute('transform', matrix(mp));
      // the frame of the document, as the two anchors fix it: its origin at the corner of the screen, its two axes
      function at(p) { return add(mul(m.a, p), m.b); }
      function tip(p, a) { return 'M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(p[0] - 10 * Math.cos(a - .42)) + ' ' + f(p[1] - 10 * Math.sin(a - .42)) + 'M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(p[0] - 10 * Math.cos(a + .42)) + ' ' + f(p[1] - 10 * Math.sin(a + .42)); }
      // (q is one pixel of the page in the units of the layout, when it is upright: the axes are drawn to that measure)
      var q = 1 / t.s0, O = at([-26 * q, -26 * q]), X = at([124 * q, -26 * q]), Y = at([-26 * q, 124 * q]), th = Math.atan2(m.a[1], m.a[0]);
      axis.setAttribute('d', 'M' + f(X[0]) + ' ' + f(X[1]) + 'L' + f(O[0]) + ' ' + f(O[1]) + 'L' + f(Y[0]) + ' ' + f(Y[1]) + tip(X, th) + tip(Y, th + Math.PI / 2));
      var lx = at([146 * q, -26 * q]), ly = at([-26 * q, 148 * q]);
      axX.setAttribute('x', f(lx[0])); axX.setAttribute('y', f(lx[1] + 6)); axY.setAttribute('x', f(ly[0])); axY.setAttribute('y', f(ly[1] + 6));
      var s = len(m.a) / t.s0, deg = Math.round(th * 180 / Math.PI);
      note.textContent = 's = ' + s.toFixed(2); note2.textContent = 'θ = ' + (deg > 0 ? '+' : deg < 0 ? '−' : '') + Math.abs(deg) + '°';
    }

    function loop(now) {
      raf = 0; if (!on) return; raf = requestAnimationFrame(loop);
      if (auto) {
        var t = (now - t0) / 1000, ph = .1 * Math.sin(t * .62), k = 1 + .05 * Math.sin(t * .41 + 1), rot = [k * Math.cos(ph), k * Math.sin(ph)], sh = [8 * Math.sin(t * .5), 5 * Math.cos(t * .37)];
        A = add(add(C0, mul(rot, sub(A0, C0))), sh); B = add(add(C0, mul(rot, sub(B0, C0))), sh);
      }
      draw();
    }

    // an anchor is dragged: the other stays where it is, and the frame follows
    function move(i, pt) {
      var other = i ? A : B, span = len(sub(B0, A0)), d = sub(pt, other), L = len(d) || 1, want = clamp(L, span * .6, span * 1.35);
      pt = add(other, [d[0] / L * want, d[1] / L * want]);
      pt = [clamp(pt[0], 20, W - 20), clamp(pt[1], 20, H - 20)];
      if (i) B = pt; else A = pt;
      if (!on) draw();
    }
    function free() { auto = false; hint.style.opacity = 0; }
    anchors.forEach(function (g, i) {
      g.addEventListener('pointerdown', function (e) {
        if (e.button) return;
        e.preventDefault(); free();
        g.setPointerCapture(e.pointerId);
        var at = i ? B : A;
        grab = { id: e.pointerId, i: i, x: e.clientX, y: e.clientY, px: at[0], py: at[1], k: W / (glass(svg).width || W) };
      });
      g.addEventListener('pointermove', function (e) {
        if (!grab || e.pointerId !== grab.id) return;
        move(grab.i, [grab.px + (e.clientX - grab.x) * grab.k, grab.py + (e.clientY - grab.y) * grab.k]);
      });
      function drop() { grab = null; }
      g.addEventListener('pointerup', drop); g.addEventListener('pointercancel', drop);
      g.addEventListener('keydown', function (e) {
        var d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
        if (!d) return;
        e.preventDefault(); free();
        move(i, add(i ? B : A, d));
      });
    });

    T.forEach(function (t, c) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = t.name; b.setAttribute('aria-pressed', String(!c));
      b.addEventListener('click', function () {
        $$('button', pills).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        cur = pickd = c; build(); score(); overlay(); draw();
        svg.classList.remove('is-swap'); void svg.getBoundingClientRect(); svg.classList.add('is-swap');
      });
      pills.appendChild(b);
      // and the same layout as a candidate: a small drawing of it, its name, its score
      var li = document.createElement('li'), btn = document.createElement('button'), k;
      btn.type = 'button'; btn.setAttribute('aria-pressed', 'false');
      var mini = el('svg', { viewBox: '-8 -8 ' + (t.size[0] + 16) + ' ' + (t.size[1] + 16), 'aria-hidden': 'true' }, btn);
      el('rect', { 'class': 'o', x: -4, y: -4, width: t.size[0] + 8, height: t.size[1] + 8, rx: 12 }, mini);
      for (k in t.f) el('rect', { 'class': k === 'title' || k === 'licno' ? 'a' : 'f', x: t.f[k][0], y: t.f[k][1], width: t.f[k][2], height: t.f[k][3], rx: 1.5 }, mini);
      var nm = document.createElement('span'); nm.textContent = t.name; btn.appendChild(nm);
      var bar = document.createElement('em'); bar.appendChild(document.createElement('i')); btn.appendChild(bar);
      btn.appendChild(document.createElement('b'));
      btn.setAttribute('aria-label', 'Lay the template of ' + t.name + ' over the licence');
      btn.addEventListener('click', function () { pickd = c; score(); overlay(); draw(); });
      li.appendChild(btn); cands.appendChild(li);
    });

    build(); overlay(); draw();
    $$('li b', cands).forEach(function (b) { b.textContent = '0.00'; });
    once(fig, function () { score(); }, { threshold: .3 });
    seen(fig, function (v) { on = v; if (v && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0.05 });
  })();

  // ------------------------------------------------------------ figure 7: iterative structured pruning

  (function () {
    var fig = $('#fig-prune'); if (!fig) return;
    var net = $('.prune__net', fig), btn = $('.prune__btn', fig), say = $('.prune__say', fig), cmpEl = $('[data-prune-cmp]', fig), accEl = $('[data-prune-acc]', fig), chart = $('.prune__chart', fig);
    var LAYERS = [8, 12, 16, 12], CUTS = [3, 2, 2, 3, 2, 2, 3, 2], ROUNDS = CUTS.length, r = rng(23), tiles = [], counts = [], round = 0, busy = false;

    // a filter is a little pattern of weights: an edge at some angle, strong or faint (five squares by five,
    // drawn as squares so that they stay sharp at any size)
    function paint(t) {
      var x, y;
      for (y = 0; y < 5; y++) for (x = 0; x < 5; x++) {
        var u = (x - 2) * Math.cos(t.th) + (y - 2) * Math.sin(t.th), v = -(x - 2) * Math.sin(t.th) + (y - 2) * Math.cos(t.th);
        var g = .5 + .5 * Math.exp(-(u * u + .5 * v * v) / 5.2) * Math.cos(6.283 * u / t.lam + t.ph), k = Math.round(255 - (255 - 46) * g * t.amp);
        el('rect', { x: x, y: y, width: 1.03, height: 1.03, fill: 'rgb(' + k + ',' + k + ',' + Math.min(255, k + 5) + ')' }, t.cv);
      }
    }
    // a row of the drawing: what it is on the left, the thing itself in the middle, a word about it on the right
    function row(what, word) {
      var q = { row: document.createElement('div'), line: document.createElement('div'), num: document.createElement('span') }, lab = document.createElement('span');
      q.row.className = 'prune__row'; lab.textContent = what; q.num.textContent = word;
      q.row.appendChild(lab); q.row.appendChild(q.line); q.row.appendChild(q.num); net.appendChild(q.row);
      return q;
    }
    // what goes in: a label, as the localisation model has cropped it (one of those of figure 3)
    row('input', 'a label').line.innerHTML = '<div class="tag"><b>Cod loin</b><span>0.497 kg&ensp;24.50 &euro;/kg</span><span>best before 08.12</span><i></i><strong>12.18</strong><em>EUR</em></div>';
    LAYERS.forEach(function (n, li) {
      var made = row('layer ' + (li + 1), n + ' filters'), line = made.line;
      counts.push(made.num);
      for (var k = 0; k < n; k++) {
        var t = { el: document.createElement('i'), th: r() * 3.1416, lam: 2.3 + r() * 2.6, ph: r() * 6.283, amp: .15 + .85 * Math.pow(r(), 1.2), layer: li, out: false };
        t.el.className = 'flt'; t.cv = el('svg', { 'class': 'flt__w', viewBox: '0 0 5 5', preserveAspectRatio: 'none', 'shape-rendering': 'crispEdges' }, t.el);
        var x = el('svg', { 'class': 'flt__x', viewBox: '0 0 30 30' }, t.el);
        el('path', { d: 'M' + f(7 + j(1.5)) + ' ' + f(7.5 + j(1.5)) + ' L' + f(23 + j(1.5)) + ' ' + f(22.5 + j(1.5)) }, x);
        el('path', { d: 'M' + f(23 + j(1.5)) + ' ' + f(7 + j(1.5)) + ' L' + f(7.5 + j(1.5)) + ' ' + f(23 + j(1.5)) }, x);
        line.appendChild(t.el); paint(t); tiles.push(t);
      }
    });
    // the order they go in: the faintest first, never more than half of a layer
    var gone = [0, 0, 0, 0];
    var order = tiles.slice().sort(function (a, b) { return a.amp - b.amp; }).filter(function (t) { if (gone[t.layer] >= LAYERS[t.layer] / 2) return false; gone[t.layer]++; return true; });
    function tally() { LAYERS.forEach(function (n, li) { var left = tiles.filter(function (t) { return t.layer === li && !t.out; }).length; counts[li].textContent = left + ' filters'; }); }
    // what comes out: the label as it is read; a network that has just lost filters gets it wrong, until it is trained again
    var out = row('output', ''), WRONG = ['12.1B', '72.18', '12.78', '1Z.18', '12.16', '42.18', '12.I8', '17.13'];
    out.line.innerHTML = '<div class="prune__read"><b>Cod loin</b><strong></strong><span>0.497 kg&ensp;best before 08.12</span></div>';
    var readEl = $('.prune__read', out.line), priceEl = $('strong', readEl);
    function reading(wrong) {
      readEl.classList.toggle('is-bad', !!wrong); priceEl.innerHTML = '&euro; ' + (wrong || '12.18');
      out.num.textContent = wrong ? '✗ wrong' : '✓ right'; out.num.className = wrong ? 'is-bad' : 'is-ok';
    }
    reading('');

    // the chart: the computation comes down in steps; the accuracy dips at each cut and comes back
    var X0 = 30, X1 = 292, YB = 124, YA = 26, STEP = (X1 - X0) / (ROUNDS + .8);
    function yc(pct) { return YB - (pct - 50) / 50 * 72; }
    el('path', { 'class': 'ax', d: 'M' + X0 + ' 10V' + YB + 'H' + X1 }, chart);
    el('path', { 'class': 'base', d: 'M' + X0 + ' ' + YA + 'H' + X1 }, chart);
    tx('text', { x: X0 - 5, y: yc(100) + 3.5, 'text-anchor': 'end' }, chart, '100');
    tx('text', { x: X0 - 5, y: yc(60) + 3.5, 'text-anchor': 'end' }, chart, '60');
    tx('text', { x: X0, y: YB + 14 }, chart, 'start');
    tx('text', { x: X1, y: YB + 14, 'text-anchor': 'end' }, chart, 'round ' + ROUNDS);
    var cmpPath = el('path', { 'class': 'cmp' }, chart), accPath = el('path', { 'class': 'acc' }, chart);
    var cmpLab = tx('text', { 'class': 'is-ink' }, chart, 'computation, %');
    tx('text', { 'class': 'is-pen', x: X1, y: YA - 8, 'text-anchor': 'end' }, chart, 'accuracy');
    var dips = CUTS.map(function () { return 12 + r() * 9; });
    // the two lines as far as round n; the last recovery is a fraction u of the way
    function lines(n, u) {
      var dc = 'M' + X0 + ' ' + f(yc(100)), da = 'M' + X0 + ' ' + YA, i, x = X0;
      for (i = 1; i <= n; i++) {
        x = X0 + i * STEP;
        dc += 'H' + f(x) + 'V' + f(yc(100 - 5 * i));
        da += 'H' + f(x) + 'V' + f(YA + dips[i - 1]);
        var k = i < n ? 1 : u, m = 14, q;
        for (q = 1; q <= Math.round(m * k); q++) da += 'L' + f(x + STEP * .78 * q / m) + ' ' + f(YA + dips[i - 1] * Math.exp(-4.2 * q / m) * (1 - q / m));
      }
      var end = n ? x + STEP * .78 * (n < ROUNDS ? 1 : u) : X0 + STEP * .7;
      dc += 'H' + f(end);
      cmpPath.setAttribute('d', dc); accPath.setAttribute('d', da);
      cmpLab.setAttribute('x', f(Math.min(X0 + 8 + n * STEP * .55, X1 - 78))); cmpLab.setAttribute('y', f(yc(100 - 5 * n) + (n ? 14 : -8)));
    }
    lines(0, 0);

    function count(from, to) {
      var t0 = 0;
      (function tick(now) {
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / 500);
        cmpEl.innerHTML = Math.round(from + (to - from) * ease(k)) + '<small>%</small>';
        if (k < 1) requestAnimationFrame(tick);
      })(performance.now());
    }
    function reset() {
      round = 0; tiles.forEach(function (t) { t.out = false; t.el.classList.remove('is-out', 'is-learn'); });
      cmpEl.innerHTML = '100<small>%</small>'; accEl.textContent = 'as trained'; btn.textContent = 'Prune';
      say.textContent = 'forty-eight filters. the faintest go first.'; lines(0, 0); tally(); reading('');
    }
    // one round: strike out the faintest, watch the accuracy dip, train the rest until it is back
    function prune() {
      if (busy) return;
      if (round >= ROUNDS) return reset();
      busy = true; btn.disabled = true; round++;
      var from = CUTS.slice(0, round - 1).reduce(function (a, b) { return a + b; }, 0), cut = order.slice(from, from + CUTS[round - 1]), slow = still ? 0 : 1;
      cut.forEach(function (t, i) { t.out = true; t.el.style.setProperty('--d', (i * .18 * slow).toFixed(2) + 's'); t.el.classList.add('is-out'); });
      say.textContent = 'round ' + round + ': ' + cut.length + ' filters struck out.';
      accEl.textContent = 'dipping…';
      var left = tiles.filter(function (t) { return !t.out; });
      setTimeout(function () {
        count(105 - 5 * round, 100 - 5 * round); lines(round, 0); tally(); reading(WRONG[round - 1]);
        say.textContent = 'round ' + round + ': training the ' + left.length + ' that are left…';
        accEl.textContent = 'recovering…';
        left.forEach(function (t) { t.el.classList.remove('is-learn'); void t.el.offsetWidth; t.el.style.setProperty('--d', (r() * .5 * slow).toFixed(2) + 's'); t.el.classList.add('is-learn'); });
        var t0 = 0;
        (function tick(now) {
          if (!t0) t0 = now;
          var k = still ? 1 : Math.min(1, (now - t0) / 1300);
          lines(round, k);
          if (k >= .72) reading('');
          if (k < 1) return requestAnimationFrame(tick);
          busy = false; btn.disabled = false;
          accEl.textContent = 'as trained';
          if (round >= ROUNDS) { btn.textContent = 'Again'; say.textContent = 'forty per cent less computation, the same accuracy. this is the one that ships.'; }
          else say.textContent = (100 - 5 * round) + '% of the computation, and the accuracy is back. again?';
        })(performance.now());
      }, still ? 0 : 560 + cut.length * 180);
    }
    btn.addEventListener('click', prune);
    tally();
    // the first round goes by itself, to show what the button does
    if (!still) once(fig, function () { setTimeout(function () { if (!round) prune(); }, 700); }, { threshold: .5 });
  })();

  // ------------------------------------------------------------ a note in the margin: latency against operations

  (function () {
    var sk = $('#sk-latency'); if (!sk) return;
    var paths = [
      [stroke(22, 6, 22, 118, 0, .8) + ' ' + stroke(22, 118, 190, 118, 0, .8), ''],
      ['M17 13 L22 5 L27 13 M183 113 L191 118 L183 123', ''],
      ['M22 118 L176 22', 'is-dash'],
      ['M22 118 C 62 82, 104 74, 180 64', 'is-red']
    ];
    paths.forEach(function (p, i) { var n = el('path', { d: p[0], 'class': p[1] }, sk); if (p[1] !== 'is-dash') inked(n, .2 + i * .35); else n.style.setProperty('--d', '1s'); });
    tx('text', { x: 30, y: 16 }, sk, 'latency');
    tx('text', { x: 106, y: 137 }, sk, 'operations →');
    tx('text', { x: 92, y: 40, transform: 'rotate(-31 92 40)' }, sk, 'rule of thumb');
    tx('text', { x: 120, y: 92, 'class': 'is-red' }, sk, 'measured');
    once(sk, function () { sk.classList.add('is-in'); }, { threshold: .6 });
  })();

  // ------------------------------------------------------------ figure 8: a night of the auto-researcher

  (function () {
    var fig = $('#fig-night'); if (!fig) return;
    var loopSvg = $('.night__loop svg', fig), plot = $('.night__plot svg', fig), clock = $('[data-night-clock]', fig), nEl = $('[data-night-n]', fig), yEl = $('[data-night-yes]', fig), noEl = $('[data-night-no]', fig),
      say = $('[data-night-say]', fig), again = $('[data-night-again]', fig);

    // the loop: the agent, the job server and its workers, the gate
    function node(x, y, w, h, t1, t2) {
      var g = el('g', { 'class': 'nd' }, loopSvg);
      el('rect', { x: x, y: y, width: w, height: h, rx: 9 }, g);
      tx('text', { x: x + 14, y: y + 23, 'class': 't1' }, g, t1); tx('text', { x: x + 14, y: y + 40, 'class': 't2' }, g, t2);
      return g;
    }
    function head(x, y, a, cls) { return 'M' + f(x) + ' ' + f(y) + 'L' + f(x - 8 * Math.cos(a - .45)) + ' ' + f(y - 8 * Math.sin(a - .45)) + 'M' + f(x) + ' ' + f(y) + 'L' + f(x - 8 * Math.cos(a + .45)) + ' ' + f(y - 8 * Math.sin(a + .45)); }
    var nA = node(14, 8, 216, 54, 'LLM agent', 'proposes a change to the code');
    var nB = node(14, 102, 216, 100, 'Job server', 'measures it on recorded sequences');
    var nC = node(14, 242, 216, 54, 'Better than the baseline?', 'measured, not predicted');
    var workers = [];
    for (var w = 0; w < 12; w++) workers.push(el('rect', { 'class': 'wk', x: 28 + (w % 6) * 32, y: 154 + ((w / 6) | 0) * 21, width: 24, height: 14, rx: 2.5 }, loopSvg));
    el('path', { 'class': 'ln', d: 'M122 62V98' + head(122, 98, Math.PI / 2) }, loopSvg);
    el('path', { 'class': 'ln', d: 'M122 202V238' + head(122, 238, Math.PI / 2) }, loopSvg);
    var yesPath = el('path', { 'class': 'ln is-yes', d: 'M230 269C312 269 312 35 236 35' }, loopSvg);
    el('path', { 'class': 'ln is-yes', d: head(235, 35, Math.PI) }, loopSvg);
    el('path', { 'class': 'ln is-no', d: 'M122 296V314' + head(122, 314, Math.PI / 2) }, loopSvg);
    tx('text', { 'class': 'hand', x: 300, y: 148, fill: '#2f6fd0' }, loopSvg, 'yes:');
    tx('text', { 'class': 'hand', x: 300, y: 166, fill: '#2f6fd0' }, loopSvg, 'merge');
    tx('text', { 'class': 'hand', x: 134, y: 316, fill: '#979797' }, loopSvg, 'no: discard');
    var tok = el('circle', { 'class': 'tok', r: 5.5 }, loopSvg), yesLen = yesPath.getTotalLength();

    // the night: 22:00 to 07:00 across, the metric up
    var PX0 = 40, PX1 = 508, PY0 = 14, PY1 = 214, YB = 150, SC = 19, N = 16;
    el('path', { 'class': 'ax', d: 'M' + PX0 + ' ' + PY0 + 'V' + PY1 + 'H' + PX1 }, plot);
    ['22:00', '01:00', '04:00', '07:00'].forEach(function (s, i) {
      var x = PX0 + (PX1 - PX0) * i / 3;
      el('path', { 'class': 'ax', d: 'M' + f(x) + ' ' + PY1 + 'v5' }, plot);
      tx('text', { 'class': 'tick', x: x, y: PY1 + 19, 'text-anchor': i === 0 ? 'start' : i === 3 ? 'end' : 'middle' }, plot, s);
    });
    tx('text', { 'class': 'tick', x: 0, y: 0, transform: 'translate(22 ' + (PY0 + 60) + ') rotate(-90)', 'text-anchor': 'middle' }, plot, 'the metric  →');
    el('path', { 'class': 'base0', d: 'M' + PX0 + ' ' + YB + 'H' + PX1 }, plot);
    tx('text', { 'class': 'tick', x: PX0 - 6, y: YB + 3.5, 'text-anchor': 'end' }, plot, 'start');
    var gDots = el('g', {}, plot), stair = el('path', { 'class': 'stair' }, plot), now = el('path', { 'class': 'now' }, plot);
    var handNote = tx('text', { 'class': 'hand', x: 0, y: 0, fill: '#2f6fd0', opacity: 0 }, plot, 'it only goes up');

    var seed = 5, exps = [], on = false, raf = 0, T = 0, last = 0, D = 780, state = null;
    function plan() {
      var r = rng(seed += 7), i, yes;
      do { exps = []; yes = 0; for (i = 0; i < N; i++) { var ok = r() < .26 && i > 0; if (ok) yes++; exps.push({ ok: ok, u: (i + .3 + .5 * r()) / N, v: ok ? .5 + r() * .7 : -(.35 + r() * 1.9) }); } } while (yes < 3 || yes > 5);
    }
    function xOf(u) { return PX0 + (PX1 - PX0) * u; }
    function hhmm(u) { var m = Math.round(u * 540), h = (22 + Math.floor(m / 60)) % 24; m = m % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
    // everything that has happened by experiment n: the dots, the stairs, the counts
    function paint(n, uNow) {
      var base = 0, d = 'M' + PX0 + ' ' + YB, yes = 0, i;
      while (gDots.firstChild) gDots.removeChild(gDots.firstChild);
      for (i = 0; i < n; i++) {
        var e = exps[i], x = xOf(e.u), y;
        if (e.ok) { base += e.v; yes++; y = YB - base * SC; d += 'H' + f(x) + 'V' + f(y); el('circle', { 'class': 'dot is-yes', cx: f(x), cy: f(y), r: 4.6 }, gDots); }
        else { y = YB - (base + e.v) * SC; el('path', { 'class': 'drop', d: 'M' + f(x) + ' ' + f(YB - base * SC) + 'V' + f(y) }, gDots); el('circle', { 'class': 'dot', cx: f(x), cy: f(y), r: 3.6 }, gDots); }
      }
      var xn = xOf(uNow);
      stair.setAttribute('d', d + 'H' + f(xn));
      now.setAttribute('d', 'M' + f(xn) + ' ' + PY0 + 'V' + PY1);
      nEl.textContent = n; yEl.textContent = yes; noEl.textContent = n - yes;
      clock.textContent = hhmm(uNow);
      return { base: base, yes: yes };
    }
    function finish() {
      var s = paint(N, 1);
      [nA, nB, nC].forEach(function (g) { g.classList.remove('is-on'); }); workers.forEach(function (k) { k.classList.remove('is-on'); });
      tok.style.opacity = 0; now.style.opacity = 0;
      handNote.setAttribute('x', PX1 - 118); handNote.setAttribute('y', YB - s.base * SC - 12); handNote.setAttribute('opacity', 1);
      say.textContent = 'morning. ' + s.yes + ' merged, ' + (N - s.yes) + ' discarded, nothing worse than yesterday.';
      again.hidden = false; state = 'done';
    }
    function start() {
      plan(); T = 0; last = 0; state = 'run'; again.hidden = true; say.textContent = ''; handNote.setAttribute('opacity', 0); now.style.opacity = '';
      if (still) return finish();
      paint(0, 0);
      if (on && !raf) raf = requestAnimationFrame(tick);
    }
    function tick(t) {
      raf = 0; if (!on || state !== 'run') return;
      if (last) T += Math.min(60, t - last); last = t;
      var i = Math.floor(T / D), k = (T % D) / D;
      if (i >= N) return finish();
      var e = exps[i], u0 = i ? exps[i - 1].u : 0;
      paint(k >= .78 ? i + 1 : i, k >= .78 ? e.u : u0 + (e.u - u0) * (k / .78));
      nA.classList.toggle('is-on', k < .22); nB.classList.toggle('is-on', k >= .2 && k < .64); nC.classList.toggle('is-on', k >= .62 && k < .86);
      workers.forEach(function (wk, q) { wk.classList.toggle('is-on', k >= .22 + q * .03 && k < .7); });
      // the proposal on its way round
      var x = 122, y = 62, o = 1;
      if (k < .2) y = 62 + 40 * (k / .2);
      else if (k < .6) { y = 124; o = 0; }
      else if (k < .78) y = 202 + 40 * ((k - .6) / .18);
      else if (e.ok) { var pt = yesPath.getPointAtLength(yesLen * ((k - .78) / .22)); x = pt.x; y = pt.y; }
      else { y = 296 + 22 * ((k - .78) / .22); o = 1 - (k - .78) / .22; }
      tok.setAttribute('cx', f(x)); tok.setAttribute('cy', f(y)); tok.style.opacity = o; tok.style.fill = k >= .78 ? (e.ok ? '#2f6fd0' : '#a6a39b') : '';
      raf = requestAnimationFrame(tick);
    }
    again.addEventListener('click', start);
    paint(0, 0);
    seen(fig, function (v) {
      on = v; last = 0;
      if (v && !state) start(); else if (v && state === 'run' && !raf) raf = requestAnimationFrame(tick);
    }, { threshold: .4 });
  })();

  // ------------------------------------------------------------ Experience, figure 9: where the model looked
  // The pictures are the thesis's own (its Figures 5.7 and 5.9). Each heat map lies over its frame and is uncovered from
  // the top, by a line that runs down it: all four by the switch (once by itself, the first time the figure is in view), one
  // by pointing at it, or by a tap.
  (function () {
    var fig = $('#fig-cam'); if (!fig) return;
    var cam = $('.cam', fig), items = $$('.cam__row li', fig), btns = $$('.seg button', fig);
    function scan(li, delay) {
      setTimeout(function () {
        li.style.setProperty('--h', $('.cam__pic', li).offsetHeight + 'px');
        li.classList.remove('is-scan'); void li.offsetWidth; li.classList.add('is-scan');
      }, delay || 0);
    }
    function mode(m) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === m)); });
      var was = cam.classList.contains('is-cam');
      cam.classList.toggle('is-cam', m === 'cam');
      if (m === 'cam' && !was && !still) items.forEach(function (li, i) { scan(li, i * 140); });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { items.forEach(function (li) { li.classList.remove('is-on'); }); mode(b.getAttribute('data-mode')); }); });
    items.forEach(function (li) {
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !cam.classList.contains('is-cam') && !still) scan(li); });
      li.addEventListener('click', function () {
        if (cam.classList.contains('is-cam')) return;
        var on = !li.classList.contains('is-on'); li.classList.toggle('is-on', on); if (on && !still) scan(li);
      });
    });
    once(fig, function () { setTimeout(function () { mode('cam'); }, 1100); }, { threshold: .6 });
  })();

  // ------------------------------------------------------------ Experience, figure 10: found and filled
  // Three frames from the buoy. For each: the frame (m{k}-in), its fill by each of three methods (m{k}-ns, -fm, -lama)
  // and a map (m{k}-map.png) with a channel per step of what is played: red, the tight mask in the order it is found
  // (from where it enters the picture, so that it runs in along the cable); green, the margin round it, the same ten
  // pixels on every side; blue, the hole from its edge inwards. It is all drawn on a canvas, pixel by pixel, and only
  // where the hole is. When it is done, a line splits the frame as filmed (its mask over it, in red) from the filled
  // one, and can be dragged (or moved with the arrow keys). Made by about-preview/work-page/cefriel/sam_mask.py and
  // fill.py; played by itself the first time the figure is in view, and again by "again" or another frame.
  (function () {
    var fig = $('#fig-sea'); if (!fig) return;
    var base = fig.getAttribute('data-base'), ver = '?v=' + (fig.getAttribute('data-v') || 1), stage = $('.sea__stage', fig), cv = $('.sea__cv', fig), head = $('.sea__head', fig), tag = $('[data-sea-tag]', fig),
      say = $('[data-sea-step]', fig), again = $('[data-sea-again]', fig), fills = $$('.seg button', fig), frames = $$('.pills button', fig);
    var W = 960, H = 540, RED = [216, 69, 59], NAMES = { ns: 'Navier–Stokes', fm: 'Fast marching', lama: 'LaMa' };
    var ctx = cv.getContext('2d', { willReadFrequently: true }), buf = ctx.createImageData(W, H), memo = {};
    var cur = null, frame = 1, fill = 'lama', at = 100, playing = false, run = 0, p = { find: 1, grow: 1, fill: 0 };

    function pixels(src) {
      return new Promise(function (ok, no) {
        var im = new Image();
        im.onload = function () { var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H); ok(x.getImageData(0, 0, W, H).data); };
        im.onerror = no; im.src = src;
      });
    }
    function load(k) {
      if (memo[k]) return memo[k];
      var keys = ['in', 'ns', 'fm', 'lama', 'map'];
      return (memo[k] = Promise.all(keys.map(function (key) { return pixels(base + 'm' + k + '-' + key + (key === 'map' ? '.png' : '.webp') + ver); })).then(function (a) {
        var f = {}, hole = [];
        keys.forEach(function (key, i) { f[key] = a[i]; });
        for (var n = 0; n < W * H; n++) if (f.map[4 * n + 2] < 255) hole.push(n);          // (the hole: where blue reaches)
        f.hole = Int32Array.from(hole);
        return f;
      }));
    }

    function draw() {
      if (!cur) return;
      var d = buf.data, I = cur['in'], O = cur[fill], M = cur.map, hole = cur.hole, ax = Math.round(at / 100 * W);
      var tf = p.find * 254, tg = p.grow * 254, tl = p.fill > 0 ? p.fill * 254 : -1;
      d.set(I);
      for (var j = 0; j < hole.length; j++) {
        var n = hole[j], i = 4 * n, a = 0;
        if (n % W >= ax || M[i + 2] <= tl) { d[i] = O[i]; d[i + 1] = O[i + 1]; d[i + 2] = O[i + 2]; continue; }
        if (M[i] < 255) { if (M[i] <= tf) a = .62; }          // (the object itself)
        else if (M[i + 1] <= tg) a = .26;          // (the margin round it)
        if (a) { d[i] = I[i] + (RED[0] - I[i]) * a; d[i + 1] = I[i + 1] + (RED[1] - I[i + 1]) * a; d[i + 2] = I[i + 2] + (RED[2] - I[i + 2]) * a; }
      }
      ctx.putImageData(buf, 0, 0);
    }
    function set(v) {
      at = clamp(v, 0, 100);
      stage.style.setProperty('--at', at.toFixed(2) + '%');
      head.setAttribute('aria-valuenow', Math.round(at));
      stage.classList.toggle('is-left', at < 14); stage.classList.toggle('is-right', at > 86);
      draw();
    }
    function caption(t) {
      say.classList.remove('is-on');
      if (t) setTimeout(function () { say.textContent = t; say.classList.add('is-on'); }, still ? 0 : 260);
    }
    // a value of p (or the line) from where it is to v over ms; then the next step. A new run cancels the old one
    function tween(key, v, ms, id) {
      return new Promise(function (ok) {
        var from = key === 'at' ? at : p[key], t0 = 0;
        requestAnimationFrame(function step(t) {
          if (id !== run) return;
          t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, x = from + (v - from) * e;
          if (key === 'at') set(x); else { p[key] = x; draw(); }
          if (k < 1) requestAnimationFrame(step); else ok();
        });
      });
    }
    function wait(ms, id) { return new Promise(function (ok) { setTimeout(function () { if (id === run) ok(); }, ms); }); }
    function compare(v) { playing = false; stage.classList.remove('is-play'); p = { find: 1, grow: 1, fill: 0 }; caption(''); again.hidden = false; set(v); }
    function play() {
      var id = ++run;
      if (still) return compare(50);
      playing = true; again.hidden = true; stage.classList.add('is-play');
      p = { find: 0, grow: 0, fill: 0 }; set(100);
      wait(350, id).then(function () { caption('find it'); return tween('find', 1, 1900, id); })
        .then(function () { return wait(350, id); })
        .then(function () { caption('grow it, the same on every side'); return tween('grow', 1, 900, id); })
        .then(function () { return wait(500, id); })
        .then(function () { caption('fill it: ' + NAMES[fill]); return tween('fill', 1, 1700, id); })
        .then(function () { return wait(700, id); })
        .then(function () { caption(''); p = { find: 1, grow: 1, fill: 0 }; set(0); playing = false; stage.classList.remove('is-play'); return tween('at', 50, 1000, id); })
        .then(function () { compare(50); });
    }
    function show(k, andPlay) {
      frame = k;
      frames.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i + 1 === k)); });
      load(k).then(function (f) { if (frame !== k) return; cur = f; if (andPlay) play(); else draw(); });
    }

    function toX(e) { var r = glass(stage); return 100 * (e.clientX - r.left) / r.width; }
    var drag = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.button || playing || e.target === again) return;
      drag = true; run++;
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      set(toX(e)); e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) { if (drag) set(toX(e)); });
    ['pointerup', 'pointercancel'].forEach(function (n) { stage.addEventListener(n, function () { drag = false; }); });
    head.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
      if (d == null || playing) return; e.preventDefault(); set(at + d);
    });
    fills.forEach(function (b) {
      b.addEventListener('click', function () {
        fill = b.getAttribute('data-fill'); tag.textContent = NAMES[fill];
        fills.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        if (!playing) { if (at > 85 || at < 15) { var id = ++run; tween('at', 50, 700, id); } else draw(); }
      });
    });
    frames.forEach(function (b, i) { b.addEventListener('click', function () { if (frame !== i + 1 || !playing) show(i + 1, true); }); });
    again.addEventListener('click', function (e) { e.stopPropagation(); play(); });
    once(fig, function () { show(1, true); [2, 3].forEach(function (k) { setTimeout(function () { load(k); }, 1500); }); }, { threshold: .55 });
  })();

  // ------------------------------------------------------------ figure 9: the films play while they are looked at

  (function () {
    var fig = $('#fig-after'); if (!fig) return;
    // (until one is chosen: a card that was given two films shows the second when the address ends in ?plot=b)
    $$('video[data-alt]', fig).forEach(function (v) {
      if (!/[?&]plot=b(&|$)/.test(location.search)) return;
      v.poster = v.getAttribute('data-alt') + '.jpg'; v.src = v.getAttribute('data-alt') + '.mp4';
    });
    $$('video', fig).forEach(function (v) {
      seen(v, function (on) { if (on && !still) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }, { threshold: .3 });
    });
    // a picture in a card is not a picture to enlarge
    fig.addEventListener('click', function (e) { if (e.target.tagName === 'IMG') e.stopPropagation(); }, true);
  })();

  // ------------------------------------------------------------ the About page, a card: Q-learning, learned again on the page
  // The maze is the one of Part I (read off the first frame of its GIF, media/rl.gif), and so is the method: a table of
  // numbers, Q(s, a), one row per square; gamma 0.99, alpha 0.2, epsilon 1 at first and 0.995 times that after every
  // episode. A step costs 1 and the goal is worth 50. The whole of the learning takes the browser a few milliseconds:
  // it is done at once, and then some of its episodes are drawn, one after the other, with what the table held by then
  // (red where it has learned that a square is far from anything good, green where it knows the way). Then it starts
  // again, from nothing and with other luck.
  // It is drawn on paper, in ink; with ?maze=dark in the address, as it was at first: on a dark screen.

  (function () {
    var box = $('[data-maze]'); if (!box) return;
    var MAZE = ['...........##..#...G', '....##..#..##.###...', '...##...#..........#', '..........#.#....#..', '....#..####.##......', '#...#.....#...#....#', '.#...#......#.....#.',
      '#.#....#.#.....##..#', '##...##.###......##.', '.#...#.#.#.#..#...#.', '...#.#....#...#.....', '............#...#...', '#...#.##............', '#....##.....#..##...',
      '........#.......#...', '#..#.....#...#....#.', '.##......#......##.#', '..#...#.#..#........', '#......#..#...##...#', 'S.#.....#......####.'];
    var N = 20, START = 19 * N, GOAL = 19, wall = [], DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1], GAMMA = .99, ALPHA = .2, CAP = 400;
    MAZE.forEach(function (row, r) { for (var c = 0; c < N; c++) wall[r * N + c] = row[c] === '#'; });
    // the episodes that are drawn (at first it only wanders: epsilon is still near 1, and the 400 steps it is given run out)
    var SHOW = [0, 8, 40, 100, 160, 210, 260, 320, 400, 500, 640];
    // its colours. pos and neg: what a square is worth, as red, green, blue and how opaque at most
    var P = /[?&]maze=dark(&|$)/.test(location.search) ? {
      bg: '#10141d', wall: '#2a3243', round: 0, pos: '74, 222, 128', neg: '239, 83, 80', goal: '#4ade80', start: '#8ab4ff',
      path: 'rgba(255, 196, 92, .82)', done: '#ffffff', under: null, glow: 'rgba(255, 255, 255, .8)', dot: '#ffffff', ring: null,
      hud: '#0b0e15', rule: null, label: '#6f7b93', number: '#f3f5f9', ok: '#4ade80', track: '#232a39', chance: '#ffc45c', small: '#aab3c5', bars: ['#59627a', '#ffc45c', '#4ade80']
    } : {
      bg: '#fbfaf6', wall: '#3b404d', round: 1.3, pos: '38, 166, 108', neg: '232, 96, 82', goal: '#1f9d63', start: '#2f6fd0',
      path: 'rgba(47, 111, 208, .9)', done: '#20242e', under: '#ffffff', glow: null, dot: '#20242e', ring: '#ffffff',
      hud: '#f2f0e9', rule: '#e3e0d6', label: '#9b9da5', number: '#262a33', ok: '#1f9d63', track: '#e1ded4', chance: '#e9a23b', small: '#6f7480', bars: ['#c5c8d0', '#e9a23b', '#1f9d63']
    };

    function step(s, a) { var r = (s / N | 0) + DR[a], c = s % N + DC[a]; return r < 0 || r >= N || c < 0 || c >= N || wall[r * N + c] ? s : r * N + c; }
    function learn(seed) {
      var rnd = rng(seed), Q = new Float32Array(N * N * 4), eps = 1, scenes = [], show = {}, ep, s, a, k, best, s2, rew, target, path, ret;
      SHOW.forEach(function (e) { show[e] = 1; });
      function greedy(s0) {            // the best action in a state; among equals, any
        var b = -1e9, pick = 0, n = 0;
        for (var i = 0; i < 4; i++) { var q = Q[s0 * 4 + i]; if (q > b + 1e-9) { b = q; pick = i; n = 1; } else if (q > b - 1e-9 && rnd() < 1 / ++n) pick = i; }
        return pick;
      }
      function values() { var V = new Float32Array(N * N); for (var i = 0; i < N * N; i++) V[i] = Math.max(Q[i * 4], Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3]); return V; }
      for (ep = 0; ep <= SHOW[SHOW.length - 1]; ep++) {
        s = START; path = [s]; ret = 0;
        for (k = 0; k < CAP && s !== GOAL; k++) {
          a = rnd() < eps ? (rnd() * 4) | 0 : greedy(s);
          s2 = step(s, a); rew = s2 === GOAL ? 50 : -1;
          best = s2 === GOAL ? 0 : Math.max(Q[s2 * 4], Q[s2 * 4 + 1], Q[s2 * 4 + 2], Q[s2 * 4 + 3]);
          target = rew + GAMMA * best; Q[s * 4 + a] += ALPHA * (target - Q[s * 4 + a]);
          s = s2; ret += rew; path.push(s);
        }
        if (show[ep]) scenes.push({ ep: ep, eps: eps, path: path, ret: ret, V: values(), home: s === GOAL });
        eps *= .995;
      }
      // what it has learned: the way it takes when it no longer tries anything
      s = START; path = [s];
      for (k = 0; k < CAP && s !== GOAL; k++) { s = step(s, greedy(s)); path.push(s); }
      scenes.push({ ep: -1, eps: 0, path: path, ret: 0, V: values(), home: s === GOAL, last: true });
      return scenes;
    }

    box.innerHTML = ''; box.style.background = P.bg;
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), W = 302, H = 226, M = 226, CS = M / N, on = false, raf = 0, scenes = null, at = 0, t0 = 0, runs = 0, curve = [];
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A maze of twenty squares by twenty. An agent is learning to cross it by Q-learning, as you watch: its first tries wander everywhere, and after some hundreds of episodes it goes straight to the goal');
    box.appendChild(cv);
    function size() { var d = window.devicePixelRatio || 1, w = box.clientWidth || W; cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d); g.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); }
    function xy(s) { return [(s % N + .5) * CS, ((s / N | 0) + .5) * CS]; }
    function cell(c, r) {
      if (!P.round) return g.fillRect(c * CS + .5, r * CS + .5, CS - 1, CS - 1);
      var x = c * CS + .6, y = r * CS + .6, w = CS - 1.2, q = P.round;
      g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + w, q); g.arcTo(x + w, y + w, x, y + w, q); g.arcTo(x, y + w, x, y, q); g.arcTo(x, y, x + w, y, q); g.fill();
    }
    function trail(sc, n, colour, width) {
      var p = xy(sc.path[0]), k;
      g.strokeStyle = colour; g.lineWidth = width; g.beginPath(); g.moveTo(p[0], p[1]);
      for (k = 1; k <= n; k++) { p = xy(sc.path[k]); g.lineTo(p[0], p[1]); }
      g.stroke(); return p;
    }
    function scene(sc, f, f2) {
      // f: how much of the episode has been walked (0 to 1); f2: how far into the scene it is (for the table's colours to come in)
      var i, v, p, n = Math.max(1, Math.round((sc.path.length - 1) * f)), a;
      g.fillStyle = P.bg; g.fillRect(0, 0, W, H);
      for (i = 0; i < N * N; i++) {
        if (wall[i]) { g.fillStyle = P.wall; cell(i % N, i / N | 0); continue; }
        v = sc.V[i]; if (!v) continue;
        a = v > 0 ? Math.min(.78, .12 + v / 50 * .7) : Math.min(.5, -v / 22);
        g.fillStyle = 'rgba(' + (v > 0 ? P.pos : P.neg) + ',' + (a * f2).toFixed(3) + ')'; cell(i % N, i / N | 0);
      }
      // where it starts and where it has to go
      g.fillStyle = P.goal; cell(GOAL % N, GOAL / N | 0);
      p = xy(START); g.strokeStyle = P.start; g.lineWidth = 1.4; g.strokeRect(p[0] - CS / 2 + 1.5, p[1] - CS / 2 + 1.5, CS - 3, CS - 3);
      // the episode so far (and at the end, the way it has learned: heavier, and set off from what is under it)
      g.lineJoin = 'round'; g.lineCap = 'round';
      if (sc.last && P.under) trail(sc, n, P.under, 5.2);
      if (sc.last && P.glow) { g.shadowColor = P.glow; g.shadowBlur = 6; }
      p = trail(sc, n, sc.last ? P.done : P.path, sc.last ? 2.6 : 1.5); g.shadowBlur = 0;
      if (P.ring) { g.fillStyle = P.ring; g.beginPath(); g.arc(p[0], p[1], 4.3, 0, 6.2832); g.fill(); }
      g.fillStyle = P.dot; g.beginPath(); g.arc(p[0], p[1], 3, 0, 6.2832); g.fill();
      // beside it, the numbers of a game: which episode, how much is left to chance, how many steps
      var x = M + 10, w = W - M - 20;
      g.fillStyle = P.hud; g.fillRect(M, 0, W - M, H);
      if (P.rule) { g.fillStyle = P.rule; g.fillRect(M, 0, 1, H); }
      g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      function label(t, y) { g.fillStyle = P.label; g.font = '700 7.5px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText(t, x, y); }
      function number(t, y, col) { g.fillStyle = col || P.number; g.font = '700 19px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText(t, x, y); }
      label(sc.last ? 'LEARNED' : 'EPISODE', 20); number(sc.last ? '✓' : String(sc.ep), 41, sc.last ? P.ok : null);
      label('STEPS', 66); number(String(sc.last ? sc.path.length - 1 : n), 87, sc.home && f >= 1 ? P.ok : null);
      label('CHANCE  ε', 112);
      g.fillStyle = P.track; g.fillRect(x, 119, w, 5); g.fillStyle = P.chance; g.fillRect(x, 119, w * sc.eps, 5);
      g.fillStyle = P.small; g.font = '600 9px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText(sc.eps.toFixed(2), x, 136);
      // and how the episodes have gone: their length, one bar each (the shorter, the better)
      label('PER EPISODE', 162);
      var bw = w / (SHOW.length + 1), bh = 42, by = 212;
      curve.forEach(function (q, j) { var hh = Math.max(2, q.steps / CAP * bh); g.fillStyle = P.bars[q.last ? 2 : q.home ? 1 : 0]; g.fillRect(x + j * bw, by - hh, Math.max(1.5, bw - 1), hh); });
    }
    function start() { scenes = learn(1 + (Math.random() * 1e6 | 0) + runs++); at = 0; t0 = 0; curve = []; }
    function frame(now) {
      raf = 0; if (!on) return; raf = requestAnimationFrame(frame);
      if (!scenes) start();
      if (!t0) t0 = now;
      var sc = scenes[at], len = sc.path.length - 1, dur = sc.last ? 1500 : Math.min(1500, 520 + len * 3.2), hold = sc.last ? 2600 : 260, t = now - t0;
      scene(sc, Math.min(1, t / dur), Math.min(1, t / 380));
      if (t >= dur && curve.length <= at) curve.push({ steps: len, home: sc.home, last: sc.last });
      if (t >= dur + hold) { at++; t0 = now; if (at >= scenes.length) start(); }
    }
    size();
    if ('ResizeObserver' in window) new ResizeObserver(function () { size(); if (still && scenes) scene(scenes[scenes.length - 1], 1, 1); }).observe(box);
    if (still) { start(); curve = scenes.map(function (q) { return { steps: q.path.length - 1, home: q.home, last: q.last }; }); scene(scenes[scenes.length - 1], 1, 1); return; }
    seen(box, function (v) { on = v; if (v && !raf) { t0 = 0; raf = requestAnimationFrame(frame); } }, { threshold: .25 });
  })();

  // (the strip of the secret lab: where the pointer goes, the points of the room's lidar are added to the picture.
  // Each move leaves a wide soft spot at the pointer and a few smaller ones round it; a spot lives two and a half
  // seconds, fading; together they are the mask of the layer of points, which lies over the picture and only lightens it)
  (function () {
    var strip = $('.lab-strip'), layer = strip && $('.lab-strip__lidar', strip); if (!layer || still) return;
    // (the picture of the points is only sent for when the pointer first comes near the strip)
    function fetchPoints() { if (layer.style.backgroundImage) return; layer.style.backgroundImage = 'url("' + layer.getAttribute('data-src') + '")'; }
    strip.addEventListener('pointerenter', fetchPoints); strip.addEventListener('focusin', fetchPoints);
    var dust = [], raf = 0, LIFE = 2500, EMPTY = 'linear-gradient(transparent, transparent)';
    function draw(now) {
      raf = 0;
      dust = dust.filter(function (d) { return now - d.t < LIFE; });
      var m = dust.map(function (d) {
        var k = 1 - (now - d.t) / LIFE, r = d.r * (.7 + .3 * k);
        return 'radial-gradient(circle ' + r.toFixed(1) + 'px at ' + d.x.toFixed(2) + '% ' + d.y.toFixed(2) + '%, rgba(0,0,0,' + Math.min(1, k * 1.6).toFixed(2) + ') 0, rgba(0,0,0,' + (k * .9).toFixed(2) + ') 45%, transparent 100%)';
      }).join(', ') || EMPTY;
      layer.style.webkitMaskImage = m; layer.style.maskImage = m;
      if (dust.length) raf = requestAnimationFrame(draw);
    }
    strip.addEventListener('pointermove', function (e) {
      var g = glass(strip), x = (e.clientX - g.left) / (g.width || 1) * 100, y = (e.clientY - g.top) / (g.height || 1) * 100, now = performance.now(), ax = g.height / (g.width || 1);
      dust.push({ x: x, y: y, r: 105, t: now });          // (one at the pointer, and a few scattered round it, so that the edge is not a circle)
      for (var i = 0; i < 3; i++) { var a = Math.random() * 6.283, d = 60 + Math.random() * 90; dust.push({ x: x + Math.cos(a) * d * ax, y: y + Math.sin(a) * d, r: 30 + Math.random() * 45, t: now - Math.random() * 500 }); }
      if (dust.length > 150) dust.splice(0, dust.length - 150);
      if (!raf) raf = requestAnimationFrame(draw);
    });
  })();

  // (where to find me: a row that has a film to glimpse plays it only while it is pointed at)
  $$('.es-next .es-peek > video').forEach(function (v) {
    var a = v.closest('a'); if (!a || still) return;
    a.addEventListener('pointerenter', function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    a.addEventListener('pointerleave', function () { v.pause(); });
  });

  // ------------------------------------------------------------ the About page, a card: the transformer, at work
  // The first figure of the post, drawn again small: the encoder and the decoder, each a layer shown whole and five
  // more behind it, the embeddings and the positions under them, the linear layer and the softmax above. A sentence
  // goes through it: the title of the post, "Attention, please!", is encoded once (what comes out is kept, and the decoder looks at it at every
  // step), and the decoder then says its translation a word at a time, each word going back in at its foot to give
  // the next. The colours are the post's. Nothing is computed here: it shows the order things happen in.
  // (Behind ?attn=bank and ?attn=heads in the address, what the card drew before: see below.)

  (function () {
    var box = $('[data-attn]'); if (!box) return;
    var which = (/[?&]attn=(\w+)/.exec(location.search) || [])[1];
    if (which === 'heads') return heads(box);
    if (which === 'bank') return bank(box);
    var W = 300, H = 354, EX = 94, DX = 206, BW = 80, INK = '#111';          // (blocks about as wide for their height as the post's)
    var C = { att: '#fbdcc0', norm: '#f1efc4', ff: '#c6e2f3', emb: '#fcdde1', lin: '#dcdcef', soft: '#cde6d2', red: '#f4706b', blue: '#7f9df6' };          // the colours of the post's figure
    // It is on cream paper, and the words themselves are seen going through it: live() below. (To compare, in the
    // address, the blocks lighting up in turn, as it was first: ?tf=a on cream, ?tf=w on white, ?tf=b on white with
    // the colours a step stronger and the outlines in slate, not black)
    var tf = (/[?&]tf=(\w+)/.exec(location.search) || [])[1] || 'live';
    if (tf === 'b') C = { att: '#ffd3a1', norm: '#fbeb9c', ff: '#b5d9fb', emb: '#ffcfdb', lin: '#d3cffa', soft: '#b9e6c8', red: '#ee5a54', blue: '#5b83f0' };
    box.classList.add(tf === 'b' ? 'is-tf-b' : tf === 'w' ? 'is-tf-w' : 'is-tf-a');
    box.innerHTML = '';
    var svg = el('svg', { 'class': 'attn attn--arch', viewBox: '26 0 ' + (W - 52) + ' ' + H, role: 'img',
      'aria-label': 'The transformer: an encoder on the left, a decoder on the right, each a stack of six layers of attention and feed-forward blocks. “Attention, please!” goes in at the foot of the encoder; the decoder says “Attenzione, prego!”, a word at a time, each word going back in at its foot' }, box);
    var part = {}, lab = {}, cap = {}, timers = [], on = false;
    function blockAt(id, cx, y, h, fill, label, edge) {
      var g = el('g', {}, svg), r = el('rect', { 'class': 'ar__b', x: cx - BW / 2, y: y, width: BW, height: h, rx: 2.5, fill: fill }, g);
      if (edge) { r.style.stroke = edge; r.style.strokeWidth = 2.6; }
      if (label) {                               // (kept inside its block: in live() it slides out of it and back)
        el('rect', { x: cx - BW / 2 + .8, y: y + .8, width: BW - 1.6, height: h - 1.6, rx: 2 }, el('clipPath', { id: 'ar-clip-' + id }, g));
        lab[id] = tx('text', { 'class': 'ar__l', x: cx, y: y + h / 2 + 3.3, 'text-anchor': 'middle', style: '--h: ' + (h / 2 + 5) + 'px' }, el('g', { 'clip-path': 'url(#ar-clip-' + id + ')' }, g), label);
      }
      part[id] = [r];
    }
    function stack(id, cx, y, fill) {            // the five layers behind the one that is shown: slim, one over the other
      part[id] = [0, 1, 2].map(function (k) { return el('rect', { 'class': 'ar__b', x: cx - BW / 2 + 4, y: y + k * 6.5, width: BW - 8, height: 4.6, rx: 2.3, fill: fill, 'stroke-width': 1 }, svg); });
      cap[id] = tx('text', { 'class': 'ar__cap', x: cx + BW / 2 - 2, y: y - 3.5, 'text-anchor': 'end' }, svg, '6 layers');
    }
    function plus(id, cx, y, side) {             // where the positions are added in: a wave, and a sum
      var wx = cx + side * 24;
      el('path', { 'class': 'ar__w', d: 'M' + wx + ' ' + y + 'H' + cx }, svg);
      el('circle', { 'class': 'ar__b', cx: wx, cy: y, r: 6.5, fill: '#fff' }, svg);
      el('path', { 'class': 'ar__w', d: 'M' + (wx - 4) + ' ' + y + 'q2-4.6 4 0t4 0', 'stroke-width': .9 }, svg);
      var c = el('circle', { 'class': 'ar__b', cx: cx, cy: y, r: 5.2, fill: '#fff' }, svg);
      el('path', { 'class': 'ar__w', d: 'M' + (cx - 3) + ' ' + y + 'h6M' + cx + ' ' + (y - 3) + 'v6', 'stroke-width': .9 }, svg);
      part[id] = [c];
    }
    function words(list, cx, y) {                // a row of words, centred; each comes in when it is its turn
      var gs = list.map(function (w) { var g = el('g', { 'class': 'ar__tok' }, svg); return { g: g, r: el('rect', { y: y, height: 14, rx: 4 }, g), t: tx('text', { y: y + 10.2, 'text-anchor': 'middle' }, g, w) }; });
      function lay() {
        var ws = gs.map(function (q, i) { return Math.max(12, (q.t.getComputedTextLength() || list[i].length * 4.9) + 9); }), x = cx - (ws.reduce(function (a, b) { return a + b; }, 0) + 3 * (ws.length - 1)) / 2;
        gs.forEach(function (q, i) { q.r.setAttribute('x', x.toFixed(1)); q.r.setAttribute('width', ws[i].toFixed(1)); q.t.setAttribute('x', (x + ws[i] / 2).toFixed(1)); x += ws[i] + 3; });
      }
      lay(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
      return gs.map(function (q) { return q.g; });
    }
    // the two sides, as the post colours them
    el('rect', { 'class': 'ar__pane', x: 46, y: 126, width: 96, height: 146, rx: 12, fill: '#fdeeec' }, svg);
    el('rect', { 'class': 'ar__pane', x: 158, y: 70, width: 96, height: 202, rx: 12, fill: '#eef0fb' }, svg);
    tx('text', { 'class': 'ar__side', x: 0, y: 0, 'text-anchor': 'middle', fill: '#f4706b', transform: 'translate(38 199) rotate(-90)' }, svg, 'Encoder');
    tx('text', { 'class': 'ar__side', x: 0, y: 0, 'text-anchor': 'middle', fill: '#7f9df6', transform: 'translate(262 171) rotate(90)' }, svg, 'Decoder');
    // what joins them
    el('path', { 'class': 'ar__w', d: 'M' + EX + ' 322V126M' + DX + ' 322V24' }, svg);
    var mem = el('path', { 'class': 'ar__w ar__mem', d: 'M' + EX + ' 132V112q0-5 5-5H145q5 0 5 5V171q0 5 5 5H166' }, svg);
    el('path', { 'class': 'ar__w', d: 'M' + (DX - 3.5) + ' 28.5L' + DX + ' 23.500L' + (DX + 3.5) + ' 28.5' }, svg);
    el('rect', { x: 50, y: 157, width: 88, height: 93, rx: 6, fill: '#f4e7e6', stroke: INK, 'stroke-width': 1.3 }, svg);
    el('rect', { x: 162, y: 101, width: 88, height: 139, rx: 6, fill: '#e7e8f4', stroke: INK, 'stroke-width': 1.3 }, svg);
    // the encoder
    stack('stackE', EX, 133, '#f4e7e6');
    blockAt('an2E', EX, 162, 12, C.norm, 'Add & norm');
    blockAt('ffE', EX, 177, 20, C.ff, 'Feed forward');
    blockAt('an1E', EX, 206, 12, C.norm, 'Add & norm');
    blockAt('attE', EX, 221, 24, C.att, 'Attention', C.red);
    plus('posE', EX, 281, -1);
    blockAt('embE', EX, 292, 16, C.emb, 'Embedding');
    // the decoder
    blockAt('soft', DX, 30, 14, C.soft, 'Softmax');
    blockAt('lin', DX, 50, 14, C.lin, 'Linear');
    stack('stackD', DX, 77, '#e7e8f4');
    blockAt('an3D', DX, 106, 12, C.norm, 'Add & norm');
    blockAt('ffD', DX, 121, 20, C.ff, 'Feed forward');
    blockAt('an2D', DX, 150, 12, C.norm, 'Add & norm');
    blockAt('xattD', DX, 165, 22, C.att, 'Attention', C.blue);
    blockAt('an1D', DX, 196, 12, C.norm, 'Add & norm');
    blockAt('mattD', DX, 211, 24, C.att, 'Masked attention', C.blue);
    plus('posD', DX, 281, 1);
    blockAt('embD', DX, 292, 16, C.emb, 'Embedding');
    // the sentence, what the decoder has been given so far, and what it has said
    var OUT = ['Attenzione', 'prego', '!'];          // the post's own title, said in Italian
    var tokIn = words(['Attention', 'please', '!'], EX, 326), tokBack = words(['‹s›'].concat(OUT.slice(0, 2)), DX, 326), tokOut = words(OUT, DX, 5);

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; }
    function flash(id) { part[id].forEach(function (n) { n.classList.add('is-lit'); }); later(function () { part[id].forEach(function (n) { n.classList.remove('is-lit'); }); }, 340); }
    function clear() { Object.keys(part).forEach(function (id) { part[id].forEach(function (n) { n.classList.remove('is-lit'); }); }); mem.classList.remove('is-lit'); tokBack.concat(tokOut).forEach(function (g) { g.setAttribute('class', 'ar__tok'); }); }
    function run() {
      stop(); clear();
      var t = 350, STEP = 105;
      tokIn.forEach(function (g, i) { later(function () { g.classList.add('is-on'); }, 60 * i); });
      ['embE', 'posE', 'attE', 'an1E', 'ffE', 'an2E', 'stackE'].forEach(function (id) { later(function () { flash(id); }, t); t += STEP; });
      later(function () { mem.classList.add('is-lit'); }, t); t += 260;
      OUT.forEach(function (w, k) {
        later(function () { tokBack[k].classList.add('is-on'); }, t); t += 170;
        ['embD', 'posD', 'mattD', 'an1D', 'xattD', 'an2D', 'ffD', 'an3D', 'stackD', 'lin', 'soft'].forEach(function (id) { later(function () { flash(id); }, t); t += STEP; });
        later(function () { tokOut[k].setAttribute('class', 'ar__tok is-on is-new'); }, t); t += 560;
        later(function () { tokOut[k].setAttribute('class', 'ar__tok is-on'); }, t);
      });
      later(run, t + 2400);
    }
    if (still) { tokIn.concat(tokBack, tokOut).forEach(function (g) { g.classList.add('is-on'); }); mem.classList.add('is-lit'); return; }
    if (tf === 'live') return live();
    seen(box, function (v) { if (v === on) return; on = v; if (v) run(); else stop(); }, { threshold: .35 });

    // (What the card shows, unless the address asks for the first way. The blocks do not light up in turn: the words are seen going
    // through. Each word is a dot. The three of the sentence leave their words, go up the encoder in a file along
    // the wire and side by side inside the blocks, and each block is seen doing its part on them: in the attention
    // block every dot in turn draws a line to the others, as heavy as it looks at them; the feed-forward block takes
    // them one by one; the five layers behind are counted. They then run along the wire to the decoder and stay
    // there, in its attention block, for as long as it writes. The decoder's dots (the words said so far) go up the
    // same way: the masked attention lets the newest look only at those before it (the places still to come are
    // empty rings), the attention after it draws from the three kept dots, most from the word being translated; the
    // linear layer spreads the last dot into scores, the softmax makes bars of them and one wins: that is the word,
    // and it is seen going back round to the foot, where it asks for the next. A line at the top left says which
    // of the three parts is on, written in and taken away from left to right. Nothing written fades: the name of a
    // block leaves upwards, pushed out by the dots coming in from below, and comes back in from below after them;
    // the slim "Add & norm" blocks keep theirs, the dots go under them. Still nothing is computed: weights, scores and bars are set by hand.
    // All of it hangs on one clock: a list of moves, each with its start and its length, gone through at every
    // frame; the clock stops while the card is out of sight and the whole starts again when it runs out.)
    function live() {
      svg.setAttribute('viewBox', '22 0 264 ' + H); svg.classList.add('attn--live');          // (room on the right for the way back)
      var gFx = el('g', { 'class': 'ar__fx' }, svg), gDot = el('g', { 'class': 'ar__fx' }, svg);
      var SP = 16, GAP = 6.2, R = 3, Y0 = 333, PX = 173, PY = 170, DEEP = '#c7362c', NAVY = '#3557c9';
      var plan = [], resets = [], movers = [], clock = 0, last = 0, raf = 0, total = 0, t = 0;
      function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
      function smooth(a, b, v) { var p = clamp((v - a) / (b - a)); return p * p * (3 - 2 * p); }
      function io(p) { return p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }
      function out(p) { return 1 - (1 - p) * (1 - p) * (1 - p); }
      function line(p) { return p; }
      function tw(a, d, f, e) { plan.push({ a: a, d: d, f: f, e: e || io, done: false }); }
      function at(a, f) { tw(a, 0, f); }
      function fade(n, a, d, from, to) { tw(a, d, function (p) { n.setAttribute('opacity', (from + (to - from) * p).toFixed(3)); }, line); }
      function hidden(n) { n.setAttribute('opacity', 0); resets.push(function () { n.setAttribute('opacity', 0); }); return n; }
      function lit(id, v) {
        part[id].forEach(function (n) { n.classList.toggle('is-lit', v); });
        var l = !under[id] && lab[id]; if (!l) return;
        if (v) { l.classList.remove('is-back'); l.classList.add('is-dim'); } else if (l.classList.contains('is-dim')) { l.classList.remove('is-dim'); l.classList.add('is-back'); }
      }
      function mid(g) { var r = g.firstChild; return +r.getAttribute('x') + r.getAttribute('width') / 2; }
      function edge(g) { var r = g.firstChild; return +r.getAttribute('x') + +r.getAttribute('width'); }
      function pop(g, a, colour) { at(a, function () { g.setAttribute('class', 'ar__tok is-on is-new'); }); at(a + .75, function () { g.setAttribute('class', 'ar__tok is-on'); }); ping(mid(g), +g.firstChild.getAttribute('y') + 7, a, colour); }

      // a dot, and the short tail it leaves while it moves
      function dot(fill, tail) {
        var d = { tr: hidden(el('path', { 'class': 'ar__trail', stroke: fill }, gDot)), c: hidden(el('circle', { 'class': 'ar__dot', r: R, fill: fill }, gDot)), h: [], o: 0, x: 0, y: 0, tail: tail || 6 };
        resets.push(function () { d.o = 0; d.h = []; d.c.setAttribute('r', R); });
        movers.push(d);
        return d;
      }
      function put(d, x, y) { d.x = x; d.y = y; d.c.setAttribute('cx', x.toFixed(2)); d.c.setAttribute('cy', y.toFixed(2)); if (d.core) { d.core.setAttribute('cx', x.toFixed(2)); d.core.setAttribute('cy', y.toFixed(2)); } }
      function show(d, o) { d.o = o; d.c.setAttribute('opacity', o.toFixed(3)); }
      function trail(d) {
        if (!d.o) { if (d.h.length) { d.h = []; d.tr.setAttribute('opacity', 0); } return; }
        d.h.push(d.x.toFixed(1) + ' ' + d.y.toFixed(1)); if (d.h.length > d.tail) d.h.shift();
        d.tr.setAttribute('d', 'M' + d.h.join('L')); d.tr.setAttribute('opacity', d.o.toFixed(3));
      }
      // the words of one side, as dots on its wire: in a file where the wire is bare, side by side inside the
      // blocks (from `bottom` up to `top`), each lighting the block it is in. `home` is where each word is written
      function squad(n, fill, d, cx, home, zones, top, bottom, lastLeads, core) {
        var path = el('path', { d: d, fill: 'none', stroke: 'none' }, gFx), len = path.getTotalLength(), up = Y0 - 112;
        var q = { n: n, L: 7, at: 7, park: 0, len: len, on: {}, dots: [] };
        for (var i = 0; i < n; i++) { q.dots.push(dot(fill)); if (core) q.dots[i].core = hidden(el('circle', { r: 1.15, fill: C.red }, gDot)); }
        q.set = function (L) {
          q.L = L;
          var y = Y0 - L, wire = !d.match(/q/) || L <= up, s = wire ? Math.max(smooth(284, 290, y), smooth(bottom + 7, bottom - 1, y) * smooth(top - 7, top + 1, y)) : 0, f = smooth(310, 326, y);
          q.dots.forEach(function (dt, i) {
            var p = path.getPointAtLength(Math.max(0, Math.min(len, L - (lastLeads ? n - 1 - i : i) * GAP * (1 - s))));
            var x = p.x + s * ((i - 1) * SP * (1 - f) + (home[i] - cx) * f), yy = p.y;
            if (q.park) { x += (PX - x) * q.park; yy += (PY + 6 * i - yy) * q.park; }
            put(dt, x, yy);
          });
          zones.forEach(function (z) { var v = wire && y >= z[1] - 1 && y <= z[2] + 1; if (v !== !!q.on[z[0]]) { q.on[z[0]] = v; lit(z[0], v); } });
        };
        q.show = function (o, which) { q.dots.forEach(function (dt, i) { if (!which || which(i)) show(dt, o); }); };
        resets.push(function () { q.park = 0; zones.forEach(function (z) { if (q.on[z[0]]) lit(z[0], false); }); q.on = {}; });
        return q;
      }
      function mv(q, y, d, e) { var a = q.at, b = Y0 - y; tw(t, d, function (p) { q.set(a + (b - a) * p); }, e); q.at = b; t += d; }
      // a line that is drawn, stays a moment, and goes
      function arc(d, colour, w, a, dur, hold) {
        var n = hidden(el('path', { 'class': 'ar__arc', d: d, stroke: colour, 'stroke-width': w.toFixed(2), pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, gFx));
        at(a, function () { n.setAttribute('opacity', 1); });
        tw(a, dur, function (p) { n.setAttribute('stroke-dashoffset', (1 - p).toFixed(3)); }, out);
        fade(n, a + dur + hold, .14, 1, 0);
      }
      function bow(x1, x2, y, h) { return 'M' + x1 + ' ' + y + 'Q' + (x1 + x2) / 2 + ' ' + (y - h) + ' ' + x2 + ' ' + y; }
      function ring(x, y, a, d, colour) { var n = hidden(el('circle', { 'class': 'ar__ring', cx: x, cy: y, r: R + 2.1, stroke: colour }, gFx)); fade(n, a, .08, 0, 1); fade(n, a + d - .1, .1, 1, 0); }
      function ping(x, y, a, colour) { var n = hidden(el('circle', { 'class': 'ar__ring', cx: x, cy: y, stroke: colour }, gFx)); tw(a, .55, function (p) { n.setAttribute('r', (4 + 14 * p).toFixed(1)); n.setAttribute('opacity', (.75 * (1 - p)).toFixed(3)); }, out); }
      function hop(q, a, d) { tw(a, d, function (p) { q.dots.forEach(function (dt, i) { dt.c.setAttribute('r', (R * (1 + .75 * Math.sin(Math.PI * clamp(p * 1.5 - i * .25)))).toFixed(2)); }); }, line); }
      function count(id, a, d) {                 // the layers behind, one after the other
        [0, 1, 2, 3, 4].forEach(function (k) { at(a + d * k / 5, function () { part[id].forEach(function (n, i) { n.classList.toggle('is-lit', i === 2 - k % 3); }); cap[id].textContent = 'layer ' + (k + 2) + ' of 6'; cap[id].classList.add('is-on'); }); });
        at(a + d, function () { part[id].forEach(function (n) { n.classList.remove('is-lit'); }); cap[id].textContent = '6 layers'; cap[id].classList.remove('is-on'); });
        resets.push(function () { cap[id].textContent = '6 layers'; cap[id].classList.remove('is-on'); part[id].forEach(function (n) { n.classList.remove('is-lit'); }); });
      }
      // which part is on, at the top left
      el('circle', { 'class': 'ar__step-o', cx: 52.5, cy: 51, r: 6.6, fill: INK }, svg);
      var says = [['Encode', 'the whole sentence,', 'all at once'], ['Remember', 'what was read stays', 'within the decoder’s reach'], ['Decode', 'one word at a time,', 'each one fed back in']].map(function (s, i) {
        var g = el('g', { 'class': 'ar__step' }, svg);
        tx('text', { 'class': 'ar__step-n', x: 52.5, y: 54, 'text-anchor': 'middle', style: '--i: 0' }, g, i + 1);
        tx('text', { 'class': 'ar__step-t', x: 63.5, y: 54.8, style: '--i: 0' }, g, s[0]);
        tx('text', { 'class': 'ar__step-s', x: 46, y: 70, style: '--i: 1' }, g, s[1]); tx('text', { 'class': 'ar__step-s', x: 46, y: 80.5, style: '--i: 2' }, g, s[2]);
        return g;
      });
      function say(a, i) { at(a, function () { svg.classList.toggle('is-saying', i >= 0); says.forEach(function (g, j) { g.classList.toggle('is-on', i === j); }); }); }
      // the slim blocks are drawn once more over the dots, which so go under them
      var under = {}, gTop = el('g', {}, svg);
      ['an1E', 'an2E', 'an1D', 'an2D', 'an3D'].forEach(function (id) { var g = part[id][0].parentNode.cloneNode(true); gTop.appendChild(g); part[id].push(g.firstChild); under[id] = true; });
      // the wire from the encoder to the decoder, as it turns red behind the dots, and what runs along it at each word
      var memD = mem.getAttribute('d'), memLen = mem.getTotalLength();
      var memRed = el('path', { 'class': 'ar__arc', d: memD, stroke: C.red, 'stroke-width': 1.5, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, gFx);
      var pulse = hidden(el('path', { 'class': 'ar__arc', d: memD, stroke: DEEP, 'stroke-width': 3, 'stroke-dasharray': '14 999', 'stroke-dashoffset': 14 }, gFx));
      resets.push(function () { memRed.setAttribute('stroke-dashoffset', 1); memRed.setAttribute('opacity', 1); });
      // the places the decoder may not look at yet, the scores, and the dot that takes a word back to the foot
      var ghosts = [1, 2].map(function (j) { return hidden(el('circle', { 'class': 'ar__ghost', cx: DX + (j - 1) * SP, cy: 223, r: R }, gFx)); });
      var NB = 9, BWD = 4, BGAP = 3, BX = DX - (NB * BWD + (NB - 1) * BGAP) / 2;
      var bars = []; for (var b = 0; b < NB; b++) bars.push(hidden(el('rect', { width: BWD, height: 3, rx: .8, stroke: INK, 'stroke-width': .5 }, gFx)));
      var runner = dot(C.blue, 12);

      function build() {
        var homeIn = tokIn.map(mid), homeBack = tokBack.map(mid);
        var ENC = [['embE', 292, 308], ['posE', 277, 285], ['attE', 221, 245], ['an1E', 206, 218], ['ffE', 177, 197], ['an2E', 162, 174]];
        var DEC = [['embD', 292, 308], ['posD', 277, 285], ['mattD', 211, 235], ['an1D', 196, 208], ['xattD', 165, 187], ['an2D', 150, 162], ['ffD', 121, 141], ['an3D', 106, 118]];
        var LOOK = [[0, .62, .3], [.5, 0, .34], [.28, .6, 0]];          // how much each word of the sentence looks at the others (set by hand)
        // 1, the encoder: the sentence, read once
        var E = squad(3, C.red, 'M' + EX + ' ' + Y0 + 'V112q0-5 5-5H145q5 0 5 5V171q0 5 5 5H' + PX, EX, homeIn, ENC, 131, 245);
        t = .2; say(t, 0);
        tokIn.forEach(function (g, i) { at(t + .1 * i, function () { g.classList.add('is-on'); }); });
        t += .55;
        at(t, function () { E.set(7); E.show(1); });
        mv(E, 300, .46); t += .08; mv(E, 281, .3); mv(E, 233, .46);
        [0, 1, 2].forEach(function (q) {
          var a = t + .06 + q * .36, xq = EX + (q - 1) * SP;
          ring(xq, 233, a, .36, INK);
          [0, 1, 2].forEach(function (j) { if (j !== q) arc(bow(xq, EX + (j - 1) * SP, 233, (q % 2 ? -1 : 1) * (2 + 7 * Math.abs(q - j))), DEEP, .5 + 3 * LOOK[q][j], a + .03, .17, .1); });
        });
        t += 1.2;
        mv(E, 187, .36); hop(E, t, .34); t += .36;
        mv(E, 152, .24); count('stackE', t, .55); mv(E, 128, .55, line);
        // 2, what was read: along the wire, to stay in the decoder's attention
        say(t, 1);
        (function (a, b) { tw(t, .9, function (p) { var L = a + (b - a) * p; E.set(L); memRed.setAttribute('stroke-dashoffset', (1 - clamp((L - (Y0 - 132)) / memLen)).toFixed(3)); }); })(E.at, E.len);
        t += .9;
        tw(t, .3, function (p) { E.park = p; E.set(E.len); }); ping(PX, 176, t + .2, C.red);
        t += .75;
        // 3, the decoder: a word at a time
        say(t, 2);
        pop(tokBack[0], t, C.blue); t += .4;
        OUT.forEach(function (w, k) {
          var f = [1, .72, .64][k], n = k + 1, xk = DX + (k - 1) * SP;
          var D = squad(n, C.blue, 'M' + DX + ' ' + Y0 + 'V20', DX, homeBack, DEC, 75, 235, true, true), mine = D.dots[k];
          resets.push(function () { D.dots.forEach(function (dt) { dt.core.setAttribute('opacity', 0); }); });
          at(t, function () { D.set(7); D.show(1); });
          mv(D, 300, .42 * f); mv(D, 281, .28 * f); mv(D, 223, .42 * f);
          // masked attention: only to itself and to what came before
          ghosts.forEach(function (g, j) { if (j + 1 > k) { fade(g, t - .1 * f, .12, 0, 1); fade(g, t + .5 * f, .12, 1, 0); } });
          ring(xk, 223, t, .55 * f, INK);
          if (!k) arc('M' + (xk - 2.3) + ' ' + 220.2 + 'a4.4 4.4 0 1 1 4.6 0', NAVY, 1.4, t + .06, .24 * f, .14 * f);
          for (var j = 0; j < k; j++) arc(bow(xk, DX + (j - 1) * SP, 223, 2 + 7 * (k - j)), NAVY, j === k - 1 ? 2.3 : 1.1, t + .06, .2 * f, .16 * f);
          t += .62 * f;
          mv(D, 176, .36 * f);
          // attention to what the encoder kept: most to the word being said
          at(t, function () { pulse.setAttribute('opacity', 1); });
          tw(t - .1 * f, .36 * f, function (p) { pulse.setAttribute('stroke-dashoffset', (14 - (memLen + 14) * p).toFixed(1)); }, line);
          at(t + .27 * f, function () { pulse.setAttribute('opacity', 0); });
          [0, 1, 2].forEach(function (i) { arc('M' + (PX + R) + ' ' + (PY + 6 * i) + 'L' + (xk - R) + ' 176', DEEP, i === k ? 2.5 : .8, t + .26 * f, .2 * f, .26 * f); });
          tw(t + .26 * f, .5 * f, function (p) { E.dots[k].c.setAttribute('r', (R * (1 + .6 * Math.sin(Math.PI * p))).toFixed(2)); }, line);
          fade(mine.core, t + .4 * f, .2, 0, 1);
          t += .82 * f;
          mv(D, 131, .36 * f); hop(D, t, .3 * f); t += .3 * f;
          mv(D, 90, .3 * f); count('stackD', t, .5 * f);
          tw(t + .32 * f, .18 * f, function (p) { D.show(1 - p, function (i) { return i < k; }); D.dots.forEach(function (dt, i) { if (i < k) dt.core.setAttribute('opacity', 0); }); }, line);
          mv(D, 72, .5 * f, line);
          at(t + .1 * f, function () { lit('lin', true); });
          mv(D, 57, .26 * f);
          // the linear layer and the softmax: a score for every word there is, and the one that wins
          var win = [2, 6, 4][k], hs = bars.map(function (r, j) { var v = Math.sin((k + 1) * 12.9898 + j * 78.233) * 43758.5453; return j === win ? 10 : 1.6 + 5.2 * (v - Math.floor(v)); });
          function bar(j, x, top, h, fill, o) { var r = bars[j]; r.setAttribute('x', x.toFixed(2)); r.setAttribute('y', top.toFixed(2)); r.setAttribute('height', h.toFixed(2)); if (fill) r.setAttribute('fill', fill); if (o != null) r.setAttribute('opacity', o.toFixed(3)); }
          function bx(j) { return BX + j * (BWD + BGAP); }
          tw(t, .26 * f, function (p) { D.show(1 - p); mine.core.setAttribute('opacity', 1 - p); bars.forEach(function (r, j) { bar(j, DX - BWD / 2 + (bx(j) - DX + BWD / 2) * p, 55.5, 3, '#6f63d9', p); }); }, out);
          t += .34 * f;
          at(t + .12 * f, function () { lit('lin', false); lit('soft', true); });
          tw(t, .3 * f, function (p) { bars.forEach(function (r, j) { bar(j, bx(j), 55.5 - 16 * p, 3, p > .55 ? '#57b27c' : '#6f63d9'); }); });
          t += .3 * f;
          tw(t, .32 * f, function (p) { bars.forEach(function (r, j) { var h = 3 + (hs[j] - 3) * p; bar(j, bx(j), 42.5 - h, h); }); }, out);
          t += .42 * f;
          tw(t, .24 * f, function (p) { bars.forEach(function (r, j) { var h = j === win ? 10 : hs[j] + (1.4 - hs[j]) * p; bar(j, bx(j), 42.5 - h, h, j === win ? '#1f7a41' : null, j === win ? 1 : 1 - .65 * p); }); });
          t += .34 * f;
          tw(t, .3 * f, function (p) { bars.forEach(function (r, j) { if (j !== win) return r.setAttribute('opacity', (.35 * (1 - p)).toFixed(3)); var h = 10 - 6 * p; bar(j, bx(j) + (DX - BWD / 2 - bx(j)) * p, 32.5 - 11.5 * p, h, null, 1 - p * p * p); }); });
          at(t + .12 * f, function () { lit('soft', false); });
          t += .26 * f;
          pop(tokOut[k], t, '#3f9d63');
          t += .5 * f;
          if (k === OUT.length - 1) return;
          // and back to the foot, to ask for the next
          var way = el('path', { d: 'M' + (edge(tokOut[k]) + 3) + ' 12H271q6 0 6 6V327q0 6-6 6H' + (edge(tokBack[k + 1]) + 3), fill: 'none', stroke: 'none' }, gFx), wl = way.getTotalLength();
          tw(t, .8 * f, function (p) { var pt = way.getPointAtLength(wl * p); put(runner, pt.x, pt.y); show(runner, p < .08 ? p / .08 : p > .94 ? (1 - p) / .06 : 1); });
          t += .8 * f;
          at(t, function () { show(runner, 0); });
          pop(tokBack[k + 1], t - .05, C.blue);
          t += .3 * f;
        });
        // the whole sentence, a moment; then the page is wiped for the next reading
        tokOut.forEach(function (g, i) { pop(g, t + .1 + .13 * i, '#3f9d63'); });
        t += 3.2;
        at(t, function () { tokIn.concat(tokBack, tokOut).forEach(function (g) { g.setAttribute('class', 'ar__tok'); }); });
        say(t, -1);
        tw(t, .4, function (p) { E.show(1 - p); memRed.setAttribute('opacity', (1 - p).toFixed(3)); }, line);
        total = t + .9;
        seen(box, function (v) { if (v && !raf) { last = 0; raf = requestAnimationFrame(frame); } else if (!v && raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .35 });
      }
      function frame(now) {
        raf = requestAnimationFrame(frame);
        clock += Math.min(.05, (now - (last || now)) / 1000); last = now;
        if (clock >= total) { clock = 0; plan.forEach(function (s) { s.done = false; }); resets.forEach(function (f) { f(); }); }
        plan.forEach(function (s) { if (s.done || clock < s.a) return; var p = s.d ? Math.min(1, (clock - s.a) / s.d) : 1; s.f(s.e(p)); if (p >= 1) s.done = true; });
        movers.forEach(trail);
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(build); else build();          // (the words must be laid out first: the dots leave from them)
    }
  })();

  // (what the card drew before, ?attn=bank: the example the post works attention out on, four words, "Bank of the
  // river": the word that asks (the query, red in the post), the words that answer (the keys, green), and what each
  // gives (its value, blue). The same sum for each word in turn: an arc to every word, as heavy as its weight, the
  // weight under the word, and under them all the new vector as the post writes it, y = w1 v1 + ... + w4 v4, with the
  // weights in. The scores are set by hand for the example (the post, too, takes vectors that suit it); the weights
  // are their softmax, worked out here.)
  function bank(box) {
    var TOK = ['Bank', 'of', 'the', 'river'], n = TOK.length;
    var SCORE = [[1.2, -.1, -.1, 2.3], [1.0, .25, -.05, 1.1], [-.3, -.3, .25, 1.85], [1.9, -.45, 0, 1.5]];          // q_i · k_j / √d, chosen
    var SUB = ['₁', '₂', '₃', '₄'], RED = '#d8453b', GREEN = '#2e9a55', BLUE = '#3d67d6';
    function softmax(row) { var m = Math.max.apply(null, row), e = row.map(function (v) { return Math.exp(v - m); }), s = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (v) { return v / s; }); }
    var WGT = SCORE.map(softmax);
    var W = 300, H = 300, Y = 180, CH = 36, PADX = 13, GAPX = 11, up = 1;
    box.innerHTML = '';
    var svg = el('svg', { 'class': 'attn attn--bank', viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': 'Four words, “Bank of the river”. From one of them, arcs go to all four, each as heavy as the attention it gets: from “Bank”, the heaviest goes to “river”. Under each word, its weight; under them all, the sum that makes the new vector of the word, with those weights' }, box);
    var rule = el('text', { 'class': 'attn__rule', x: W / 2, y: 27, 'text-anchor': 'middle', style: 'white-space: pre' }, svg);
    tx('tspan', {}, rule, 'w = softmax( '); tx('tspan', { fill: RED, 'font-weight': 700 }, rule, 'q'); tx('tspan', {}, rule, ' · '); tx('tspan', { fill: GREEN, 'font-weight': 700 }, rule, 'k'); tx('tspan', {}, rule, ' / √d )');
    var gArc = el('g', { fill: 'none', 'stroke-linecap': 'round' }, svg), gChip = el('g', {}, svg), gNum = el('g', {}, svg);
    var chips = [], arcs = [], nums = [], cx = [], wd = [], q = 0, cur = WGT[0].slice(), from = cur, to = cur, t0 = 0, raf = 0, timer = 0, held = -1e9, i;
    for (i = 0; i < n; i++) {
      var gi = el('g', { 'class': 'attn__w' }, gChip);
      chips.push({ g: gi, heat: el('rect', { height: CH, rx: 9 }, gi), ring: el('rect', { 'class': 'attn__q', height: CH, rx: 9 }, gi), t: tx('text', { 'text-anchor': 'middle' }, gi, TOK[i]) });
      arcs.push(el('path', { stroke: GREEN }, gArc));
      nums.push(tx('text', { 'class': 'attn__n', 'text-anchor': 'middle' }, gNum, ''));
      (function (k) { gi.addEventListener('pointerenter', function () { held = performance.now(); ask(k); }); gi.addEventListener('click', function () { held = performance.now(); ask(k); }); })(i);
    }
    var eq = el('text', { 'class': 'attn__eq', x: W / 2, 'text-anchor': 'middle', style: 'white-space: pre' }, svg), terms = [];
    var ylab = tx('tspan', { 'class': 'is-y' }, eq, 'y₁'); tx('tspan', {}, eq, ' = ');
    for (i = 0; i < n; i++) { terms.push(tx('tspan', { 'class': 'is-w' }, eq, '')); tx('tspan', { 'class': 'is-v', fill: BLUE }, eq, 'v' + SUB[i]); if (i < n - 1) tx('tspan', {}, eq, ' + '); }
    // it is drawn to the shape of the room it is given (tall beside the hockey, square on a phone, wide between the two):
    // the words a little under the middle, their arcs as high as there is room for, the weights and the sum under them
    function layout() {
      var total = 0, x, top, far;
      H = Math.round(clamp(W * (box.clientWidth ? box.clientHeight / box.clientWidth : 1), 226, 380));
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); Y = Math.round(H * .63); top = Y - CH / 2 - 5;
      rule.setAttribute('visibility', H >= 290 ? 'visible' : 'hidden');
      for (i = 0; i < n; i++) { wd[i] = Math.max(30, chips[i].t.getComputedTextLength() + 2 * PADX); total += wd[i]; }
      x = (W - total - GAPX * (n - 1)) / 2;
      for (i = 0; i < n; i++) {
        cx[i] = x + wd[i] / 2;
        [chips[i].heat, chips[i].ring].forEach(function (r) { r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', wd[i].toFixed(1)); r.setAttribute('y', Y - CH / 2); });
        chips[i].t.setAttribute('x', cx[i].toFixed(1)); chips[i].t.setAttribute('y', Y + 7); x += wd[i] + GAPX;
        nums[i].setAttribute('x', cx[i].toFixed(1)); nums[i].setAttribute('y', Y + CH / 2 + 17);
      }
      far = 30 + .58 * (cx[n - 1] - cx[0]); up = clamp(2 * (top - (H >= 290 ? 52 : 26)) / far, .7, 1.7);       // the widest arc reaches up to there
      eq.setAttribute('y', Y + CH / 2 + 52);
      draw();
    }
    function draw() {
      var top = Y - CH / 2 - 5;
      for (var j = 0; j < n; j++) {
        var w = cur[j], d, loop = 40 * Math.sqrt(up);
        if (j === q) d = 'M' + (cx[j] - 9) + ' ' + top + 'C' + (cx[j] - 26) + ' ' + (top - loop) + ' ' + (cx[j] + 26) + ' ' + (top - loop) + ' ' + (cx[j] + 9) + ' ' + top;
        else d = 'M' + cx[q] + ' ' + top + 'Q' + (cx[q] + cx[j]) / 2 + ' ' + (top - up * (30 + .58 * Math.abs(cx[j] - cx[q]))).toFixed(1) + ' ' + cx[j] + ' ' + top;
        arcs[j].setAttribute('d', d); arcs[j].setAttribute('stroke-width', (.8 + 8.5 * w).toFixed(2)); arcs[j].setAttribute('opacity', Math.min(1, .22 + 1.3 * w).toFixed(2));
        nums[j].textContent = w.toFixed(2).replace(/^0/, ''); nums[j].setAttribute('opacity', Math.min(1, .5 + 1.5 * w).toFixed(2));
        chips[j].heat.setAttribute('fill', 'rgba(46, 154, 85,' + (.06 + .5 * w).toFixed(3) + ')');
        chips[j].g.setAttribute('class', j === q ? 'attn__w is-q' : 'attn__w');
        terms[j].textContent = w.toFixed(2).replace(/^0/, '') + ' '; terms[j].setAttribute('font-weight', w === Math.max.apply(null, cur) ? 800 : 500);
      }
      ylab.textContent = 'y' + SUB[q];
    }
    function tick(now) {
      var k = Math.min(1, (now - t0) / 480), e = k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2;
      cur = from.map(function (v, j) { return v + (to[j] - v) * e; }); draw();
      raf = k < 1 ? requestAnimationFrame(tick) : 0;
    }
    function ask(k) {
      if (k === q && !raf) return;
      q = k; from = cur.slice(); to = WGT[k];
      if (still) { cur = to.slice(); return draw(); }
      t0 = performance.now(); if (!raf) raf = requestAnimationFrame(tick);
    }
    layout();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(box);
    seen(box, function (v) {
      clearInterval(timer);
      if (v && !still) timer = setInterval(function () { if (performance.now() - held > 4200) ask((q + 1) % n); }, 2600);
    }, { threshold: .4 });
  }

  // (the picture the card had before: a sentence twice, side by side; a word on the right is looked from, and a line
  // goes to every word on the left it attends to, one colour per head, the stronger the more it attends. The weights
  // are set by hand: not those of a trained model.)
  function heads(box) {
    var TOK = ['The_', 'animal_', 'didn_', '’_', 't_', 'cross_', 'the_', 'street_', 'because_', 'it_', 'was_', 'too_', 'tire', 'd_'], n = TOK.length;
    var HEAD = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f'];
    var W = 300, H = 300, Y0 = 47, DY = 18.6, XL = 142, XR = 212, X1 = 148, X2 = 206;
    var SPECIAL = {
      9: [[1, 1, .8], [1, 0, .25], [5, 1, .7], [5, 0, .35], [4, 7, .4], [4, 1, .3], [6, 8, .3]],
      12: [[1, 1, .55], [5, 9, .6], [4, 11, .5], [6, 1, .35]],
      7: [[1, 5, .65], [5, 6, .7], [4, 1, .25]],
      5: [[1, 1, .7], [5, 7, .65], [4, 2, .4], [6, 4, .3]],
      1: [[1, 0, .7], [5, 5, .5], [4, 12, .3]]
    };
    function weights(f) {
      var w = [], h, t;
      for (h = 0; h < 8; h++) { w[h] = []; for (t = 0; t < n; t++) w[h][t] = 0; }
      if (f > 0) w[0][f - 1] = .85; if (f > 1) w[0][f - 2] = .2;
      if (f < n - 1) w[2][f + 1] = .8;
      w[3][f] = .6; w[3][0] = Math.max(w[3][0], .18);
      for (t = 0; t < n; t++) w[7][t] = .07;
      (SPECIAL[f] || [[1, Math.max(0, f - 3), .3], [5, Math.min(n - 1, f + 2), .3]]).forEach(function (q) { w[q[0]][q[1]] = q[2]; });
      return w;
    }
    box.innerHTML = '';
    var svg = el('svg', { 'class': 'attn', viewBox: '0 0 ' + W + ' ' + H, role: 'img',
      'aria-label': 'A sentence written twice, side by side: “The animal didn’t cross the street because it was too tired”. From one word on the right, coloured lines go to the words on the left that it attends to; from “it”, the strongest go to “animal”' }, box);
    var gHeat = el('g', {}, svg), gLine = el('g', {}, svg), hi = el('rect', { 'class': 'attn__hi', x: XR - 5, width: 62, height: DY - 2.6, rx: 3 }, svg), gTok = el('g', {}, svg);
    var cells = [], lines = [], right = [], cur = -1, timer = 0, held = -1e9, tour = [9, 12, 7, 5, 1], at = 0, h, t;
    function y(i) { return Y0 + i * DY; }
    for (h = 0; h < 8; h++) el('rect', { x: 14 + h * 8.6, y: 12, width: 7.6, height: 11, rx: 1.5, fill: HEAD[h] }, svg);
    for (t = 0; t < n; t++) {
      for (h = 0; h < 8; h++) {
        cells.push(el('rect', { x: 14 + h * 8.6, y: y(t) - 12.2, width: 7.6, height: DY - 3.4, rx: 1.5, fill: HEAD[h], opacity: 0 }, gHeat));
        lines.push(el('line', { x1: X1, y1: y(t) - 4.6, x2: X2, y2: y(0) - 4.6, stroke: HEAD[h], 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0 }, gLine));
      }
      tx('text', { x: XL, y: y(t), 'text-anchor': 'end' }, gTok, TOK[t]);
      right.push(tx('text', { x: XR, y: y(t), 'class': 'is-r' }, gTok, TOK[t]));
    }
    right.forEach(function (node, i) { node.addEventListener('pointerenter', function () { held = performance.now(); focus(i); }); });
    function show(f) {
      var w = weights(f), k = 0;
      hi.setAttribute('y', (y(f) - 12.9).toFixed(1));
      hi.setAttribute('width', (right[f].getComputedTextLength() + 10).toFixed(1));
      right.forEach(function (node, i) { node.setAttribute('class', i === f ? 'is-r is-on' : 'is-r'); });
      for (t = 0; t < n; t++) for (h = 0; h < 8; h++, k++) {
        var v = w[h][t];
        cells[k].setAttribute('opacity', v ? Math.min(1, .16 + v).toFixed(2) : 0);
        lines[k].setAttribute('y2', (y(f) - 4.6).toFixed(1));
        lines[k].setAttribute('stroke-width', (.7 + 2.6 * v).toFixed(2));
        lines[k].setAttribute('opacity', v ? Math.min(.95, .1 + v).toFixed(2) : 0);
      }
    }
    function focus(f) {
      if (f === cur) return;
      cur = f;
      if (still) return show(f);
      svg.classList.add('is-turn');
      setTimeout(function () { if (cur !== f) return; show(f); svg.classList.remove('is-turn'); }, 170);
    }
    cur = tour[0]; show(cur);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { show(cur); });
    seen(box, function (v) {
      clearInterval(timer);
      if (v && !still) timer = setInterval(function () { if (performance.now() - held > 3800) { at = (at + 1) % tour.length; focus(tour[at]); } }, 2400);
    }, { threshold: .4 });
  }

  // ------------------------------------------------------------ the About page, a card: the deck of notes
  // Real pages of the notes, one over the other. Every few seconds the one on top is taken off to the left and put
  // under the rest (--i, set on each page, is how deep it lies: the look is in the style).

  (function () {
    var box = $('[data-deck]'); if (!box) return;
    var pages = $$('img', box), order = pages.slice(), timer = 0;
    function lay() { order.forEach(function (p, i) { p.style.setProperty('--i', Math.min(i, 5)); }); }          // (from the sixth down they are not seen)
    function next() {
      var top = order.shift(); top.classList.add('is-off');          // drawn out to the left, the rest not yet moved
      setTimeout(function () {                    // let go: it slides in under the others, which each come up one place
        order.push(top); top.classList.remove('is-off'); top.classList.add('is-under'); lay();
        setTimeout(function () { top.classList.remove('is-under'); }, 700);
      }, 520);
    }
    lay();
    seen(box, function (v) { clearInterval(timer); if (v && !still) timer = setInterval(next, 3000); }, { threshold: .4 });
  })();

  // ------------------------------------------------------------ the About page: under "YouTube", the pictures of the videos
  // (a picture that is a link is not a picture to enlarge)
  (function () { var m = /[?&]yt=(top|titles|gap|bottom)(&|$)/.exec(location.search); if (m) document.documentElement.classList.add('yt-' + m[1]); })();          // (where the cards' video strip goes: see the style)
  $$('.es-thumbs').forEach(function (v) { v.addEventListener('click', function (e) { if (e.target.tagName === 'IMG') e.stopPropagation(); }, true); });

  // ------------------------------------------------------------ the About page: the entry to Experience
  // The passport and the phones are strips of eight pictures, from at rest to pointed at, each in a window one
  // picture wide. While the entry is pointed at they go forwards a picture at a time, and back when it is not: from
  // wherever they are, so that crossing it quickly, or leaving half-way, never shows half a picture.

  $$('.es-door .duo').forEach(function (duo) {
    var door = duo.closest('.es-door'), strips = $$('img', duo), f = 0, want = 0, timer = 0, N = 8;
    function show() { strips.forEach(function (im) { im.style.transform = 'translateX(' + (-f * im.parentNode.offsetWidth) + 'px)'; }); }
    function go(to) {
      want = to; if (timer || still) return;
      timer = setInterval(function () { if (f === want) { clearInterval(timer); timer = 0; return; } f += want > f ? 1 : -1; show(); }, 55);
    }
    ['pointerenter', 'focus'].forEach(function (e) { door.addEventListener(e, function () { go(N - 1); }); });
    ['pointerleave', 'blur'].forEach(function (e) { door.addEventListener(e, function () { go(0); }); });
  });

  // ------------------------------------------------------------ the About page: the seal of the award

  // its edge: a circle with a wave in it
  $$('[data-scallop]').forEach(function (n) {
    var k = +n.getAttribute('data-scallop'), pts = [];
    for (var a = 0; a < 360; a += 1.5) { var th = a * Math.PI / 180, r = 48.4 + 1.6 * Math.cos(k * th); pts.push((50 + r * Math.cos(th)).toFixed(2) + '% ' + (50 + r * Math.sin(th)).toFixed(2) + '%'); }
    n.style.clipPath = 'polygon(' + pts.join(',') + ')';
  });
  // its foil: the light on it moves as the pointer crosses the page
  (function () {
    var seal = $('.aseal'); if (!seal || still) return;
    var want = null;
    window.addEventListener('pointermove', function (e) {
      if (want === null) requestAnimationFrame(function () { seal.style.setProperty('--mx', want.toFixed(3)); want = null; });
      want = .18 + e.clientX / window.innerWidth;
    }, { passive: true });
  })();
})();

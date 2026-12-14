// /about/five/work/experience/ (the page as written again on 2026-12-08): the two figures that are its own.
// The rest (the pen's marks, the notes in the margin, the inpainting figure) is work.js, shared with the About page.
//   figure 1   the generated documents, as a row to go through: the one in the middle large, its neighbours smaller
//              at its sides. Drag the row, click a neighbour, use the arrows, the dots or the arrow keys. A switch
//              lays over the one in the middle the boxes the generator knows (media/about/five/visas/gt.json), and
//              pointing at a box says what the field is and what is printed in it
//   figure 3   four seabeds, and over each the map of where a network looked (a picture with transparency, made by
//              about-preview/work-page/cefriel/heat.py): shown when the figure comes into view, and by the switch
// Without this script the first figure shows one document and the third the photos alone.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function seen(node, fn, part) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: part || .35 });
    io.observe(node);
  }

  // ------------------------------------------------------------ figure 1: the documents

  (function () {
    var fig = $('#fig-pass'); if (!fig) return;
    var base = fig.getAttribute('data-base'), stage = $('.pf__stage', fig), dots = $('.pf__dots', fig), say = $('.pf__say', fig), sw = $('.pf__labels', fig);
    var N = 5, cards = [], pos = 0, to = 0, raf = 0, drag = null, labels = false, gt = null;
    var NAMES = { photo: 'photo', document_number: 'visa no.', geographic_validity: 'valid for', date_of_expiry: 'until', date_of_entry: 'from', duration_of_stay: 'duration of stay',
      passport_number: 'passport no.', visa_type: 'type of visa', number_of_entries: 'entries', issuing_authority: 'issued in', date_of_issue: 'issued on', full_name: 'name', remarks_0: 'remarks', mrz: 'machine-readable zone', document_number_upright: 'visa no., upright', qr: '2D barcode' };
    var REST = say.innerHTML;
    stage.innerHTML = '';
    for (var i = 0; i < N; i++) (function (i) {
      var c = document.createElement('div'), im = document.createElement('i'), svg = document.createElementNS(NS, 'svg');          // (not an img: the theme opens every picture of a post large when it is clicked)
      c.className = 'pf__card'; im.style.backgroundImage = 'url("' + base + 'h' + i + '.webp")';          // (h: exposed again, visas/grade.py; s0..s4 are the same pictures as they first were, g0..g4 a grade with more contrast)
      svg.setAttribute('viewBox', '0 0 1 1'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
      c.appendChild(im); c.appendChild(svg); stage.appendChild(c);
      // the boxes lie on the picture, not on the card: a picture is a little taller or shorter than the card (100:136)
      // and is shown whole inside it, so the layer of boxes takes the picture's own place in the card (before
      // 2026-12-11 it took the whole card, and the boxes low on a visa fell off their text: "i visti hanno alcune
      // annotazioni (box) da dover sistemare")
      var probe = new Image();
      probe.onload = function () {
        var a = probe.naturalHeight / probe.naturalWidth, A = 136 / 100, s = svg.style;
        if (a < A) { s.left = '0'; s.width = '100%'; s.height = (100 * a / A).toFixed(3) + '%'; s.top = (50 * (1 - a / A)).toFixed(3) + '%'; }
        else { s.top = '0'; s.height = '100%'; s.width = (100 * A / a).toFixed(3) + '%'; s.left = (50 * (1 - A / a)).toFixed(3) + '%'; }
        s.right = s.bottom = 'auto';
      };
      probe.src = base + 'h' + i + '.webp';
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Document ' + (i + 1) + ' of ' + N);
      b.addEventListener('click', function () { go(near(i)); });
      dots.appendChild(b);
      cards.push({ node: c, svg: svg, dot: b });
    })(i);

    function wrap(d) { d = ((d % N) + N) % N; return d >= N / 2 ? d - N : d; }          // (the row is a ring: the way round that is shorter)
    function near(i) { return Math.round(pos) + wrap(i - pos); }
    // how far from the middle a neighbour stands: far enough to be seen beside the one in the middle, and never so
    // far that the figure's edge would cut it
    function gap() { var w = stage.clientWidth, cw = stage.clientHeight * .88 * 100 / 136; return Math.max(24, Math.min(w * .3, 290, w / 2 - cw * .35 - 8)); }
    function draw() {
      var step = gap(), mid = ((Math.round(pos) % N) + N) % N;
      cards.forEach(function (c, i) {
        var d = wrap(i - pos), a = Math.abs(d), s = d < 0 ? -1 : 1;
        // every document is solid: one is seen or it is not, never seen through (her note, 2026-12-09: the two
        // beyond the neighbours were at less than half, ghosts at the figure's edges). A document beyond a
        // neighbour stands where that neighbour stands, smaller and turned the same way, so it is wholly behind
        // it; when the row moves the neighbour slides off it and it is there. The row is a ring: where a
        // document passes from one end to the other it is behind a neighbour at both, and is not seen to jump
        var x = s * step * Math.min(a, 1), k = 1 - .3 * Math.min(a, 1) - .14 * clamp(a - 1, 0, 1);
        c.node.style.transform = 'translate(-50%, -50%) translateX(' + x.toFixed(1) + 'px) scale(' + k.toFixed(4) + ') rotate(' + (s * 1.6 * Math.min(a, 1)).toFixed(2) + 'deg)';
        c.node.style.zIndex = String(28 - Math.round(a * 10));          // (the nearer the middle, the further in front: two on one side are never level; and all under the arrows)
        c.node.style.filter = a > .01 ? 'brightness(' + (1 - .07 * Math.min(a, 1)).toFixed(3) + ')' : '';
        c.node.classList.toggle('is-mid', i === mid && Math.abs(pos - to) < .04);
        c.dot.setAttribute('aria-current', String(i === mid));
      });
    }
    function tick() {
      raf = 0;
      if (drag && drag.moved) return draw();
      var d = to - pos;
      if (Math.abs(d) < .002 || still) { pos = to; return draw(); }
      pos += d * .16; draw(); raf = requestAnimationFrame(tick);
    }
    function go(t) { to = t; if (labels) say.innerHTML = REST_ON; if (!raf) raf = requestAnimationFrame(tick); }

    $$('.pf__go', fig).forEach(function (b) { b.addEventListener('click', function () { go(Math.round(to) + (+b.getAttribute('data-dir'))); }); });
    fig.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(to) + d); } });

    // the row follows the finger; let go, and it settles on the nearest (a quick flick goes one further)
    stage.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = { id: e.pointerId, x: e.clientX, pos: pos, moved: false, t: performance.now(), card: e.target.closest ? e.target.closest('.pf__card') : null };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) { drag.moved = true; stage.setPointerCapture(e.pointerId); stage.classList.add('is-drag'); }
      pos = drag.pos - dx / gap();
      if (!raf) raf = requestAnimationFrame(tick);
    });
    function drop(e) {
      if (!drag || drag.id !== e.pointerId) return;
      var g = drag; drag = null; stage.classList.remove('is-drag');
      if (!g.moved) {          // (a click: on a neighbour, it comes to the middle)
        if (g.card) { var i = cards.map(function (c) { return c.node; }).indexOf(g.card); if (i >= 0 && Math.abs(wrap(i - pos)) > .5) go(near(i)); }
        return;
      }
      var dx = e.clientX - g.x, fast = performance.now() - g.t < 260 && Math.abs(dx) > 30, t = Math.round(pos);
      if (fast && t === Math.round(g.pos)) t += dx < 0 ? 1 : -1;
      go(t);
    }
    stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
    window.addEventListener('resize', draw);

    // what the generator knows of each document: a box on every field, and what is printed in it
    var REST_ON = '<b>Every field</b> on each, known to the pixel before it is rendered. Point at one.';
    function boxes() {
      cards.forEach(function (c, i) {
        (gt['f' + i] || []).forEach(function (q) {
          var px = .0022, py = .0016, r = document.createElementNS(NS, 'rect');          // (the boxes are exact: fitted to the ink by about-preview/work-page/visas/tighten.py and refit.py; drawn a hair outside it, so that their line does not run over the letters)
          r.setAttribute('x', q[1] - px); r.setAttribute('y', q[2] - py); r.setAttribute('width', q[3] + 2 * px); r.setAttribute('height', q[4] + 2 * py); r.setAttribute('rx', .002); r.setAttribute('ry', .0015);
          c.svg.appendChild(r);
          var name = NAMES[q[0]] || q[0].replace(/_/g, ' '), text = q[0] === 'photo' ? 'a face, placed' : q[0] === 'qr' ? 'a code, placed' : q[5];
          function on() { var b = document.createElement('b'), s = document.createElement('span'); b.textContent = name; s.textContent = text; say.innerHTML = ''; say.appendChild(b); say.appendChild(s); say.classList.add('is-field'); }
          r.addEventListener('pointerenter', on); r.addEventListener('pointerdown', on);
          r.addEventListener('pointerleave', function () { say.innerHTML = REST_ON; say.classList.remove('is-field'); });
        });
      });
    }
    sw.addEventListener('click', function () {
      labels = !labels; sw.setAttribute('aria-pressed', String(labels)); fig.classList.toggle('is-labels', labels);
      say.classList.remove('is-field'); say.innerHTML = labels ? REST_ON : REST;
      if (labels && !gt) { gt = {}; fetch(fig.getAttribute('data-gt')).then(function (r) { return r.json(); }).then(function (j) { gt = j; boxes(); }).catch(function () {}); }
    });

    fig.classList.add('is-live'); draw();
  })();

  // ------------------------------------------------------------ figure 5: where the network looks
  // (2026-12-12, "attivale solo al click (che deve essere disattivato di default)": the maps come only with the switch,
  // or a click on a photo, and go with it)

  (function () {
    var fig = $('#fig-seabed'); if (!fig) return;
    var root = $('.sb', fig), sw = $('.sb__sw', fig);
    function set(on) { root.classList.toggle('is-heat', on); sw.setAttribute('aria-pressed', String(on)); }
    sw.addEventListener('click', function () { set(!root.classList.contains('is-heat')); });
    $$('.sb__pic', fig).forEach(function (p) { p.addEventListener('click', function () { set(!root.classList.contains('is-heat')); }); });
    fig.classList.add('is-live');
  })();
})();

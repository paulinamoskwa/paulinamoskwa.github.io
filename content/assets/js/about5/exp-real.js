// /about/five/work/experience/: its two figures of photographed things (2026-12-08).
// The pictures are renders made to look photographed (about-preview/work-page/real/: Blender for the things and the
// light of a real room, then a simulated phone camera). What is drawn over them here is never measured on a picture:
// every box is four points of the thing itself (of the glass, of the label's paper), carried through the same
// camera as the picture, and comes with it (labels.json, desk5.json).
//   the labels (#fig-labels)   what Smart Label Capture reads, as labels lying on the page by themselves, as they are
//                              after use (peeled off, scratched, a corner torn): two labels of fresh food sold by
//                              weight, the label of the box of an iPhone, two shelf tickets and an electronic
//                              shelf label. Reading
//                              is shown at once: every field boxed, each in the colour of what it is (nothing
//                              is read little by little). Pointing at a picture lists what
//                              is read from it (and outlines every line of text and barcode found on it), and
//                              pointing at a field, on the picture or in the list, shows which is which. On the
//                              page nothing is read until the switch over the figure is on ("Scan(d) it")
//   the licences (#fig-phones) five phones lying close together on a table, photographed together as someone
//                              sitting at it sees them, not in one line, each with a driving licence laid out
//                              as a real app lays it out (invented states; what it says is about her). One
//                              photograph for a wide page and one for a narrow one, where they lie as three
//                              and two (desk5-wide.webp, desk5-narrow.webp, desk5.json), and the same
//                              photograph in parts: each phone cut out of it and each phone's shadow on the
//                              table (desk5-<wide|narrow>-<id>.webp and ...-<id>-s.webp, desk5-cuts.json,
//                              desk5-shadows.json), from which the figure is drawn once they are there. A
//                              phone clicked comes to the front by itself and stands up straight, and its
//                              shadow leaves the table with it: a click changes nothing but where the phone
//                              is and how dark two shadows are. Nothing is read until the switch over the
//                              figure is on ("Scan(d) it"): then every field of every phone is boxed, at
//                              once, each box closed on the ink of what it holds; pointing at a field, or at
//                              its name under the picture, shows where it is on all five. (Before:
//                              about-preview/work-page/exp-real.v14.js, where the fields were read by a line
//                              going down each screen and a phone clicked was only made larger; .v12.js,
//                              where a click moved the whole photograph; .v10.js, phones on stands)
// Without this script each figure shows its pictures alone.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(name, attrs, parent) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function seen(node, fn, part) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: part || 0 });
    io.observe(node);
  }
  function pts(q) { return q.map(function (p) { return p[0].toFixed(4) + ',' + p[1].toFixed(4); }).join(' '); }
  // a quad made a little larger about its middle (by so much of the picture's width and height)
  function grown(q, gx, gy) {
    var cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    var w = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), 1e-4), h = Math.max(Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), 1e-4);
    return q.map(function (p) { return [cx + (p[0] - cx) * (1 + 2 * gx / w), cy + (p[1] - cy) * (1 + 2 * gy / h)]; });
  }

  // ------------------------------------------------------------ the labels

  // (the page has one such figure; the page of options beside it, /about/five/work/experience/options/, has several,
  // each with its own folder of pictures)
  $$('#fig-labels, .es-fig--labels').forEach(function (fig) {
    var root = $('.sh', fig), view = $('.sh__view', fig), out = $('.sh__out', fig), title = $('.sh__name', fig);
    var base = fig.getAttribute('data-base'), ver = '?v=' + fig.getAttribute('data-v');
    var MAXPX = 3.6;          // the most pixels to a millimetre
    // what a field is called, in the product's own words, which family it is of (its colour), and in what order they are listed
    var FIELDS = { model: ['Model', 'name'], code: ['Barcode', 'code'], imei1: ['IMEI 1', 'code'], imei2: ['IMEI 2', 'code'], serial: ['Serial number', 'code'], part: ['Part number', 'code'], eid: ['EID', 'code'],
      weight: ['Weight', 'weight'], unit: ['Unit price', 'price'], price: ['Total price', 'price'], packed: ['Packing date', 'date'], date: ['Expiry date', 'date'] };
    var ORDER = ['model', 'code', 'imei1', 'imei2', 'serial', 'part', 'eid', 'weight', 'unit', 'price', 'packed', 'date'];
    // the list under the picture names at most four of a label's fields, the ones that matter most (her note of
    // 2026-12-11: "non voglio che hovering su immagini diverse produca didascalie di lunghezza diversa, non tutto e'
    // necessario"); every field stays boxed on the picture
    var LISTED = ['model', 'code', 'weight', 'price', 'date', 'imei1', 'serial', 'unit', 'packed', 'imei2', 'part', 'eid'], MAXLIST = 4;
    var data = null, things = [], chosen = null, timers = [];
    // nothing is read until the switch over the figure is on ("Scan(d) it": her note, 2026-12-09, "un pulsante come nei
    // passaporti, che lo posso disattivare, stessa cosa per i labels"). A figure without the switch reads when it is seen
    // The switch is on when the page opens (her note of 2026-12-12: "ti avevo anche chiesto di enable i 'scan(d) it'
    // di default all'apertura del sito"): its state is the one written in the page
    var sw = $('.sh__sw', fig), on = !sw || sw.getAttribute('aria-pressed') === 'true';
    if (sw) {
      root.classList.add('has-sw'); root.classList.toggle('is-scan', on);
      sw.addEventListener('click', function () {
        on = !on; sw.setAttribute('aria-pressed', String(on)); root.classList.toggle('is-scan', on);
        if (on) return run();
        timers.forEach(clearTimeout); timers = []; hl(''); chosen = null;
        things.forEach(function (t) { t.n.classList.remove('is-read', 'is-on'); });
        title.innerHTML = ''; out.innerHTML = '';
      });
    }

    fetch(base + 'labels.json' + ver).then(function (r) { return r.json(); }).then(function (d) {
      data = d;
      d.order.forEach(function (id, z) {
        var g = d.things[id], n = document.createElement('div'), pic = document.createElement('i'), svg = el('svg', { viewBox: '0 0 1 1', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), hit = document.createElement('button');
        n.className = 'st'; n.style.zIndex = String(z + 1); pic.className = 'st__pic'; hit.className = 'st__hit'; hit.type = 'button';          // (the picture is not an img: the theme opens every picture of a post large when it is clicked)
        var xs = g.body.map(function (p) { return p[0]; }), ys = g.body.map(function (p) { return p[1]; }), c = g.canvas_mm;
        var b = [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs) - Math.min.apply(0, xs), Math.max.apply(0, ys) - Math.min.apply(0, ys)];
        var t = { id: id, g: g, n: n, pic: pic, poly: {}, fields: g.lines.filter(function (l) { return l.k; }), box: { x: b[0] * c[0], y: b[1] * c[1], w: b[2] * c[0], h: b[3] * c[1] } };          // (the label in its picture: millimetres)
        g.lines.forEach(function (l) {
          var p = el('polygon', { points: pts(grown(l.quad, l.code ? .004 : .003, l.code ? .005 : .004)), 'class': 'ln' + (l.k ? ' is-field f-' + FIELDS[l.k][1] : '') }, svg);
          if (l.k) { p.setAttribute('data-k', l.k); t.poly[l.k] = p; }
        });
        hit.setAttribute('aria-label', g.kind + ', ' + g.name + ': what is read from it');
        hit.style.cssText = 'left:' + (b[0] * 100) + '%;top:' + (b[1] * 100) + '%;width:' + (b[2] * 100) + '%;height:' + (b[3] * 100) + '%';
        n.appendChild(pic); n.appendChild(svg); n.appendChild(hit); view.appendChild(n);
        hit.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') choose(t); });
        hit.addEventListener('focus', function () { choose(t); });
        hit.addEventListener('click', function () { choose(t); });
        svg.addEventListener('pointerover', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (k) { choose(t); hl(k); } });
        svg.addEventListener('pointerout', function () { hl(''); });
        svg.addEventListener('click', function () { choose(t); });
        things.push(t);
      });
      place(); hold(); window.addEventListener('resize', function () { place(); hold(); });
      // the pictures are asked for at once; the still one stays until they are all there
      var left = things.length, was = $('.sh__still', view);
      things.forEach(function (t) {
        var im = new Image();
        im.onload = im.onerror = function () { t.pic.style.backgroundImage = 'url("' + im.src + '")'; if (!--left) { if (was) view.removeChild(was); fig.classList.add('is-live'); if (on) seen(view, run, .3); } };
        im.src = base + t.id + '.webp' + ver;
      });
    }).catch(function () {});

    // the labels at one scale, each where the lay-out for this width of page puts its middle, turned as it lies there
    // (finish.py does the same sum for the still picture)
    function place() {
      var W = view.clientWidth, lay = data.layouts[W >= 900 ? 'wide' : W >= 560 ? 'mid' : 'narrow'], k = Math.min(W / lay.size[0], MAXPX), x0 = (W / k - lay.size[0]) / 2;
      things.forEach(function (t) {
        var c = t.g.canvas_mm, a = lay.at[t.id], mx = t.box.x + t.box.w / 2, my = t.box.y + t.box.h / 2;          // its middle in its picture
        t.cx = x0 + a[0]; t.cy = a[1]; t.tall = lay.size[1] > lay.size[0];
        t.n.style.width = (c[0] * k).toFixed(1) + 'px'; t.n.style.height = (c[1] * k).toFixed(1) + 'px';
        t.n.style.left = ((x0 + a[0] - mx) * k).toFixed(1) + 'px'; t.n.style.top = ((a[1] - my) * k).toFixed(1) + 'px';
        t.n.style.transformOrigin = (mx / c[0] * 100).toFixed(2) + '% ' + (my / c[1] * 100).toFixed(2) + '%';
        t.n.style.setProperty('--rot', (-a[2]) + 'deg');
      });
      view.style.height = (lay.size[1] * k).toFixed(1) + 'px';
    }

    // Read: every field of every label is boxed, at once, and the first label's are listed. Nothing is shown being
    // read little by little: a frame is read whole, in one go (her note, 2026-12-09, on a line that went down each
    // label and boxed its fields as it passed: "non mi piace il processo di scan, non e' cosi che vengono lette le
    // cose, non gradualmente"; before that the lines of text were outlined first and the fields coloured after)
    function later(fn, ms) { timers.push(setTimeout(fn, still ? 0 : ms)); }
    function run() {
      timers.forEach(clearTimeout); timers = [];
      var order = things.slice().sort(function (a, b) { return a.tall ? a.cy - b.cy || a.cx - b.cx : a.cx - b.cx || a.cy - b.cy; });          // in the order they lie: from the left, or down a narrow page
      order.forEach(function (t) { t.n.classList.add('is-read'); });
      if (!chosen && order.length) choose(order[0]);
    }

    // one of them, and what is read from it
    function shown(t, l) {
      var s = l.text, shelf = t.g.group === 'shelf';
      if (l.k === 'unit' || l.k === 'price') s = s.replace(/[€\s]/g, '');          // (a label may print the sign before the figure: what is kept is the figure)
      if (l.k === 'weight') return /[a-z]/i.test(s) ? s : s + ' kg';
      if (l.k === 'unit') return s + ' €/kg';
      if (l.k === 'price') return s + (shelf ? ' €/kg' : ' €');
      return s;
    }
    function fill(t) {
      title.innerHTML = '<b>' + t.g.kind + '</b>';
      out.innerHTML = '';
      t.fields.slice().sort(function (a, b) { return LISTED.indexOf(a.k) - LISTED.indexOf(b.k); }).slice(0, MAXLIST).sort(function (a, b) { return ORDER.indexOf(a.k) - ORDER.indexOf(b.k); }).forEach(function (l, i) {
        var li = document.createElement('li'), name = l.k === 'price' && t.g.group === 'shelf' ? 'Price' : l.k === 'code' && t.g.group === 'device' ? 'EAN' : FIELDS[l.k][0];
        li.className = 'f-' + FIELDS[l.k][1]; li.setAttribute('data-k', l.k); li.tabIndex = 0; li.style.setProperty('--i', i);
        li.innerHTML = '<i></i><small>' + name + '</small><b>' + shown(t, l) + '</b>';
        li.addEventListener('pointerenter', function () { hl(l.k); }); li.addEventListener('pointerleave', function () { hl(''); });
        li.addEventListener('focus', function () { hl(l.k); }); li.addEventListener('blur', function () { hl(''); });
        out.appendChild(li);
      });
    }
    function choose(t) {
      if (!on || chosen === t) return;
      chosen = t;
      things.forEach(function (o) { o.n.classList.toggle('is-on', o === t); });
      fill(t);
    }
    // the foot is as tall as the tallest of its lists, at this width, whether the switch is on or not: choosing
    // another label, or putting the switch on, never moves the page (her notes of 2026-12-11)
    function hold() {
      var foot = out.parentNode, most = 0;
      foot.style.minHeight = '';
      things.forEach(function (t) { fill(t); most = Math.max(most, foot.offsetHeight); });
      foot.style.minHeight = most + 'px';
      if (chosen) fill(chosen); else { title.innerHTML = ''; out.innerHTML = ''; }
    }
    // one field of it: on the picture and in the list
    function hl(k) {
      if (k) root.setAttribute('data-hl', k); else root.removeAttribute('data-hl');
      $$('li', out).forEach(function (li) { li.classList.toggle('is-hot', li.getAttribute('data-k') === k); });
      things.forEach(function (t) { for (var q in t.poly) t.poly[q].classList.toggle('is-hot', t === chosen && q === k); });
    }
  });

  // ------------------------------------------------------------ the licences

  // the projective map that takes four points to four others (a thing seen in perspective to the same thing seen
  // straight on), as the sixteen numbers of a CSS matrix3d
  function warp(src, dst) {
    var M = [], h = [], i, c, r, k, p, f, t;
    for (i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
      M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); M.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    }
    for (c = 0; c < 8; c++) {
      p = c; for (r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      t = M[c]; M[c] = M[p]; M[p] = t;
      for (r = c + 1; r < 8; r++) { f = M[r][c] / M[c][c]; for (k = c; k < 9; k++) M[r][k] -= f * M[c][k]; }
    }
    for (c = 7; c >= 0; c--) { f = M[c][8]; for (k = c + 1; k < 8; k++) f -= M[c][k] * h[k]; h[c] = f / M[c][c]; }
    return [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1];
  }

  (function () {
    var fig = $('#fig-phones'); if (!fig) return;
    var root = $('.lx', fig), row = $('.lx__row', fig), shot = $('.lx__shot', fig), chips = $$('.lx__out li', fig), sw = $('.lx__sw', fig);
    var base = fig.getAttribute('data-base'), ver = '?v=' + fig.getAttribute('data-v'), set = fig.getAttribute('data-set');          // (set: which pictures, as finish.py named them)
    var KEYS = ['title', 'photo', 'name', 'no', 'cls', 'iss', 'exp', 'addr'], FLAT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    var data = null, cuts = null, shadows = null, which = '', svg = null, phones = [], front = null, on = !!sw && sw.getAttribute('aria-pressed') === 'true',          /* (on when the page opens, as written in it) */
      sighted = false, calm = 0, armed = true, held = [0, 0];
    function json(name) { return fetch(base + name + '.json' + ver).then(function (r) { return r.json(); }); }

    Promise.all([json(set), json(set + '-cuts'), json(set + '-shadows')]).then(function (got) {
      data = got[0]; cuts = got[1]; shadows = got[2];
      svg = el('svg', { viewBox: '0 0 1 1', preserveAspectRatio: 'none', 'aria-hidden': 'true', 'class': 'lx__marks' }, row);
      row.addEventListener('click', function (e) {
        var hit = e.target.closest && (e.target.closest('.lx__lift') || e.target.closest('g'));
        var t = hit && phones.filter(function (p) { return p.n === hit || p.g === hit; })[0];
        forward(t && t !== front ? t : null);          // (the one in front, clicked again, goes back: so it does at a click beside the phones)
      });
      document.addEventListener('pointerdown', function (e) { if (front && !row.contains(e.target) && !(sw && sw.contains(e.target))) forward(null); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && front) forward(null); });
      // a field pointed at is shown on all five. Only a pointer that has moved points: when a phone has just been
      // clicked, what comes to lie under the still pointer is not pointed at (it lit up, and that read as a flicker)
      row.addEventListener('pointerdown', function (e) { held = [e.clientX, e.clientY]; });
      row.addEventListener('pointermove', function (e) { if (!armed && Math.hypot(e.clientX - held[0], e.clientY - held[1]) > 4 && !root.classList.contains('is-moving')) { armed = true; var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (k) hl(k); } });
      row.addEventListener('pointerover', function (e) { var k = armed && !root.classList.contains('is-moving') && e.target.getAttribute && e.target.getAttribute('data-k'); if (k) hl(k); });
      row.addEventListener('pointerout', function () { hl(''); });
      if (sw) sw.addEventListener('click', function () { on = !on; sw.setAttribute('aria-pressed', String(on)); read(); });
      lay(); window.addEventListener('resize', function () { lay(); phones.forEach(function (t) { if (t.ok) place(t); }); });
      fig.classList.add('is-live');
      // (the parts are asked for as soon as the page is at rest, not when the figure comes in sight: the figure is drawn
      // from them before anyone is looking at it)
      (window.requestIdleCallback || function (fn) { return setTimeout(fn, 300); })(function () { sighted = true; lifts(); });
    }).catch(function () {});

    // what is drawn on one phone: where it can be clicked, and a box for each field
    function marks(into, ph) {
      var g = el('g', {}, into);
      el('polygon', { points: pts(ph.body), 'class': 'ph' }, g);
      KEYS.forEach(function (k) {
        var q = ph.fields[k]; if (!q) return;
        el('polygon', { points: pts(grown(q, k === 'photo' ? .0008 : .0014, k === 'photo' ? .0012 : .0022)), 'class': 'fd fd-' + k, 'data-k': k }, g);          // (a box comes closed on the ink of what it holds, real/tight.py: only a hair is added, so that the line does not touch the letters)
      });
      return g;
    }
    // the photograph for this width of page (the five side by side, or the same five as three and two), and what is drawn on it
    function lay() {
      var want = row.clientWidth < 620 && data.narrow ? 'narrow' : 'wide';
      if (want === which) return;
      phones.forEach(function (t) { clearTimeout(t.s); if (t.n) { row.removeChild(t.n); row.removeChild(t.sh); } });
      which = want; front = null; row.classList.remove('is-cut');
      var g = data[which];
      row.style.aspectRatio = g.size[0] + ' / ' + g.size[1];
      shot.style.backgroundImage = 'url("' + base + set + '-' + which + '.webp' + ver + '")';
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      phones = Object.keys(g.phones).sort(function (a, b) { var p = g.phones[a].body, q = g.phones[b].body; return (p[0][1] > .45) - (q[0][1] > .45) || p[0][0] - q[0][0]; }).map(function (id) {          // (in rows, each from the left)
        return { id: id, ph: g.phones[id], box: cuts[which][id], g: marks(svg, g.phones[id]) };
      });
      read();
      if (sighted) lifts();
    }
    // The photograph comes in parts too (finish.py cuts, shadows): each phone cut out of it (desk5-<wide|narrow>-<id>.webp,
    // the photograph's own pixels inside the phone's outline) and the shadow each casts on the table (...-<id>-s.webp).
    // Once the figure is in sight they are asked for, and when all are there the figure is drawn from them in place
    // of the photograph whole: the same picture, in which a phone can now leave the table, and its shadow with it.
    // Nothing is shown or hidden at a click, then: a phone already painted moves, and its shadow fades (her notes,
    // three times: "c'e' un po' di flickering", "sono comunque molto flickering", and then, of the shadow that stayed
    // on the table under a phone that had come forward, "devi sistemare le ombre quando clicco i telefoni". Before, a
    // cut-out was shown over the photograph at the click and hidden when it was back, the weight of its lines changed
    // on the way, and it was painted again when it arrived)
    function lifts() {
      var name = which;
      function got(src) { var im = new Image(); im.src = src; return (im.decode ? im.decode() : new Promise(function (ok, no) { im.onload = ok; im.onerror = no; })).then(function () { return im; }); }
      Promise.all(phones.filter(function (t) { return !t.n; }).map(function (t) {
        var b = t.box, c = shadows[name][t.id], n = t.n = document.createElement('div'), pic = document.createElement('i'), cast = document.createElement('i'), sh = t.sh = document.createElement('i');
        var over = el('svg', { viewBox: b[0] + ' ' + b[1] + ' ' + (b[2] - b[0]) + ' ' + (b[3] - b[1]), preserveAspectRatio: 'none', 'aria-hidden': 'true' });
        n.className = 'lx__lift'; pic.className = 'lx__pic'; cast.className = 'lx__cast'; sh.className = 'lx__sh';
        sh.style.cssText = 'left:' + (c[0] * 100).toFixed(4) + '%;top:' + (c[1] * 100).toFixed(4) + '%;width:' + ((c[2] - c[0]) * 100).toFixed(4) + '%;height:' + ((c[3] - c[1]) * 100).toFixed(4) + '%';
        t.up = marks(over, t.ph);
        n.appendChild(cast); n.appendChild(pic); n.appendChild(over); row.appendChild(sh); row.appendChild(n);
        var file = base + set + '-' + name + '-' + t.id;
        return Promise.all([got(file + '.webp' + ver), got(file + '-s.webp' + ver)]).then(function (ims) {
          pic.style.backgroundImage = cast.style.backgroundImage = 'url("' + ims[0].src + '")'; sh.style.backgroundImage = 'url("' + ims[1].src + '")';
          t.wide = ims[0].naturalWidth; return t;
        });
      })).then(function (list) {          // (all together, in one go)
        if (which !== name) return;
        list.forEach(function (t) { place(t); t.ok = true; t.n.classList.add('is-there'); t.sh.classList.add('is-there'); t.g.classList.add('is-under'); });          // (a phone's boxes are drawn on its cut-out from now on)
        row.classList.add('is-cut');
        read(); if (front) forward(front);
      }).catch(function () {});
    }
    // Read, while the switch is on: every field of every phone is boxed, and the values are under the picture. All at
    // once: a frame is read whole, in one go, and nothing is shown being read little by little (her note,
    // 2026-12-09, on a line that went down each screen and boxed the fields as it passed: "non mi piace il processo
    // di scan, non e' cosi che vengono lette le cose, non gradualmente"). Off, and nothing is drawn on the phones
    function read() {
      root.classList.toggle('is-scanned', on);
      phones.forEach(function (t) { [t.g, t.up].forEach(function (g) { if (g) g.classList.toggle('is-read', on); }); });
      chips.forEach(function (c) { c.classList.toggle('is-on', on); });
      if (!on) hl('');
    }
    // A phone clicked comes to the front by itself, and stands up straight: its cut-out, which lies on the table in
    // perspective as its phone does, is drawn as the phone seen from straight in front (a projective map: its four
    // corners to the corners of an upright rectangle of the phone's own proportions), as high as the figure, over
    // its own place as far as the figure's sides allow, and its shadow leaves the table. The others stay as they are
    // behind it. A second click, or one elsewhere, puts it back. (Her notes: "voglio solo lo zoom del telefono cliccandolo, tipo metterlo in prima
    // fila e il resto dietro", then "vorrei che si raddrizzassero quando li clicco": before, it was only turned
    // until its top edge was level, and still lay back.)
    // The cut-out is laid out larger than it lies (k times: a quarter more than it is in front, and no more than
    // its picture has pixels for this screen) and drawn that much smaller where it lies: so the browser paints it
    // once, with every pixel the picture has for it, and from then on only moves that painting. In front it is as
    // sharp as the photograph allows, without being painted again when it gets there
    function place(t) {
      var W = row.clientWidth, H = row.clientHeight, b = t.box, ex = b[0] * W, ey = b[1] * H;
      var P = t.ph.body.map(function (p) { return [p[0] * W, p[1] * H]; }), cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4;
      var h = Math.min(H * .97, (W - 16) / t.ph.ratio), w = h * t.ph.ratio, Y = H / 2, X = Math.max(8 + w / 2, Math.min(W - 8 - w / 2, cx));          // as high as the figure, over its own place, inside the figure
      var to = [[X - w / 2, Y - h / 2], [X + w / 2, Y - h / 2], [X + w / 2, Y + h / 2], [X - w / 2, Y + h / 2]];
      var area = function (q) { return Math.abs((q[0][0] * q[1][1] - q[1][0] * q[0][1]) + (q[1][0] * q[2][1] - q[2][0] * q[1][1]) + (q[2][0] * q[3][1] - q[3][0] * q[2][1]) + (q[3][0] * q[0][1] - q[0][0] * q[3][1])) / 2; };
      t.m = warp(P.map(function (p) { return [p[0] - ex, p[1] - ey]; }), to.map(function (p) { return [p[0] - ex, p[1] - ey]; }));          // (from the cut-out's own corner)
      var z = Math.sqrt(area(to) / area(P)), lies = (b[2] - b[0]) * W * (window.devicePixelRatio || 1);          // how much larger it is in front, and how many of the screen's pixels it lies across
      t.k = Math.max(1, Math.min(z * 1.25, (t.wide || lies * z) / lies));
      t.n.setAttribute('data-z', z.toFixed(3));
      quiet(t.n, function () {
        t.n.style.left = (b[0] * 100).toFixed(4) + '%'; t.n.style.top = (b[1] * 100).toFixed(4) + '%';
        t.n.style.width = ((b[2] - b[0]) * t.k * 100).toFixed(4) + '%'; t.n.style.height = ((b[3] - b[1]) * t.k * 100).toFixed(4) + '%';
        t.n.style.setProperty('--k', t.k.toFixed(4));
        t.n.style.transform = shape(t, front === t);
      });
    }
    function shape(t, up) { return 'matrix3d(' + (up ? t.m.map(function (v) { return +v.toFixed(8); }) : FLAT).join(',') + ') scale(' + (1 / t.k).toFixed(6) + ')'; }
    function quiet(n, fn) { n.classList.add('is-still'); fn(); void n.offsetWidth; n.classList.remove('is-still'); }          // (a change that is not to be seen happening)
    // (while a phone moves the pointer points at nothing: a field passing under it would light up on all five, and go out again)
    function moving() { clearTimeout(calm); armed = false; hl(''); root.classList.add('is-moving'); calm = setTimeout(function () { root.classList.remove('is-moving'); }, still ? 0 : 680); }
    function back(t) {
      clearTimeout(t.s); if (!t.ok) return;
      t.n.classList.remove('is-front'); t.n.classList.add('is-back'); t.sh.classList.remove('is-up');          // (over the others until it lies again)
      t.n.style.transform = shape(t, false);
      t.s = setTimeout(function () { t.n.classList.remove('is-back'); }, still ? 0 : 640);
    }
    function forward(t) {
      moving();
      if (front && front !== t) back(front);
      front = t;
      if (!t || !t.ok) return;          // (a cut-out that is not there yet comes forward when it is)
      clearTimeout(t.s);
      t.n.classList.remove('is-back'); t.n.classList.add('is-front'); t.sh.classList.add('is-up');
      t.n.style.transform = shape(t, true);
    }
    // one field, wherever each layout puts it
    function hl(k) { if (k && on) root.setAttribute('data-hl', k); else root.removeAttribute('data-hl'); chips.forEach(function (c) { c.classList.toggle('is-hot', on && c.getAttribute('data-k') === k); }); }
    chips.forEach(function (c) {
      var k = c.getAttribute('data-k');
      c.addEventListener('pointerenter', function () { hl(k); }); c.addEventListener('pointerleave', function () { hl(''); });
      c.addEventListener('focus', function () { hl(k); }); c.addEventListener('blur', function () { hl(''); });
      c.addEventListener('click', function () { hl(root.getAttribute('data-hl') === k && matchMedia('(hover: none)').matches ? '' : k); });          // (a finger has no pointing: a tap holds the field, a second lets it go)
    });
  })();
})();

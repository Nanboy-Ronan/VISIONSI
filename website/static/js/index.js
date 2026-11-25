(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var D = window.VISIONSI_DEMO || {};

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  // ---------------------------------------------------------------- drift chart (hero)
  var LINE_STYLE = {
    'GEPA': { color: '--c-gepa', dash: '' },
    'GEPA + VisionSI': { color: '--accent', dash: '' },
    'Hyperagents': { color: '--c-hyper', dash: '5 4' },
    'Hyperagents + VisionSI': { color: '--accent', dash: '5 4' }
  };
  var hostFilter = 'all', hidden = {};

  function drawChart(svgId, key) {
    var svg = document.getElementById(svgId); if (!svg || !D.curves) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = 460, H = 250, L = 38, R = 64, T = 12, B = 30;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var xs = D.curves.epochs, lines = D.curves.lines;
    var vis = lines.filter(function (l) { return (hostFilter === 'all' || l.name.indexOf(hostFilter) === 0) && !hidden[l.name]; });
    var all = [0]; lines.forEach(function (l) { all = all.concat(l[key]); });
    var lo = Math.floor(Math.min.apply(null, all) / 4) * 4, hi = Math.ceil(Math.max.apply(null, all) / 4) * 4;
    var X = function (v) { return L + (v / 10) * (W - L - R); };
    var Y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
    var muted = css('--ink-muted'), line = css('--line');
    if (lo < 0) el('rect', { x: L, y: Y(0), width: W - L - R, height: Y(lo) - Y(0), fill: css('--neg-band') }, svg);
    for (var g = lo; g <= hi; g += 4) {
      el('line', { x1: L, x2: W - R, y1: Y(g), y2: Y(g), stroke: g === 0 ? muted : line, 'stroke-width': g === 0 ? 1 : 0.7, 'stroke-dasharray': g === 0 ? '3 3' : '' }, svg);
      var t = el('text', { x: L - 6, y: Y(g) + 4, 'text-anchor': 'end', 'font-size': 11, fill: muted }, svg); t.textContent = (g > 0 ? '+' : '') + g;
    }
    for (var e = 0; e <= 10; e += 2) { var tx = el('text', { x: X(e), y: H - 10, 'text-anchor': 'middle', 'font-size': 11, fill: muted }, svg); tx.textContent = e; }
    var lab = el('text', { x: (L + W - R) / 2, y: H - 0, 'text-anchor': 'middle', 'font-size': 10, fill: muted }, svg); lab.textContent = 'epoch';
    var ends = [];
    vis.forEach(function (l) {
      var st = LINE_STYLE[l.name], c = css(st.color);
      var d = l[key].map(function (v, i) { return (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
      var p = el('path', { d: d, fill: 'none', stroke: c, 'stroke-width': l.ours ? 2.6 : 2, 'stroke-dasharray': st.dash, 'stroke-linejoin': 'round', class: 'curve' }, svg);
      var len = p.getTotalLength ? p.getTotalLength() : 0;
      if (len && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        p.style.strokeDasharray = st.dash || (len + ' ' + len); if (!st.dash) { p.style.strokeDashoffset = len; requestAnimationFrame(function () { p.style.transition = 'stroke-dashoffset 1.1s ease'; p.style.strokeDashoffset = 0; }); }
      }
      var v = l[key][l[key].length - 1];
      el('circle', { cx: X(10), cy: Y(v), r: 3.2, fill: c }, svg);
      ends.push({ y: Y(v), v: v, c: c });
    });
    ends.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13;
    ends.forEach(function (o) { var t = el('text', { x: X(10) + 8, y: o.y + 4, 'font-size': 12, 'font-weight': 700, fill: o.c }, svg); t.textContent = (o.v > 0 ? '+' : '') + o.v.toFixed(1); });
    // hover
    var guide = el('line', { y1: T, y2: H - B, stroke: muted, 'stroke-width': 0.8, opacity: 0 }, svg);
    var tip = el('g', { opacity: 0 }, svg), tipBg = el('rect', { rx: 6, fill: css('--card'), stroke: line }, tip), tipT = [];
    var hit = el('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' }, svg);
    function move(evt) {
      var r = svg.getBoundingClientRect(), px = (evt.clientX - r.left) / r.width * W;
      var e = Math.max(0, Math.min(10, (px - L) / (W - L - R) * 10)), idx = Math.round(e / 0.2);
      guide.setAttribute('x1', X(xs[idx])); guide.setAttribute('x2', X(xs[idx])); guide.setAttribute('opacity', 1);
      tipT.forEach(function (n) { tip.removeChild(n); }); tipT = [];
      var head = el('text', { x: 8, y: 16, 'font-size': 11, fill: muted }, tip); head.textContent = 'epoch ' + xs[idx].toFixed(1); tipT.push(head);
      vis.forEach(function (l, j) {
        var tt = el('text', { x: 8, y: 32 + j * 15, 'font-size': 11.5, 'font-weight': 600, fill: css(LINE_STYLE[l.name].color) }, tip);
        var v = l[key][idx]; tt.textContent = l.name + '  ' + (v > 0 ? '+' : '') + v.toFixed(1); tipT.push(tt);
      });
      var tw = 178, th = 24 + vis.length * 15; tipBg.setAttribute('width', tw); tipBg.setAttribute('height', th);
      var tx = X(xs[idx]) + 10; if (tx + tw > W) tx = X(xs[idx]) - tw - 10;
      tip.setAttribute('transform', 'translate(' + tx + ',' + (T + 4) + ')'); tip.setAttribute('opacity', 1);
    }
    hit.addEventListener('mousemove', move);
    hit.addEventListener('touchstart', function (e) { move(e.touches[0]); }, { passive: true });
    hit.addEventListener('mouseleave', function () { guide.setAttribute('opacity', 0); tip.setAttribute('opacity', 0); });
  }

  function initDrift() {
    if (!D.curves) return;
    var leg = document.getElementById('chart-legend');
    D.curves.lines.forEach(function (l) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'leg-item';
      b.innerHTML = '<svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" stroke="var(' + LINE_STYLE[l.name].color + ')" stroke-width="2.6" stroke-dasharray="' + LINE_STYLE[l.name].dash + '"/></svg>' + l.name;
      b.addEventListener('click', function () { hidden[l.name] = !hidden[l.name]; b.classList.toggle('is-off', !!hidden[l.name]); redraw(); });
      leg.appendChild(b);
    });
    document.querySelectorAll('.hero-demo .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.hero-demo .seg-btn').forEach(function (x) { x.classList.toggle('is-active', x === b); });
        hostFilter = b.getAttribute('data-host'); redraw();
      });
    });
    function redraw() { drawChart('chart-acc', 'acc'); drawChart('chart-giou', 'giou'); }
    redraw();
    var mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', redraw);
  }

  // ---------------------------------------------------------------- blur demo
  function initBlur() {
    var B = D.blur; if (!B) return;
    var img = document.getElementById('blur-img'), svg = document.getElementById('blur-boxes'), sl = document.getElementById('blur-slider');
    B.files.forEach(function (f) { var i = new Image(); i.src = f; });   // preload the six frames
    function box(b, cls) {
      return el('rect', { x: b[0], y: b[1], width: b[2] - b[0], height: b[3] - b[1], class: 'bx ' + cls }, svg);
    }
    function boxes() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (document.getElementById('tg-gold').checked) box(B.gold, 'bx-gold');
      if (document.getElementById('tg-init').checked) box(B.boxes.initial, 'bx-init');
      if (document.getElementById('tg-gepa').checked) box(B.boxes.gepa, 'bx-gepa');
    }
    var bars = document.getElementById('gap-bars');
    B.gap.forEach(function (g, i) {
      var c = document.createElement('div'); c.className = 'gb'; c.setAttribute('data-i', i);
      c.innerHTML = '<div class="gb-val">+' + g.toFixed(1) + '</div><div class="gb-bar" style="height:' + (g / 8 * 100) + '%"></div><div class="gb-lv">' + (B.levels[i] * 100) + '%</div>';
      c.addEventListener('click', function () { sl.value = i; update(); });
      bars.appendChild(c);
    });
    function setAns(id, a) {
      var n = document.getElementById(id); n.textContent = a.answer;
      n.className = 'ans-text ' + (a.correct ? 'ok' : 'bad');
      n.setAttribute('aria-label', a.answer + (a.correct ? ', correct' : ', wrong'));
    }
    function update() {
      var i = +sl.value; img.src = B.files[i];
      document.getElementById('blur-value').textContent = (B.levels[i] * 100) + '%';
      setAns('ans-init', B.answers.initial[i]); setAns('ans-gepa', B.answers.gepa[i]);
      bars.querySelectorAll('.gb').forEach(function (c) { c.classList.toggle('is-on', +c.getAttribute('data-i') === i); });
    }
    sl.addEventListener('input', update);
    ['tg-gold', 'tg-init', 'tg-gepa'].forEach(function (id) { document.getElementById(id).addEventListener('change', boxes); });
    boxes(); update();
  }

  // ---------------------------------------------------------------- reliability-weight playground
  function initPlay() {
    var cv = document.getElementById('w-map'); if (!cv) return;
    var sr = document.getElementById('s-r'), sm = document.getElementById('s-m'), si = document.getElementById('s-iou');
    function paintMap() {
      var ctx = cv.getContext('2d'), w = cv.width, h = cv.height, img = ctx.createImageData(w, h);
      var a = css('--accent-rgb').split(',').map(Number), b = css('--map-low').split(',').map(Number);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var r = x / (w - 1) * 3, m = 1 - y / (h - 1), v = Math.tanh(r) * m, o = (y * w + x) * 4;
        img.data[o] = b[0] + (a[0] - b[0]) * v; img.data[o + 1] = b[1] + (a[1] - b[1]) * v; img.data[o + 2] = b[2] + (a[2] - b[2]) * v; img.data[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      var r0 = +sr.value, m0 = +sm.value, px = r0 / 3 * (w - 1), py = (1 - m0) * (h - 1);
      ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = css('--ink'); ctx.font = '11px Noto Sans, sans-serif'; ctx.fillText('reliance →', w - 66, h - 6);
      ctx.save(); ctx.translate(12, 70); ctx.rotate(-Math.PI / 2); ctx.fillText('coverage →', 0, 0); ctx.restore();
    }
    function upd() {
      var r = +sr.value, m = +sm.value, iou = +si.value, w = Math.tanh(r) * m, c = w * iou;
      document.getElementById('o-r').textContent = r.toFixed(2); document.getElementById('o-m').textContent = m.toFixed(2);
      document.getElementById('o-iou').textContent = iou.toFixed(2);
      document.getElementById('o-w').textContent = w.toFixed(2); document.getElementById('o-c').textContent = c.toFixed(2);
      document.getElementById('sb-c').style.width = (c * 50) + '%';
      document.getElementById('sb-c').textContent = c > 0.12 ? '+' + c.toFixed(2) : '';
      paintMap();
    }
    function pick(e) {
      var r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
      sr.value = Math.max(0, Math.min(3, (p.clientX - r.left) / r.width * 3)); sm.value = Math.max(0, Math.min(1, 1 - (p.clientY - r.top) / r.height)); upd();
    }
    var down = false;
    cv.addEventListener('mousedown', function (e) { down = true; pick(e); });
    window.addEventListener('mouseup', function () { down = false; });
    cv.addEventListener('mousemove', function (e) { if (down) pick(e); });
    cv.addEventListener('touchmove', function (e) { pick(e); e.preventDefault(); }, { passive: false });
    [sr, sm, si].forEach(function (s) { s.addEventListener('input', upd); });
    upd();
  }

  // ---------------------------------------------------------------- ablation bars
  function initAbl() {
    var host = document.getElementById('abl-chart'); if (!host) return;
    var rows = [['VisionSI', 34.8, 37.3], ['w/o batch sampler', 31.9, 31.7], ['w/o visual credit', 32.4, 16.6], ['w/o both', 29.0, 10.9], ['Initial harness', 17.1, 10.5]];
    var h = '<div class="abl-legend"><span><i class="lg-acc"></i>Acc.</span><span><i class="lg-giou"></i>gIoU</span></div>';
    rows.forEach(function (r, i) {
      h += '<div class="abl-row' + (i === 0 ? ' ours' : '') + '"><div class="abl-name">' + r[0] + '</div><div class="abl-bars">' +
        '<div class="ab acc" style="width:' + (r[1] / 40 * 100) + '%"><span>' + r[1].toFixed(1) + '</span></div>' +
        '<div class="ab giou" style="width:' + (r[2] / 40 * 100) + '%"><span>' + r[2].toFixed(1) + '</span></div></div></div>';
    });
    host.innerHTML = h;
  }

  // ---------------------------------------------------------------- case explorer
  function initCases() {
    var C = D.cases; if (!C || !C.length) return;
    var tabs = document.getElementById('case-tabs'), svg = document.getElementById('case-svg');
    var cur = 0, side = 'base', zoom = true;
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function marked(q, marks) {
      var s = esc(q), seen = {};
      marks.forEach(function (m) {
        if (seen[m.text]) return; seen[m.text] = 1;
        var t = esc(m.text), cls = m.kind === 'shortcut' ? 'hl-short' : m.kind === 'visual' ? 'hl-vis' : 'hl-copy';
        s = s.split(t).join('<mark class="' + cls + '">' + t + '</mark>');
      });
      return s;
    }
    function render() {
      var c = C[cur], s = c[side];
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var vb;
      if (zoom) {
        var cw = c.crop[2] - c.crop[0], ch = c.crop[3] - c.crop[1], pad = 0.08;
        vb = [c.crop[0] - cw * pad, c.crop[1] - ch * pad, cw * (1 + 2 * pad), ch * (1 + 2 * pad)];
      } else vb = [0, 0, c.W, c.H];
      svg.setAttribute('viewBox', vb.join(' '));
      el('image', { href: c.image, x: 0, y: 0, width: c.W, height: c.H, preserveAspectRatio: 'none' }, svg);
      var sw = vb[2] / 160;
      el('rect', { x: c.gold[0], y: c.gold[1], width: c.gold[2] - c.gold[0], height: c.gold[3] - c.gold[1], class: 'bx bx-gold', style: 'stroke-width:' + sw + 'px;stroke-dasharray:' + (sw * 3) + ' ' + (sw * 2) }, svg);
      s.boxes.forEach(function (b) {
        el('rect', { x: b[0], y: b[1], width: b[2] - b[0], height: b[3] - b[1], class: 'bx ' + (side === 'ours' ? 'bx-ours' : 'bx-host'), style: 'stroke-width:' + (sw * 1.2) + 'px' }, svg);
      });
      if (!s.boxes.length) {
        var t = el('text', { x: vb[0] + vb[2] * 0.03, y: vb[1] + vb[3] * 0.1, 'font-size': vb[3] * 0.065, class: 'nobox' }, svg); t.textContent = 'no box returned';
      }
      document.getElementById('case-q').innerHTML = '<span class="q-label">Q</span> ' + esc(c.question) + ' <span class="ref">' + esc(c.model) + '</span>';
      document.getElementById('case-who').textContent = s.label + ' · answer';
      var a = document.getElementById('case-ans'); a.textContent = s.answer; a.className = 'ans-text ok';
      document.getElementById('case-quote').innerHTML = '<span class="quote-who">' + esc(s.label) + ' harness</span>' + marked(s.quote, s.marks);
      document.getElementById('case-iou').textContent = s.iou.toFixed(2);
      var f = document.getElementById('case-iou-fill'); f.style.width = (s.iou * 100) + '%'; f.classList.toggle('good', side === 'ours');
      document.getElementById('case-base-btn').textContent = c.host;
      document.getElementById('case-ours-btn').textContent = c.host + ' + VisionSI';
      document.querySelectorAll('.case-controls .seg-btn').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-side') === side); });
      document.getElementById('case-zoom').innerHTML = zoom ? '<i class="fa-solid fa-magnifying-glass-minus"></i> Full image' : '<i class="fa-solid fa-magnifying-glass-plus"></i> Zoom in';
    }
    C.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tab-btn' + (i === 0 ? ' is-active' : ''); b.textContent = c.dataset + ' · ' + c.host;
      b.addEventListener('click', function () { cur = i; side = 'base'; tabs.querySelectorAll('.tab-btn').forEach(function (x) { x.classList.toggle('is-active', x === b); }); render(); });
      tabs.appendChild(b);
    });
    document.querySelectorAll('.case-controls .seg-btn').forEach(function (b) { b.addEventListener('click', function () { side = b.getAttribute('data-side'); render(); }); });
    document.getElementById('case-zoom').addEventListener('click', function () { zoom = !zoom; render(); });
    render();
  }

  // ---------------------------------------------------------------- results table tabs (tables are static HTML from build.py)
  function initTable() {
    var tabs = document.querySelectorAll('#model-tabs .tab-btn'), tables = document.querySelectorAll('#results-table table.res');
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.toggle('is-active', x === btn); x.setAttribute('aria-selected', x === btn ? 'true' : 'false'); });
        tables.forEach(function (tb) { tb.hidden = tb.getAttribute('data-view') !== btn.getAttribute('data-view'); });
      });
    });
  }

  function initLightbox() {
    var box = document.getElementById('lightbox'), img = box && box.querySelector('img'); if (!box) return;
    document.querySelectorAll('figure.paper-fig img, .g-item img').forEach(function (e) {
      e.addEventListener('click', function () { img.src = e.src; img.alt = e.alt; box.classList.add('is-open'); });
    });
    box.addEventListener('click', function () { box.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('is-open'); });
  }

  function initCopy() {
    var btn = document.getElementById('copy-bib'), pre = document.getElementById('bibtex'); if (!btn || !pre) return;
    function sel() { var r = document.createRange(); r.selectNodeContents(pre); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
    btn.addEventListener('click', function () {
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1500); };
      try { navigator.clipboard.writeText(pre.textContent).then(done, sel); } catch (e) { sel(); }
    });
  }

  function initScrollSpy() {
    var links = document.querySelectorAll('.toc-link');
    var secs = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
    function onScroll() {
      var y = window.scrollY + 90, idx = 0;
      secs.forEach(function (s, i) { if (s && s.offsetTop <= y) idx = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-active', i === idx); });
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDrift(); initBlur(); initPlay(); initAbl(); initCases(); initTable(); initLightbox(); initCopy(); initScrollSpy();
  });
})();

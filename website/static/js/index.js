(function () {
  'use strict';

  // The tables are static HTML rendered by website/build.py; this only switches the visible view.
  function initTable() {
    var tabs = document.querySelectorAll('#model-tabs .tab-btn');
    var tables = document.querySelectorAll('#results-table table.res');
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.toggle('is-active', x === btn); x.setAttribute('aria-selected', x === btn ? 'true' : 'false'); });
        tables.forEach(function (tb) { tb.hidden = tb.getAttribute('data-view') !== btn.getAttribute('data-view'); });
      });
    });
  }

  function initLightbox() {
    var box = document.getElementById('lightbox'), img = box && box.querySelector('img');
    if (!box) return;
    document.querySelectorAll('figure.paper-fig img').forEach(function (el) {
      el.addEventListener('click', function () { img.src = el.src; img.alt = el.alt; box.classList.add('is-open'); });
    });
    box.addEventListener('click', function () { box.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('is-open'); });
  }

  function initCopy() {
    var btn = document.getElementById('copy-bib'), pre = document.getElementById('bibtex');
    if (!btn || !pre) return;
    btn.addEventListener('click', function () {
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1500); };
      try {
        navigator.clipboard.writeText(pre.textContent).then(done, function () {});
      } catch (e) { var r = document.createRange(); r.selectNodeContents(pre); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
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
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTable(); initLightbox(); initCopy(); initScrollSpy();
  });
})();

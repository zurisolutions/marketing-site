/* Case study page: clickable problems, screenshot lightbox, chapter highlight */
(function () {
  'use strict';
  var root = document.querySelector('.cs');
  if (!root) return;
  var fr = document.documentElement.lang === 'fr';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile table labels
  root.querySelectorAll('.cs-stack td').forEach(function (c) {
    var i = 0, p = c;
    while ((p = p.previousElementSibling)) i += p.colSpan;
    var h = c.closest('table').rows[0].cells[i];
    c.dataset.l = h ? h.textContent : '';
  });

  // 2. Problem -> the screens that solve it
  var shots = [].slice.call(root.querySelectorAll('.cs-shot'));
  shots.forEach(function (f) {
    var tag = f.querySelector('.cs-tag');
    f.dataset.solves = tag ? (tag.textContent.match(/\d{2}/g) || []).join(' ') : '';
  });
  var timer;
  function showFix(n) {
    var hits = shots.filter(function (f) { return f.dataset.solves.split(' ').indexOf(n) > -1; });
    if (!hits.length) return;
    shots.forEach(function (f) { f.classList.remove('cs-hit'); });
    hits.forEach(function (f) { f.classList.add('cs-hit'); });
    hits[0].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    clearTimeout(timer);
    timer = setTimeout(function () { hits.forEach(function (f) { f.classList.remove('cs-hit'); }); }, 6000);
  }
  root.querySelectorAll('[data-p]').forEach(function (b) {
    b.addEventListener('click', function () { showFix(b.dataset.p); });
  });

  // 3. Lightbox
  var zooms = [].slice.call(root.querySelectorAll('.cs-zoom'));
  var box = document.getElementById('cs-lightbox');
  if (box && zooms.length && box.showModal) {
    var img = box.querySelector('img'), cap = box.querySelector('.cs-lb-cap'), count = box.querySelector('.cs-lb-count'), cur = 0;
    function show(i) {
      cur = (i + zooms.length) % zooms.length;
      var src = zooms[cur].querySelector('img'), fig = zooms[cur].closest('.cs-shot'), t = fig && fig.querySelector('figcaption b');
      img.src = src.currentSrc || src.src; img.alt = src.alt;
      cap.textContent = t ? t.textContent : '';
      count.textContent = (cur + 1) + ' / ' + zooms.length;
    }
    zooms.forEach(function (z, i) { z.addEventListener('click', function () { show(i); box.showModal(); }); });
    box.querySelector('[data-prev]').addEventListener('click', function () { show(cur - 1); });
    box.querySelector('[data-next]').addEventListener('click', function () { show(cur + 1); });
    box.querySelector('[data-close]').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  // 4. Chapter row follows the scroll
  var links = [].slice.call(root.querySelectorAll('.cs-nav a'));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if ('IntersectionObserver' in window && secs.every(Boolean)) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a, i) {
          if (secs[i] === e.target) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }
})();

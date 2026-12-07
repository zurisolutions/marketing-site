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
    var inViewer = hits.filter(function (f) { return f.closest('.cs-viewer'); })[0];
    if (inViewer && inViewer._tab) inViewer._tab.click();
    (inViewer ? inViewer.closest('.cs-viewer') : hits[0]).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    clearTimeout(timer);
    timer = setTimeout(function () { hits.forEach(function (f) { f.classList.remove('cs-hit'); }); }, 6000);
  }
  root.querySelectorAll('[data-p]').forEach(function (b) {
    b.addEventListener('click', function () { showFix(b.dataset.p); });
  });

  // 2b. Hub screens as tabs: one screen at a time instead of a long column
  root.querySelectorAll('[data-viewer]').forEach(function (v) {
    var figs = [].slice.call(v.querySelectorAll('.cs-shot'));
    var list = document.createElement('div');
    list.className = 'cs-vtabs'; list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', v.dataset.label || '');
    var tabs = figs.map(function (f, i) {
      var t = document.createElement('button');
      t.type = 'button'; t.className = 'cs-tab'; t.setAttribute('role', 'tab');
      t.id = 'cs-tab-' + i; f.id = 'cs-panel-' + i;
      t.setAttribute('aria-controls', f.id); f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', t.id);
      var n = document.createElement('i'); n.textContent = ('0' + (i + 1)).slice(-2); n.setAttribute('aria-hidden', 'true');
      t.appendChild(n); t.appendChild(document.createTextNode(f.querySelector('figcaption b').textContent));
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault(); var k = (i + d + figs.length) % figs.length; pick(k); tabs[k].focus();
      });
      f._tab = t; list.appendChild(t); return t;
    });
    function pick(k) {
      figs.forEach(function (f, i) {
        f.classList.toggle('cs-active', i === k);
        tabs[i].setAttribute('aria-selected', i === k ? 'true' : 'false'); tabs[i].tabIndex = i === k ? 0 : -1;
      });
    }
    var stage = document.createElement('div'); stage.className = 'cs-stage';
    figs.forEach(function (f) { stage.appendChild(f); });
    v.appendChild(list); v.appendChild(stage); v.classList.add('cs-on'); pick(0);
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

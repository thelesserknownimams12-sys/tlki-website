(function () {
  'use strict';

  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');

  function toggleMenu() {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  }
  function closeMenu() {
    if (!hamburger) return;
    hamburger.classList.remove('active');
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', toggleMenu);
    mobileMenu.querySelectorAll('a').forEach(function (l) { l.addEventListener('click', closeMenu); });
  }

  var navLinks = document.querySelectorAll('.nav-link');
  function updateActiveNav() {
    var nav = document.querySelector('.nav');
    var navH = nav ? nav.offsetHeight : 60;
    var scrollPos = window.scrollY + navH + 20;
    document.querySelectorAll('section[id]').forEach(function (sec) {
      var top = sec.offsetTop, h = sec.offsetHeight, id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + h) {
        navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + id); });
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  var navbar = document.querySelector('.nav');
  function updateNavBg() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', updateNavBg, { passive: true });
  updateNavBg();

  var fadeEls = document.querySelectorAll('.about, .imams, .campaigns, .hub, .events, .verse, .saqalain, .about-card, .campaign-card, .event-row, .hub-card, .imam-pill, .contribute-card, .hadith-card-sec, .imam-section, .imam-page-title, .imam-page-subtitle, .contact-form, .imam-quote, .imam-arabic, .majalis-card, .majalis-detail');
  fadeEls.forEach(function (el) { el.classList.add('fade-in'); });
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });
  fadeEls.forEach(function (el) { obs.observe(el); });

  setTimeout(function () {
    document.querySelectorAll('.fade-in').forEach(function (el) { el.classList.add('visible'); });
  }, 3000);

  document.querySelectorAll('.progress-fill').forEach(function (bar) {
    var w = bar.style.width; bar.style.width = '0';
    var bObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.width = w; }); }); bObs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    bObs.observe(bar);
  });

  var rTimer;
  window.addEventListener('resize', function () {
    clearTimeout(rTimer);
    rTimer = setTimeout(function () { if (window.innerWidth > 768) closeMenu(); }, 150);
  });

  // Lightweight Firebase RTDB REST helper with 60s sessionStorage cache (replaces 200KB+ Firebase SDK on public pages)
  var RTDB_BASE = 'https://tlki-hadiths-default-rtdb.firebaseio.com/';
  window.tlkiFetchRTDB = function (node) {
    var cacheKey = 'tlki_rtdb_' + node;
    try {
      var cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && (Date.now() - parsed.ts < 60000)) {
          return Promise.resolve(parsed.data);
        }
      }
    } catch (e) {}
    return fetch(RTDB_BASE + node + '.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        try {
          if (data !== null) {
            sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: data }));
          }
        } catch (e) {}
        return data;
      });
  };

  // Instant navigation: prefetch internal .html pages on hover/touchstart
  var prefetched = {};
  function prefetchLink(href) {
    if (!href || prefetched[href] || href.indexOf('http') === 0 || href.indexOf('#') === 0) return;
    if (href.indexOf('.html') === -1) return;
    prefetched[href] = true;
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    link.as = 'document';
    document.head.appendChild(link);
  }
  document.addEventListener('pointerenter', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a) prefetchLink(a.getAttribute('href'));
  }, true);
  document.addEventListener('touchstart', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a) prefetchLink(a.getAttribute('href'));
  }, { passive: true, capture: true });
})();
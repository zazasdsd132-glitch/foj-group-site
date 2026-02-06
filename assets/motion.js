(function () {
  var doc = document;
  var root = doc.documentElement;

  try {
    if (doc.body) doc.body.classList.add('has-motion');
  } catch (_) {
    // noop
  }

  function clamp01(n) {
    if (n < 0) return 0;
    if (n > 1) return 1;
    return n;
  }

  function markRevealTargets() {
    var targets = [];

    var header = doc.querySelector('header');
    if (header) targets.push(header);

    var hero = doc.querySelector('.hero');
    if (hero) {
      var heroInner = hero.querySelector('.heroInner');
      if (heroInner) {
        Array.prototype.forEach.call(heroInner.children, function (el) {
          targets.push(el);
        });
      }
    }

    var sectionHeaders = doc.querySelectorAll('.sectionHeader');
    Array.prototype.forEach.call(sectionHeaders, function (el) { targets.push(el); });

    var cards = doc.querySelectorAll('.card');
    Array.prototype.forEach.call(cards, function (el) { targets.push(el); });

    var stats = doc.querySelectorAll('.stat, .miniItem');
    Array.prototype.forEach.call(stats, function (el) { targets.push(el); });

    var gallery = doc.querySelectorAll('.ph');
    Array.prototype.forEach.call(gallery, function (el) { targets.push(el); });

    var panel = doc.querySelectorAll('.panel, .panelInner');
    Array.prototype.forEach.call(panel, function (el) { targets.push(el); });

    var footer = doc.querySelector('footer');
    if (footer) targets.push(footer);

    // Make unique
    var seen = new Set();
    var uniq = [];
    targets.forEach(function (el) {
      if (!el || seen.has(el)) return;
      seen.add(el);
      uniq.push(el);
    });

    uniq.forEach(function (el, idx) {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', String(90 + idx * 35));
      el.setAttribute('data-delay', '');
    });

    return uniq;
  }

  function setupRevealObserver(targets) {
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }

    // Mark items already in the viewport as visible immediately.
    try {
      var vh = window.innerHeight || 0;
      targets.forEach(function (el) {
        if (!el || !el.getBoundingClientRect) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('in-view');
      });
    } catch (_) {
      // noop
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });

    targets.forEach(function (el) {
      if (!el) return;
      if (el.classList.contains('in-view')) return;
      io.observe(el);
    });
  }

  function setupParallax() {
    var mx = 0.5;
    var my = 0.5;
    var raf = 0;

    function apply() {
      raf = 0;
      root.style.setProperty('--mx', String(mx));
      root.style.setProperty('--my', String(my));
    }

    window.addEventListener('mousemove', function (e) {
      var w = window.innerWidth || 1;
      var h = window.innerHeight || 1;
      mx = clamp01(e.clientX / w);
      my = clamp01(e.clientY / h);
      if (!raf) raf = window.requestAnimationFrame(apply);
    }, { passive: true });

    // Touch fallback
    window.addEventListener('touchmove', function (e) {
      if (!e.touches || !e.touches[0]) return;
      var t = e.touches[0];
      var w = window.innerWidth || 1;
      var h = window.innerHeight || 1;
      mx = clamp01(t.clientX / w);
      my = clamp01(t.clientY / h);
      if (!raf) raf = window.requestAnimationFrame(apply);
    }, { passive: true });
  }

  function setupScrollFX() {
    var raf = 0;

    function apply() {
      raf = 0;
      var y = window.scrollY || 0;
      var h = window.innerHeight || 1;
      var p = y / h;
      root.style.setProperty('--scroll', String(p));
    }

    window.addEventListener('scroll', function () {
      if (!raf) raf = window.requestAnimationFrame(apply);
    }, { passive: true });

    apply();
  }

  function onReady() {
    try {
      doc.body.classList.add('has-motion');
    } catch (_) {
      // noop
    }

    // Slight delay so first paint happens, then we animate in.
    window.requestAnimationFrame(function () {
      try {
        doc.body.classList.add('is-ready');
      } catch (_) {
        // noop
      }
    });

    var targets = markRevealTargets();
    setupRevealObserver(targets);
    setupParallax();
    setupScrollFX();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();

(function () {
  var doc = document;
  var root = doc.documentElement;

  function clamp01(n) {
    if (n < 0) return 0;
    if (n > 1) return 1;
    return n;
  }

  function ensureOverlays() {
    if (!doc.querySelector('.progress')) {
      var p = doc.createElement('div');
      p.className = 'progress';
      doc.body.appendChild(p);
    }
    if (!doc.querySelector('.page-fade')) {
      var f = doc.createElement('div');
      f.className = 'page-fade';
      doc.body.appendChild(f);
    }
    if (!doc.querySelector('.rm-badge')) {
      var b = doc.createElement('div');
      b.className = 'rm-badge';
      b.textContent = 'Reduced Motion: ON';
      b.hidden = true;
      doc.body.appendChild(b);
    }
  }

  function setScrollProgress() {
    var y = window.scrollY || 0;
    var h = doc.documentElement.scrollHeight - (window.innerHeight || 1);
    var p = h <= 0 ? 0 : clamp01(y / h);
    root.style.setProperty('--scrollp', String(p));
  }

  function setupScrollProgress() {
    var raf = 0;
    function onScroll() {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = 0;
        setScrollProgress();
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    setScrollProgress();
  }

  function setupPageTransitions() {
    var fade = doc.querySelector('.page-fade');
    if (!fade) return;

    // On load, make sure overlay is hidden.
    fade.classList.remove('show');

    doc.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;

      var href = a.getAttribute('href');
      if (!href) return;
      if (href.startsWith('#')) return;
      if (href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (a.hasAttribute('download')) return;
      if (a.target && a.target !== '_self') return;

      // Only intercept same-folder navigation
      if (/^https?:\/\//i.test(href)) return;

      e.preventDefault();
      fade.classList.add('show');

      window.setTimeout(function () {
        window.location.href = href;
      }, 240);
    });

    window.addEventListener('pageshow', function () {
      fade.classList.remove('show');
    });
  }

  function setupTapFeedback() {
    doc.addEventListener('pointerdown', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('button, a, .card, .chip, .btn') : null;
      if (!el) return;
      el.classList.add('is-pressed');
      window.setTimeout(function () { el.classList.remove('is-pressed'); }, 180);
    }, { passive: true });
  }

  function onReady() {
    ensureOverlays();
    setupScrollProgress();
    setupPageTransitions();
    setupTapFeedback();

    try {
      var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      var badge = doc.querySelector('.rm-badge');
      if (mq && badge) {
        var update = function () { badge.hidden = !mq.matches; };
        update();
        if (mq.addEventListener) mq.addEventListener('change', update);
        else if (mq.addListener) mq.addListener(update);
      }
    } catch (_) {
      // noop
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();

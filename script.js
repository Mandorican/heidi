(function () {
  function isEs() { return document.documentElement.getAttribute('data-lang') === 'es'; }

  // EN / ES language toggle, remembered per visitor
  var root = document.documentElement;
  var langEn = document.getElementById('langEn'), langEs = document.getElementById('langEs');
  function setLang(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    if (langEn) langEn.setAttribute('aria-pressed', String(l === 'en'));
    if (langEs) langEs.setAttribute('aria-pressed', String(l === 'es'));
    var cb = document.getElementById('copyEmail');
    if (cb) cb.textContent = l === 'es' ? 'Copiar correo' : 'Copy email';
    try { localStorage.setItem('hc-lang', l); } catch (e) {}
    document.querySelectorAll('img[data-alt-es]').forEach(function (im) {
      im.alt = im.getAttribute(l === 'es' ? 'data-alt-es' : 'data-alt-en') || im.alt;
    });
  }
  var savedLang = null;
  try { savedLang = localStorage.getItem('hc-lang'); } catch (e) {}
  setLang(savedLang === 'es' ? 'es' : 'en');
  if (langEn) langEn.addEventListener('click', function () { setLang('en'); });
  if (langEs) langEs.addEventListener('click', function () { setLang('es'); });
  var root = document.documentElement;

  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Highlight the nav link for the section currently in view
  var sectionLinks = document.querySelectorAll('.nav-link[href^="#"]');
  // Active section = the last one whose top has passed 45% of the viewport.
  // At the very bottom of the page the last section wins, so short final
  // sections (Contact) still get highlighted.
  if (sectionLinks.length) {
    var navPairs = [];
    sectionLinks.forEach(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) navPairs.push({ a: a, el: el });
    });
    var navTick = false;
    var updateNav = function () {
      navTick = false;
      var line = window.innerHeight * 0.45, current = null;
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      navPairs.forEach(function (pr) { if (pr.el.getBoundingClientRect().top <= line) current = pr; });
      if (atBottom && navPairs.length) current = navPairs[navPairs.length - 1];
      navPairs.forEach(function (pr) { pr.a.classList.toggle('active', pr === current); });
    };
    var queueNav = function () { if (!navTick) { navTick = true; requestAnimationFrame(updateNav); } };
    window.addEventListener('scroll', queueNav, { passive: true });
    window.addEventListener('resize', queueNav);
    updateNav();
  }

  // Email button: opens a new Gmail message. No href, so the address never
  // appears in the status bar on hover; it is assembled only at click time.
  var mailBtn = document.getElementById('emailBtn');
  if (mailBtn) {
    var openMail = function () {
      var to = ['heidifett13', 'gmail.com'].join('@');
      var url = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to);
      window.open(url, '_blank', 'noopener');
    };
    mailBtn.addEventListener('click', openMail);
    mailBtn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMail(); }
    });
  }

  // Experience: pin the section and slide the cards left as the page scrolls.
  // Only on larger screens with motion allowed; otherwise cards simply stack.
  var expPin = document.getElementById('expPin');
  var expFrame = document.getElementById('expFrame');
  var expTrack = document.getElementById('expTrack');
  var expBar = document.getElementById('expBar');
  var topbar = document.querySelector('.topbar');
  if (expPin && expFrame && expTrack && window.matchMedia) {
    var expMq = window.matchMedia('(min-width: 761px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
    var expDist = 0, ticking = false;

    var expUpdate = function () {
      ticking = false;
      if (!expPin.classList.contains('is-pinned')) return;
      var barH = topbar ? topbar.offsetHeight : 0;
      var travel = expPin.offsetHeight - expFrame.offsetHeight;
      var p = travel > 0 ? (barH - expPin.getBoundingClientRect().top) / travel : 0;
      p = Math.min(1, Math.max(0, p));
      expTrack.style.transform = 'translateX(' + (-p * expDist).toFixed(1) + 'px)';
      if (expBar) expBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };

    var expLayout = function () {
      var root = document.documentElement;
      if (topbar) root.style.setProperty('--bar-h', topbar.offsetHeight + 'px');
      if (!expMq.matches) {
        expPin.classList.remove('is-pinned');
        expPin.style.height = '';
        expTrack.style.transform = '';
        return;
      }
      var gutter = expPin.getBoundingClientRect().left + window.pageXOffset;
      expPin.style.setProperty('--exp-gutter', gutter + 'px');
      expPin.style.setProperty('--exp-vw', root.clientWidth + 'px');
      expPin.classList.add('is-pinned');
      expTrack.style.transform = '';
      expDist = Math.max(0, expTrack.scrollWidth - expPin.clientWidth);
      expPin.style.height = (expFrame.offsetHeight + expDist) + 'px';
      expUpdate();
    };

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(expUpdate); }
    }, { passive: true });
    window.addEventListener('resize', expLayout);
    if (expMq.addEventListener) expMq.addEventListener('change', expLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(expLayout);
    window.addEventListener('load', expLayout);
    expLayout();
  }

  // Project galleries: click any image in a project to view that project's set full size.
  var lb = document.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = document.getElementById('lbImg'), lbCap = document.getElementById('lbCap');
    var lbCount = document.getElementById('lbCount');
    var lbPrev = document.getElementById('lbPrev'), lbNext = document.getElementById('lbNext');
    var lbClose = document.getElementById('lbClose');
    var lbSet = [], lbIdx = 0, lbOpener = null;

    var lbLabels = function () {
      var es = isEs();
      lbClose.setAttribute('aria-label', es ? 'Cerrar' : 'Close');
      lbPrev.setAttribute('aria-label', es ? 'Imagen anterior' : 'Previous image');
      lbNext.setAttribute('aria-label', es ? 'Imagen siguiente' : 'Next image');
      lb.setAttribute('aria-label', es ? 'Imágenes del proyecto' : 'Project images');
    };

    var lbShow = function (i) {
      lbIdx = (i + lbSet.length) % lbSet.length;
      var b = lbSet[lbIdx], im = b.querySelector('img');
      lbImg.src = b.getAttribute('data-full');
      lbImg.alt = im ? im.alt : '';
      lbCap.textContent = im ? im.alt : '';
      lbCount.textContent = (lbIdx + 1) + ' / ' + lbSet.length;
    };

    var lbCloseFn = function () { if (lb.open) lb.close(); };

    document.querySelectorAll('.proj-row').forEach(function (row) {
      var set = Array.prototype.slice.call(row.querySelectorAll('.gal-btn'));
      set.forEach(function (btn, i) {
        btn.addEventListener('click', function () {
          lbSet = set; lbOpener = btn;
          lb.classList.toggle('single', set.length < 2);
          lbLabels(); lbShow(i);
          document.documentElement.classList.add('lb-lock');
          lb.showModal();
        });
      });
    });

    lbPrev.addEventListener('click', function () { lbShow(lbIdx - 1); });
    lbNext.addEventListener('click', function () { lbShow(lbIdx + 1); });
    lbClose.addEventListener('click', lbCloseFn);
    lb.addEventListener('click', function (e) { if (e.target === lb) lbCloseFn(); });
    lb.addEventListener('close', function () {
      document.documentElement.classList.remove('lb-lock');
      if (lbOpener) lbOpener.focus();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbIdx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbIdx + 1); }
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null || lbSet.length < 2) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 45) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    });
  }

  // Hero name: scale it so "Heidi Colón" spans the full width on one line
  var heroName = document.querySelector('.hero-name');
  var heroLine = heroName && heroName.querySelector('.name-line');
  if (heroName && heroLine) {
    var fitName = function () {
      heroName.style.fontSize = '100px';
      var w = heroLine.getBoundingClientRect().width;
      var avail = heroName.clientWidth;
      if (w > 0 && avail > 0) heroName.style.fontSize = (100 * avail / w * 0.99).toFixed(2) + 'px';
    };
    fitName();
    window.addEventListener('resize', fitName);
    if (document.fonts) {
      // Refit whenever a font finishes loading (the serif may arrive after first paint)
      if (document.fonts.ready) document.fonts.ready.then(fitName);
      if (document.fonts.load) document.fonts.load('400 100px "Instrument Serif"').then(fitName, function () {});
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitName);
    }
  }

  // Hero facts: no bullet in front of an item that wraps to the start of a new line
  var facts = document.querySelector('.hero-facts');
  if (facts) {
    var markFacts = function () {
      var prevTop = null;
      Array.prototype.forEach.call(facts.children, function (li) {
        var top = li.offsetTop;
        li.classList.toggle('line-start', prevTop === null || top > prevTop + 2);
        prevTop = top;
      });
    };
    markFacts();
    window.addEventListener('resize', markFacts);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(markFacts);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.lang-toggle')) window.requestAnimationFrame(markFacts);
    });
  }

  // Light / dark mode: remembered per visitor; first visit follows the device setting
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    var syncTheme = function () {
      themeBtn.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));
    };
    syncTheme();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('hc-theme', next); } catch (e) {}
      syncTheme();
    });
  }
})();

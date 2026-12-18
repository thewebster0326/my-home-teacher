(function () {
  var root = document.documentElement;
  var titles = {
    en: root.getAttribute('data-title-en') || document.title,
    af: root.getAttribute('data-title-af') || document.title
  };

  function setLang(l, animate) {
    l = l === 'af' ? 'af' : 'en';
    root.lang = l;
    document.title = titles[l];
    try { localStorage.setItem('mht-lang', l); } catch (e) {}
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === l));
    });
    if (animate) {
      document.body.classList.remove('lang-swap');
      void document.body.offsetWidth;
      document.body.classList.add('lang-swap');
    }
  }
  setLang(root.lang, false);
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { if (root.lang !== b.dataset.setLang) setLang(b.dataset.setLang, true); });
  });

  // Nav
  var nav = document.querySelector('.nav');
  var onScroll = function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    nav.style.setProperty('--progress', max > 0 ? Math.min(window.scrollY / max, 1).toFixed(4) : 0);
  };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  var burger = document.querySelector('.burger');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('.nav__links a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); });
  });

  // Close the mobile menu when tapping outside it
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target)) {
      nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
    }
  });

  // Sliding pill behind the nav links (desktop)
  var links = document.querySelector('.nav__links');
  var ind = document.querySelector('.nav__indicator');
  if (links && ind) {
    var active = links.querySelector('.nav-link.is-active');
    var moveTo = function (el) {
      if (!el || getComputedStyle(ind).display === 'none') { ind.style.opacity = 0; return; }
      ind.style.width = el.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + el.offsetLeft + 'px)';
      ind.style.opacity = 1;
    };
    links.querySelectorAll('.nav-link').forEach(function (a) {
      a.addEventListener('mouseenter', function () { moveTo(a); });
    });
    links.addEventListener('mouseleave', function () { moveTo(active); });
    var settle = function () { ind.style.transition = 'none'; moveTo(active); void ind.offsetWidth; ind.style.transition = ''; };
    window.addEventListener('resize', settle);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle); else settle();
    document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(settle, 30); }); });
  }

  // Reveal on scroll, staggered by siblings
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
        el.style.setProperty('--rd', (Math.min(sibs.indexOf(el), 6) * 0.08) + 's');
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // 3D tilt on cards (pointer devices only)
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var max = el.classList.contains('hero__visual') ? 8 : 10;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(1000px) rotateX(' + (-y * max) + 'deg) rotateY(' + (x * max) + 'deg) translateY(-4px)';
        el.style.boxShadow = '';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

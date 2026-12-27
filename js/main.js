/* =========================================================
   میلاد — کلینیک تخصصی خودروهای هیبریدی
   main.js  |  vanilla JS, no dependencies
   - sticky glass header + mobile navigation
   - scroll reveal, hero parallax, active nav link
   - animated counters (Persian digits)
   - 3D coverflow gallery (side photos visible, swipe / drag / dots / keyboard)
   - video playlist with muted autoplay on view
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  window.__miladReady = true;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFa(value) {
    return String(value).replace(/\d/g, function (d) { return FA_DIGITS[+d]; });
  }
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }
  function encodePath(path) {
    return encodeURI(path);
  }

  /* ---------------------------------------------------------
     1. Sticky header
     --------------------------------------------------------- */
  var header = doc.getElementById('siteHeader');
  var lastScroll = -1;

  function updateHeader() {
    var y = window.scrollY || window.pageYOffset;
    if (y === lastScroll) return;
    lastScroll = y;
    if (header) header.classList.toggle('is-stuck', y > 10);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ---------------------------------------------------------
     2. Mobile navigation
     --------------------------------------------------------- */
  var navToggle = doc.getElementById('navToggle');
  var scrim = doc.getElementById('navScrim');
  var navLinks = doc.querySelectorAll('.nav a');

  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle('is-nav-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    if (!open) {
      doc.querySelectorAll('.nav__item--has-submenu.is-open').forEach(function (li) {
        li.classList.remove('is-open');
        var t = li.querySelector('.nav__submenu-toggle');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
    if (scrim) {
      if (open) {
        scrim.hidden = false;
        requestAnimationFrame(function () { scrim.classList.add('is-visible'); });
      } else {
        scrim.classList.remove('is-visible');
        window.setTimeout(function () { scrim.hidden = true; }, 260);
      }
    }
    doc.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!header.classList.contains('is-nav-open'));
    });
  }
  if (scrim) scrim.addEventListener('click', function () { setNav(false); });
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () { setNav(false); });
  });
  doc.querySelectorAll('.nav__submenu-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var li = btn.closest('.nav__item--has-submenu');
      if (!li) return;
      var open = li.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) btn.blur();
    });
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header && header.classList.contains('is-nav-open')) setNav(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080) setNav(false);
  });

  /* ---------------------------------------------------------
     3. Scroll reveal
     --------------------------------------------------------- */
  var revealItems = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------
     4. Hero parallax
     --------------------------------------------------------- */
  var hero = doc.querySelector('.hero');
  var heroImg = doc.getElementById('heroImg');
  var parallaxQueued = false;

  function paintParallax() {
    parallaxQueued = false;
    if (!hero || !heroImg) return;
    var rect = hero.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    var offset = Math.min(Math.max(-rect.top, 0), rect.height) * 0.16;
    heroImg.style.setProperty('--py', offset.toFixed(2) + 'px');
  }
  function requestParallax() {
    if (reduceMotion) return;
    if (!parallaxQueued) {
      parallaxQueued = true;
      requestAnimationFrame(paintParallax);
    }
  }
  if (!reduceMotion && hero && heroImg) {
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
    paintParallax();
  }

  /* ---------------------------------------------------------
     4b. Scroll-driven veil on specialized cards
     The coloured layer and its text fade in as the card scrolls up.
     Without JS (or with reduced motion) the veil stays fully visible.
     --------------------------------------------------------- */
  var veilCards = Array.prototype.slice.call(doc.querySelectorAll('[data-scroll-card]'));
  if (veilCards.length && !reduceMotion) {
    root.classList.add('scroll-anim');
    var veilQueued = false;

    function paintVeilCards() {
      veilQueued = false;
      var vh = window.innerHeight || doc.documentElement.clientHeight || 800;
      var start = vh * 0.96;
      var end = vh * 0.46;
      veilCards.forEach(function (card) {
        var rect = card.getBoundingClientRect();
        var raw = (start - rect.top) / (start - end);
        raw = Math.max(0, Math.min(1, raw));
        var eased = raw * raw * (3 - 2 * raw);
        card.style.setProperty('--p', eased.toFixed(3));
      });
    }

    function requestVeilPaint() {
      if (!veilQueued) {
        veilQueued = true;
        requestAnimationFrame(paintVeilCards);
      }
    }

    window.addEventListener('scroll', requestVeilPaint, { passive: true });
    window.addEventListener('resize', requestVeilPaint);
    window.addEventListener('load', requestVeilPaint);
    paintVeilCards();
  }

  /* ---------------------------------------------------------
     5. Animated counters (Persian digits)
     --------------------------------------------------------- */
  var counters = doc.querySelectorAll('[data-count]');

  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = target > 500 ? 1900 : 1500;
    var startTime = null;

    function frame(now) {
      if (startTime === null) startTime = now;
      var progress = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = toFa(Math.round(target * eased)) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }

    if (reduceMotion) {
      el.textContent = toFa(target) + suffix;
      return;
    }
    requestAnimationFrame(frame);
  }

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
      counters.forEach(function (el) {
        el.textContent = toFa(el.getAttribute('data-count')) + (el.getAttribute('data-suffix') || '');
      });
    }
  }

  /* ---------------------------------------------------------
     6. Active navigation link
     --------------------------------------------------------- */
  var navMap = {};
  doc.querySelectorAll('.nav__link[href^="#"]').forEach(function (link) {
    navMap[link.getAttribute('href').slice(1)] = link;
  });
  var navSections = Object.keys(navMap)
    .map(function (id) { return doc.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = navMap[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(navMap).forEach(function (key) { navMap[key].classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    navSections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------------------------------------------------------
     7. 3D workshop gallery

     A depth carousel: the front photo swings away in 3D while the next
     one swings in. On touch screens the photo follows the finger, so
     swiping feels like turning a card over.
     --------------------------------------------------------- */
  var GALLERY = [
    {
      src: 'assets/photo_2026-11-20_12-10-39.jpg',
      alt: 'نشان کرومی HYBRID روی بدنه سفید خودروی هیبریدی',
      kicker: 'امضای هیبرید',
      caption: 'هیبرید؛ نامی که روی خودرو می‌درخشد'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-26.jpg',
      alt: 'جاگذاری ماژول‌های باتری هیبرید در قالب نارنجی',
      kicker: 'باز کردن پک',
      caption: 'بررسی و جاگذاری ماژول‌ها، بدون آسیب'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-27.jpg',
      alt: 'تکنسین در حال باز کردن و بررسی پک باتری هیبرید',
      kicker: 'بررسی سلول‌ها',
      caption: 'باز کردن پک و بررسی وضعیت سلول‌ها'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-27-2.jpg',
      alt: 'دست‌های تکنسین روی سلول‌های باتری هیبرید',
      kicker: 'بازرسی',
      caption: 'بررسی دقیق سلول‌ها، یکی‌یکی'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-28.jpg',
      alt: 'بستن اتصالات باتری هیبرید با پیچ‌گوشتی برقی',
      kicker: 'مونتاژ',
      caption: 'بستن اتصالات با ابزار مخصوص'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-29-2.jpg',
      alt: 'کنترل پیچ‌های باسبار نارنجی باتری هیبرید',
      kicker: 'کنترل گشتاور',
      caption: 'کنترل گشتاور پیچ‌های باسبار'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-29.jpg',
      alt: 'اتصال کابل فشار قوی نارنجی به پک باتری زیر صندلی خودرو',
      kicker: 'اتصال فشار قوی',
      caption: 'اتصال کابل فشار قوی به پک باتری'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-30.jpg',
      alt: 'محکم کردن پک باتری هیبرید روی خودرو',
      kicker: 'نصب روی خودرو',
      caption: 'نصب و محکم کردن پک روی خودرو'
    },
    {
      src: 'assets/photo_2026-11-20_17-50-31.jpg',
      alt: 'تکنسین در حال مونتاژ نهایی پک باتری هیبرید',
      kicker: 'تست نهایی',
      caption: 'مونتاژ نهایی و آماده‌سازی تست'
    }
  ];

  var stage = doc.getElementById('flipStage');
  var captionEl = doc.getElementById('flipCaption');
  var counterEl = doc.getElementById('flipCounter');
  var totalEl = doc.getElementById('flipTotal');
  var dotsEl = doc.getElementById('flipDots');

  if (stage && captionEl) {
    var cards = [];
    var dots = [];
    var current = 0;   /* snapped photo index */
    var position = 0;  /* continuous position while dragging (e.g. 2.4) */
    var step = 200;    /* distance in px between two photo centres */
    var activePointer = null;
    var dragStartX = 0;
    var dragStartPos = 0;
    var dragMoved = false;
    var suppressClick = false;

    GALLERY.forEach(function (item, i) {
      var card = doc.createElement('div');
      card.className = 'sheet';
      card.setAttribute('data-index', String(i));

      var front = doc.createElement('div');
      front.className = 'sheet__face sheet__front';

      var img = doc.createElement('img');
      img.className = 'sheet__img';
      img.src = encodePath(item.src);
      img.alt = item.alt;
      img.loading = i < 3 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      img.width = 800;
      img.height = 1000;

      var overlay = doc.createElement('div');
      overlay.className = 'sheet__overlay';

      var meta = doc.createElement('div');
      meta.className = 'sheet__meta';

      var kicker = doc.createElement('span');
      kicker.className = 'sheet__kicker';
      kicker.textContent = item.kicker;

      var caption = doc.createElement('p');
      caption.className = 'sheet__caption';
      caption.textContent = item.caption;

      meta.appendChild(kicker);
      meta.appendChild(caption);

      /* Soft blurred copy fills the frame so the real photo is never cropped. */
      var backdrop = doc.createElement('img');
      backdrop.className = 'sheet__bg';
      backdrop.src = encodePath(item.src);
      backdrop.alt = '';
      backdrop.setAttribute('aria-hidden', 'true');
      backdrop.draggable = false;
      backdrop.loading = 'lazy';
      backdrop.decoding = 'async';

      /* Dark layer that dims the side photos so the middle one stands out. */
      var shade = doc.createElement('span');
      shade.className = 'sheet__shade';
      shade.setAttribute('aria-hidden', 'true');

      front.appendChild(backdrop);
      front.appendChild(img);
      front.appendChild(overlay);
      front.appendChild(meta);
      front.appendChild(shade);

      card.appendChild(front);

      card.addEventListener('click', function () {
        if (suppressClick) return;
        if (i !== current) show(i);
      });

      stage.appendChild(card);
      cards.push(card);
      card.__shade = shade;
    });

    if (totalEl) totalEl.textContent = toFa(GALLERY.length);

    /* --- dots --- */
    if (dotsEl) {
      GALLERY.forEach(function (item, i) {
        var dot = doc.createElement('button');
        dot.type = 'button';
        dot.className = 'book__dot';
        dot.setAttribute('aria-label', 'نمایش تصویر ' + toFa(i + 1));
        if (i === 0) dot.setAttribute('aria-current', 'true');
        dot.addEventListener('click', function () {
          show(i);
        });
        dotsEl.appendChild(dot);
        dots.push(dot);
      });
    }

    function syncUI() {
      var item = GALLERY[current];
      captionEl.textContent = item.caption;
      if (counterEl) counterEl.textContent = toFa(pad2(current + 1));
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    function measure() {
      if (!cards.length) return;
      var w = stage.clientWidth || 560;
      var cw = cards[0].offsetWidth || w * 0.66;
      step = Math.max(1, cw * 0.58);
    }

    /* Place every photo around the middle in 3D. d = 0 is the active photo;
       d > 0 sits on the right (next in RTL), d < 0 on the left (previous).
       Swiping left brings the next photo in from the right, so the photos
       move left with the finger. */
    function render() {
      var maxI = GALLERY.length - 1;
      cards.forEach(function (card, i) {
        var d = i - position;
        var ad = Math.abs(d);
        var x = d * step;
        var tz = -Math.min(ad, 2.5) * 110;
        var ry = -Math.max(-1.45, Math.min(1.45, d)) * 46;
        var sc = 1 - Math.min(ad, 1.5) * 0.09;
        var op = ad > 2.6 ? 0 : Math.max(0, 1 - ad * 0.32);
        var shadeOp = Math.min(0.68, ad * 0.6);

        card.style.transform =
          'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,0,' + tz.toFixed(1) + 'px)' +
          ' rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        card.style.opacity = op.toFixed(3);
        card.style.pointerEvents = ad > 1.6 ? 'none' : '';
        if (card.__shade) card.__shade.style.opacity = shadeOp.toFixed(3);
        card.classList.toggle('is-active', i === current);
        card.classList.toggle('is-far', ad > 2.6);
        card.setAttribute('aria-hidden', i === current ? 'false' : 'true');
      });
      stage.setAttribute('data-current', String(current));
      stage.setAttribute('aria-label',
        'گالری کارگاه؛ تصویر ' + toFa(current + 1) + ' از ' + toFa(maxI + 1) +
        '. برای تصویر بعدی بکشید یا از کلیدهای جهت‌دار استفاده کنید.');
    }

    function show(index) {
      var maxI = GALLERY.length - 1;
      current = Math.max(0, Math.min(maxI, index));
      position = current;
      syncUI();
      render();
    }

    /* --- drag / swipe: the photos follow the finger or mouse in 3D --- */
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointer !== null) return;
      activePointer = e.pointerId;
      dragStartX = e.clientX;
      dragStartPos = position;
      dragMoved = false;
      stage.classList.add('is-dragging');
      try {
        if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
      } catch (err) { /* pointer already released */ }
      if (e.pointerType === 'mouse') e.preventDefault();
    });

    stage.addEventListener('pointermove', function (e) {
      if (activePointer !== e.pointerId) return;
      var dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;

      var maxI = GALLERY.length - 1;
      var next = dragStartPos - dx / step;  /* dragging left moves the photos left (next photo comes in) */
      if (next < 0) next = next * 0.35;     /* soft resistance at the two ends */
      if (next > maxI) next = maxI + (next - maxI) * 0.35;
      position = next;

      var nearest = Math.max(0, Math.min(maxI, Math.round(position)));
      if (nearest !== current) {
        current = nearest;
        syncUI();
      }
      render();
    });

    function endDrag(e) {
      if (activePointer === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activePointer) return;
      activePointer = null;
      stage.classList.remove('is-dragging');

      var maxI = GALLERY.length - 1;
      var startIndex = Math.round(dragStartPos);
      var target = Math.round(position);
      if (target === startIndex && Math.abs(position - dragStartPos) > 0.12) {
        target = startIndex + (position > dragStartPos ? 1 : -1);
      }
      target = Math.max(0, Math.min(maxI, target));

      if (dragMoved) {
        suppressClick = true;
        window.setTimeout(function () { suppressClick = false; }, 60);
      }
      show(target);
    }

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && activePointer === e.pointerId) endDrag(e);
    });

    /* Keyboard: in RTL the next photo sits on the right, so ArrowLeft goes forward. */
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { show(current + 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { show(current - 1); e.preventDefault(); }
      else if (e.key === 'Home') { show(0); e.preventDefault(); }
      else if (e.key === 'End') { show(GALLERY.length - 1); e.preventDefault(); }
    });

    function refresh() {
      measure();
      render();
    }

    window.addEventListener('resize', refresh);
    if ('ResizeObserver' in window) {
      new ResizeObserver(refresh).observe(stage);
    }

    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) {
      doc.fonts.ready.then(refresh).catch(function () { /* ignore */ });
    }

    syncUI();
    refresh();
    window.setTimeout(refresh, 120);
  }

  /* ---------------------------------------------------------
     8. Video playlist (muted autoplay while in view)
     --------------------------------------------------------- */
  var player = doc.getElementById('mainVideo');
  var thumbs = Array.prototype.slice.call(doc.querySelectorAll('.video-thumb'));
  var videoNow = doc.getElementById('videoNow');
  var userStarted = false;

  function playVideo() {
    if (!player) return;
    if (player.error) player.load();
    var attempt = player.play();
    if (attempt && typeof attempt.catch === 'function') attempt.catch(function () { /* autoplay blocked */ });
  }

  function selectVideo(thumb) {
    if (!player) return;
    thumbs.forEach(function (b) { b.classList.toggle('is-active', b === thumb); });
    if (videoNow && thumb.dataset.title) videoNow.textContent = thumb.dataset.title;

    player.pause();
    if (thumb.dataset.poster) player.setAttribute('poster', encodePath(thumb.dataset.poster));
    player.setAttribute('aria-label', 'ویدیو: ' + (thumb.dataset.title || ''));

    // Remove static <source> children so the new src wins.
    Array.prototype.slice.call(player.querySelectorAll('source')).forEach(function (s) {
      s.parentNode.removeChild(s);
    });
    player.src = encodePath(thumb.dataset.src);
    player.load();
    player.muted = true;
    player.play().catch(function () {
      // Autoplay can be blocked; a second attempt on the next tap usually works.
      if (videoNow) videoNow.textContent = (thumb.dataset.title || '') + ' — برای پخش، دکمه پخش را بزنید';
    });
  }

  thumbs.forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      userStarted = true;
      selectVideo(thumb);
    });
  });

  if (player && 'IntersectionObserver' in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !doc.hidden) {
          if (player.paused) playVideo();
        } else if (!player.paused) {
          player.pause();
        }
      });
    }, { threshold: 0.55 });
    videoObserver.observe(player);
  }

  if (player) {
    // Resume playback when the visitor comes back to the tab while the player is on screen.
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden || !player.paused) return;
      var rect = player.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) playVideo();
    });

    player.addEventListener('play', function () {
      if (thumbs.length && !userStarted) player.muted = true;
    });
    // Only report a real source failure; ignore harmless aborts while switching clips.
    player.addEventListener('error', function () {
      if (!videoNow) return;
      if (player.networkState === 3 && player.error) {
        videoNow.textContent = 'پخش این ویدیو ممکن نشد؛ لطفاً دوباره تلاش کنید';
      }
    });
    player.addEventListener('playing', function () {
      var active = doc.querySelector('.video-thumb.is-active');
      if (videoNow && active && active.dataset.title) videoNow.textContent = active.dataset.title;
    });
  }

  /* ---------------------------------------------------------
     9. Small polish: keep footer year and CSS var in sync
     --------------------------------------------------------- */
  function syncHeaderVar() {
    if (!header) return;
    var h = header.offsetHeight;
    if (h) root.style.setProperty('--header-h', h + 'px');
  }
  window.addEventListener('resize', syncHeaderVar);
  window.addEventListener('load', syncHeaderVar);
  syncHeaderVar();

  /* ---------------------------------------------------------
     10. Introduction: certificate slider
     --------------------------------------------------------- */
  var certRoot = doc.querySelector('.cert-slider');
  if (certRoot) {
    var certSlides = Array.prototype.slice.call(certRoot.querySelectorAll('.cert-slide'));
    var certStage = doc.getElementById('certStage');
    var certDots = doc.getElementById('certDots');
    var certPrev = doc.getElementById('certPrev');
    var certNext = doc.getElementById('certNext');
    var certBar = doc.getElementById('certProgress');
    var certIndex = 0;
    var certTimer = null;
    var certHover = false;
    var CERT_MS = 5200;

    function certPaintProgress(run) {
      if (!certBar) return;
      certBar.classList.remove('is-running');
      void certBar.offsetWidth;
      if (run && !reduceMotion && !certHover) certBar.classList.add('is-running');
    }

    function certRender(index) {
      if (!certSlides.length) return;
      certIndex = (index + certSlides.length) % certSlides.length;
      certSlides.forEach(function (slide, n) {
        var pos = n - certIndex;
        if (pos > certSlides.length / 2) pos -= certSlides.length;
        if (pos < -certSlides.length / 2) pos += certSlides.length;
        slide.setAttribute('data-pos', String(pos));
        slide.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
      if (certDots) {
        Array.prototype.forEach.call(certDots.children, function (dot, n) {
          dot.classList.toggle('is-active', n === certIndex);
          if (n === certIndex) dot.setAttribute('aria-current', 'true');
          else dot.removeAttribute('aria-current');
        });
      }
      certPaintProgress(true);
    }

    function certStop() {
      if (certTimer) {
        window.clearTimeout(certTimer);
        certTimer = null;
      }
    }

    function certSchedule() {
      certStop();
      if (reduceMotion || certHover) return;
      certTimer = window.setTimeout(function () {
        certRender(certIndex + 1);
        certSchedule();
      }, CERT_MS);
    }

    if (certDots) {
      certSlides.forEach(function (slide, n) {
        var dot = doc.createElement('button');
        dot.type = 'button';
        dot.className = 'cert-dot';
        dot.setAttribute('aria-label', 'نمایش گواهی ' + toFa(n + 1));
        dot.addEventListener('click', function () {
          certRender(n);
          certSchedule();
        });
        certDots.appendChild(dot);
      });
    }

    if (certPrev) certPrev.addEventListener('click', function () { certRender(certIndex - 1); certSchedule(); });
    if (certNext) certNext.addEventListener('click', function () { certRender(certIndex + 1); certSchedule(); });

    certRoot.addEventListener('pointerenter', function () { certHover = true; certStop(); certPaintProgress(false); });
    certRoot.addEventListener('pointerleave', function () { certHover = false; certSchedule(); });
    certRoot.addEventListener('focusin', function () { certHover = true; certStop(); certPaintProgress(false); });
    certRoot.addEventListener('focusout', function () { certHover = false; certSchedule(); });

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) certStop();
      else certSchedule();
    });

    if (certStage) {
      var certStartX = null;
      certStage.addEventListener('pointerdown', function (e) { certStartX = e.clientX; });
      certStage.addEventListener('pointerup', function (e) {
        if (certStartX === null) return;
        var dx = e.clientX - certStartX;
        certStartX = null;
        if (Math.abs(dx) < 40) return;
        certRender(certIndex + (dx < 0 ? 1 : -1));
        certSchedule();
      });
      certStage.addEventListener('pointercancel', function () { certStartX = null; });
    }

    certRender(0);
    certSchedule();
  }

  /* ---------------------------------------------------------
     11. Copy card / SHEBA number
     --------------------------------------------------------- */
  var copyToast = doc.getElementById('copyToast');
  var copyToastTimer = null;

  function showCopyToast(message) {
    if (!copyToast) return;
    copyToast.textContent = message;
    copyToast.classList.add('is-visible');
    if (copyToastTimer) window.clearTimeout(copyToastTimer);
    copyToastTimer = window.setTimeout(function () {
      copyToast.classList.remove('is-visible');
    }, 2400);
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-copy]'), function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy') || '';
      var label = button.getAttribute('data-copy-label') || 'شماره';
      var textEl = button.querySelector('[data-copy-text]');
      var original = textEl ? textEl.textContent : '';

      function copied() {
        button.classList.add('is-copied');
        if (textEl) textEl.textContent = 'کپی شد';
        showCopyToast(label + ' کپی شد');
        window.setTimeout(function () {
          button.classList.remove('is-copied');
          if (textEl) textEl.textContent = original;
        }, 2000);
      }

      function fallbackCopy() {
        try {
          var field = doc.createElement('textarea');
          field.value = value;
          field.setAttribute('readonly', '');
          field.style.position = 'fixed';
          field.style.insetBlockStart = '-1000px';
          doc.body.appendChild(field);
          field.select();
          doc.execCommand('copy');
          doc.body.removeChild(field);
          copied();
        } catch (err) {
          showCopyToast('کپی نشد؛ لطفاً دستی انتخاب کنید');
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(copied, fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  });

  /* ---------------------------------------------------------
     12. Reading progress bar
     --------------------------------------------------------- */
  var scrollBar = doc.getElementById('scrollProgress');
  var scrollQueued = false;

  function paintScrollProgress() {
    scrollQueued = false;
    if (!scrollBar) return;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    scrollBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }

  if (scrollBar) {
    window.addEventListener('scroll', function () {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(paintScrollProgress);
    }, { passive: true });
    window.addEventListener('resize', paintScrollProgress);
    paintScrollProgress();
  }
})();

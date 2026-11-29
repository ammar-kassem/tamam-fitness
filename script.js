/* =========================================================================
   تمام فيتنس | Tamam Fitness — script.js
   Vanilla JS, no dependencies.
   ========================================================================= */
(() => {
  'use strict';

  /* -----------------------------------------------------------------------
     CONFIG
     REPLACE (optional): set your Calendly link ONCE here and every booking
     button on the page will use it, e.g.
       calendlyUrl: 'https://calendly.com/your-name/discovery-call'
     Leave it empty to use the href written in index.html instead.
     ----------------------------------------------------------------------- */
  const CONFIG = {
    calendlyUrl: 'https://calendly.com/bodyshifaa/30min'
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  /* ---------- Booking links ---------- */
  function initBookingLinks() {
    const links = $$('[data-calendly]');
    if (CONFIG.calendlyUrl) {
      links.forEach((a) => { a.href = CONFIG.calendlyUrl; });
    } else if (links.some((a) => a.href.includes('YOUR-USERNAME'))) {
      console.info('[Tamam Fitness] Calendly placeholder still in use. Set CONFIG.calendlyUrl in script.js or edit the links in index.html.');
    }
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- Social links: open real URLs in a new tab, ignore "#" placeholders ---------- */
  function initSocialLinks() {
    $$('a[data-social]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') {
        a.addEventListener('click', (e) => e.preventDefault());
      } else {
        a.target = '_blank';
        a.rel = 'noopener';
      }
    });
  }

  /* ---------- Scroll progress bar ---------- */
  function initProgress() {
    const bar = $('.progress__bar');
    if (!bar) return;
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      bar.style.transform = `scaleX(${p})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Scroll reveal (staggering comes from --i in the HTML) ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;
    if (!hasIO || reduceMotion) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Animated counters ---------- */
  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length || !hasIO || reduceMotion) return; // final numbers stay as written

    const run = (el) => {
      const to = Number(el.dataset.count);
      const from = Number(el.dataset.from || 0);
      const duration = Number(el.dataset.duration || 1800);
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(from + (to - from) * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    counters.forEach((el) => { el.textContent = el.dataset.from || 0; });
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { run(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  }

  /* ---------- Subtle magnetic buttons (mouse only) ---------- */
  function initMagnetic() {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const clamp = (n, max) => Math.max(-max, Math.min(max, n));
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.setProperty('--mx', `${clamp(x * 0.12, 8).toFixed(1)}px`);
        el.style.setProperty('--my', `${clamp(y * 0.2, 6).toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------- Image fallbacks while placeholders are still in place ---------- */
  function placeholderSVG(w, h) {
    const s = Math.round(w * 0.2);
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5E9B8"/><stop offset="1" stop-color="#A8C9AD"/></linearGradient></defs>` +
      `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
      `<g transform="translate(${(w - s) / 2} ${(h - s * 0.8) / 2}) scale(${s / 100})" fill="none" stroke="#214C43" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55">` +
      `<rect x="0" y="0" width="100" height="80" rx="12"/><circle cx="30" cy="26" r="8"/><path d="M0 64l32-24 26 20 18-14 24 20"/></g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function initImageFallbacks() {
    $$('img[data-fallback]').forEach((img) => {
      const apply = () => {
        if (img.dataset.failed) return;
        img.dataset.failed = 'true';
        if (img.dataset.fallback === 'placeholder') {
          img.src = placeholderSVG(
            Number(img.getAttribute('width')) || 800,
            Number(img.getAttribute('height')) || 1000
          );
        } else {
          img.hidden = true;
        }
      };
      img.addEventListener('error', apply);
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) apply();
    });
  }

  /* ---------- Testimonials slider (native scroll-snap + arrows, progress, mouse drag) ---------- */
  function initSlider() {
    const scroller = $('.reviews');
    const prev = $('.slider__btn--prev');
    const next = $('.slider__btn--next');
    const thumb = $('.slider__thumb');
    if (!scroller) return;

    // In RTL the scroll position runs into negative numbers, so normalise direction
    const dir = () => (getComputedStyle(scroller).direction === 'rtl' ? -1 : 1);
    const position = () => Math.abs(scroller.scrollLeft);
    const maxScroll = () => scroller.scrollWidth - scroller.clientWidth;

    const update = () => {
      const max = maxScroll();
      const ratio = max > 0 ? Math.min(position() / max, 1) : 0;
      const size = scroller.scrollWidth > 0 ? Math.min(scroller.clientWidth / scroller.scrollWidth, 1) * 100 : 100;
      if (thumb) {
        thumb.style.width = `${size}%`;
        thumb.style.insetInlineStart = `${ratio * (100 - size)}%`;
      }
      const atStart = position() < 4;
      const atEnd = max <= 0 || position() >= max - 4;
      [[prev, atStart], [next, atEnd]].forEach(([btn, disabled]) => {
        if (!btn) return;
        btn.disabled = disabled;
        btn.style.opacity = disabled ? '0.4' : '';
      });
    };

    const go = (step) => {
      scroller.scrollBy({
        left: step * dir() * scroller.clientWidth * 0.85,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    };
    if (next) next.addEventListener('click', () => go(1));   // next = further along the reading direction
    if (prev) prev.addEventListener('click', () => go(-1));

    scroller.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    scroller.querySelectorAll('img').forEach((img) => img.addEventListener('load', update));
    update();

    // Mouse drag (touch and trackpads already scroll natively)
    let down = false, moved = false, startX = 0, startScroll = 0;
    scroller.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false;
      startX = e.clientX; startScroll = scroller.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; scroller.classList.add('is-dragging'); }
      if (moved) scroller.scrollLeft = startScroll - dx;
    });
    const stop = () => {
      if (!down) return;
      down = false;
      scroller.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    // A drag must not open the lightbox
    scroller.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
  }

  /* ---------- Focus trap shared by the modal and the lightbox ---------- */
  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    const focusables = $$('button, [href], iframe, [tabindex]:not([tabindex="-1"])', container)
      .filter((el) => !el.disabled && el.getClientRects().length);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Video modal ---------- */
  function initVideoModal() {
    const modal = $('#video-modal');
    const frame = $('#video-frame');
    const triggers = $$('[data-video]');
    if (!modal || !frame || !triggers.length) return;

    const closeBtn = $('.modal__close', modal);
    let lastFocus = null;

    const buildSrc = (url) => {
      try {
        const u = new URL(url, window.location.href);
        u.searchParams.set('autoplay', '1');
        u.searchParams.set('rel', '0');
        return u.toString();
      } catch (_) { return url; }
    };

    const open = (trigger) => {
      lastFocus = trigger;
      frame.title = trigger.dataset.title || 'مشغل الفيديو';
      frame.src = buildSrc(trigger.dataset.video);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeBtn.focus({ preventScroll: true });
    };

    const close = () => {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      frame.src = 'about:blank'; // unloading the iframe stops playback immediately
      document.body.classList.remove('modal-open');
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    triggers.forEach((t) => t.addEventListener('click', () => open(t)));
    // Click anywhere outside the video frame (backdrop or close button) closes it
    modal.addEventListener('click', (e) => { if (!e.target.closest('.modal__frame')) close(); });
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else trapFocus(modal, e);
    });
  }

  /* ---------- Testimonial lightbox ---------- */
  function initLightbox() {
    const box = $('#lightbox');
    const thumbs = $$('.review');
    if (!box || !thumbs.length) return;

    const img = $('.lightbox__img', box);
    const closeBtn = $('.lightbox__close', box);
    const prevBtn = $('.lightbox__nav--prev', box);
    const nextBtn = $('.lightbox__nav--next', box);
    let index = 0;
    let lastFocus = null;

    const show = (i, animate = true) => {
      index = (i + thumbs.length) % thumbs.length;
      const src = thumbs[index].querySelector('img');
      const apply = () => {
        img.src = src.currentSrc || src.src;
        img.alt = src.alt;
        img.classList.remove('is-swapping');
      };
      if (animate && !reduceMotion) {
        img.classList.add('is-swapping');
        setTimeout(apply, 220);
      } else {
        apply();
      }
    };

    const open = (i, trigger) => {
      lastFocus = trigger;
      show(i, false);
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeBtn.focus({ preventScroll: true });
    };

    const close = () => {
      if (!box.classList.contains('is-open')) return;
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    thumbs.forEach((t, i) => t.addEventListener('click', () => open(i, t)));
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => show(index - 1));
    nextBtn.addEventListener('click', () => show(index + 1));

    // Click outside the image closes it
    box.addEventListener('click', (e) => {
      if (e.target === box || e.target.classList.contains('lightbox__figure')) close();
    });

    // RTL: the left arrow goes to the next image, the right arrow to the previous one
    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(index + 1);
      else if (e.key === 'ArrowRight') show(index - 1);
      else trapFocus(box, e);
    });

    // Swipe on touch screens (swipe left = next, as the page reads right to left)
    let startX = null;
    box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) < 50) return;
      show(dx < 0 ? index + 1 : index - 1);
    }, { passive: true });
  }

  /* ---------- Init ---------- */
  initBookingLinks();
  initYear();
  initSocialLinks();
  initImageFallbacks();
  initProgress();
  initReveal();
  initCounters();
  initMagnetic();
  initSlider();
  initVideoModal();
  initLightbox();
})();

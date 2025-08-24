(function() {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const on = (el, evt, handler, opts) => el && el.addEventListener(evt, handler, opts);
  const debounce = (fn, wait = 100) => {
    let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn.apply(null, args), wait); };
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Footer year
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Smooth scroll for in-page links
    $$('a[href^="#"].smooth-link, nav a.nav-link[href^="#"]').forEach(anchor => {
      on(anchor, 'click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId && targetId.length > 1) {
          const targetEl = $(targetId);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    // Back to top button
    const backToTop = $('#backToTop');
    const toggleBackToTop = () => {
      if (window.scrollY > 600) backToTop?.classList.add('show'); else backToTop?.classList.remove('show');
    };
    on(window, 'scroll', debounce(toggleBackToTop, 50));
    on(backToTop, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    toggleBackToTop();

    // Bootstrap ScrollSpy
    if (bootstrap?.ScrollSpy) {
      new bootstrap.ScrollSpy(document.body, { target: '#mainNav', offset: 100 });
    }

    // Mega dropdown hover for lg+
    const dropdownItem = $('#servicesDropdownItem');
    const dropdownMenu = dropdownItem?.querySelector('.dropdown-menu');
    const dropdownToggle = $('#servicesDropdown');
    const showDropdown = () => {
      dropdownItem?.classList.add('show');
      dropdownMenu?.classList.add('show');
      dropdownToggle?.setAttribute('aria-expanded', 'true');
    };
    const hideDropdown = () => {
      dropdownItem?.classList.remove('show');
      dropdownMenu?.classList.remove('show');
      dropdownToggle?.setAttribute('aria-expanded', 'false');
    };
    const isLg = () => window.matchMedia('(min-width: 992px)').matches;
    if (dropdownItem && dropdownMenu) {
      on(dropdownItem, 'mouseenter', () => { if (isLg()) showDropdown(); });
      on(dropdownItem, 'mouseleave', () => { if (isLg()) hideDropdown(); });
    }

    // Reveal-on-scroll
    const revealables = [];
    ['.card', '.stat-card', '.pricing-card', '.team-card', '.service-card', '.shadow-hover']
      .forEach(sel => $$(sel).forEach(el => { el.classList.add('reveal-init'); revealables.push(el); }));
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          entry.target.classList.remove('reveal-init');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealables.forEach(el => revealObserver.observe(el));

    // Counters
    const counterEls = $$('[data-counter]');
    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute('data-counter') || '0', 10);
      const duration = 1200; const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        el.textContent = Math.floor(target * p).toLocaleString('uz-UZ');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const countersObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counterEls.forEach(el => countersObserver.observe(el));

    // Portfolio filter
    const filterBtns = $$('#portfolio [data-filter]');
    const items = $$('#portfolioGrid .portfolio-item');
    filterBtns.forEach(btn => on(btn, 'click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      items.forEach(item => {
        const cat = item.getAttribute('data-category');
        const show = filter === '*' || filter === cat;
        item.style.display = show ? '' : 'none';
      });
    }));

    // Lightbox modal
    const lightbox = $('#lightboxModal');
    if (lightbox) {
      lightbox.addEventListener('show.bs.modal', (event) => {
        const trigger = event.relatedTarget;
        const imgSrc = trigger?.getAttribute('data-img') || '';
        const title = trigger?.getAttribute('data-title') || 'Loyiha';
        const imgEl = $('#lightboxImg');
        const titleEl = $('#lightboxTitle');
        if (imgEl) imgEl.setAttribute('src', imgSrc);
        if (titleEl) titleEl.textContent = title;
      });
    }

    // Parallax
    const layer1 = $('.layer-1');
    const layer2 = $('.layer-2');
    const enableParallax = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onScrollParallax = () => {
      const y = window.scrollY || 0;
      const t1 = `translate3d(0, ${y * 0.08}px, 0)`;
      const t2 = `translate3d(0, ${y * 0.14}px, 0)`;
      if (layer1) layer1.style.transform = t1;
      if (layer2) layer2.style.transform = t2;
    };
    if (enableParallax) {
      on(window, 'scroll', onScrollParallax, { passive: true });
      onScrollParallax();
    }

    // Form validation + mock submit
    const form = $('#contactForm');
    if (form) {
      on(form, 'submit', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!form.checkValidity()) {
          form.classList.add('was-validated');
          return;
        }
        const btn = form.querySelector('button[type="submit"]');
        const success = $('#formSuccess');
        btn?.setAttribute('disabled', 'true');
        try {
          await new Promise(res => setTimeout(res, 700));
          success?.classList.remove('d-none');
          form.reset();
          form.classList.remove('was-validated');
          setTimeout(() => success?.classList.add('d-none'), 3000);
        } finally {
          btn?.removeAttribute('disabled');
        }
      });
    }
  });
})();
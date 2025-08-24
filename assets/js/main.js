(()=>{
  'use strict';

  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));

  // Year in footer
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Bootstrap ScrollSpy
  try { new bootstrap.ScrollSpy(document.body, { target: '#mainNav', offset: 100 }); } catch {}

  // Smooth scroll for internal links and indicator
  function smoothScrollTo(target){
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.pageYOffset - 70;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  $$('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const href = a.getAttribute('href');
      if (href && href.length>1){
        e.preventDefault();
        smoothScrollTo(href);
        // close navbar on mobile
        const navCollapse = $('#navbarSupportedContent');
        if (navCollapse && navCollapse.classList.contains('show')){
          new bootstrap.Collapse(navCollapse).hide();
        }
      }
    });
  });
  const scrollBtn = $('.scroll-indicator');
  if (scrollBtn){ scrollBtn.addEventListener('click', ()=>smoothScrollTo(scrollBtn.dataset.scrollTo)); }

  // Back to top visibility
  const backToTop = $('#backToTop');
  function onScroll(){
    if (!backToTop) return;
    if (window.scrollY > 600) backToTop.classList.add('show'); else backToTop.classList.remove('show');
    // Parallax effect
    const offset = window.scrollY;
    const f = Math.min(1, offset/600);
    $$('.hero .hero-bg').forEach((layer, idx)=>{
      const strength = (idx+1)*8; // subtle
      layer.style.transform = `translateY(${f*strength}px)`;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (backToTop){ backToTop.addEventListener('click', ()=>window.scrollTo({top:0, behavior:'smooth'})); }

  // Reveal on scroll
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if (entry.isIntersecting){ entry.target.classList.add('in-view'); io.unobserve(entry.target); }
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el=>io.observe(el));

  // Portfolio filter
  const filterButtons = $$('#portfolio [data-filter]');
  const items = $$('#portfolioGrid .portfolio-item');
  filterButtons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      filterButtons.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      items.forEach(it=>{
        const show = cat==='all' || it.dataset.category===cat;
        it.style.display = show ? '' : 'none';
      });
    });
  });

  // Portfolio lightbox
  const lightboxModal = $('#lightboxModal');
  const lightboxImage = $('#lightboxImage');
  if (lightboxModal && lightboxImage){
    $('#portfolioGrid').addEventListener('click', (e)=>{
      const target = e.target.closest('img[data-large]');
      if (!target) return;
      lightboxImage.src = target.getAttribute('data-large');
      const modal = new bootstrap.Modal(lightboxModal);
      modal.show();
    });
    lightboxModal.addEventListener('hidden.bs.modal', ()=>{ lightboxImage.removeAttribute('src'); });
  }

  // Mega-dropdown: "Batafsil" scroll to service and expand
  $$('.mega-dropdown [data-service-target]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const targetId = btn.getAttribute('data-service-target');
      const card = document.getElementById(targetId);
      if (!card) return;
      smoothScrollTo(card);
      const collapseEl = card.querySelector('.collapse');
      if (collapseEl){ new bootstrap.Collapse(collapseEl, { toggle: false }).show(); }
      // close dropdown if open
      const dd = btn.closest('.dropdown-menu');
      if (dd){ dd.classList.remove('show'); }
    });
  });

  // Contact form validation + mock submit
  const form = $('#contactForm');
  if (form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      if (!form.checkValidity()){
        form.classList.add('was-validated');
        return;
      }
      form.classList.remove('was-validated');
      const alertEl = $('#formAlert');
      // simulate async
      form.querySelector('button[type="submit"]').disabled = true;
      setTimeout(()=>{
        form.reset();
        form.querySelector('button[type="submit"]').disabled = false;
        if (alertEl){ alertEl.classList.remove('d-none'); setTimeout(()=>alertEl.classList.add('d-none'), 4000); }
      }, 800);
    });
  }

  // Stat counters when in view
  const counterObserver = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target')||'0',10);
      let cur = 0;
      const step = Math.max(1, Math.round(target/60));
      const timer = setInterval(()=>{
        cur += step;
        if (cur >= target){ cur = target; clearInterval(timer); }
        el.textContent = cur.toString();
      }, 16);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  $$('.stat').forEach(el=>counterObserver.observe(el));
})();


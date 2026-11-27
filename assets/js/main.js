/* =========================================================
   AL EMAAR — main.js
   ========================================================= */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA_NUMBER = '966590968917';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- Language (EN / AR + RTL) ---------- */
  const BS = {
    ltr: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
    rtl: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css'
  };
  const dicts = window.AE_I18N || { ar: {} };
  const originals = new Map();
  const originalPh = new Map();
  const metaDesc = $('meta[name="description"]');
  const metaEn = { title: document.title, desc: metaDesc ? metaDesc.content : '' };
  let currentLang = 'en';

  $$('[data-i18n]').forEach(el => originals.set(el, el.innerHTML));
  $$('[data-i18n-ph]').forEach(el => originalPh.set(el, el.placeholder));

  function setLang(lang) {
    const isAr = lang === 'ar';
    const dict = isAr ? (dicts.ar || {}) : {};
    const root = document.documentElement;

    root.lang = isAr ? 'ar' : 'en';
    root.dir = isAr ? 'rtl' : 'ltr';
    const bs = $('#bootstrap-css');
    if (bs) {
      const target = isAr ? BS.rtl : BS.ltr;
      if (bs.href !== target) bs.href = target;
    }

    originals.forEach((en, el) => {
      const key = el.dataset.i18n;
      el.innerHTML = (isAr && dict[key]) ? dict[key] : en;
    });
    originalPh.forEach((en, el) => {
      const key = el.dataset.i18nPh;
      el.placeholder = (isAr && dict[key]) ? dict[key] : en;
    });

    document.title = (isAr && dict['meta.title']) || metaEn.title;
    if (metaDesc) metaDesc.content = (isAr && dict['meta.desc']) || metaEn.desc;

    $('#langLabel').textContent = isAr ? 'English' : 'العربية';
    $('#langToggle').setAttribute('aria-label', isAr ? 'Switch to English' : 'التبديل إلى العربية');

    currentLang = lang;
    store.set('ae-lang', lang);
  }

  if (window.AE_START_LANG === 'ar') setLang('ar');
  $('#langToggle').addEventListener('click', () => setLang(currentLang === 'ar' ? 'en' : 'ar'));

  /* ---------- Header on scroll + back-to-top ---------- */
  const header = $('#siteHeader');
  const toTop = $('#toTop');
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 30);
    toTop.classList.toggle('show', y > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------- Close mobile menu on link click ---------- */
  const navCollapse = $('#mainNav');
  $$('#mainNav a').forEach(a => a.addEventListener('click', () => {
    if (navCollapse.classList.contains('show') && window.bootstrap) {
      window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
    }
  }));

  /* ---------- Active nav link (scroll spy) ---------- */
  const navLinks = $$('.navbar-nav .nav-link');
  const sections = navLinks.map(l => $(l.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-in'));
  } else {
    const revealer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealer.observe(el));
  }

  /* ---------- Counters ---------- */
  const fmt = new Intl.NumberFormat('en-US');
  const counters = $$('[data-count]');
  const runCounter = el => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = fmt.format(target); return; }
    const dur = 1800;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt.format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(c => countObs.observe(c));

  /* ---------- Hero: live camera clock + smart toggles ---------- */
  const camTime = $('#camTime');
  const pad = n => String(n).padStart(2, '0');
  const updateClock = () => {
    const d = new Date();
    camTime.textContent = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };
  if (camTime) { updateClock(); setInterval(updateClock, 1000); }

  if (!reduceMotion) {
    const toggles = $$('.js-cycle');
    setInterval(() => toggles.forEach(t => t.classList.toggle('on')), 2800);
  }

  /* ---------- Subtle 3D tilt (desktop pointers only) ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach(card => {
      const max = 5;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Hide broken / missing images gracefully ---------- */
  $$('img').forEach(img => {
    const mark = () => img.classList.add('is-missing');
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) mark();
    img.addEventListener('error', mark, { once: true });
    img.addEventListener('load', () => img.classList.remove('is-missing'));
  });

  /* ---------- Project filter ---------- */
  const filterBtns = $$('.filter-btn');
  const items = $$('.project-item');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterBtns.forEach(b => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active);
    });
    items.forEach(item => {
      const show = f === 'all' || item.dataset.cat === f;
      item.classList.toggle('is-hidden', !show);
      item.classList.remove('pop');
      if (show) { void item.offsetWidth; item.classList.add('pop', 'is-in'); }
    });
  }));

  /* ---------- Lightbox ---------- */
  const lbEl = $('#lightbox');
  $$('.project-card').forEach(card => card.addEventListener('click', () => {
    if (!window.bootstrap) return;
    const img = $('img', card);
    $('#lbImg').src = img.currentSrc || img.src;
    $('#lbImg').alt = img.alt;
    $('#lbTitle').textContent = $('.project-title', card).textContent;
    $('#lbCat').textContent = $('.project-cat', card).textContent;
    window.bootstrap.Modal.getOrCreateInstance(lbEl).show();
  }));

  /* ---------- Quote form → WhatsApp ---------- */
  const form = $('#quote');
  const success = $('#formSuccess');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const phone = form.phone;
    const digits = phone.value.replace(/[^\d]/g, '');
    phone.setCustomValidity(digits.length >= 9 && digits.length <= 15 ? '' : 'invalid');

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      const firstInvalid = $(':invalid', form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const lines = [
      '*New quotation request — AL EMAAR website*',
      '',
      `Name: ${data.get('name')}`,
      `Phone: ${data.get('phone')}`,
      data.get('email') ? `Email: ${data.get('email')}` : null,
      `Service: ${data.get('service')}`,
      data.get('property') ? `Property: ${data.get('property')}` : null,
      data.get('message') ? `Details: ${data.get('message')}` : null,
      `Language: ${currentLang.toUpperCase()}`
    ].filter(Boolean);

    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');

    success.hidden = false;
    form.reset();
    form.classList.remove('was-validated');
    setTimeout(() => { success.hidden = true; }, 9000);
  });

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
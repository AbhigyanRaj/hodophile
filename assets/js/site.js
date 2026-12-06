/* hodophile · shared motion + interactions */
(() => {
  const root = document.documentElement;
  if (location.search.includes('shot')) { root.classList.add('is-shot'); root.style.setProperty('--hero-h', '900px'); root.style.setProperty('--phero-h', '800px'); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (reduce || !hasGsap) root.classList.add('no-motion');
  const motion = !reduce && hasGsap;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---- smooth scroll ---- */
  let lenis = null;
  if (motion) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }
  const scrollTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    lenis ? lenis.scrollTo(el, { offset: -80, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return; e.preventDefault(); closeMenu(); scrollTo(t);
  }));

  /* ---- nav ---- */
  const nav = $('.nav');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 40 || nav.dataset.solid === '1');
      nav.classList.toggle('is-hidden', y > 700 && y > lastY + 2 && !document.body.classList.contains('menu-open'));
      if (y < lastY - 2) nav.classList.remove('is-hidden');
    }
    const wa = $('.wa-float'); if (wa) wa.classList.toggle('is-in', y > 600);
    const rb = $('.ribbon'); if (rb) rb.classList.toggle('is-in', y > 600 || !$('[data-hero], .phero'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = $('.nav__burger');
  function closeMenu() { document.body.classList.remove('menu-open'); lenis && lenis.start(); }
  burger && burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    lenis && (open ? lenis.stop() : lenis.start());
  });

  /* ---- hero slideshow ---- */
  const hero = $('[data-hero]');
  if (hero) {
    const slides = $$('.hero__slide', hero), bars = $$('.hero__bar i', hero), cap = $('[data-hero-caption]', hero), idx = $('[data-hero-idx]', hero);
    let i = 0;
    const show = n => {
      slides.forEach((s, k) => s.classList.toggle('is-on', k === n));
      bars.forEach((b, k) => { b.classList.remove('is-on'); b.classList.toggle('is-done', k < n); });
      void (bars[n] && bars[n].offsetWidth); bars[n] && bars[n].classList.add('is-on');
      if (cap) cap.textContent = slides[n].dataset.caption || '';
      if (idx) idx.textContent = String(n + 1).padStart(2, '0');
    };
    show(0);
    if (slides.length > 1 && !reduce) setInterval(() => { i = (i + 1) % slides.length; show(i); }, 7000);
    if (motion) gsap.to($('.hero__slides', hero), { yPercent: 18, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---- text splitting ---- */
  const wordsOf = el => {
    const out = [];
    el.childNodes.forEach(n => {
      const tag = n.nodeType === 1 ? n.nodeName.toLowerCase() : null;
      if (tag === 'br') { out.push('<br>'); return; }
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (!t.trim()) out.push(' ');
        else out.push(tag ? `<span class="w"><${tag}>${t}</${tag}></span>` : `<span class="w">${t}</span>`);
      });
    });
    el.innerHTML = out.join('');
  };
  const toLines = el => {
    wordsOf(el);
    const lines = []; let top = null;
    $$('.w', el).forEach(w => {
      if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.outerHTML);
    });
    el.innerHTML = lines.map(l => `<span class="split-line"><span>${l.join(' ')}</span></span>`).join('');
  };

  if (motion) {
    document.fonts.ready.then(() => {
      $$('[data-split]').forEach(el => {
        toLines(el);
        const inner = $$('.split-line > span', el);
        const delay = parseFloat(el.dataset.delay || 0) + (el.closest('[data-hero]') ? (window.HERO_DELAY || 0) : 0);
        gsap.from(inner, {
          yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .09, delay,
          scrollTrigger: el.closest('[data-hero], .phero') ? null : { trigger: el, start: 'top 88%' }
        });
      });
      $$('[data-wordfade]').forEach(el => {
        wordsOf(el); el.classList.add('word-fade');
        const ws = $$('.w', el);
        ScrollTrigger.create({
          trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
          onUpdate: s => { const n = Math.round(s.progress * ws.length); ws.forEach((w, k) => w.style.color = k < n ? 'var(--ink)' : ''); }
        });
      });
      ScrollTrigger.refresh();
    });

    gsap.utils.toArray('[data-reveal]').forEach(el => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: parseFloat(el.dataset.delay || 0) + (el.closest('[data-hero]') ? (window.HERO_DELAY || 0) : 0), scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    gsap.utils.toArray('[data-reveal-img]').forEach(el => {
      const img = $('img', el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
      tl.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut' })
        .to(img, { scale: 1, duration: 2, ease: 'expo.out' }, '<.1');
    });
    gsap.utils.toArray('[data-parallax]').forEach(el => {
      const amt = parseFloat(el.dataset.parallax || 12);
      gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.utils.toArray('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', o = { v: 0 };
      gsap.to(o, { v: end, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' },
        onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-IN') + suf });
    });
    gsap.utils.toArray('[data-stagger]').forEach(g => {
      gsap.from(g.children, { opacity: 0, y: 36, duration: 1.1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: g, start: 'top 95%', once: true } });
    });
    // page hero background drift
    $$('.phero__bg img').forEach(img => gsap.to(img, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: img.closest('.phero'), start: 'top top', end: 'bottom top', scrub: true } }));
    $$('.phero__bg img').forEach(img => gsap.from(img, { scale: 1.15, duration: 2.4, ease: 'expo.out' }));
    $$('.cta__bg img').forEach(img => gsap.fromTo(img, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.closest('.cta'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  /* ---- rails ---- */
  $$('[data-rail]').forEach(wrap => {
    const rail = $('.rail', wrap);
    const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 20;
    $('[data-prev]', wrap)?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('[data-next]', wrap)?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
  });

  /* ---- chips + tabs ---- */
  $$('.chips[data-single]').forEach(g => g.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    $$('.chip', g).forEach(x => x.classList.toggle('is-on', x === c));
    g.dispatchEvent(new CustomEvent('pick', { detail: c.dataset.value }));
  }));
  $$('.chips:not([data-single])').forEach(g => g.addEventListener('click', e => { const c = e.target.closest('.chip'); c && c.classList.toggle('is-on'); }));

  /* ---- forms (preview only: no backend) ---- */
  $$('[data-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const wrap = f.closest('[data-form-wrap]') || f.parentElement;
    wrap.classList.add('is-sent');
    motion && gsap.from($('.form-done', wrap), { opacity: 0, y: 20, duration: 1, ease: 'expo.out' });
  }));
  $$('[data-ebar]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const svc = $('select', f)?.value, target = $('#enquire');
    if (target) {
      const sel = $('#enquire select'); if (sel && svc) sel.value = svc;
      scrollTo(target);
    }
  }));

  /* ---- cursor image preview (direction B) ---- */
  const hov = $('.hover-img');
  if (hov && matchMedia('(hover: hover)').matches) {
    const imgs = $$('img', hov); let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
    const loop = () => { x += (tx - x) * .14; y += (ty - y) * .14; hov.style.left = x + 'px'; hov.style.top = y + 'px'; requestAnimationFrame(loop); };
    loop();
    $$('[data-hover-img]').forEach(item => {
      item.addEventListener('mouseenter', () => { hov.classList.add('is-on'); imgs.forEach(im => im.classList.toggle('is-on', im.dataset.key === item.dataset.hoverImg)); });
      item.addEventListener('mouseleave', () => hov.classList.remove('is-on'));
    });
  }

  /* ---- magnetic buttons ---- */
  if (motion && matchMedia('(hover: hover)').matches) {
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .6, ease: 'expo.out' }); });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)' }));
    });
  }

  /* ---- page transitions (all pages) ---- */
  if (motion) {
    const cur = document.createElement('div'); cur.className = 'curtain'; cur.innerHTML = '<span class="wordmark">hodophile</span>';
    document.body.appendChild(cur);
    let came = false; try { came = sessionStorage.getItem('hp-tr') === '1'; sessionStorage.removeItem('hp-tr'); } catch (e) {}
    if (came) {
      cur.style.transform = 'translateY(0)'; $('.wordmark', cur).style.opacity = 1;
      requestAnimationFrame(() => { cur.style.transition = 'transform 1s cubic-bezier(.65,0,.35,1) .15s'; $('.wordmark', cur).style.transition = 'opacity .3s'; $('.wordmark', cur).style.opacity = 0; cur.style.transform = 'translateY(-100%)'; });
      setTimeout(() => { cur.style.transform = 'translateY(-100%)'; }, 1600);
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a || e.metaKey || e.ctrlKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash) || a.getAttribute('href').startsWith('#')) return;
      e.preventDefault();
      try { sessionStorage.setItem('hp-tr', '1'); } catch (err) {}
      cur.style.transition = 'none'; cur.style.transform = 'translateY(100%)';
      requestAnimationFrame(() => { cur.style.transition = 'transform .8s cubic-bezier(.65,0,.35,1)'; cur.style.transform = 'translateY(0)'; });
      setTimeout(() => location.href = url.href, 820);
    });
    addEventListener('pageshow', ev => { if (ev.persisted) { cur.style.transition = 'none'; cur.style.transform = 'translateY(100%)'; } });
  }

  // keep trigger positions right as images load and change layout
  if (motion) {
    let rt; const refresh = () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 150); };
    addEventListener('load', refresh);
    $$('img').forEach(im => { if (!im.complete) im.addEventListener('load', refresh, { once: true }); });
  }

  window.HP = { lenis, motion, scrollTo };
  const sy = new URLSearchParams(location.search).get('scrolly');
  if (sy) setTimeout(() => { lenis ? lenis.scrollTo(+sy, { immediate: true }) : scrollTo(0, +sy); }, 600);

  /* ---- year ---- */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();

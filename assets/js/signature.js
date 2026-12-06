/* hodophile · signature motion (direction A). Loads after site.js. */
(() => {
  const HP = window.HP || {};
  if (!HP.motion) { document.querySelector('.loader')?.remove(); return; }
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const lenis = HP.lenis;

  /* ---- 1. intro loader: CSS-driven, with a hard failsafe ---- */
  const loader = $('.loader');
  if (loader) {
    if (!window.HERO_DELAY) { loader.remove(); }
    else {
      const done = () => { if (!loader.isConnected) return; loader.remove(); document.documentElement.classList.remove('is-loading'); lenis && lenis.start(); try { sessionStorage.setItem('hp-intro', '1'); } catch (e) {} };
      document.documentElement.classList.add('is-loading'); lenis && lenis.stop();
      loader.classList.add('is-run');
      const count = $('[data-load-count]', loader); let v = 0;
      const iv = setInterval(() => { v = Math.min(100, v + 4); count && (count.textContent = String(v).padStart(3, '0')); if (v >= 100) clearInterval(iv); }, 50);
      loader.addEventListener('animationend', e => { if (e.animationName === 'loaderOut') done(); });
      setTimeout(done, 3400);
    }
  }

  /* ---- 2. hero exit on scroll ---- */
  const hero = $('[data-hero]');
  if (hero) {
    gsap.to($('.hero__content', hero), { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 20%', scrub: true } });
  }

  /* ---- 3. expanding image ---- */
  const ex = $('.expand');
  if (ex) {
    const media = $('.expand__media', ex), img = $('img', media), title = $('.expand__title', ex);
    const tl = gsap.timeline({ scrollTrigger: { trigger: ex, start: 'top top', end: 'bottom bottom', scrub: 1 } });
    tl.to(media, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 }, 0)
      .to(img, { scale: 1, ease: 'none', duration: 1 }, 0)
      .to(title, { scale: 1.08, ease: 'none', duration: 1 }, 0)
      .to($('.expand__cap', ex), { opacity: 1, duration: .2 }, .8);
    gsap.from($$('.expand__title .l > span', ex), { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: ex, start: 'top 60%' } });
  }

  /* ---- 4. pinned horizontal journeys ---- */
  const hs = $('.hs');
  if (hs) {
    const rail = $('.rail', hs), bar = $('.hs__progress i', hs);
    gsap.matchMedia().add('(min-width: 961px)', () => {
      const dist = () => rail.scrollWidth - (hs.querySelector('.wrap').clientWidth - 2 * parseFloat(getComputedStyle(hs.querySelector('.wrap')).paddingLeft));
      gsap.to(rail, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: hs, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: s => bar && (bar.style.transform = `scaleX(${s.progress})`) }
      });
      // gentle skew while moving
      const cards = $$('.card__media img', rail);
      gsap.fromTo(cards, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: hs, start: 'top top', end: () => '+=' + dist(), scrub: true } });
    });
  }

  /* ---- 5. story images: depth on scroll ---- */
  $$('.story').forEach(st => {
    const num = $('.num', st);
    num && gsap.from(num, { xPercent: -30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: st, start: 'top 70%' } });
  });

  /* ---- 6. stats: line draws ---- */
  const stats = $('.stats');
  if (stats) {
    stats.style.borderTopColor = 'transparent';
    const line = document.createElement('div');
    line.style.cssText = 'height:1px;background:var(--line);transform:scaleX(0);transform-origin:left';
    stats.parentNode.insertBefore(line, stats);
    gsap.to(line, { scaleX: 1, duration: 1.8, ease: 'expo.inOut', scrollTrigger: { trigger: stats, start: 'top 90%' } });
  }

  /* ---- 7. custom cursor ---- */
  if (matchMedia('(hover: hover)').matches) {
    const c = document.createElement('div'); c.className = 'cursor'; c.innerHTML = '<span></span>';
    document.body.appendChild(c);
    const label = $('span', c);
    const xTo = gsap.quickTo(c, 'x', { duration: .45, ease: 'expo.out' }), yTo = gsap.quickTo(c, 'y', { duration: .45, ease: 'expo.out' });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor]');
      const overUi = e.target.closest('a, button, input, select, textarea, label');
      c.classList.toggle('is-big', !!t);
      label.textContent = t ? t.dataset.cursor : '';
      c.classList.toggle('is-hidden', !!overUi && !t);
    });
    document.addEventListener('mouseleave', () => c.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => c.classList.remove('is-hidden'));
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();

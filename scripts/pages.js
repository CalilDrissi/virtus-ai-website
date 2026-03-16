/* ============================================
   VirtusOperandi — Shared Page Scripts
   Used on all inner pages (not home)
   ============================================ */

(function () {
  'use strict';

  // ── Lenis Smooth Scroll ──────────────────────
  const lenis = new Lenis({ lerp: 0.05, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);
  gsap.registerPlugin(ScrollTrigger);

  // ── Mobile Menu ──────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Nav scrolled state ───────────────────────
  const nav = document.getElementById('nav');
  if (nav) {
    nav.classList.add('nav--scrolled');
  }

  // ── Reveal-up animations ─────────────────────
  document.querySelectorAll('.reveal-up').forEach((el) => {
    gsap.to(el, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });

  // ── Page header fade-in ──────────────────────
  const pageHeader = document.querySelector('.page-header');
  if (pageHeader) {
    gsap.from(pageHeader.children, {
      y: 30,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      delay: 0.15,
    });
  }

  // ── Stat counters (reused from home) ─────────
  document.querySelectorAll('.stat-item__value[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const isFloat = target % 1 !== 0;
    const proxy = { val: 0 };
    gsap.to(proxy, {
      val: target,
      duration: 2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
      onUpdate: function () {
        if (isFloat) {
          el.textContent = proxy.val.toFixed(1) + suffix;
        } else {
          el.textContent = Math.round(proxy.val) + (target >= 500 ? '+' : '') + suffix;
        }
      },
    });
  });

  // ── Score ring SVGs ──────────────────────────
  document.querySelectorAll('.score-ring').forEach((ring) => {
    const circle = ring.querySelector('.score-ring__fill');
    const score = parseFloat(ring.dataset.score);
    const circumference = 2 * Math.PI * 70;
    const offset = circumference - (score / 100) * circumference;
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = circumference;
    gsap.to(circle, {
      strokeDashoffset: offset,
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: ring,
        start: 'top 60%',
        toggleActions: 'play none none none',
      },
    });
  });

  // ── Contact form stub ────────────────────────
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.contact__submit');
      const originalText = btn.textContent;
      btn.textContent = 'Message Sent!';
      btn.style.background = '#5b21b6';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        contactForm.reset();
      }, 2500);
    });
  }

  // ── Smooth scroll for anchor links ───────────
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72 });
      }
    });
  });
})();

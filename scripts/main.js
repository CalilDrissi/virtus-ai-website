/* ============================================
   VirtusOperandi — Main Scripts
   GSAP + ScrollTrigger + Lenis
   ============================================ */

(function () {
  'use strict';

  // ── Lenis Smooth Scroll ──────────────────────
  const lenis = new Lenis({
    lerp: 0.05,
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  // ── Register GSAP Plugin ─────────────────────
  gsap.registerPlugin(ScrollTrigger);

  // ── Mobile Menu ──────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ── Hero Brain Network (GSAP + ScrollTrigger) ──
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  // Scroll state — GSAP scrubs this 0→1 as hero scrolls out
  const scrollState = { progress: 0 };

  const dpr = window.devicePixelRatio || 1;

  function resizeCanvas() {
    const hero = canvas.parentElement;
    const w = hero ? hero.offsetWidth : window.innerWidth;
    const h = hero ? hero.offsetHeight : window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; });

  // ── Build brain-shaped node cloud ──
  let nodes = [];
  let connections = [];
  let pulses = [];
  let dataFragments = [];

  const DATA_STRINGS = [
    'MboCommand ▸', 'OEE: 87.3%', 'Apriso query...', 'FlexNet bind',
    'batch: B-4092', 'cycle: 42.1s', 'WO-2847 active', 'yield: 98.2%',
    'sensor: OK', 'SPC check ✓', 'schedule opt...', '3DEXP sync',
    'routing: R-19', 'defect: 0.02%', 'MTBF: 847h', 'MES → ERP',
    'operation: 12/15', 'recipe: v3.2', 'traceability ▸', 'ISA-95 L3',
    'downtime: 0m', 'vibration: OK', 'quality gate ✓', 'BOM verified',
    'lot track...', 'OPC-UA read', 'dispatching...', 'maintenance ▸',
  ];
  const NODE_COUNT = 280;
  const CONNECT_DIST = 200;

  function brainPoint(w, h) {
    // Fill the entire hero — denser in center, nodes reach all edges
    const cx = w / 2;
    const cy = h / 2;
    const region = Math.random();

    let x, y;
    if (region < 0.4) {
      // Left hemisphere — fills left half edge to edge
      const a = Math.random() * Math.PI * 2;
      const spread = 0.2 + Math.random() * 0.8;
      x = cx - w * 0.05 + Math.cos(a) * w * 0.48 * spread;
      y = cy + Math.sin(a) * h * 0.48 * spread;
    } else if (region < 0.8) {
      // Right hemisphere — fills right half edge to edge
      const a = Math.random() * Math.PI * 2;
      const spread = 0.2 + Math.random() * 0.8;
      x = cx + w * 0.05 + Math.cos(a) * w * 0.48 * spread;
      y = cy + Math.sin(a) * h * 0.48 * spread;
    } else if (region < 0.9) {
      // Central bridge
      const a = Math.random() * Math.PI * 2;
      const spread = 0.2 + Math.random() * 0.6;
      x = cx + Math.cos(a) * w * 0.12 * spread;
      y = cy + h * 0.1 + Math.sin(a) * h * 0.2 * spread;
    } else {
      // Edge scatter — ensures corners and edges have nodes
      x = Math.random() * w;
      y = Math.random() * h;
    }

    // Clamp to canvas with minimal padding
    x = Math.max(w * 0.01, Math.min(w * 0.99, x));
    y = Math.max(h * 0.01, Math.min(h * 0.99, y));
    return { x, y };
  }

  function buildBrain() {
    nodes = [];
    connections = [];
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    for (let i = 0; i < NODE_COUNT; i++) {
      const pt = brainPoint(w, h);
      // Organic drift — each node slowly oscillates
      const driftAngle = Math.random() * Math.PI * 2;
      const driftSpeed = 0.3 + Math.random() * 0.7;
      const driftRadius = 2 + Math.random() * 6;
      nodes.push({
        baseX: pt.x, baseY: pt.y,
        x: pt.x, y: pt.y,
        // Scatter targets for scroll disperse
        scatterX: pt.x + (Math.random() - 0.5) * w * 0.9,
        scatterY: pt.y + (Math.random() - 0.5) * h * 0.7 + h * 0.3,
        radius: 1.5 + Math.random() * 2,
        activation: 0,
        glow: 0,
        drift: { angle: driftAngle, speed: driftSpeed, radius: driftRadius },
      });
    }

    // Connect nearby nodes (organic, not layered)
    for (let i = 0; i < nodes.length; i++) {
      let connCount = 0;
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].baseX - nodes[j].baseX;
        const dy = nodes[i].baseY - nodes[j].baseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST && connCount < 5) {
          connections.push({ from: i, to: j, dist });
          connCount++;
        }
      }
    }
  }

  function rebuildOnResize() {
    resizeCanvas();
    buildBrain();
  }

  // Ensure canvas has correct dimensions before first build
  resizeCanvas();
  buildBrain();
  window.addEventListener('resize', rebuildOnResize);

  // Rebuild once more after full layout/paint to catch any sizing issues
  requestAnimationFrame(() => {
    resizeCanvas();
    buildBrain();
  });

  // ── GSAP scroll: progress 0→1 as hero scrolls out ──
  ScrollTrigger.create({
    trigger: '#hero',
    start: '60% top',
    end: 'bottom top',
    scrub: 0.5,
    onUpdate: (self) => { scrollState.progress = self.progress; },
  });

  // ── GSAP synaptic signals ──
  function fireSynapse() {
    // Pick a random starting node, trace through connected neighbors
    const startIdx = Math.floor(Math.random() * nodes.length);
    const visited = new Set([startIdx]);
    const path = [startIdx];

    // Walk 3–6 hops through connected nodes
    const hops = 3 + Math.floor(Math.random() * 4);
    let current = startIdx;
    for (let h = 0; h < hops; h++) {
      const neighbors = connections
        .filter((c) => (c.from === current || c.to === current))
        .map((c) => c.from === current ? c.to : c.from)
        .filter((n) => !visited.has(n));
      if (neighbors.length === 0) break;
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      visited.add(next);
      path.push(next);
      current = next;
    }

    const tl = gsap.timeline();
    path.forEach((nodeIdx, i) => {
      const node = nodes[nodeIdx];
      tl.to(node, { activation: 1, glow: 1, duration: 0.4, ease: 'sine.inOut' }, i * 0.35);
      tl.to(node, { activation: 0, glow: 0, duration: 1.8, ease: 'power2.out' }, i * 0.35 + 0.4);

      // Spawn a data fragment at every other firing node
      if (i % 2 === 0) {
        const frag = {
          text: DATA_STRINGS[Math.floor(Math.random() * DATA_STRINGS.length)],
          x: node.baseX + (Math.random() - 0.5) * 20,
          y: node.baseY - 8,
          alpha: 0,
          offsetY: 0,
          alive: true,
        };
        dataFragments.push(frag);
        tl.to(frag, { alpha: 0.7, offsetY: -6, duration: 0.3, ease: 'power2.out' }, i * 0.35);
        tl.to(frag, { alpha: 0, offsetY: -20, duration: 1.2, ease: 'power2.in', onComplete: () => { frag.alive = false; } }, i * 0.35 + 0.5);
      }

      if (i < path.length - 1) {
        const pulse = { progress: 0, fromIdx: nodeIdx, toIdx: path[i + 1], alive: true };
        pulses.push(pulse);
        tl.to(pulse, { progress: 1, duration: 0.7, ease: 'sine.inOut', onComplete: () => { pulse.alive = false; } }, i * 0.35 + 0.15);
      }
    });
  }

  function scheduleSynapses() {
    const count = scrollState.progress < 0.5 ? 1 : 1;
    for (let i = 0; i < count; i++) fireSynapse();
    const delay = 0.8 + Math.random() * 1.2 + scrollState.progress * 1.0;
    gsap.delayedCall(delay, scheduleSynapses);
  }

  gsap.delayedCall(0.8, () => {
    for (let i = 0; i < 3; i++) gsap.delayedCall(i * 0.5, fireSynapse);
    gsap.delayedCall(1.5, scheduleSynapses);
  });

  // ── Render loop ──
  let time = 0;
  function renderBrain() {
    time += 0.016;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const sp = scrollState.progress; // 0 = top, 1 = scrolled past

    ctx.clearRect(0, 0, w, h);

    // Ambient brain glow — fades out on scroll
    const glowAlpha = 0.07 * (1 - sp * 0.8);
    const cx = w / 2;
    const brainCy = h * 0.5;
    const g1 = ctx.createRadialGradient(cx, brainCy, 0, cx, brainCy, Math.max(w, h) * 0.75);
    g1.addColorStop(0, `rgba(139,92,246,${glowAlpha})`);
    g1.addColorStop(0.6, `rgba(124,58,237,${glowAlpha * 0.3})`);
    g1.addColorStop(1, 'rgba(10,10,10,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    // Mouse parallax factor
    const mxN = (mouseX - cx) / cx || 0;
    const myN = (mouseY - h * 0.4) / (h * 0.4) || 0;
    const parallaxFade = 1 - sp;

    // Update node positions: blend base→scatter based on scroll, add drift + mouse
    nodes.forEach((n) => {
      const drift = Math.sin(time * n.drift.speed + n.drift.angle) * n.drift.radius * (1 - sp * 0.5);
      const driftY = Math.cos(time * n.drift.speed * 0.7 + n.drift.angle) * n.drift.radius * 0.6 * (1 - sp * 0.5);

      // Lerp position: brain → scattered
      const bx = n.baseX + drift + mxN * 15 * parallaxFade;
      const by = n.baseY + driftY + myN * 10 * parallaxFade;
      n.x = bx + (n.scatterX - bx) * sp;
      n.y = by + (n.scatterY - by) * sp;
    });

    // Draw connections — curved, organic
    const globalAlphaConn = 1 - sp * 0.7;
    connections.forEach((c) => {
      const a = nodes[c.from];
      const b = nodes[c.to];
      const boost = Math.max(a.activation, b.activation);
      const distNow = Math.hypot(a.x - b.x, a.y - b.y);
      // Fade connections that get stretched by scatter
      const stretchFade = Math.max(0, 1 - (distNow / (CONNECT_DIST * 3)));
      const alpha = (0.04 + boost * 0.2) * globalAlphaConn * stretchFade;
      if (alpha < 0.005) return;

      // Curved line
      const midX = (a.x + b.x) / 2 + (a.y - b.y) * 0.15;
      const midY = (a.y + b.y) / 2 - (a.x - b.x) * 0.15;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(midX, midY, b.x, b.y);
      ctx.strokeStyle = `rgba(167,139,250,${alpha})`;
      ctx.lineWidth = 0.25 + boost * 0.6;
      ctx.stroke();
    });

    // Traveling pulses
    pulses = pulses.filter((p) => p.alive);
    pulses.forEach((p) => {
      const a = nodes[p.fromIdx];
      const b = nodes[p.toIdx];
      const t = p.progress;
      // Follow the same quadratic curve
      const midX = (a.x + b.x) / 2 + (a.y - b.y) * 0.15;
      const midY = (a.y + b.y) / 2 - (a.x - b.x) * 0.15;
      const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * midX + t * t * b.x;
      const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * midY + t * t * b.y;

      const pulseAlpha = (1 - sp * 0.6);
      const pSize = 18;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, pSize);
      grad.addColorStop(0, `rgba(255,255,255,${0.85 * pulseAlpha})`);
      grad.addColorStop(0.1, `rgba(220,200,255,${0.7 * pulseAlpha})`);
      grad.addColorStop(0.3, `rgba(167,139,250,${0.4 * pulseAlpha})`);
      grad.addColorStop(0.6, `rgba(139,92,246,${0.12 * pulseAlpha})`);
      grad.addColorStop(1, 'rgba(139,92,246,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(px - pSize, py - pSize, pSize * 2, pSize * 2);
    });

    // Draw nodes
    nodes.forEach((n) => {
      const fadeAlpha = 1 - sp * 0.4;

      // Outer glow
      if (n.glow > 0.01) {
        const glowR = 8 + n.glow * 10;
        const gg = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowR);
        gg.addColorStop(0, `rgba(167,139,250,${0.4 * n.glow * fadeAlpha})`);
        gg.addColorStop(0.5, `rgba(139,92,246,${0.12 * n.glow * fadeAlpha})`);
        gg.addColorStop(1, 'rgba(139,92,246,0)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Node dot — breathing size
      const breathe = 1 + Math.sin(time * 1.5 + n.baseX * 0.01) * 0.15;
      const r = (n.radius * 0.7 + n.activation * 1.5) * breathe;
      const baseAlpha = (0.15 + n.activation * 0.85) * fadeAlpha;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196,181,253,${baseAlpha})`;
      ctx.fill();

      // White-hot center on activation
      if (n.activation > 0.1) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(237,237,240,${n.activation * 0.9 * fadeAlpha})`;
        ctx.fill();
      }
    });

    // Draw data fragments
    dataFragments = dataFragments.filter((f) => f.alive);
    ctx.font = '9px "Inter", monospace';
    ctx.textAlign = 'center';
    dataFragments.forEach((f) => {
      if (f.alpha < 0.01) return;
      const fadeSp = 1 - sp * 0.5;
      ctx.fillStyle = `rgba(167,139,250,${f.alpha * fadeSp})`;
      ctx.fillText(f.text, f.x, f.y + f.offsetY);
    });

    requestAnimationFrame(renderBrain);
  }
  renderBrain();

  // ── Animation 1: Hero Text Reveal ───────────
  const heroLines = document.querySelectorAll('.hero-line');
  gsap.from(heroLines, {
    y: 80,
    opacity: 0,
    duration: 1.2,
    stagger: 0.15,
    ease: 'power3.out',
    delay: 0.3,
  });

  gsap.from('.hero__subtitle', {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
    delay: 0.9,
  });

  gsap.from('.hero__buttons', {
    y: 20,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    delay: 1.1,
  });

  gsap.from('.hero__scroll-indicator', {
    opacity: 0,
    duration: 1,
    delay: 1.5,
  });

  // Fade scroll indicator on scroll
  gsap.to('.hero__scroll-indicator', {
    opacity: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: '70% bottom',
      end: '90% bottom',
      scrub: true,
    },
  });

  // ── Animation 2: Section Numbers ────────────
  document.querySelectorAll('.section-number').forEach((el) => {
    gsap.from(el, {
      x: -20,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });
  });

  // ── Animation 3: Horizontal Carousel ────────
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  if (!isMobile) {
    const carouselTrack = document.getElementById('carouselTrack');
    const carouselWrapper = document.querySelector('.carousel-wrapper');

    if (carouselTrack && carouselWrapper) {
      // Wait for images to have layout dimensions
      const setupCarousel = () => {
        const trackWidth = carouselTrack.scrollWidth;
        const viewportWidth = window.innerWidth;
        const scrollDistance = trackWidth - viewportWidth;

        if (scrollDistance > 0) {
          // Cap scroll distance so it doesn't require excessive scrolling
          const pinnedScroll = Math.min(scrollDistance, viewportWidth * 1.2);
          gsap.to(carouselTrack, {
            x: -scrollDistance,
            ease: 'none',
            scrollTrigger: {
              trigger: '.products',
              start: 'top top',
              end: () => `+=${pinnedScroll}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        }
      };

      // Give images a moment to load for accurate scrollWidth
      if (document.readyState === 'complete') {
        setupCarousel();
      } else {
        window.addEventListener('load', setupCarousel);
      }
    }
  }

  // ── Animation 4: General Reveal-Up ──────────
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

  // ── Animation 5: Parallax Images ────────────
  document.querySelectorAll('.parallax-img img').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -15 },
      {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.service-item') || img.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  // ── Animation 6: Score Ring SVGs ────────────
  document.querySelectorAll('.score-ring').forEach((ring) => {
    const circle = ring.querySelector('.score-ring__fill');
    const score = parseFloat(ring.dataset.score);
    const circumference = 2 * Math.PI * 70; // r=70
    const offset = circumference - (score / 100) * circumference;

    // Set initial state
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

  // ── Animation 7: Stat Counters ──────────────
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

  // ── Impact Graph (Canvas) ───────────────────
  (function initImpactGraph() {
    const canvas = document.getElementById('impactCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const tooltip = document.getElementById('graphTooltip');
    const legendBtns = document.querySelectorAll('.impact-graph__legend-item');
    const metricCards = document.querySelectorAll('.impact-metric');
    const gdpr = window.devicePixelRatio || 1;

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const series = [
      { name: 'OEE', color: '#a78bfa', data: [62, 65, 69, 73, 76, 79, 82, 84, 86, 88, 90, 92], visible: true, progress: 0 },
      { name: 'Downtime Reduction', color: '#60a5fa', data: [10, 18, 28, 36, 42, 48, 53, 56, 58, 59, 60, 60], visible: true, progress: 0 },
      { name: 'Dev Velocity', color: '#34d399', data: [15, 30, 48, 62, 72, 80, 85, 88, 90, 92, 94, 95], visible: true, progress: 0 },
      { name: 'Quality Yield', color: '#fbbf24', data: [85, 87, 89, 91, 92, 93, 94, 95, 96, 97, 97, 98], visible: true, progress: 0 },
    ];

    let hoveredPoint = null;
    let highlightedSeries = -1; // -1 = all visible
    let hasAnimated = false;

    const pad = { top: 30, right: 30, bottom: 45, left: 50 };

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = rect.width - 3;
      const h = parseInt(getComputedStyle(canvas).height);
      canvas.width = w * gdpr;
      canvas.height = h * gdpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(gdpr, 0, 0, gdpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', () => { resize(); draw(); });

    function setActiveMetric(idx) {
      highlightedSeries = idx;
      metricCards.forEach((c, i) => {
        c.classList.toggle('active', i === idx || idx === -1);
      });
      draw();
    }

    function drawCurve(points) {
      for (let i = 0; i < points.length; i++) {
        if (i === 0) {
          ctx.moveTo(points[i].x, points[i].y);
        } else {
          const prev = points[i - 1];
          const cpx = (prev.x + points[i].x) / 2;
          ctx.bezierCurveTo(cpx, prev.y, cpx, points[i].y, points[i].x, points[i].y);
        }
      }
    }

    function draw() {
      const w = canvas.width / gdpr;
      const h = canvas.height / gdpr;
      const chartW = w - pad.left - pad.right;
      const chartH = h - pad.top - pad.bottom;

      ctx.clearRect(0, 0, w, h);

      // Grid
      for (let i = 0; i <= 4; i++) {
        const y = pad.top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(w - pad.right, y);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Y labels
      ctx.font = '10px Inter, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let i = 0; i <= 4; i++) {
        ctx.fillText((100 - i * 25) + '%', pad.left - 10, pad.top + (chartH / 4) * i);
      }

      // X labels
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let i = 0; i < 12; i++) {
        const x = pad.left + (chartW / 11) * i;
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.font = '10px Inter, sans-serif';
        ctx.fillText(months[i], x, h - pad.bottom + 12);
      }

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.font = '9px Inter, sans-serif';
      ctx.fillText('Months after deployment', w / 2, h - 6);

      // Vertical hover line (behind series)
      if (hoveredPoint) {
        const x = pad.left + (chartW / 11) * hoveredPoint.pointIdx;
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + chartH);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw series
      series.forEach((s, si) => {
        if (!s.visible) return;
        const p = s.progress;
        if (p < 0.001) return;

        const isHighlighted = highlightedSeries === -1 || highlightedSeries === si;
        const dimAlpha = isHighlighted ? 1 : 0.12;

        const points = [];
        for (let i = 0; i < 12; i++) {
          const x = pad.left + (chartW / 11) * i;
          const val = s.data[i] * p;
          const y = pad.top + chartH - (val / 100) * chartH;
          points.push({ x, y, val: s.data[i] });
        }

        // Area fill
        ctx.save();
        ctx.globalAlpha = dimAlpha;
        ctx.beginPath();
        ctx.moveTo(points[0].x, pad.top + chartH);
        drawCurve(points);
        ctx.lineTo(points[points.length - 1].x, pad.top + chartH);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
        grad.addColorStop(0, s.color + (isHighlighted ? '25' : '08'));
        grad.addColorStop(1, s.color + '02');
        ctx.fillStyle = grad;
        ctx.fill();

        // Line
        ctx.beginPath();
        drawCurve(points);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = isHighlighted ? 2.5 : 1.5;
        ctx.stroke();

        // Line glow for highlighted
        if (isHighlighted && highlightedSeries === si) {
          ctx.beginPath();
          drawCurve(points);
          ctx.strokeStyle = s.color + '30';
          ctx.lineWidth = 8;
          ctx.stroke();
        }

        // Dots — only on highlighted or all
        if (isHighlighted) {
          points.forEach((pt, i) => {
            const isHovered = hoveredPoint && hoveredPoint.seriesIdx === si && hoveredPoint.pointIdx === i;
            const r = isHovered ? 6 : 3;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
            ctx.fillStyle = isHovered ? '#fff' : s.color;
            ctx.fill();
            if (isHovered) {
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
              ctx.fillStyle = s.color + '20';
              ctx.fill();
              // Value label on hover
              ctx.fillStyle = '#fff';
              ctx.font = 'bold 11px Inter, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'bottom';
              ctx.fillText(pt.val + '%', pt.x, pt.y - 12);
            }
          });
        }
        ctx.restore();
      });
    }

    // Hover
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const w = canvas.width / gdpr;
      const h = canvas.height / gdpr;
      const chartW = w - pad.left - pad.right;
      const chartH = h - pad.top - pad.bottom;

      let closest = null;
      let closestDist = 40;

      series.forEach((s, si) => {
        if (!s.visible) return;
        if (highlightedSeries !== -1 && highlightedSeries !== si) return;
        s.data.forEach((val, pi) => {
          const x = pad.left + (chartW / 11) * pi;
          const y = pad.top + chartH - (val * s.progress / 100) * chartH;
          const d = Math.hypot(mx - x, my - y);
          if (d < closestDist) {
            closestDist = d;
            closest = { seriesIdx: si, pointIdx: pi, x, y, val, name: s.name, color: s.color, month: months[pi] };
          }
        });
      });

      hoveredPoint = closest;
      canvas.style.cursor = closest ? 'crosshair' : 'default';

      if (closest && tooltip) {
        const change = closest.pointIdx > 0 ? closest.val - series[closest.seriesIdx].data[closest.pointIdx - 1] : 0;
        const changeStr = closest.pointIdx > 0 ? ` (${change >= 0 ? '+' : ''}${change}%)` : '';
        tooltip.innerHTML = `<span style="color:${closest.color};">●</span> <strong>${closest.name}</strong><br>${closest.month}: <strong>${closest.val}%</strong>${changeStr}`;
        tooltip.classList.add('visible');
        let tx = closest.x + 20;
        let ty = closest.y - 20;
        const wrap = canvas.parentElement.getBoundingClientRect();
        if (tx + 150 > wrap.width - 10) tx = closest.x - 160;
        if (ty < 5) ty = 10;
        tooltip.style.left = tx + 'px';
        tooltip.style.top = ty + 'px';
      } else if (tooltip) {
        tooltip.classList.remove('visible');
      }
      draw();
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredPoint = null;
      if (tooltip) tooltip.classList.remove('visible');
      canvas.style.cursor = 'default';
      draw();
    });

    // Legend toggle
    legendBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.series);
        series[idx].visible = !series[idx].visible;
        btn.classList.toggle('active');
        if (highlightedSeries === idx) setActiveMetric(-1);
        draw();
      });
    });

    // Metric cards — click to highlight series
    metricCards.forEach((card) => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.series);
        if (highlightedSeries === idx) {
          setActiveMetric(-1);
        } else {
          setActiveMetric(idx);
        }
      });
    });

    // Staggered scroll animation
    ScrollTrigger.create({
      trigger: canvas,
      start: 'top 80%',
      onEnter: () => {
        if (hasAnimated) return;
        hasAnimated = true;
        series.forEach((s, i) => {
          gsap.to(s, {
            progress: 1,
            duration: 2.2,
            delay: i * 0.3,
            ease: 'power3.out',
            onUpdate: draw,
          });
        });
        // Stagger metric cards in
        metricCards.forEach((card, i) => {
          gsap.fromTo(card,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, delay: 1.2 + i * 0.15, ease: 'power2.out' }
          );
        });
      },
    });

    draw();
  })();

  // ── Animation 8: Nav Backdrop on Scroll ─────
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'bottom top',
    onEnter: () => document.getElementById('nav').classList.add('nav--scrolled'),
    onLeaveBack: () => document.getElementById('nav').classList.remove('nav--scrolled'),
  });

  // ── Services Showcase (Interactive Tabs) ─────
  const servicesData = [
    {
      title: 'Apriso Developer Assistant',
      desc: 'AI that understands the DELMIA Apriso data model, MboCommand framework, and FlexNet architecture. Generate operation bindings, customize screens, write business logic, and debug Apriso workflows — all through natural language prompts.',
      bullets: ['MboCommand & FlexNet code generation', '3DEXPERIENCE API integration scaffolding', 'Apriso screen & workflow customization'],
      img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=500&fit=crop',
      link: 'developer-assistant.html',
    },
    {
      title: 'Operator Assistant',
      desc: 'Natural language interface for shop floor operators. Query production data, get guided troubleshooting steps, receive anomaly alerts, and access dynamic work instructions — all within the Apriso operator console.',
      bullets: ['Natural language production queries', 'Guided troubleshooting & anomaly alerts', 'Voice-driven digital work instructions'],
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop',
      link: 'operator-assistant.html',
    },
    {
      title: 'Predictive Maintenance',
      desc: 'Analyze sensor data, vibration patterns, and historical maintenance logs from DELMIA Apriso to predict equipment failures before they cause unplanned downtime. AI recommends precise maintenance windows that minimize production disruption.',
      bullets: ['Sensor anomaly detection via OPC-UA/MQTT', 'MTBF/MTTR prediction models', 'Automated work order generation in Apriso'],
      img: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&h=500&fit=crop',
      link: 'predictive-maintenance.html',
    },
    {
      title: 'Quality Intelligence',
      desc: 'Move from reactive quality control to predictive quality management. Analyze Apriso process parameters, SPC data, and environmental conditions to predict defects before they occur — reducing scrap rates and first-pass yield losses.',
      bullets: ['Real-time SPC analysis & alerts', 'Defect prediction from process parameters', 'Automated non-conformance reporting'],
      img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&h=500&fit=crop',
      link: 'quality-management.html',
    },
    {
      title: 'Production Optimization',
      desc: 'AI-optimized scheduling that balances capacity, material availability, due dates, and changeover costs across your Apriso production environment. When disruptions occur, VirtusOperandi recalculates the optimal schedule in real time.',
      bullets: ['Dynamic scheduling & Just-In-Sequencing', 'OEE root cause analysis', 'Real-time production dashboard insights'],
      img: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop',
      link: 'production-optimization.html',
    },
  ];

  const serviceTabs = document.querySelectorAll('.services-tab');
  const serviceImg = document.getElementById('serviceImg');
  const serviceContent = document.getElementById('serviceContent');

  if (serviceTabs.length && serviceImg && serviceContent) {
    function setService(idx) {
      const d = servicesData[idx];
      serviceTabs.forEach((t) => t.classList.remove('active'));
      serviceTabs[idx].classList.add('active');

      gsap.to(serviceImg, { opacity: 0, duration: 0.2, onComplete: () => {
        serviceImg.src = d.img;
        serviceImg.onload = () => gsap.to(serviceImg, { opacity: 1, duration: 0.4 });
      }});

      gsap.to(serviceContent, { opacity: 0, y: 10, duration: 0.2, onComplete: () => {
        serviceContent.innerHTML = `
          <h3>${d.title}</h3>
          <p>${d.desc}</p>
          <ul>${d.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
          <a href="${d.link}" class="btn btn--outline" style="margin-top:1.5rem;">Learn more &rarr;</a>
        `;
        gsap.to(serviceContent, { opacity: 1, y: 0, duration: 0.4 });
      }});
    }

    serviceTabs.forEach((tab) => {
      tab.addEventListener('click', () => setService(parseInt(tab.dataset.service)));
    });
  }

  // ── Industries Interactive ─────────────────
  const industriesData = [
    {
      title: 'DELMIA Apriso',
      desc: 'Our flagship integration. Full AI coverage for DELMIA Apriso — from MboCommand scripting and FlexNet customization for developers, to natural-language production queries and guided work instructions for operators. Connects to 3DEXPERIENCE platform and virtual twin environments.',
      stats: [{ val: '90%', label: 'Feature coverage' }, { val: '5x', label: 'Faster dev cycles' }, { val: '3DEXP', label: 'Native integration' }],
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop',
      link: 'integrations.html',
    },
    {
      title: 'Siemens Opcenter',
      desc: 'AI layer for Siemens Opcenter environments. Integrate with PLM, Tecnomix digital twin simulations, and Mendix low-code platform. Generate Opcenter configurations, analyze production data, and provide operator guidance across Siemens manufacturing stacks.',
      stats: [{ val: '88.3', label: 'ABI MES Score' }, { val: 'PLM', label: 'Integration' }, { val: 'Mendix', label: 'Low-code ready' }],
      img: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop',
      link: 'integrations.html',
    },
    {
      title: 'Rockwell Plex',
      desc: 'Connect VirtusOperandi to Rockwell\'s Plex Smart Manufacturing Platform. AI-enhanced demand forecasting with Demand Caster, intelligent analytics via Plex Insight, and operator assistance across the SaaS-based MES and ERP suite.',
      stats: [{ val: '85.9', label: 'ABI MES Score' }, { val: 'SaaS', label: 'Cloud-native' }, { val: 'ERP+MES', label: 'Unified suite' }],
      img: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&h=500&fit=crop',
      link: 'integrations.html',
    },
    {
      title: 'Tulip',
      desc: 'Enhance Tulip\'s Frontline Operations Platform with VirtusOperandi AI. Extend the Frontline Copilot with manufacturing-specific intelligence, augment no-code app building with AI-generated logic, and add predictive maintenance to Tulip\'s native ML capabilities.',
      stats: [{ val: '82.9', label: 'ABI MES Score' }, { val: 'No-code', label: 'App platform' }, { val: 'ML', label: 'Native analytics' }],
      img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&h=500&fit=crop',
      link: 'integrations.html',
    },
    {
      title: 'Critical Manufacturing',
      desc: 'AI assistant for Critical Manufacturing\'s MOM platform. Enhance Cortex AI chatbot capabilities, optimize advanced planning and scheduling, and provide real-time process optimization for high-tech discrete manufacturing in semiconductors, electronics, and medical devices.',
      stats: [{ val: '77.8', label: 'ABI MES Score' }, { val: 'Semicon', label: 'Specialty' }, { val: 'ML', label: 'Real-time opt.' }],
      img: 'https://images.unsplash.com/photo-1563986768609-322da13575f2?w=800&h=500&fit=crop',
      link: 'integrations.html',
    },
  ];

  const industryBtns = document.querySelectorAll('.industries-selector__btn');
  const industryImg = document.getElementById('industryImg');
  const industryContent = document.getElementById('industryContent');

  if (industryBtns.length && industryImg && industryContent) {
    function setIndustry(idx) {
      const d = industriesData[idx];
      industryBtns.forEach((b) => b.classList.remove('active'));
      industryBtns[idx].classList.add('active');

      gsap.to(industryImg, { opacity: 0, duration: 0.2, onComplete: () => {
        industryImg.src = d.img;
        industryImg.onload = () => gsap.to(industryImg, { opacity: 1, duration: 0.4 });
      }});

      gsap.to(industryContent, { opacity: 0, y: 10, duration: 0.2, onComplete: () => {
        industryContent.innerHTML = `
          <h3>${d.title}</h3>
          <p>${d.desc}</p>
          <div class="industries-detail__stats">
            ${d.stats.map((s) => `<div><strong>${s.val}</strong><span>${s.label}</span></div>`).join('')}
          </div>
          <a href="${d.link}" class="btn btn--outline" style="margin-top:1.5rem;">Learn more &rarr;</a>
        `;
        gsap.to(industryContent, { opacity: 1, y: 0, duration: 0.4 });
      }});
    }

    industryBtns.forEach((btn) => {
      btn.addEventListener('click', () => setIndustry(parseInt(btn.dataset.industry)));
    });
  }

  // ── Contact Form Stub ───────────────────────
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

  // ── Smooth Scroll for Anchor Links ──────────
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

  // ── AI Chat Demo ────────────────────────────
  const chatbox = document.getElementById('chatbox');
  const chatMessages = document.getElementById('chatMessages');
  const chatInput = document.getElementById('chatInput');
  const chatSend = document.getElementById('chatSend');
  const chips = document.querySelectorAll('.chat-demo__chip');

  if (chatInput && chatbox) {
    chatInput.addEventListener('focus', () => chatbox.classList.add('chatbox--focused'));
    chatInput.addEventListener('blur', () => {
      if (!chatbox.classList.contains('chatbox--thinking')) {
        chatbox.classList.remove('chatbox--focused');
      }
    });
  }

  const aiResponses = {
    'Generate an Apriso operation binding for batch tracking':
      'Here\'s an MboCommand operation binding for batch tracking in DELMIA Apriso:\n\n`CreateOperationBinding("BatchTrack", "Production.BatchRecord", BindingType.Execute)`\n\nThis creates a binding to the BatchRecord business object with Execute permissions. You\'ll want to add input parameters for BatchID, WorkOrderRef, and OperationSequence. I can generate the full FlexNet screen integration too — just ask.',
    'What\'s the OEE on Line 3 right now?':
      'Line 3 current OEE: **87.3%** (Availability: 92.1% | Performance: 96.8% | Quality: 98.0%). This is 2.1% above the monthly target. The primary loss factor this shift is minor stoppages on Station 3B — 4 occurrences totaling 12 minutes. Vibration sensor on Motor M-3B-07 shows a trending pattern — I recommend scheduling preventive maintenance within the next 72 hours.',
    'How do I create a custom MboCommand in DELMIA Apriso?':
      'To create a custom MboCommand in Apriso:\n\n1. Define your command class extending `MboCommandBase`\n2. Register input/output parameters via `DefineParameters()`\n3. Implement business logic in `Execute()`\n4. Register the command in FlexNet via the Command Registry\n5. Bind to an Apriso screen or workflow trigger\n\nI can generate the full boilerplate code for your specific use case. What operation do you need the MboCommand to perform?',
  };

  const defaultResponses = [
    'Great question. VirtusOperandi connects directly to your DELMIA Apriso environment — I can help with MboCommand scripting, FlexNet customization, production data queries, or operator guidance. What specific area are you working on?',
    'I can help with that. Whether you\'re developing Apriso customizations, analyzing production data, or looking to optimize your MOM workflows, I have deep knowledge of the DELMIA Apriso architecture. What do you need?',
    'Let me assist with that. I understand the DELMIA Apriso data model, 3DEXPERIENCE APIs, and manufacturing operations patterns. Tell me more about your specific scenario and I\'ll provide targeted guidance.',
  ];

  function addMessage(text, isUser) {
    const msg = document.createElement('div');
    msg.className = `chatbox__msg chatbox__msg--${isUser ? 'user' : 'ai'}`;
    msg.innerHTML = `
      <div class="chatbox__avatar">${isUser ? 'U' : 'O'}</div>
      <div class="chatbox__bubble"><p>${text}</p></div>
    `;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chatbox__msg chatbox__msg--ai';
    typing.id = 'typingIndicator';
    typing.innerHTML = `
      <div class="chatbox__avatar">V</div>
      <div class="chatbox__bubble chatbox__typing"><span></span><span></span><span></span></div>
    `;
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function handleChat(question) {
    if (!question.trim()) return;
    addMessage(question, true);
    chatInput.value = '';
    showTyping();

    if (chatbox) {
      chatbox.classList.add('chatbox--thinking');
      chatbox.classList.add('chatbox--focused');
    }

    const response = aiResponses[question]
      || defaultResponses[Math.floor(Math.random() * defaultResponses.length)];

    const delay = 800 + Math.random() * 1200;
    setTimeout(() => {
      removeTyping();
      if (chatbox) {
        chatbox.classList.remove('chatbox--thinking');
      }
      // Fade in the new message
      const msg = document.createElement('div');
      msg.className = 'chatbox__msg chatbox__msg--ai';
      msg.style.opacity = '0';
      msg.style.transform = 'translateY(8px)';
      msg.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      msg.innerHTML = `
        <div class="chatbox__avatar">V</div>
        <div class="chatbox__bubble"><p>${response}</p></div>
      `;
      chatMessages.appendChild(msg);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      requestAnimationFrame(() => {
        msg.style.opacity = '1';
        msg.style.transform = 'translateY(0)';
      });
      // Fade out glow after message appears
      setTimeout(() => {
        if (chatbox && document.activeElement !== chatInput) {
          chatbox.classList.remove('chatbox--focused');
        }
      }, 800);
    }, delay);
  }

  chatSend.addEventListener('click', () => handleChat(chatInput.value));
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleChat(chatInput.value);
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      handleChat(chip.dataset.q);
      chip.style.opacity = '0.4';
      chip.style.pointerEvents = 'none';
    });
  });
})();

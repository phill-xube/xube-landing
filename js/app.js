/* ============================================================
   XUBE LANDING PAGE — ANIMATION ENGINE  ·  app.js
   Stack: Lenis + GSAP + ScrollTrigger + Canvas frame renderer
   Engineering sketchbook aesthetic  ·  Scroll-driven  ·  10 acts
   ============================================================ */

/* Register GSAP plugin immediately */
gsap.registerPlugin(ScrollTrigger);

/* ── Constants ────────────────────────────────────────────── */
const FRAME_COUNT  = 193;
const FRAME_DIR    = 'frames/';
const FRAME_EXT    = 'jpg';
const FAST_FRAMES  = 12;   // show page after this many frames loaded
const FRAME_SPEED  = 2.0;  // frames complete by 50% of canvas zone scroll

/* ── Component data for exploded view ────────────────────── */
const COMPONENTS = [
  {
    comp: 0, name: 'Rugged Top Enclosure',
    desc: 'IP-rated enclosure built for harsh environments — impact, dust, and moisture resistant for extended field deployment.'
  },
  {
    comp: 1, name: 'Clear Silicone IP Gasket',
    desc: 'Hermetic seal between lid and base — keeps moisture out during months of unattended field operation.'
  },
  {
    comp: 2, name: 'Power Management PCB',
    desc: 'Optimised sleep cycles and intelligent power management for weeks of autonomous field operation on a single charge.'
  },
  {
    comp: 3, name: 'Cellular Module PCB',
    desc: 'Multi-band LTE-M / NB-IoT global coverage — reliable connectivity for remote asset monitoring in any territory.'
  },
  {
    comp: 4, name: 'Sun PCB — Main Compute',
    desc: 'Edge-capable ARM compute with on-device filtering, aggregation, and ML inference before data leaves the device.'
  },
  {
    comp: 5, name: 'Planet PCB — Sensor I/O',
    desc: 'Swappable sensor frontend — change the Planet, change the use case. No firmware rewrite required.'
  },
  {
    comp: 6, name: 'Armoured Cellular Antenna',
    desc: 'Ruggedised rubber antenna designed for field abuse — reliable signal in demanding RF environments.'
  },
  {
    comp: 7, name: 'Lithium-Ion Battery',
    desc: 'High-capacity Li-Ion with optimised charge management — weeks of autonomous operation between charges.'
  },
];

/* ── State ────────────────────────────────────────────────── */
const frames      = new Array(FRAME_COUNT).fill(null);
let   loadedCount = 0;
let   currentFrame = 0;
let   ctx, dpr;
let   lenis;
let   pageStarted = false;

/* ── DOM refs ─────────────────────────────────────────────── */
const loader      = document.getElementById('loader');
const loaderBar   = document.getElementById('loader-bar');
const loaderPct   = document.getElementById('loader-percent');
const canvasWrap  = document.getElementById('canvas-wrap');
const canvasEl    = document.getElementById('canvas');
const darkOverlay = document.getElementById('dark-overlay');
const marqueeEl   = document.getElementById('marquee');
const marqueeText = marqueeEl.querySelector('.marquee-text');
const heroSection = document.getElementById('hero');
const canvasZone  = document.getElementById('canvas-zone');
const siteHeader  = document.getElementById('site-header');
const overlay02   = document.getElementById('overlay-02');
const overlay03   = document.getElementById('overlay-03');
const overlay04   = document.getElementById('overlay-04');

/* ── Utility ──────────────────────────────────────────────── */
function padded(n, digits) {
  return String(n).padStart(digits, '0');
}
function frameUrl(i) {
  return `${FRAME_DIR}frame_${padded(i + 1, 4)}.${FRAME_EXT}`;
}

/* ── Canvas setup ─────────────────────────────────────────── */
function setupCanvas() {
  dpr = window.devicePixelRatio || 1;
  canvasEl.width  = window.innerWidth  * dpr;
  canvasEl.height = window.innerHeight * dpr;
  canvasEl.style.width  = window.innerWidth  + 'px';
  canvasEl.style.height = window.innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawFrame(currentFrame);
}

/* ── Draw frame (cover mode — fills full viewport) ────────── */
function drawFrame(idx) {
  const img = frames[idx];
  if (!img || !ctx) return;

  const cw = window.innerWidth;
  const ch = window.innerHeight;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  // Cover: scale so the image fills the entire viewport
  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
}

/* ── Frame loader ─────────────────────────────────────────── */
function loadAllFrames() {
  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();

    const done = () => {
      loadedCount++;
      const pct = Math.round((loadedCount / FRAME_COUNT) * 100);
      loaderBar.style.width = pct + '%';
      loaderPct.textContent = pct + '%';
      maybeStartPage();
    };

    img.onload = () => {
      frames[i] = img;
      done();
    };
    img.onerror = done; // missing frame: keep counting

    img.src = frameUrl(i);
  }

  // Hard fallback: start page after 8 s regardless
  setTimeout(() => maybeStartPage(true), 8000);
}

function maybeStartPage(force) {
  if (pageStarted) return;
  if (!force && loadedCount < FAST_FRAMES) return;

  pageStarted = true;

  // Init canvas
  ctx = canvasEl.getContext('2d');
  setupCanvas();
  drawFrame(0);

  // Hide loader with fade
  loader.classList.add('hidden');

  // Start all animations
  initPage();
}

/* ── Lenis smooth scroll ──────────────────────────────────── */
function initLenis() {
  lenis = new Lenis({
    duration:    1.2,
    easing:      (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ── Header scroll class ──────────────────────────────────── */
function initHeader() {
  window.addEventListener('scroll', () => {
    siteHeader.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ── Hero entrance animation ──────────────────────────────── */
function initHeroEntrance() {
  const tl = gsap.timeline({ delay: 0.15 });

  tl.to('.hero-label', {
    opacity: 1, duration: 0.6, ease: 'power2.out',
  });
  tl.to('.word-inner', {
    translateY: '0%', duration: 0.9,
    stagger: 0.1, ease: 'power4.out',
  }, '-=0.3');
  tl.to('.hero-tagline', {
    opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
  }, '-=0.4');
  tl.to('.hero-ctas', {
    opacity: 1, y: 0, duration: 0.6, ease: 'power3.out',
  }, '-=0.4');
  tl.to('.hero-scroll-indicator', {
    opacity: 1, duration: 0.5, ease: 'power2.out',
  }, '-=0.2');
}

/* ── Hero transition — hero text fades, canvas already visible ─ */
function initHeroTransition() {
  // Canvas is visible from page load (z:10, device behind hero text).
  // As user scrolls, hero text fades out — canvas takes over naturally.
  ScrollTrigger.create({
    trigger:  heroSection,
    start:    'top top',
    end:      'bottom top',
    scrub:    true,
    onUpdate: (self) => {
      heroSection.style.opacity = Math.max(0, 1 - self.progress * 3).toString();
    },
  });
}

/* ── Canvas frame scrubber ────────────────────────────────── */
function initCanvasScrubber() {
  ScrollTrigger.create({
    trigger:  canvasZone,
    start:    'top top',
    end:      'bottom bottom',
    scrub:    true,
    onUpdate: (self) => {
      // FRAME_SPEED 2.0 — frames complete by ~50% of scroll
      const accelerated = Math.min(self.progress * FRAME_SPEED, 1);
      const idx = Math.min(Math.floor(accelerated * FRAME_COUNT), FRAME_COUNT - 1);
      if (idx !== currentFrame) {
        currentFrame = idx;
        requestAnimationFrame(() => drawFrame(currentFrame));
      }
    },
  });
}

/* ── Canvas text overlay animations ──────────────────────── */
function initCanvasOverlays() {
  // Each overlay has a fade-in window and fade-out window
  // Expressed as % of canvas-zone height
  // Overlays appear after device has fully expanded (~15% of zone)
  const overlayConfig = [
    { el: overlay02, inStart: 0.18, inEnd: 0.28, outStart: 0.38, outEnd: 0.46 },
    { el: overlay03, inStart: 0.46, inEnd: 0.56, outStart: 0.65, outEnd: 0.72 },
    { el: overlay04, inStart: 0.70, inEnd: 0.80, outStart: 0.86, outEnd: 0.93 },
  ];

  overlayConfig.forEach(({ el, inStart, inEnd, outStart, outEnd }) => {
    // Fade in
    ScrollTrigger.create({
      trigger:  canvasZone,
      start:    `${inStart * 100}% top`,
      end:      `${inEnd * 100}% top`,
      scrub:    true,
      onUpdate: (self) => {
        gsap.set(el, {
          opacity: self.progress,
          y: (1 - self.progress) * 30,
        });
      },
    });

    // Fade out
    ScrollTrigger.create({
      trigger:  canvasZone,
      start:    `${outStart * 100}% top`,
      end:      `${outEnd * 100}% top`,
      scrub:    true,
      onUpdate: (self) => {
        gsap.set(el, {
          opacity: 1 - self.progress,
          y: self.progress * -20,
        });
      },
    });
  });
}

/* ── Scroll-driven marquee ────────────────────────────────── */
function initMarquee() {
  // Slide the text on scroll
  gsap.to(marqueeText, {
    xPercent: -30, ease: 'none',
    scrollTrigger: {
      trigger: canvasZone,
      start:   'top top',
      end:     'bottom bottom',
      scrub:   true,
    },
  });

  // Fade marquee in (22–32% of zone, after device is full screen)
  ScrollTrigger.create({
    trigger:  canvasZone,
    start:    '22% top',
    end:      '32% top',
    scrub:    true,
    onUpdate: (self) => { marqueeEl.style.opacity = self.progress.toString(); },
  });

  // Fade marquee out (84–93% of zone)
  ScrollTrigger.create({
    trigger:  canvasZone,
    start:    '84% top',
    end:      '93% top',
    scrub:    true,
    onUpdate: (self) => { marqueeEl.style.opacity = (1 - self.progress).toString(); },
  });
}

/* ── Canvas exit fade ─────────────────────────────────────── */
function initCanvasExit() {
  ScrollTrigger.create({
    trigger:  canvasZone,
    start:    '85% top',
    end:      'bottom top',
    scrub:    true,
    onUpdate: (self) => { canvasWrap.style.opacity = (1 - self.progress).toString(); },
  });
}

/* ── S03 Engineering — pinned exploded view ───────────────── */
function initExplodedView() {
  const section     = document.getElementById('s-engineering');
  if (!section) return;

  const allLabels   = section.querySelectorAll('.label-row');
  const featName    = document.getElementById('feat-name');
  const featDesc    = document.getElementById('feat-desc');
  const stepCounter = document.getElementById('eng-step-counter');
  let   lastStep    = -1;

  activateStep(0);

  ScrollTrigger.create({
    trigger: section,
    pin:     true,
    start:   'top top',
    end:     `+=${window.innerHeight * 7}`,
    scrub:   1,
    onUpdate(self) {
      const step = Math.min(
        Math.floor(self.progress * COMPONENTS.length),
        COMPONENTS.length - 1
      );
      if (step !== lastStep) {
        lastStep = step;
        activateStep(step);
      }
    },
  });

  function activateStep(step) {
    allLabels.forEach((row) => {
      row.classList.toggle('active', parseInt(row.dataset.comp, 10) === step);
    });

    const comp = COMPONENTS[step];
    if (!comp || !featName || !featDesc) return;

    gsap.to([featName, featDesc], {
      opacity: 0, duration: 0.12,
      onComplete() {
        featName.textContent = comp.name;
        featDesc.textContent = comp.desc;
        gsap.to([featName, featDesc], { opacity: 1, duration: 0.25 });
      },
    });

    if (stepCounter) {
      stepCounter.textContent = `${padded(step + 1, 2)} / ${padded(COMPONENTS.length, 2)}`;
    }
  }
}

/* ── Blueprint section reveals ────────────────────────────── */
function initBlueprintSections() {
  const sections = document.querySelectorAll('.blueprint-section[data-animation], .section-cta[data-animation]');

  sections.forEach((section) => {
    const animType = section.dataset.animation || 'fade-up';
    const targets  = section.querySelectorAll(
      '.section-label, .section-heading, .section-body, .section-note, ' +
      '.section-link, .use-case-list li, .feature-list li, .module-pills, ' +
      '.module-orbit, .protocol-pills, .network-svg, .timeline-wrap, .stat, ' +
      '.cta-heading, .cta-body, .cta-buttons, .cta-footer'
    );
    if (!targets.length) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger:       section,
        start:         'top 80%',
        toggleActions: 'play none none reverse',
      },
    });

    switch (animType) {
      case 'fade-up':
        tl.from(targets, { y: 48, opacity: 0, stagger: 0.1, duration: 0.85, ease: 'power3.out' });
        break;
      case 'slide-left':
        tl.from(targets, { x: -70, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out' });
        break;
      case 'slide-right':
        tl.from(targets, { x: 70, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out' });
        break;
      case 'scale-up':
        tl.from(targets, { scale: 0.88, opacity: 0, stagger: 0.1, duration: 0.95, ease: 'power2.out' });
        break;
      case 'stagger-up':
        tl.from(targets, { y: 60, opacity: 0, stagger: 0.14, duration: 0.8, ease: 'power3.out' });
        break;
      case 'clip-reveal':
        tl.from(targets, {
          clipPath: 'inset(100% 0 0 0)', opacity: 0,
          stagger: 0.14, duration: 1.1, ease: 'power4.inOut',
        });
        break;
      default:
        tl.from(targets, { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' });
    }

    // White label device float image
    const floatImg = section.querySelector('.bp-device-float');
    if (floatImg) {
      gsap.to(floatImg, {
        opacity: 1, duration: 1.4, ease: 'power2.out',
        scrollTrigger: {
          trigger:       section,
          start:         'top 85%',
          toggleActions: 'play none none reverse',
        },
      });
    }
  });
}

/* ── Dark overlay for stats section ──────────────────────── */
function initDarkOverlay() {
  const statsSection = document.getElementById('s-stats');
  if (!statsSection) return;

  ScrollTrigger.create({
    trigger:  statsSection,
    start:    'top 60%',
    end:      'bottom 40%',
    scrub:    true,
    onUpdate: (self) => {
      const p    = self.progress;
      const band = 0.18;
      let opacity = 0;
      if      (p < band)       opacity = p / band;
      else if (p > 1 - band)   opacity = (1 - p) / band;
      else                     opacity = 1;
      darkOverlay.style.opacity = (opacity * 0.88).toString();
    },
  });
}

/* ── Stats counters ───────────────────────────────────────── */
function initCounters() {
  document.querySelectorAll('.stat-number').forEach((el) => {
    const target   = parseFloat(el.dataset.value);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const trigger  = el.closest('#s-stats') || el;

    gsap.from(el, {
      textContent: 0,
      duration:    2.2,
      ease:        'power1.out',
      snap:        { textContent: decimals === 0 ? 1 : 0.01 },
      scrollTrigger: { trigger, start: 'top 70%', toggleActions: 'play none none reverse' },
      onUpdate() {
        el.textContent = decimals === 0
          ? Math.round(parseFloat(el.textContent))
          : parseFloat(el.textContent).toFixed(decimals);
      },
    });
  });
}

/* ── Timeline line draw ───────────────────────────────────── */
function initTimeline() {
  const progress = document.getElementById('timeline-progress');
  const section  = document.getElementById('s-roadmap');
  if (!progress || !section) return;

  gsap.to(progress, {
    width: '100%', ease: 'power1.inOut',
    scrollTrigger: {
      trigger:       section,
      start:         'top 65%',
      end:           'top 25%',
      scrub:         1,
    },
  });

  // Animate step dots as timeline progresses
  const steps = section.querySelectorAll('.timeline-step');
  steps.forEach((step, i) => {
    ScrollTrigger.create({
      trigger:       section,
      start:         `top ${70 - i * 12}%`,
      toggleActions: 'play none none reverse',
      onEnter()     { step.classList.add('active'); },
      onLeaveBack() { step.classList.remove('active'); },
    });
  });
}

/* ── Dot navigation ───────────────────────────────────────── */
function initDotNav() {
  const dots = document.querySelectorAll('#dot-nav .dot');

  // Click: smooth scroll to target section
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetId = dot.dataset.target;
      const target   = document.getElementById(targetId);
      if (target && lenis) {
        lenis.scrollTo(target, { offset: 0, duration: 1.6, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      }
    });
  });

  // ScrollTrigger: one per section to set active dot
  const sections = [
    'hero', 'canvas-zone', 's-engineering', 's-modular',
    's-whitelabel', 's-stats', 's-usecases', 's-connectivity',
    's-roadmap', 's-cta',
  ];

  sections.forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;

    ScrollTrigger.create({
      trigger:       el,
      start:         'top 60%',
      end:           'bottom 40%',
      onEnter()      { setActiveDot(i); },
      onEnterBack()  { setActiveDot(i); },
    });
  });

  function setActiveDot(index) {
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }
}

/* ── Resize ───────────────────────────────────────────────── */
window.addEventListener('resize', () => {
  if (ctx) setupCanvas();
  ScrollTrigger.refresh();
}, { passive: true });

/* ── Page init (called after first frames load) ────────────── */
function initPage() {
  initLenis();
  initHeader();
  initHeroEntrance();
  initHeroTransition();
  initCanvasScrubber();
  initCanvasOverlays();
  initMarquee();
  initCanvasExit();
  initExplodedView();
  initBlueprintSections();
  initDarkOverlay();
  initCounters();
  initTimeline();
  initDotNav();
}

/* ── Boot ─────────────────────────────────────────────────── */
loadAllFrames();

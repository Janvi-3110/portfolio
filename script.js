/* ═══════════════════════════════════════════════
   KRISH VAJAR — VLSI PORTFOLIO
   script.js — Animations & Interactivity
   ═══════════════════════════════════════════════ */

'use strict';

// ── UTILS ──────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const rand = (min, max) => Math.random() * (max - min) + min;

// ── CURSOR ─────────────────────────────────────
const cursorOuter = $('#cursorOuter');
const cursorInner = $('#cursorInner');
let mx = -100, my = -100, ox = -100, oy = -100;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
document.addEventListener('mouseleave', () => { cursorOuter.style.opacity = '0'; cursorInner.style.opacity = '0'; });
document.addEventListener('mouseenter', () => { cursorOuter.style.opacity = ''; cursorInner.style.opacity = ''; });

(function animCursor() {
  ox = lerp(ox, mx, 0.12);
  oy = lerp(oy, my, 0.12);
  cursorOuter.style.transform = `translate(${ox - 16}px, ${oy - 16}px)`;
  cursorInner.style.transform = `translate(${mx - 3}px, ${my - 3}px)`;
  requestAnimationFrame(animCursor);
})();

// ── BACKGROUND CANVAS ──────────────────────────
(function initBG() {
  const canvas = $('#bgCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], gridCells = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildGrid();
  }

  function buildGrid() {
    gridCells = [];
    const step = 60;
    for (let x = 0; x < W; x += step) {
      for (let y = 0; y < H; y += step) {
        gridCells.push({ x, y, alpha: rand(0.03, 0.08), pulse: rand(0, Math.PI * 2) });
      }
    }
  }

  // Floating particles
  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = rand(0, W); this.y = rand(0, H);
      this.vx = rand(-0.15, 0.15); this.vy = rand(-0.15, 0.15);
      this.r = rand(1, 2.5);
      this.alpha = rand(0.1, 0.35);
      this.color = Math.random() > 0.6 ? '#7b61ff' : '#00f0ff';
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  let t = 0;
  // Circuit traces
  const traces = [];
  function addTrace() {
    const horiz = Math.random() > 0.5;
    traces.push({
      x: rand(0, W), y: rand(0, H),
      len: rand(60, 220),
      horiz,
      prog: 0,
      speed: rand(0.008, 0.018),
      alpha: rand(0.08, 0.2),
      color: Math.random() > 0.5 ? '#00f0ff' : '#7b61ff',
      life: 0, maxLife: rand(80, 200)
    });
  }
  for (let i = 0; i < 12; i++) addTrace();

  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.012;

    // Grid dots
    for (const c of gridCells) {
      const a = c.alpha * (0.5 + 0.5 * Math.sin(t * 0.5 + c.pulse));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Circuit traces
    for (let i = traces.length - 1; i >= 0; i--) {
      const tr = traces[i];
      tr.life++;
      if (tr.prog < 1) tr.prog = Math.min(1, tr.prog + tr.speed);
      const fade = tr.life > tr.maxLife ? 1 - (tr.life - tr.maxLife) / 30 : 1;
      ctx.save();
      ctx.globalAlpha = tr.alpha * fade;
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = 0.6;
      ctx.shadowColor = tr.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      if (tr.horiz) {
        ctx.moveTo(tr.x, tr.y);
        ctx.lineTo(tr.x + tr.len * tr.prog, tr.y);
      } else {
        ctx.moveTo(tr.x, tr.y);
        ctx.lineTo(tr.x, tr.y + tr.len * tr.prog);
      }
      ctx.stroke();
      ctx.restore();
      if (tr.life > tr.maxLife + 30) {
        traces.splice(i, 1);
        addTrace();
      }
    }

    // Particles
    for (const p of particles) { p.update(); p.draw(); }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

// ── INTRO ANIMATION ────────────────────────────
(function initIntro() {
  const overlay = $('#introOverlay');
  const canvas = $('#introCanvas');
  const ctx = canvas.getContext('2d');
  const barFill = $('#introBarFill');
  const status = $('#introStatus');
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const statusMessages = [
    'Loading semiconductor matrix...',
    'Calibrating VLSI nodes...',
    'Initializing AI cores...',
    'Mapping circuit topology...',
    'System ready.'
  ];

  // Draw microchip forming
  const lines = [];
  const cx = W / 2, cy = H / 2;
  const chipW = Math.min(200, W * 0.3), chipH = chipW;

  // Generate chip traces
  for (let i = 0; i < 20; i++) {
    const side = Math.floor(i / 5);
    lines.push({
      progress: 0,
      delay: rand(0, 0.6),
      speed: rand(0.01, 0.025),
      side,
      index: i % 5,
      alpha: rand(0.3, 0.8),
      color: Math.random() > 0.5 ? '#00f0ff' : '#7b61ff'
    });
  }

  let prog = 0;
  let msgIndex = 0;
  let msgTimer = 0;
  let finished = false;

  function drawChip(p) {
    // Chip outline
    const alpha = clamp(p * 3, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha * 0.6;
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 10;
    ctx.strokeRect(cx - chipW / 2, cy - chipH / 2, chipW, chipH);
    ctx.restore();

    // Internal grid
    if (p > 0.3) {
      const ga = (p - 0.3) / 0.7;
      ctx.save();
      ctx.globalAlpha = ga * 0.2;
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 0.4;
      const step = chipW / 6;
      for (let x = cx - chipW / 2 + step; x < cx + chipW / 2; x += step) {
        ctx.beginPath(); ctx.moveTo(x, cy - chipH / 2); ctx.lineTo(x, cy + chipH / 2); ctx.stroke();
      }
      for (let y = cy - chipH / 2 + step; y < cy + chipH / 2; y += step) {
        ctx.beginPath(); ctx.moveTo(cx - chipW / 2, y); ctx.lineTo(cx + chipW / 2, y); ctx.stroke();
      }
      ctx.restore();
    }

    // Pins & traces
    for (const ln of lines) {
      if (p < ln.delay) continue;
      ln.progress = Math.min(1, ln.progress + ln.speed);
      const lp = ln.progress;
      const step = chipH / 5;
      const pinLen = 30;
      ctx.save();
      ctx.globalAlpha = ln.alpha * lp;
      ctx.strokeStyle = ln.color;
      ctx.lineWidth = 0.8;
      ctx.shadowColor = ln.color;
      ctx.shadowBlur = 6;
      const pinY = cy - chipH / 2 + step * (ln.index + 0.5);
      const pinX = cx - chipW / 2;
      ctx.beginPath();
      if (ln.side === 0) { // left pins
        ctx.moveTo(pinX - pinLen, pinY);
        ctx.lineTo(pinX - pinLen + pinLen * lp, pinY);
      } else if (ln.side === 1) { // right pins
        const rx = cx + chipW / 2;
        ctx.moveTo(rx + pinLen, pinY);
        ctx.lineTo(rx + pinLen - pinLen * lp, pinY);
      } else if (ln.side === 2) { // top pins
        const px = cx - chipW / 2 + step * (ln.index + 0.5);
        ctx.moveTo(px, cy - chipH / 2 - pinLen);
        ctx.lineTo(px, cy - chipH / 2 - pinLen + pinLen * lp);
      } else {
        const px = cx - chipW / 2 + step * (ln.index + 0.5);
        ctx.moveTo(px, cy + chipH / 2 + pinLen);
        ctx.lineTo(px, cy + chipH / 2 + pinLen - pinLen * lp);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Center glow
    if (p > 0.5) {
      const ga = (p - 0.5) / 0.5;
      ctx.save();
      ctx.globalAlpha = ga * 0.3;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, chipW * 0.6);
      grad.addColorStop(0, '#00f0ff');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - chipW, cy - chipH, chipW * 2, chipH * 2);
      ctx.restore();
    }
  }

  function tick() {
    if (finished) return;
    prog = Math.min(1, prog + 0.006);
    ctx.clearRect(0, 0, W, H);
    drawChip(prog);

    // Update progress bar
    barFill.style.width = (prog * 100) + '%';

    // Status messages
    msgTimer++;
    const targetMsg = Math.floor(prog * statusMessages.length);
    if (targetMsg !== msgIndex && targetMsg < statusMessages.length) {
      msgIndex = targetMsg;
      status.style.opacity = '0';
      setTimeout(() => {
        status.textContent = statusMessages[msgIndex];
        status.style.opacity = '1';
      }, 150);
    }

    if (prog >= 1) {
      finished = true;
      setTimeout(exitIntro, 600);
    } else {
      requestAnimationFrame(tick);
    }
  }

  function exitIntro() {
    overlay.style.transition = 'opacity .8s ease';
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.style.display = 'none';
      startHeroAnimations();
    }, 800);
  }

  tick();
})();

// ── CHIP CANVAS (Hero BG) ──────────────────────
(function initChipCanvas() {
  const canvas = $('#chipCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  let t = 0;
  const W = () => canvas.offsetWidth;
  const H = () => canvas.offsetHeight;
  const cx = () => W() / 2;
  const cy = () => H() / 2;

  function drawChip() {
    const w = W(), h = H();
    ctx.clearRect(0, 0, w, h);
    const cxv = cx(), cyv = cy();
    const size = Math.min(w, h) * 0.65;

    // Outer ring
    ctx.save();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.4 + 0.1 * Math.sin(t);
    ctx.strokeRect(cxv - size / 2, cyv - size / 2, size, size);
    ctx.restore();

    // Inner grid
    const step = size / 8;
    for (let i = 1; i < 8; i++) {
      ctx.save();
      ctx.strokeStyle = i % 2 === 0 ? '#7b61ff' : '#00f0ff';
      ctx.lineWidth = 0.4;
      ctx.globalAlpha = 0.12 + 0.03 * Math.sin(t + i);
      ctx.beginPath();
      ctx.moveTo(cxv - size / 2 + i * step, cyv - size / 2);
      ctx.lineTo(cxv - size / 2 + i * step, cyv + size / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cxv - size / 2, cyv - size / 2 + i * step);
      ctx.lineTo(cxv + size / 2, cyv - size / 2 + i * step);
      ctx.stroke();
      ctx.restore();
    }

    // Highlighted cells
    const cells = [[1,1],[3,2],[5,1],[6,3],[2,5],[4,4],[1,6],[5,5],[3,3],[4,2],[6,6]];
    for (const [ci, cj] of cells) {
      const gx = cxv - size / 2 + ci * step;
      const gy = cyv - size / 2 + cj * step;
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.5 + ci * 0.8 + cj * 0.6);
      ctx.save();
      ctx.globalAlpha = 0.06 * pulse;
      ctx.fillStyle = ci % 3 === 0 ? '#ffd166' : ci % 2 === 0 ? '#7b61ff' : '#00f0ff';
      ctx.fillRect(gx, gy, step, step);
      ctx.globalAlpha = 0.3 * pulse;
      ctx.strokeStyle = ci % 2 === 0 ? '#7b61ff' : '#00f0ff';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(gx, gy, step, step);
      ctx.restore();
    }

    // Pin traces
    const pinCount = 6;
    const pinLen = size * 0.15;
    for (let i = 0; i < pinCount; i++) {
      const pinY = cyv - size / 2 + (size / (pinCount + 1)) * (i + 1);
      // Left pins
      ctx.save();
      ctx.globalAlpha = 0.3 + 0.1 * Math.sin(t + i);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 0.8;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(cxv - size / 2 - pinLen, pinY);
      ctx.lineTo(cxv - size / 2, pinY);
      ctx.stroke();
      // Right pins
      ctx.beginPath();
      ctx.moveTo(cxv + size / 2, pinY);
      ctx.lineTo(cxv + size / 2 + pinLen, pinY);
      ctx.stroke();
      ctx.restore();
      // Pin dots
      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(cxv - size / 2 - pinLen, pinY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cxv + size / 2 + pinLen, pinY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Center glow
    ctx.save();
    const grad = ctx.createRadialGradient(cxv, cyv, 0, cxv, cyv, size * 0.4);
    grad.addColorStop(0, `rgba(0,240,255,${0.06 + 0.02 * Math.sin(t)})`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function loop() {
    t += 0.018;
    drawChip();
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);
  loop();
})();

// ── TYPING ANIMATION ───────────────────────────
let typingStarted = false;
function startTyping() {
  if (typingStarted) return;
  typingStarted = true;
  const el = $('#typingText');
  const strings = [
    'Computer Engineering Student',
    'AI & VLSI Enthusiast',
    'Semiconductor Explorer',
    'Hackathon Innovator'
  ];
  let si = 0, ci = 0, deleting = false;

  function type() {
    const str = strings[si];
    if (!deleting) {
      el.textContent = str.substring(0, ci + 1);
      ci++;
      if (ci === str.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
      setTimeout(type, 70);
    } else {
      el.textContent = str.substring(0, ci - 1);
      ci--;
      if (ci === 0) {
        deleting = false;
        si = (si + 1) % strings.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 35);
    }
  }
  type();
}

// ── HERO STAT COUNTER ──────────────────────────
function animateCounters() {
  $$('[data-val]').forEach(el => {
    const target = parseInt(el.dataset.val);
    let current = 0;
    const step = Math.ceil(target / 20);
    const interval = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(interval);
    }, 60);
  });
}

// ── HERO ANIMATIONS (after intro) ─────────────
function startHeroAnimations() {
  // Stagger hero elements
  const els = ['.hero-tag', '.hero-name', '.hero-title', '.hero-buttons', '.hero-stats', '.hero-scroll-hint'];
  els.forEach((sel, i) => {
    const el = $(sel);
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'none';
    setTimeout(() => {
      el.style.transition = 'opacity .6s ease, transform .6s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, i * 150 + 200);
  });
  setTimeout(startTyping, 800);
  setTimeout(animateCounters, 1200);
}

// ── NAV ────────────────────────────────────────
const nav = $('#nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

$('#navToggle').addEventListener('click', () => {
  $('.nav-links').classList.toggle('open');
});

// Close nav on link click
$$('.nav-link').forEach(link => {
  link.addEventListener('click', () => $('.nav-links').classList.remove('open'));
});

// ── SCROLL REVEAL ──────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

$$('.reveal').forEach(el => revealObserver.observe(el));

// ── TIMELINE OBSERVER ─────────────────────────
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const items = $$('.timeline-item', entry.target);
      items.forEach((item, i) => {
        setTimeout(() => item.classList.add('visible'), i * 200);
      });
      timelineObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

const timeline = $('.timeline');
if (timeline) timelineObserver.observe(timeline);

// ── SKILLS LEVEL BARS ─────────────────────────
const skillsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      $$('.skill-chip', entry.target).forEach((chip, i) => {
        const level = chip.dataset.level || 80;
        const fill = chip.querySelector('.chip-level-fill');
        setTimeout(() => {
          fill.style.width = level + '%';
          // Glow flash
          chip.style.borderColor = 'rgba(0,240,255,0.6)';
          chip.style.boxShadow = '0 0 20px rgba(0,240,255,0.3)';
          setTimeout(() => {
            chip.style.borderColor = '';
            chip.style.boxShadow = '';
          }, 300);
        }, i * 80 + 200);
      });
      skillsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const skillsBoard = $('.skills-board');
if (skillsBoard) skillsObserver.observe(skillsBoard);

// ── HACKATHON CARDS ────────────────────────────
const hackObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      $$('.hack-card', entry.target).forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        setTimeout(() => {
          card.style.transition = 'opacity .6s ease, transform .6s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, i * 150);
      });
      hackObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

const hackGrid = $('.hack-grid');
if (hackGrid) hackObserver.observe(hackGrid);

// ── PROJECT CARDS ──────────────────────────────
const projObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      $$('.proj-card', entry.target).forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95) translateY(20px)';
        setTimeout(() => {
          card.style.transition = 'opacity .5s ease, transform .5s ease, border-color .3s, box-shadow .3s';
          card.style.opacity = '1';
          card.style.transform = 'scale(1) translateY(0)';
        }, i * 100 + 100);
      });
      projObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

const projGrid = $('.projects-grid');
if (projGrid) projObserver.observe(projGrid);

// ── CIRCUIT TRACE ANIMATION ────────────────────
const traceObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const path = entry.target.querySelector('.trace-path');
      if (path) {
        path.style.transition = 'stroke-dashoffset 2s ease';
        path.style.strokeDashoffset = '0';
      }
      traceObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

$$('.skills-trace').forEach(el => traceObserver.observe(el));

// ── SECTION HEADER REVEAL ──────────────────────
const headerObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const tag = entry.target.querySelector('.section-tag');
      const title = entry.target.querySelector('.section-title');
      if (tag) {
        tag.style.opacity = '0';
        tag.style.transform = 'translateX(-20px)';
        tag.style.transition = 'opacity .5s ease, transform .5s ease';
        setTimeout(() => { tag.style.opacity = ''; tag.style.transform = ''; }, 50);
      }
      if (title) {
        title.style.opacity = '0';
        title.style.transform = 'translateY(15px)';
        title.style.transition = 'opacity .6s .2s ease, transform .6s .2s ease';
        setTimeout(() => { title.style.opacity = ''; title.style.transform = ''; }, 100);
      }
      headerObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

$$('.section-header').forEach(el => headerObserver.observe(el));

// ── CONTACT SIGNAL PULSE ───────────────────────
(function initContactSignal() {
  const svg = document.querySelector('.contact-signals');
  if (!svg) return;
  const path1 = svg.querySelector('.signal-path');
  const path2 = svg.querySelector('.signal-path-2');
  if (!path1 || !path2) return;

  // Animate signal dot along path
  let dot1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot1.setAttribute('r', '3');
  dot1.setAttribute('fill', '#00f0ff');
  dot1.style.filter = 'drop-shadow(0 0 4px #00f0ff)';
  svg.appendChild(dot1);

  let dot2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot2.setAttribute('r', '2');
  dot2.setAttribute('fill', '#7b61ff');
  dot2.style.filter = 'drop-shadow(0 0 4px #7b61ff)';
  svg.appendChild(dot2);

  let t1 = 0, t2 = 0.3;
  function animDots() {
    t1 = (t1 + 0.003) % 1;
    t2 = (t2 + 0.002) % 1;
    try {
      const len1 = path1.getTotalLength();
      const p1 = path1.getPointAtLength(t1 * len1);
      dot1.setAttribute('cx', p1.x);
      dot1.setAttribute('cy', p1.y);

      const len2 = path2.getTotalLength();
      const p2 = path2.getPointAtLength(t2 * len2);
      dot2.setAttribute('cx', p2.x);
      dot2.setAttribute('cy', p2.y);
    } catch(e) {}
    requestAnimationFrame(animDots);
  }
  animDots();
})();

// ── WAFER HOVER ────────────────────────────────
(function initWafer() {
  const waferSvg = document.querySelector('.wafer-svg');
  if (!waferSvg) return;
  const dies = $$('rect', waferSvg.querySelector('.wafer-dies'));
  dies.forEach(die => {
    die.style.transition = 'fill .3s, filter .3s';
    die.addEventListener('mouseenter', () => {
      die.style.fill = 'rgba(0,240,255,0.3)';
      die.style.filter = 'drop-shadow(0 0 4px #00f0ff)';
    });
    die.addEventListener('mouseleave', () => {
      die.style.fill = '';
      die.style.filter = '';
    });
  });
})();

// ── CHIP GLOW HOVER ────────────────────────────
$$('.proj-card, .hack-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--gx', x + '%');
    card.style.setProperty('--gy', y + '%');
  });
});

// ── SMOOTH ANCHOR SCROLL ───────────────────────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── SKILL CHIP TRANSISTOR EFFECT ──────────────
$$('.skill-chip').forEach(chip => {
  chip.addEventListener('mouseenter', () => {
    const fill = chip.querySelector('.chip-level-fill');
    fill.style.boxShadow = '0 0 12px currentColor';
    // Simulate signal
    chip.querySelector('.chip-icon').style.animation = 'fadeIn .15s ease';
  });
  chip.addEventListener('mouseleave', () => {
    chip.querySelector('.chip-icon').style.animation = '';
  });
});

// ── PARALLAX SUBTLE ────────────────────────────
window.addEventListener('scroll', () => {
  const sy = window.scrollY;
  const heroChip = $('.hero-chip-wrap');
  if (heroChip) {
    heroChip.style.transform = `translateY(calc(-50% + ${sy * 0.15}px))`;
  }
});

// ── SECTION ACTIVE NAV HIGHLIGHT ──────────────
const sections = $$('section[id]');
const navLinks = $$('.nav-link');

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const match = navLinks.find(l => l.getAttribute('href') === '#' + entry.target.id);
      if (match) match.classList.add('active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => activeObserver.observe(s));

// Style for active nav
const style = document.createElement('style');
style.textContent = `.nav-link.active { color: var(--cyan) !important; } .nav-link.active::after { width: 100% !important; }`;
document.head.appendChild(style);

console.log('%c[ KV_CHIP SYSTEM ONLINE ]', 'color:#00f0ff;font-family:monospace;font-size:14px;font-weight:bold;');
console.log('%cKrish Vajar — Computer Engineering | VLSI & AI', 'color:#7b61ff;font-family:monospace;font-size:11px;');

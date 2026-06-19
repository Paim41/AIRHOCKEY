// ══════════════════════════════════════════════════
//  LANDING PAGE — Interactive Canvas + Animations
// ══════════════════════════════════════════════════

(function () {
  // ── Mini air hockey simulation in background ──
  const canvas = document.getElementById('lp-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // particles
  const particles = [];
  for (let i = 0; i < 60; i++) particles.push(mkParticle());

  function mkParticle() {
    return {
      x: Math.random() * (W || window.innerWidth),
      y: Math.random() * (H || window.innerHeight),
      r: 1 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: 0.04 + Math.random() * 0.12,
      col: Math.random() > 0.6 ? '#00d4ff' : '#ffffff',
    };
  }

  // drifting pucks
  const bgPucks = Array.from({ length: 3 }, (_, i) => ({
    x: W * (0.2 + i * 0.3),
    y: H * (0.3 + Math.random() * 0.4),
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 0.8,
    r: 18 + Math.random() * 14,
    alpha: 0.06 + Math.random() * 0.06,
  }));

  // grid lines
  const GRID = 50;

  let tick = 0;

  function drawFrame() {
    tick++;
    ctx.clearRect(0, 0, W, H);

    // grid
    ctx.strokeStyle = 'rgba(0,212,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += GRID) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += GRID) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // pucks
    bgPucks.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -p.r * 2) p.x = W + p.r;
      if (p.x > W + p.r * 2) p.x = -p.r;
      if (p.y < -p.r * 2) p.y = H + p.r;
      if (p.y > H + p.r * 2) p.y = -p.r;

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      g.addColorStop(0, `rgba(0,212,255,${p.alpha * 1.5})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.globalAlpha = p.alpha * 4;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // drifting particles
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
      ctx.save();
      ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(tick * 0.02 + p.x));
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(drawFrame);
  }
  drawFrame();

  // ── Intersection Observer for scroll animations ──
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || 0;
        setTimeout(() => el.classList.add('visible'), delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(
    '.lp-stat, .feature-card, .step-card, .lb-row'
  ).forEach((el, i) => {
    el.dataset.delay = i * 80;
    observer.observe(el);
  });

  // ── Animated counters ──
  function animateCounter(el, target, suffix = '') {
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(ease * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, suffix);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.lp-stat-num[data-target]').forEach(el => {
    counterObserver.observe(el);
  });

  // ── Mouse parallax on hero ── 
  const hero = document.getElementById('lp-hero');
  if (hero) {
    document.addEventListener('mousemove', (e) => {
      const xPct = (e.clientX / window.innerWidth - 0.5) * 2;
      const yPct = (e.clientY / window.innerHeight - 0.5) * 2;
      hero.style.setProperty('--mx', xPct);
      hero.style.setProperty('--my', yPct);
    });
  }

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();

// ── Page transitions ──
function goToAuth(tab) {
  const lp = document.getElementById('landing-page');
  const ap = document.getElementById('auth-page');

  // Fade out landing
  lp.style.transition = 'opacity 0.4s ease';
  lp.style.opacity = '0';

  setTimeout(() => {
    lp.classList.add('hidden');
    ap.classList.remove('hidden');
    ap.style.opacity = '0';
    ap.style.transition = 'opacity 0.4s ease';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { ap.style.opacity = '1'; });
    });
    // Switch to correct tab
    if (tab === 'signup') switchTab('signup');
    else switchTab('login');
  }, 380);
}

/**
 * Feux d'artifice canvas — sortie depuis le haut de l'enveloppe.
 */
window.Fireworks = (function () {
  let canvas;
  let ctx;
  let particles = [];
  let raf = null;
  let running = false;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(x, y, count) {
    const colors = ["#ffffff", "#c0c7d4", "#2a56b0", "#163a7a", "#e8ecf4", "#7a8bb0"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 4.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 1,
        decay: 0.012 + Math.random() * 0.018,
        size: 1.5 + Math.random() * 2.8,
        color: colors[(Math.random() * colors.length) | 0],
        gravity: 0.06 + Math.random() * 0.05,
      });
    }
  }

  function sparkleRain(x, y) {
    for (let i = 0; i < 18; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y + Math.random() * 10,
        vx: (Math.random() - 0.5) * 2.5,
        vy: -3 - Math.random() * 5,
        life: 1,
        decay: 0.01 + Math.random() * 0.02,
        size: 1 + Math.random() * 2,
        color: Math.random() > 0.5 ? "#ffffff" : "#2a56b0",
        gravity: 0.08,
      });
    }
  }

  function tick() {
    if (!ctx || !canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.life -= p.decay;

      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (particles.length > 0) {
      raf = requestAnimationFrame(tick);
    } else {
      running = false;
      raf = null;
      ctx.clearRect(0, 0, w, h);
    }
  }

  function startLoop() {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(tick);
  }

  function init(el) {
    canvas = el;
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  /**
   * Lance une salve depuis le centre haut de l'enveloppe.
   * @param {{x:number,y:number}} origin coordonnées relatives au canvas
   */
  function explode(origin) {
    if (!canvas || !ctx) return;
    resize();
    const x = origin?.x ?? canvas.clientWidth / 2;
    const y = origin?.y ?? canvas.clientHeight * 0.28;

    burst(x, y, 42);
    burst(x, y - 8, 28);
    sparkleRain(x, y);
    setTimeout(() => {
      burst(x - 30, y + 10, 22);
      burst(x + 30, y + 10, 22);
    }, 120);
    setTimeout(() => sparkleRain(x, y - 20), 220);
    startLoop();
  }

  function clear() {
    particles = [];
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    running = false;
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    }
  }

  return { init, explode, clear, resize };
})();

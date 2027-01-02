/* One transparent canvas, one short animation. Tapping again replaces the burst. */
const Fireworks = (() => {
  const canvas = document.getElementById('fireworks');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#ea254b', '#ffb000', '#008575', '#8c49db', '#ff7254'];
  let frame;

  function stop() {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
    canvas.width = canvas.height = 1;
  }

  function burst(envelope) {
    stop();
    if (reduced.matches || document.hidden) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const low = (navigator.hardwareConcurrency || 2) <= 4 || navigator.deviceMemory <= 4;
    const width = innerWidth, height = innerHeight;
    const rect = envelope.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    // Cap the pixel budget independently of the device's display density.
    const scale = Math.min(1, (low ? 480 : 960) / Math.max(width, height));
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    canvas.hidden = false;
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    const rays = low ? 12 : 22;
    const radius = Math.min(width * .23, height * .22, 135);
    const sparks = [];
    for (let i = 0; i < (low ? 2 : 3); i++) {
      const x = width * [.22, .78, .5][i];
      const y = Math.max(radius, Math.min(height - radius, center - radius * [.3, .6, 1.2][i]));
      for (let j = 0; j < rays; j++) {
        const angle = j * Math.PI * 2 / rays;
        const speed = radius * (.6 + Math.random() * .4);
        sparks.push({ x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed,
          delay: i * 175, color: colors[(j + i) % colors.length] });
      }
    }

    const start = performance.now();
    let last = -Infinity;
    function draw(now) {
      const elapsed = now - start;
      if (elapsed > 1250 || reduced.matches || document.hidden) return stop();
      frame = requestAnimationFrame(draw);
      if (now - last < (low ? 40 : 30)) return;
      last = now;
      ctx.clearRect(0, 0, width, height);
      for (const s of sparks) {
        const t = (elapsed - s.delay) / 900;
        if (t < 0 || t >= 1) continue;
        const distance = t * (2 - t);
        const fall = radius * .45 * t * t;
        ctx.globalAlpha = 1 - t * t;
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(s.x + s.dx * distance, s.y + s.dy * distance + fall);
        ctx.lineTo(s.x + s.dx * (distance - .14), s.y + s.dy * (distance - .14) + fall);
        ctx.stroke();
      }
    }
    frame = requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return { burst, stop };
})();

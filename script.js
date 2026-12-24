const snowCanvas = document.getElementById('snow');
const snowCtx = snowCanvas.getContext('2d');
const effectsCanvas = document.getElementById('effects');
const effectsCtx = effectsCanvas.getContext('2d');
const bouquet = document.getElementById('bouquet');
const overlay = document.getElementById('overlay');
const backdrop = document.getElementById('backdrop');
const closeLetter = document.getElementById('closeLetter');
const moreLove = document.getElementById('moreLove');
const tapHint = document.getElementById('tapHint');

let width = 0;
let height = 0;
let dpr = 1;
let flakes = [];
let particles = [];
let audioCtx = null;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  [snowCanvas, effectsCanvas].forEach((canvas) => {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  });
  snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  effectsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  initSnow();
}

function initSnow() {
  const count = Math.min(75, Math.floor(width / 18));
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 2 + Math.random() * 5,
    vy: 0.35 + Math.random() * 0.85,
    vx: -0.25 + Math.random() * 0.5,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.008 + Math.random() * 0.015,
    alpha: 0.3 + Math.random() * 0.55,
    petal: Math.random() > 0.55,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: -0.015 + Math.random() * 0.03
  }));
}

function drawSnow() {
  snowCtx.clearRect(0, 0, width, height);
  for (const f of flakes) {
    f.sway += f.swaySpeed;
    f.y += f.vy;
    f.x += f.vx + Math.sin(f.sway) * 0.45;
    f.rot += f.rotSpeed;
    if (f.y > height + 20) {
      f.y = -20;
      f.x = Math.random() * width;
    }
    if (f.x < -20) f.x = width + 15;
    if (f.x > width + 20) f.x = -15;

    snowCtx.save();
    snowCtx.translate(f.x, f.y);
    snowCtx.rotate(f.rot);
    snowCtx.globalAlpha = f.alpha;
    if (f.petal) {
      snowCtx.fillStyle = '#ffbad6';
      snowCtx.beginPath();
      snowCtx.ellipse(0, 0, f.r * 1.25, f.r * 0.7, 0, 0, Math.PI * 2);
      snowCtx.fill();
    } else {
      snowCtx.fillStyle = '#ffffff';
      snowCtx.beginPath();
      snowCtx.arc(0, 0, f.r * 0.7, 0, Math.PI * 2);
      snowCtx.fill();
    }
    snowCtx.restore();
  }
}

function burst(x, y, amount = 70, spread = 1) {
  const colors = ['#ffa9cc', '#f784b4', '#ffd3e3', '#ffffff', '#ffe29a', '#ff92bc'];
  const shapes = ['petal', 'heart', 'sparkle', 'dot'];
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (2 + Math.random() * 7) * spread;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.5,
      gravity: 0.09 + Math.random() * 0.08,
      drag: 0.985,
      size: 4 + Math.random() * 8,
      life: 1,
      decay: 0.008 + Math.random() * 0.012,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: -0.12 + Math.random() * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)]
    });
  }
}

function drawHeart(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.45, -size * 0.5, -size, 0, -size * 0.38);
  ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.45, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawStar(ctx, size) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
    ctx.lineTo(Math.cos(a + Math.PI / 4) * size * 0.3, Math.sin(a + Math.PI / 4) * size * 0.3);
  }
  ctx.closePath();
  ctx.fill();
}

function drawEffects() {
  effectsCtx.clearRect(0, 0, width, height);
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.rotSpeed;
    p.life -= p.decay;

    effectsCtx.save();
    effectsCtx.translate(p.x, p.y);
    effectsCtx.rotate(p.rot);
    effectsCtx.globalAlpha = Math.max(0, p.life);
    effectsCtx.fillStyle = p.color;
    if (p.shape === 'heart') drawHeart(effectsCtx, p.size);
    else if (p.shape === 'sparkle') drawStar(effectsCtx, p.size * 1.15);
    else if (p.shape === 'petal') {
      effectsCtx.beginPath();
      effectsCtx.ellipse(0, 0, p.size * 1.1, p.size * 0.6, 0, 0, Math.PI * 2);
      effectsCtx.fill();
    } else {
      effectsCtx.beginPath();
      effectsCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
      effectsCtx.fill();
    }
    effectsCtx.restore();
  }
  requestAnimationFrame(drawEffects);
}

function playChime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = audioCtx.currentTime + index * 0.09;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  } catch (e) {
    return;
  }
}

function openLetter(event) {
  const rect = bouquet.getBoundingClientRect();
  const x = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
  const y = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
  burst(x, y, 90, 1.15);
  playChime();
  bouquet.classList.remove('pop');
  void bouquet.offsetWidth;
  bouquet.classList.add('pop');
  tapHint.style.opacity = '0';
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  setTimeout(() => {
    burst(width / 2, height / 2, 55, 0.85);
    closeLetter.focus();
  }, 900);
}

function closeTheLetter() {
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  tapHint.style.opacity = '';
  bouquet.focus();
}

bouquet.addEventListener('click', openLetter);
backdrop.addEventListener('click', closeTheLetter);
closeLetter.addEventListener('click', closeTheLetter);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && overlay.classList.contains('open')) closeTheLetter();
});
moreLove.addEventListener('click', () => {
  burst(width / 2, height * 0.52, 110, 1.25);
  playChime();
});

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 250));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
resize();
requestAnimationFrame(drawEffects);
(function loop() {
  drawSnow();
  requestAnimationFrame(loop);
})();

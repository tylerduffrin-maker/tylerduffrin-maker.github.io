// Two sticks that look the same but are weighted differently. Both follow the pointer.
// The motion rule and its light and heavy extremes come from the Experiment 3 simulation:
//   velocity = damping * velocity + (spring / mass) * (where the tip should be - where it is)
{
  const LIGHT = {mass: 0.8, spring: 0.18, damping: 0.70};
  const HEAVY = {mass: 8.0, spring: 0.08, damping: 0.92};
  const cv = document.getElementById('swing'), c = cv.getContext('2d'), say = document.getElementById('say');
  const LEN = 170;
  let W = 0, H = 300, sticks = [], hand = 0, target = 0, auto = 0, moved = 0, last = 0, bank = 0, on = false;

  function deal() {
    const heavyFirst = Math.random() < 0.5;
    sticks = [heavyFirst ? HEAVY : LIGHT, heavyFirst ? LIGHT : HEAVY].map(p => ({p, x: hand, v: 0}));
    moved = 0;
    say.textContent = 'Swing first, then choose.';
  }
  function step() {
    if (auto > 0) { target = Math.sin((240 - auto) / 14) * reach(); auto--; }
    const before = hand;
    hand += (target - hand) * 0.35;
    moved += Math.abs(hand - before);
    for (const s of sticks) {
      s.v = s.p.damping * s.v + (s.p.spring / s.p.mass) * (hand - s.x);
      s.x += s.v;
    }
  }
  const reach = () => Math.min(90, W * 0.13);
  function draw() {
    c.clearRect(0, 0, W, H);
    c.strokeStyle = '#b3b3b3'; c.lineWidth = 1;
    for (let y = 30; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    sticks.forEach((s, i) => {
      const hx = W * (i ? 0.72 : 0.28) + hand, hy = H - 56;
      const a = Math.max(-1.35, Math.min(1.35, (s.x - hand) / LEN * 1.5));
      const tx = hx + Math.sin(a) * LEN, ty = hy - Math.cos(a) * LEN;
      c.lineCap = 'round'; c.strokeStyle = '#1c1a17'; c.lineWidth = 11;
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke();
      for (const [x, y] of [[hx, hy], [tx, ty]]) {
        c.fillStyle = '#fff'; c.lineWidth = 3; c.strokeStyle = '#1F3C99';
        c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.stroke();
      }
      c.fillStyle = '#1c1a17'; c.font = '700 20px Calibri, Carlito, Arial, sans-serif'; c.textAlign = 'center';
      c.fillText(i ? 'B' : 'A', W * (i ? 0.72 : 0.28), H - 14);
    });
  }
  function loop(t) {
    if (!on) return;
    bank = Math.min(bank + (t - last), 100); last = t;
    while (bank >= 1000 / 60) { step(); bank -= 1000 / 60; }
    draw();
    requestAnimationFrame(loop);
  }
  function size() {
    const d = devicePixelRatio || 1;
    W = cv.clientWidth; cv.width = W * d; cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    auto = 0;
    target = ((e.clientX - r.left) / r.width - 0.5) * 2 * reach() * 1.6;
  });
  cv.addEventListener('pointerleave', () => { if (!auto) target = 0; });
  document.getElementById('auto').addEventListener('click', () => { auto = 240; });
  document.getElementById('again').addEventListener('click', deal);
  document.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
    if (moved < 60) { say.textContent = 'Swing them first. At rest they look the same.'; return; }
    const right = sticks[+b.dataset.pick].p === HEAVY;
    say.textContent = right
      ? 'Yes. That one is top-heavy: its tip lags behind your hand and swings past, like a sledgehammer.'
      : 'That’s the light one. It’s quick to respond, which is easy to mistake for a good hammer. People in Experiment 3 made the same mistake before training.';
  }));
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); }
    else if (!e.isIntersecting) on = false;
  }).observe(cv);
  deal();
}

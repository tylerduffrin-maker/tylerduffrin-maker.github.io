// Shared by the three project pages: full-size images and video pause buttons.
{
  const box = document.createElement('dialog');
  box.innerHTML = '<img alt=""><button type="button">Close</button>';
  document.body.append(box);
  box.addEventListener('click', () => box.close());
  document.querySelectorAll('.zoom').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const small = a.querySelector('img'), big = box.querySelector('img');
    big.src = a.href; big.alt = small.alt;
    box.showModal();
  }));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.vid').forEach(w => {
    const v = w.querySelector('video'), b = document.createElement('button');
    b.type = 'button';
    const label = () => b.textContent = v.paused ? 'Play' : 'Pause';
    b.addEventListener('click', () => v.paused ? v.play().catch(label) : v.pause());
    v.addEventListener('play', label);
    v.addEventListener('pause', label);
    w.append(b);
    label();
    if (!still) v.play().catch(label);
  });
}

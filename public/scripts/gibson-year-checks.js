// Pop-ups for the "Narrow Down The Year" guitar (src/components/GibsonYearChecks.astro). Every check is already
// written out in the page; hovering, focusing or tapping a spot shows its photo and headline over the guitar.
(() => {
  const root = document.getElementById('narrow-the-year');
  if (!root) return;
  const map = root.querySelector('[data-yc-map]');
  const pop = root.querySelector('[data-yc-pop]');
  const spots = [...root.querySelectorAll('[data-yc-spot]')];
  const cards = [...root.querySelectorAll('[data-yc-card]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let open = null;
  let touch = false;
  let quiet = false;

  const mark = (key) => {
    spots.forEach((s) => s.classList.toggle('is-hot', s.dataset.ycSpot === key));
    cards.forEach((c) => c.classList.toggle('is-hot', c.dataset.ycCard === key));
  };
  const show = (key) => {
    const card = cards.find((c) => c.dataset.ycCard === key);
    const photo = card.querySelector('img');
    open = key;
    mark(key);
    pop.replaceChildren();
    const img = document.createElement('img');
    img.src = photo.currentSrc || photo.src;
    img.alt = photo.alt;
    const body = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${card.querySelector('.yc__n').textContent}. ${card.querySelector('h3').textContent}: ${card.querySelector('.yc__verdict').textContent}`;
    const text = document.createElement('p');
    text.textContent = card.dataset.ycShort;
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'pop__go';
    go.textContent = 'Compare with 1969 →';
    go.addEventListener('click', () => jump(key));
    body.append(title, text, go);
    pop.append(img, body);
    pop.hidden = false;
  };
  const hide = () => { open = null; pop.hidden = true; mark(null); };
  const jump = (key) => {
    const card = cards.find((c) => c.dataset.ycCard === key);
    hide();
    card.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
    card.focus({ preventScroll: true });
    mark(key);
  };

  map.addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; }, true);
  spots.forEach((s) => {
    const key = s.dataset.ycSpot;
    s.addEventListener('mouseenter', () => { if (!touch) show(key); });
    s.addEventListener('focus', () => { if (!quiet) show(key); });
    s.addEventListener('click', () => show(key));
  });
  // Pointing at a card lights its spot on the guitar.
  cards.forEach((c) => {
    c.addEventListener('mouseenter', () => { if (!open) mark(c.dataset.ycCard); });
    c.addEventListener('mouseleave', () => { if (!open) mark(null); });
  });
  map.addEventListener('mouseleave', (e) => { if (!touch && !pop.contains(e.relatedTarget)) hide(); });
  map.addEventListener('focusout', (e) => { if (e.relatedTarget && !map.contains(e.relatedTarget)) hide(); });
  document.addEventListener('pointerdown', (e) => { if (open && !e.target.closest('[data-yc-spot], [data-yc-pop]')) hide(); });
  map.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    const spot = spots.find((s) => s.dataset.ycSpot === open);
    const inside = pop.contains(document.activeElement);
    hide();
    if (inside && spot) { quiet = true; spot.focus(); quiet = false; }
  });
})();

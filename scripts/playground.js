const dialog = document.querySelector('.gallery-dialog');
const area = dialog.querySelector('.gallery-available');
const cards = [...document.querySelectorAll('.gallery-card')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let opener;
let current;
let closing = false;
let previousOverflow;

function fit(card) {
  const img = card.querySelector('img');
  const ratio = Number(img.getAttribute("width")) / Number(img.getAttribute("height"));
  const maxWidth = area.clientWidth;
  let width = maxWidth;
  for (let i = 0; i < 8; i++) {
    card.style.width = `${width}px`;
    const metaHeight = card.querySelector('.gallery-meta').offsetHeight;
    const next = Math.min(maxWidth, Math.max(120, (area.clientHeight - metaHeight - 38) * ratio + 26));
    if (Math.abs(next - width) < 1) break;
    width = next;
  }
  card.style.width = `${width}px`;
}

function animate(element, frames, duration, easing = 'ease-in-out') {
  return element.animate(frames, { duration: reduced.matches ? 0 : duration, easing, fill: 'both' });
}

function display(direction = 0) {
  const old = current;
  current = document.createElement('div');
  current.className = 'gallery-view-card';
  const source = cards[index];
  const image = source.querySelector('img').cloneNode();
  image.removeAttribute('loading');
  const full = image.dataset.full;
  if (image.getAttribute("src") !== full) {
    const original = new Image();
    original.src = full;
    original.decode().then(() => { image.src = full; }).catch(() => {});
  }
  const meta = source.querySelector('.gallery-meta').cloneNode(true);
  for (const element of meta.querySelectorAll('.text-reveal')) {
    element.classList.remove('text-reveal', 'text-reveal-pending');
  }
  current.append(image, meta);
  area.append(current);
  fit(current);
  if (old) {
    old.classList.add('gallery-view-card--outgoing');
    old.setAttribute('aria-hidden', 'true');
    animate(old, [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-direction * 10}px)` }], 220).finished.then(() => old.remove());
    const animation = animate(current, [{ opacity: 0, transform: `translateX(${direction * 10}px)` }, { opacity: 1, transform: 'translateX(0)' }], 220);
    animation.finished.then(() => animation.cancel());
  }
}

function openGallery(cardIndex) {
  if (dialog.open) return;
  index = cardIndex;
  opener = cards[index];
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  dialog.showModal();
  display();
  const animation = animate(dialog, [{ opacity: 0 }, { opacity: 1 }], 260, 'ease-out');
  animation.finished.then(() => animation.cancel());
  const cardAnimation = animate(current, [{ transform: 'scale(.98)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 260, 'ease-out');
  cardAnimation.finished.then(() => cardAnimation.cancel());
  dialog.querySelector('.gallery-close').focus();
}

function step(direction) {
  if (closing || !dialog.open) return;
  index = (index + direction + cards.length) % cards.length;
  display(direction);
}

async function closeGallery() {
  if (closing || !dialog.open) return;
  closing = true;
  animate(current, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.98)', opacity: 0 }], 200, 'ease-in');
  const animation = animate(dialog, [{ opacity: 1 }, { opacity: 0 }], 200, 'ease-in');
  await animation.finished;
  dialog.close();
  animation.cancel();
  area.replaceChildren();
  current = null;
  document.body.style.overflow = previousOverflow;
  opener.focus({ preventScroll: true });
  closing = false;
}

cards.forEach((card, i) => card.addEventListener('click', () => openGallery(i)));
dialog.querySelector('.gallery-close').addEventListener('click', closeGallery);
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target === area) closeGallery();
});
dialog.querySelector('.gallery-prev').addEventListener('click', () => step(-1));
dialog.querySelector('.gallery-next').addEventListener('click', () => step(1));
dialog.addEventListener('cancel', event => { event.preventDefault(); closeGallery(); });
dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); closeGallery(); return; }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); step(event.key === 'ArrowLeft' ? -1 : 1); }
});
new ResizeObserver(() => { if (current && dialog.open) fit(current); }).observe(area);
document.fonts.ready.then(() => { if (current && dialog.open) fit(current); });

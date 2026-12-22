const media = document.querySelector('.services-media');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;

function updatePlayback() {
  media.classList.toggle('is-playing', visible && !document.hidden && !reducedMotion.matches);
}

const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
});
observer.observe(media);
document.addEventListener('visibilitychange', updatePlayback);
reducedMotion.addEventListener('change', updatePlayback);
updatePlayback();

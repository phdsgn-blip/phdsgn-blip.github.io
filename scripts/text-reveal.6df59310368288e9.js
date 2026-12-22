const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (!motion.matches && 'IntersectionObserver' in window) {
  const targets = [...document.querySelectorAll([
    '#main-content :is(h1, h2, h3, p, .button__text, .work-number, .gallery-title, .gallery-code)',
    '.project-card__meta > span', '.site-footer .nav-link__label',
    '.site-footer__copyright', '.site-header .nav-link__label',
    '.site-header .brand__wordmark', '.site-header .language-switch__link span',
    '.site-header .button__text',
  ].join(', '))];
  const pending = new Set(targets);
  let initialReveal = true;

  function reveal(element) {
    if (!pending.delete(element)) return;
    element.classList.remove('text-reveal-pending');
    observer.unobserve(element);
  }

  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting && pending.has(entry.target));
    if (!initialReveal) {
      for (const entry of visible) reveal(entry.target);
      return;
    }
    if (!visible.length) return;
    initialReveal = false;
    visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    let row = 0;
    let rowTop = visible[0].boundingClientRect.top;
    for (const entry of visible) {
      const top = entry.boundingClientRect.top;
      if (top - rowTop > 8) {
        row++;
        rowTop = top;
      }
      observer.unobserve(entry.target);
      setTimeout(() => reveal(entry.target), Math.min(row * 75, 450));
    }
  }, { threshold: 0.1 });

  for (const element of targets) {
    element.classList.add('text-reveal', 'text-reveal-pending');
  }

  // Start after the initial text has painted with its final fonts and layout.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 600)),
    ]).then(() => setTimeout(() => {
      for (const element of pending) observer.observe(element);
    }, 180));
  }));

  document.addEventListener('focusin', event => {
    for (const element of pending) {
      if (event.target.contains(element)) reveal(element);
    }
  });

  motion.addEventListener('change', () => {
    if (motion.matches) {
      for (const element of pending) reveal(element);
      observer.disconnect();
    }
  });
}

(() => {
  const slider = document.querySelector('.review-slider');
  if (!slider) return;

  const track = slider.querySelector('.review-track');
  const cards = Array.from(track.children);
  if (cards.length < 2) return;

  const controls = slider.querySelector('.review-controls');
  const count = controls.querySelector('.review-count');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let destination = null;
  let settleTimer;

  function visibleIndex() {
    return Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  }

  function showPosition() {
    const index = visibleIndex();
    count.textContent = (index + 1) + ' of ' + cards.length;
    cards.forEach((card, position) => {
      card.inert = position !== index;
    });
    destination = null;
  }

  function move(step) {
    const current = destination ?? visibleIndex();
    const next = (current + step + cards.length) % cards.length;
    const wrap = Math.abs(current - next) > 1;
    destination = next;
    track.scrollTo({
      left: next * track.clientWidth,
      behavior: reduceMotion.matches || wrap ? 'instant' : 'smooth'
    });
    if (track.scrollLeft === next * track.clientWidth) showPosition();
  }

  controls.querySelector('[data-review-prev]').addEventListener('click', () => move(-1));
  controls.querySelector('[data-review-next]').addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    track.focus({preventScroll: true});
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  track.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(showPosition, 120);
  }, {passive: true});

  slider.classList.add('is-ready');
  controls.hidden = false;
  showPosition();
})();

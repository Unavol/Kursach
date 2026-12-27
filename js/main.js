const sparklesQuery = window.matchMedia(
  '(min-width: 1025px) and (prefers-reduced-motion: no-preference)'
);
let sparklesBuilt = false;

function buildSparkles() {
  if (sparklesBuilt || !sparklesQuery.matches) return;
  sparklesBuilt = true;

  document.querySelectorAll('.sparkles').forEach(function (block) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 15; i++) {
      const star = document.createElement('span');
      star.textContent = '✦';
      star.style.left = Math.random() * 80 + '%';
      star.style.fontSize = 8 + Math.random() * 14 + 'px';
      star.style.animationDuration = 6 + Math.random() * 8 + 's';
      star.style.animationDelay = -Math.random() * 14 + 's';
      fragment.appendChild(star);
    }
    block.appendChild(fragment);
  });
}

buildSparkles();
sparklesQuery.addEventListener('change', buildSparkles);

(function () {
  const root = document.querySelector('.materials__swiper');
  if (!root) return;

  const track = root.querySelector('.swiper-wrapper');
  const pairs = Array.from(root.querySelectorAll('.swiper-slide'));
  const columns = Array.from(root.querySelectorAll('.materials__col'));
  // На узких экранах
  const mobileQuery = window.matchMedia('(max-width: 480px)');
  let slides = [];
  let dots = [];
  const prev = document.querySelector('.swiper-button-prev');
  const next = document.querySelector('.swiper-button-next');
  const dotsBox = document.querySelector('.materials__dots');
  let index = 0;

  function build() {
    pairs.concat(columns).forEach(function (el) { el.inert = false; });
    slides = mobileQuery.matches ? columns : pairs;
    dotsBox.textContent = '';
    dots = slides.map(function (_, i) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'swiper-pagination-bullet';
      dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
      dot.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(dot);
      return dot;
    });
    go(0);
  }

  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.setProperty('--slide', index);
    slides.forEach(function (slide, k) { slide.inert = k !== index; });
    dots.forEach(function (dot, k) {
      dot.classList.toggle('swiper-pagination-bullet-active', k === index);
      dot.setAttribute('aria-current', k === index ? 'true' : 'false');
    });
  }

  [[prev, -1, 'Назад'], [next, 1, 'Вперёд']].forEach(function (item) {
    const btn = item[0];
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('aria-label', item[2]);
    btn.addEventListener('click', function () { go(index + item[1]); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go(index + item[1]);
      }
    });
  });

  let startX = 0;
  let startY = 0;
  root.addEventListener('pointerdown', function (e) {
    startX = e.clientX;
    startY = e.clientY;
  });
  root.addEventListener('pointerup', function (e) {
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  });

  mobileQuery.addEventListener('change', build);
  build();
})();

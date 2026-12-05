(function () {
  'use strict';

  var SECONDS = 15;

  var root = document.documentElement;
  var codeEl = document.getElementById('error-code');
  var zeroEl = document.getElementById('error-zero');
  var sparklesEl = document.getElementById('sparkles');
  var pathEl = document.getElementById('error-path');
  var timerEl = document.getElementById('error-timer');
  var homeBtn = document.getElementById('error-home');
  var stayBtn = document.getElementById('error-stay');


  var homeUrl = homeBtn.getAttribute('href');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var COLORS = ['#cc9696', '#ffffff', '#e3bcbc', '#ffffff', '#cc9696', '#622425'];

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /*Блёстки вверх */
  function createSparkles(count) {
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement('i');
      s.className = 'sparkle';
      s.style.setProperty('--x', rand(0, 100).toFixed(1) + '%');
      s.style.setProperty('--s', rand(5, 14).toFixed(1) + 'px');
      s.style.setProperty('--d', rand(8, 16).toFixed(1) + 's');
      s.style.setProperty('--delay', '-' + rand(0, 16).toFixed(1) + 's');
      s.style.setProperty('--c', pick(COLORS));
      fragment.appendChild(s);
    }
    sparklesEl.appendChild(fragment);
  }

  /* Фейерверк на клике */
  function burst(x, y) {
    var count = 18;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + rand(-0.2, 0.2);
      var dist = rand(70, 180);
      var s = document.createElement('i');
      s.className = 'sparkle sparkle--burst';
      s.style.setProperty('--bx', x + 'px');
      s.style.setProperty('--by', y + 'px');
      s.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(angle) * dist).toFixed(1) + 'px');
      s.style.setProperty('--s', rand(8, 16).toFixed(1) + 'px');
      s.style.setProperty('--c', pick(COLORS));
      s.addEventListener('animationend', function (e) {
        e.target.remove();
      });
      sparklesEl.appendChild(s);
    }
  }

  /* Анимация 404 */
  codeEl.addEventListener('click', function (e) {
    if (reduceMotion) return;
    burst(e.clientX, e.clientY);
    zeroEl.classList.add('is-poked');
    setTimeout(function () {
      zeroEl.classList.remove('is-poked');
    }, 350);
  });

  /* Параллакс за курсором */
  var ticking = false;
  var mx = 0;
  var my = 0;

  function applyParallax() {
    root.style.setProperty('--mx', mx.toFixed(3));
    root.style.setProperty('--my', my.toFixed(3));
    ticking = false;
  }

  if (!reduceMotion && finePointer) {
    window.addEventListener('mousemove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyParallax);
      }
    });
  }

  var pathname = window.location.pathname;
  if (!/404\.html$/.test(pathname)) {
    pathEl.textContent = 'Адрес «' + pathname + window.location.search + '» не существует';
    pathEl.hidden = false;
  }

  /* Автовозврат на главную */
  var left = SECONDS;
  var intervalId = null;

  function plural(n, forms) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
    return forms[2];
  }

  function renderTimer() {
    timerEl.textContent =
      'Вернём вас на главную через ' + left + ' ' + plural(left, ['секунду', 'секунды', 'секунд']);
  }

  function tick() {
    left -= 1;
    if (left <= 0) {
      clearInterval(intervalId);
      window.location.replace(homeUrl);
      return;
    }
    renderTimer();
  }

  function stopCountdown() {
    clearInterval(intervalId);
    intervalId = null;
    homeBtn.classList.add('is-stopped');
    stayBtn.hidden = true;
    timerEl.textContent = 'Автоматический возврат отключён — оставайтесь сколько хотите';
  }

  stayBtn.addEventListener('click', stopCountdown);

  /* Старт*/
  homeBtn.style.setProperty('--t', SECONDS + 's');
  renderTimer();
  intervalId = setInterval(tick, 1000);

  if (!reduceMotion) {
    createSparkles(window.innerWidth < 600 ? 14 : 28);
  }
})();

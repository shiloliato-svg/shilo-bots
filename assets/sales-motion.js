/* Course sales page motion: request marquee, play-on-view effects, calculator count-up,
   lesson progress line. Everything stays visible and static when motion is reduced. */
(function () {
  // Marquee: each row is doubled once so the loop is seamless (the copies are hidden from screen readers)
  document.querySelectorAll('.marquee .track').forEach(function (track) {
    Array.prototype.slice.call(track.children).forEach(function (el) {
      var copy = el.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    });
  });

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  // Play-on-view: [data-play] gets "armed" now and "play" when it scrolls into view (once)
  var boxes = document.querySelectorAll('[data-play]');
  boxes.forEach(function (box) {
    var lists = [box].concat(Array.prototype.slice.call(box.querySelectorAll('ul, ol')));
    lists.forEach(function (list) {
      Array.prototype.forEach.call(list.children, function (child, i) { child.style.setProperty('--i', i); });
    });
    box.classList.add('armed');
  });
  var player = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('play');
      player.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  boxes.forEach(function (box) { player.observe(box); });

  // Calculator: the amount counts up the first time it is seen, unless the visitor already touched it
  var calcBox = document.querySelector('.calc'), num = document.getElementById('calc-num');
  if (calcBox && num) {
    var touched = false;
    ['pointerdown', 'keydown', 'focusin'].forEach(function (ev) { calcBox.addEventListener(ev, function () { touched = true; }); });
    var counter = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      counter.disconnect();
      if (touched) return;
      var target = Number(num.value) || 1500, start = performance.now(), ms = 1300;
      (function step(now) {
        if (touched) return;
        var t = Math.min(1, (now - start) / ms), eased = 1 - Math.pow(1 - t, 3);
        num.value = Math.round((target * eased) / 50) * 50;
        if (t === 1) num.value = target;
        num.dispatchEvent(new Event('input'));
        if (t < 1) requestAnimationFrame(step);
      })(start);
    }, { threshold: 0.4 });
    counter.observe(calcBox);
  }

  // Lessons: a line fills as you scroll through them, and each number lights up when reached
  var grid = document.querySelector('.lessons-grid');
  if (grid) {
    var tiles = grid.querySelectorAll('.tile'), ticking = false;
    var update = function () {
      var r = grid.getBoundingClientRect(), mark = innerHeight * 0.7;
      var p = Math.max(0, Math.min(1, (mark - r.top) / r.height));
      grid.style.setProperty('--p', p.toFixed(3));
      tiles.forEach(function (tile) { tile.classList.toggle('lit', tile.getBoundingClientRect().top < mark); });
      ticking = false;
    };
    addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
  }
})();

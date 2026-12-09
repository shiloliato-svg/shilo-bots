/* Shilo Liato — shared neon theme behaviour: background, progress bar, header on scroll, reveal on scroll */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  ['nx-grid','nx-glow g1','nx-glow g2','nx-progress'].forEach(function(c){
    var d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden','true'); document.body.prepend(d);
  });
  var bar = document.querySelector('.nx-progress'), header = document.querySelector('header'), lastY = 0, ticking = false;
  function onScroll(){
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (header) {
      header.classList.toggle('nx-scrolled', y > 30);
      header.classList.toggle('nx-hide', !reduce && y > 600 && y > lastY + 4 && !document.querySelector('header .open, header.open, .menu-open'));
      if (y < lastY - 4) header.classList.remove('nx-hide');
    }
    lastY = y; ticking = false;
  }
  addEventListener('scroll', function(){ if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, {passive:true});
  onScroll();
  if (reduce || !('IntersectionObserver' in window)) return;
  var sel = 'main section .section-title, main section .section-sub, section .section-title, section .section-sub, .card, .fact-card, .window, .about-mini, .credit, .booker, .price-card, .step, .feature, .tile, details';
  var els = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function(el){
    return !el.closest('header') && !el.closest('.hero') && !el.closest('[data-no-reveal]') && el.getBoundingClientRect().top > innerHeight * 0.9;
  });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var el = e.target, sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sibs, 5) * 70 + 'ms';
      el.classList.add('nx-in'); io.unobserve(el);
      setTimeout(function(){ el.style.transitionDelay = ''; el.classList.remove('nx-r','nx-in','nx-blur'); }, 1500);
    });
  }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
  els.forEach(function(el){ el.classList.add('nx-r'); if (el.classList.contains('section-title')) el.classList.add('nx-blur'); io.observe(el); });
})();

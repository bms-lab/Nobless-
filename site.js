(function () {
  var nav = document.getElementById('nav'), btn = document.getElementById('menu'), yr = document.getElementById('yr');
  function toggle(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('lock', open); }
  btn.addEventListener('click', function () { toggle(!nav.classList.contains('open')); });
  nav.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { toggle(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); btn.focus(); } });
  yr.textContent = new Date().getFullYear();

  // Films play only while they are on screen, and never when reduced motion is asked for
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(function () {}); } else v.pause();
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('video[data-film]').forEach(function (v) { io.observe(v); });
})();

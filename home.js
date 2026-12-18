/* Films play only while they are on screen, and never when reduced motion is asked for. */
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(function () {}); } else v.pause();
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('video[data-film]').forEach(function (v) { io.observe(v); });
})();

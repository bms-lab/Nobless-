(function () {
  var nav = document.getElementById('nav');
  var btn = document.getElementById('menuBtn');
  var solidNav = nav && nav.classList.contains('solid');

  function onScroll() { if (nav && !solidNav) nav.classList.toggle('scrolled', scrollY > 24); }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (btn) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('.links a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  var year = document.getElementById('yr');
  if (year) year.textContent = new Date().getFullYear();

  /* Reveal on scroll */
  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero field: slow network of points on black */
  var canvas = document.getElementById('field');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(devicePixelRatio || 1, 2), W = 0, H = 0, pts = [], running = true, mx = -9999, my = -9999;
    var resize = function () {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(120, (W * H) / 12000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16, r: Math.random() * 1.3 + 0.5 });
    };
    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      var L = 150;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!still) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < L * L) { ctx.strokeStyle = 'rgba(255,255,255,' + 0.13 * (1 - Math.sqrt(d) / L) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        var near = Math.hypot(p.x - mx, p.y - my) < 160;
        ctx.fillStyle = near ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.45)';
        ctx.beginPath(); ctx.arc(p.x, p.y, near ? p.r + 0.8 : p.r, 0, 6.283); ctx.fill();
      }
      if (running && !still) requestAnimationFrame(draw);
    };
    resize(); draw();
    addEventListener('resize', function () { resize(); if (still) draw(); });
    canvas.parentElement.addEventListener('pointermove', function (e) { var r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !running) { running = true; draw(); } else running = v; }).observe(canvas);
  }

  /* Terminal: types an illustrative Reality Worlds episode when visible */
  var term = document.getElementById('term');
  if (term) {
    var lines = JSON.parse(term.getAttribute('data-lines') || '[]');
    var started = false;
    var render = function (count, partial) {
      term.textContent = '';
      for (var i = 0; i < count; i++) {
        var div = document.createElement('div');
        div.className = lines[i][0]; div.textContent = lines[i][1];
        term.appendChild(div);
      }
      if (partial !== undefined) {
        var cur = document.createElement('div');
        cur.className = lines[count][0]; cur.textContent = partial;
        var caret = document.createElement('span'); caret.className = 'cursor';
        cur.appendChild(caret); term.appendChild(cur);
      }
    };
    var play = function () {
      if (still) { render(lines.length); return; }
      var li = 0, ci = 0;
      var step = function () {
        if (li >= lines.length) { render(lines.length); return; }
        ci++;
        if (ci > lines[li][1].length) { li++; ci = 0; setTimeout(step, 260); render(li); return; }
        render(li, lines[li][1].slice(0, ci));
        setTimeout(step, 14);
      };
      step();
    };
    if (!('IntersectionObserver' in window)) { started = true; play(); } else new IntersectionObserver(function (e, obs) { if (e[0].isIntersecting && !started) { started = true; obs.disconnect(); play(); } }, { threshold: 0.35 }).observe(term);
  }
})();

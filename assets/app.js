/* NOBLESS — site behaviour. No dependencies, no trackers. */
(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.remove("no-js");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header: solid on scroll, mobile menu.
  const header = document.getElementById("top");
  if (header) {
    const onScroll = () => header.classList.toggle("solid", scrollY > 40);
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const btn = header.querySelector(".menu-btn");
    const setOpen = (open) => { header.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    if (btn) {
      btn.addEventListener("click", () => setOpen(!header.classList.contains("open")));
      header.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
      addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    }
  }

  const yr = document.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());

  // Reveal on scroll.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
  } else document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));

  // Canvas helper: sizes to its box and draws only while visible and the tab is shown.
  function animate(canvas, draw) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, visible = false, raf = 0;
    const resize = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); ctx.setTransform(r, 0, 0, r, 0, 0);
      if (reduceMotion) draw(ctx, w, h, 12);
    };
    const loop = (t) => { raf = 0; if (!visible || document.hidden) return; draw(ctx, w, h, t / 1000); raf = requestAnimationFrame(loop); };
    const start = () => { if (!reduceMotion && !raf && visible) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(canvas);
    document.addEventListener("visibilitychange", start);
    new ResizeObserver(resize).observe(canvas);
    resize();
  }

  const rgbOf = (el) => {
    const c = getComputedStyle(el).getPropertyValue("--c").trim();
    const probe = document.createElement("span"); probe.style.color = c || "#fff"; document.body.appendChild(probe);
    const rgb = (getComputedStyle(probe).color.match(/\d+/g) || [255, 255, 255]).slice(0, 3).join(","); probe.remove();
    return rgb;
  };

  // Hero globe: dotted sphere, Morocco as hub, arcs with travelling pulses.
  const N = 1400, pts = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), p = i * 2.399963; pts.push([Math.cos(p) * r, y, Math.sin(p) * r]); }
  const cities = [[33.6, -7.6], [34, -6.8], [31.6, -8], [30.4, -9.6], [35.8, -5.8], [48.9, 2.35], [51.5, -0.1], [40.4, -3.7], [25.2, 55.3], [24.7, 46.7], [30, 31.2], [6.5, 3.4], [-1.3, 36.8], [14.7, -17.4], [40.7, -74], [37.8, -122.4], [-26.2, 28]];
  const xyz = ([la, lo]) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };
  const C = cities.map(xyz);
  animate(document.getElementById("globe"), (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const wide = w > 900, R = Math.min(w, h) * (wide ? 0.44 : 0.38), cx = wide ? w * 0.7 : w * 0.5, cy = wide ? h * 0.52 : h * 0.3;
    const rot = t * 0.06 + 1.55, tilt = -0.42;
    const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
    const P = ([x, y, z]) => { const x1 = x * cr + z * sr, z1 = -x * sr + z * cr; return [cx + x1 * R, cy - (y * ct - z1 * st) * R, y * st + z1 * ct]; };
    const halo = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.35); halo.addColorStop(0, "rgba(255,255,255,0.035)"); halo.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
    for (const p of pts) { const [x, y, z] = P(p); if (z < -0.05) continue; ctx.fillStyle = `rgba(255,255,255,${0.05 + z * 0.38})`; ctx.fillRect(x, y, 1.3, 1.3); }
    const S = C.map(P), hub = S[0];
    for (let i = 1; i < S.length; i++) {
      const [x, y, z] = S[i]; if (z < 0 || hub[2] < 0) continue;
      const mx = (hub[0] + x) / 2, my = Math.min(hub[1], y) - Math.hypot(x - hub[0], y - hub[1]) * 0.35;
      ctx.strokeStyle = `rgba(54,211,153,${0.1 + z * 0.22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hub[0], hub[1]); ctx.quadraticCurveTo(mx, my, x, y); ctx.stroke();
      const k = (t * 0.35 + i * 0.137) % 1, u = 1 - k;
      const px = u * u * hub[0] + 2 * u * k * mx + k * k * x, py = u * u * hub[1] + 2 * u * k * my + k * k * y;
      ctx.fillStyle = "rgba(54,211,153,.95)"; ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
    }
    if (hub[2] > 0) { const pulse = (t % 2.4) / 2.4; ctx.strokeStyle = `rgba(54,211,153,${0.6 * (1 - pulse)})`; ctx.beginPath(); ctx.arc(hub[0], hub[1], 4 + pulse * 22, 0, 7); ctx.stroke(); ctx.fillStyle = "#36d399"; ctx.beginPath(); ctx.arc(hub[0], hub[1], 3.4, 0, 7); ctx.fill(); }
  });

  // Product tiles.
  document.querySelectorAll(".tile canvas").forEach((canvas) => {
    const mode = canvas.dataset.mode, rgb = rgbOf(canvas.parentElement);
    const shade = (a) => `rgba(${rgb},${a})`, strong = shade(0.85), soft = shade(0.18);
    const cells = new Map();
    animate(canvas, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h); ctx.lineWidth = 1;
      if (mode === "wave") {
        for (let k = 0; k < 5; k++) { ctx.strokeStyle = k === 0 ? strong : soft; ctx.beginPath(); for (let x = 0; x <= w; x += 3) { const y = h * 0.55 + Math.sin(x * 0.018 + t * (1.3 + k * 0.27) + k) * (16 + k * 8) * Math.sin((x / w) * Math.PI); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      } else if (mode === "branch") {
        const draw = (x, y, len, ang, d) => { if (!d) return; const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; ctx.strokeStyle = d > 3 ? soft : strong; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); const s = Math.sin(t * 0.8 + d) * 0.12; draw(x2, y2, len * 0.72, ang - 0.45 + s, d - 1); draw(x2, y2, len * 0.72, ang + 0.45 + s, d - 1); };
        draw(w / 2, h, h * 0.3, -Math.PI / 2, 7);
      } else {
        const size = 26, cols = Math.ceil(w / size), rows = Math.ceil(h / size);
        if (Math.random() < 0.35) cells.set(Math.floor(Math.random() * cols * rows), 1);
        ctx.strokeStyle = "rgba(255,255,255,.05)";
        for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * size, y = Math.floor(i / cols) * size; ctx.strokeRect(x + 0.5, y + 0.5, size, size); const v = cells.get(i); if (v > 0.02) { ctx.fillStyle = shade(v * 0.6); ctx.fillRect(x + 4, y + 4, size - 8, size - 8); cells.set(i, v * 0.96); } else if (v) cells.delete(i); }
      }
    });
  });

  // NOB.ai: rings around a point of light.
  animate(document.getElementById("orbit"), (ctx, w, h, t) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, base = Math.min(w, h) * 0.18;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 2.2); g.addColorStop(0, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) { const r = base + k * base * 0.38 + Math.sin(t * 0.9 + k) * 6; ctx.strokeStyle = `rgba(255,255,255,${0.16 - k * 0.022})`; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); const a = t * (0.25 + k * 0.05) + k; ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.8, 0, 7); ctx.fill(); }
  });

  // Reality Worlds console: an illustrative episode, typed line by line. Built with textContent (no innerHTML).
  const trace = document.getElementById("trace");
  if (trace) {
    const L = [
      [["k", "$ "], ["w", "nbl worlds run --env souk-fes --agent demo"]],
      [["k", "[env]    "], ["", "souk-fes · stall: spices · lang: darija"]],
      [["k", "[t=01]   "], ["a", "customer"], ["", " “Bchhal had l-kamoun?”"]],
      [["k", "[t=01]   "], ["g", "agent"], ["", " → quote(item=\"cumin\", price=40, unit=\"100g\")"]],
      [["k", "[t=02]   "], ["a", "customer"], ["", " “Ghali bzaf… 30?”"]],
      [["k", "[t=02]   "], ["g", "agent"], ["", " → counter(price=35) “Akhir taman 35, rah beldi.”"]],
      [["k", "[t=03]   "], ["a", "customer"], ["", " “Wakha.”"]],
      [["k", "[t=03]   "], ["g", "agent"], ["", " → sell(item=\"cumin\", qty=1, price=35)"]],
      [["k", "[reward] "], ["g", "+ deal_closed"], ["", " · "], ["g", "margin_ok"], ["", " · "], ["g", "polite_darija"]],
      [["k", "[review] "], ["", "native speaker: "], ["g", "pass"], ["", " · rights: "], ["g", "licensed"]],
      [["k", "[export] "], ["w", "trajectory → episodes/souk-fes.jsonl"]],
    ];
    const lines = L.map((parts) => { const s = document.createElement("span"); s.className = "ln"; parts.forEach(([c, txt]) => { const p = document.createElement("span"); if (c) p.className = c; p.textContent = txt; s.appendChild(p); }); s.appendChild(document.createTextNode("\n")); trace.appendChild(s); return s; });
    if (reduceMotion) lines.forEach((l) => l.classList.add("on"));
    else {
      let i = 0, timer = 0;
      const step = () => { if (i < lines.length) { lines[i++].classList.add("on"); timer = setTimeout(step, 650); } else timer = setTimeout(() => { lines.forEach((l) => l.classList.remove("on")); i = 0; timer = setTimeout(step, 700); }, 4200); };
      new IntersectionObserver(([e]) => { if (e.isIntersecting && !timer) step(); }, { threshold: 0.3 }).observe(trace);
    }
  }
})();

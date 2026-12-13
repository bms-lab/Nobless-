/* NOBLESS home: hero reel, scroll-driven manifesto, NOBLESS.AI chapters, NOB.ai reveal, lazy B&W films. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = matchMedia('(max-width: 800px)').matches;

  function playVideo(video) {
    if (!video || still) return;
    try { video.preload = 'auto'; var p = video.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* poster stays visible */ }
  }

  /* Hero: split headline into words, then crossfade the B&W reel every 6 s while visible */
  var hero = document.getElementById('top');
  var h1 = hero && hero.querySelector('h1');
  if (h1) {
    h1.innerHTML = h1.textContent.trim().split(/\s+/).map(function (word) { return '<span class="w"><span>' + word + '</span></span> '; }).join('');
    requestAnimationFrame(function () { hero.classList.add('ready'); });
  }
  var reel = document.getElementById('heroReel');
  if (reel) {
    var clips = reel.querySelectorAll('video'), current = 0, heroVisible = true;
    playVideo(clips[0]);
    if (!still && clips.length > 1) {
      setInterval(function () {
        if (!heroVisible || document.hidden) return;
        var next = (current + 1) % clips.length;
        playVideo(clips[next]);
        clips[next].classList.add('on');
        clips[current].classList.remove('on');
        var previous = clips[current];
        setTimeout(function () { previous.pause(); }, 1700);
        current = next;
      }, 6000);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; if (!heroVisible) clips[current].pause(); else playVideo(clips[current]); }).observe(reel);
  }

  /* Progress of a tall pinned section: 0 at its top, 1 when its bottom reaches the viewport bottom */
  function sectionProgress(el) {
    var r = el.getBoundingClientRect(), total = r.height - innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }

  /* Manifesto: each word lights up as the reader scrolls */
  var mani = document.getElementById('mission'), maniText = document.getElementById('maniText'), words = [];
  if (maniText) {
    maniText.innerHTML = maniText.textContent.trim().split(/\s+/).map(function (w) { return '<span class="wd">' + w + '</span>'; }).join(' ');
    words = maniText.querySelectorAll('.wd');
  }

  /* NOBLESS.AI chapters */
  var chap = document.getElementById('nobless-ai');
  var chapVideos = chap ? chap.querySelectorAll('.chap-bg video') : [];
  var chapSteps = chap ? chap.querySelectorAll('.chap-steps article') : [];
  var chapDots = chap ? chap.querySelectorAll('.chap-dots li') : [];
  var chapCounter = chap ? chap.querySelector('.chap-n') : null;
  var chapCurrent = -1;
  var chapVisible = false;
  function showChapter(index) {
    if (index === chapCurrent) return;
    if (chapVideos[chapCurrent]) chapVideos[chapCurrent].pause();
    chapCurrent = index;
    [chapVideos, chapSteps, chapDots].forEach(function (group) {
      Array.prototype.forEach.call(group, function (el, k) { el.classList.toggle('on', k === index); });
    });
    if (chapCounter) chapCounter.textContent = '0' + (index + 1) + ' / 0' + chapSteps.length;
    if (chapVisible) playVideo(chapVideos[index]);
  }

  /* NOB.ai: the name fills with light as it scrolls into view */
  var nobTitle = document.querySelector('.nob-l');

  var ticking = false;
  function onScroll() {
    ticking = false;
    if (mani && words.length && !narrow && !still) {
      var lit = Math.round(sectionProgress(mani) * 1.25 * words.length);
      Array.prototype.forEach.call(words, function (w, i) { w.classList.toggle('lit', i < lit); });
    }
    if (chap && chapSteps.length) {
      var p = narrow ? 0 : sectionProgress(chap);
      showChapter(Math.min(chapSteps.length - 1, Math.floor(p * chapSteps.length)));
      Array.prototype.forEach.call(chapDots, function (d, k) { d.style.setProperty('--p', Math.max(0, Math.min(1, p * chapSteps.length - k))); });
    }
    if (nobTitle && !still) {
      var r = nobTitle.getBoundingClientRect();
      var fill = Math.min(100, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.7) * 100));
      nobTitle.style.setProperty('--fill', fill + '%');
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Pause the pinned chapter film when the section is off screen */
  if (chap && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { chapVisible = e[0].isIntersecting; if (!chapVisible && chapVideos[chapCurrent]) chapVideos[chapCurrent].pause(); else if (chapVisible) playVideo(chapVideos[chapCurrent]); }).observe(chap);

  /* All other B&W films: load and play only while visible */
  var films = document.querySelectorAll('video[data-film]');
  if ('IntersectionObserver' in window) {
    var filmObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) playVideo(e.target); else e.target.pause(); });
    }, { threshold: 0.1 });
    Array.prototype.forEach.call(films, function (v) { filmObserver.observe(v); });
  }
})();

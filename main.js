(function(){
  var nav=document.getElementById('nav'),btn=document.getElementById('menuBtn');
  addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>8)},{passive:true});
  if(btn){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
    nav.querySelectorAll('.links a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');btn.setAttribute('aria-expanded',false)})});}
  var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();

  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});els.forEach(function(el){io.observe(el)});}
  else els.forEach(function(el){el.classList.add('in')});

  /* Hero: calm scientific field — nodes forming a slow network */
  var c=document.getElementById('field');if(!c)return;
  var x=c.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),W,H,P=[],run=true;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(90,W*H/16000));P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18,r:Math.random()*1.4+.6});}
  function draw(){x.clearRect(0,0,W,H);var L=140;
    for(var i=0;i<P.length;i++){var p=P[i];if(!still){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;}
      for(var j=i+1;j<P.length;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;if(d<L*L){x.strokeStyle='rgba(10,10,10,'+(.10*(1-Math.sqrt(d)/L))+')';x.lineWidth=1;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();}}
      x.fillStyle='rgba(10,10,10,.35)';x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill();}
    if(run&&!still)requestAnimationFrame(draw);}
  size();draw();addEventListener('resize',function(){size();if(still)draw()});
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!run){run=true;draw()}else run=v}).observe(c);
})();

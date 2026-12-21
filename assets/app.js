const menuButton=document.querySelector('.menu');
const primaryNav=document.querySelector('.navlinks');
function closeMenu(){primaryNav?.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');}
menuButton?.addEventListener('click',()=>{const open=primaryNav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
primaryNav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
const interests={bike:['🏍️','My bike, my kind of freedom','Long roads, unexpected turns, and the simple joy of riding. My bike deserves a chapter of its own.'],travel:['⛰️','A little further down the road','The destination matters, but the roads, discoveries, and food stops are half the adventure.'],food:['🍜','Food is a serious priority','Great meals and places worth going back to. This is one of the most important chapters.'],music:['🎧','Always a soundtrack','Some music for the ride, some for late nights, some just because it sounds right.'],movies:['🎬','Stories worth remembering','Movies, characters, and scenes that stay with me long after the credits roll.'],learning:['📚','Still figuring things out','I like studying, experimenting, and finally understanding something that once seemed impossible.'],sleep:['🌙','Professional recharger','Rest, recharge, repeat. Yes, sleep gets its own chapter.']};
function activateInterest(id){const data=interests[id], target=document.getElementById('interest-detail');if(!data||!target)return;document.querySelectorAll('[data-interest]').forEach(b=>{const selected=b.dataset.interest===id;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});target.innerHTML='<h3>'+data[0]+' '+data[1]+'</h3><p>'+data[2]+'</p>';target.classList.remove('reveal');void target.offsetWidth;target.classList.add('reveal')};document.querySelectorAll('[data-interest]').forEach(b=>b.addEventListener('click',()=>activateInterest(b.dataset.interest)));if(document.querySelector('[data-interest]'))activateInterest('bike');
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(el=>{const active=el===b;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});document.querySelectorAll('[data-category]').forEach(c=>{c.hidden=b.dataset.filter!=='all'&&c.dataset.category!==b.dataset.filter})}));

/* Keep Ping beside the site name once the nest scrolls behind the header. */
(() => {
  const nav = document.querySelector('.site-header .nav');
  const brand = nav?.querySelector('.identity, .brand');
  if (!brand || nav.querySelector('[data-ping-peek]')) return;
  const header = nav.closest('header');
  const nest = document.querySelector('.ride .nest');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ping = document.createElement('button');
  ping.type = 'button';
  ping.dataset.pingPeek = '';
  ping.setAttribute('aria-label', 'Ping the owl: back to top');
  ping.title = 'Back to top';
  ping.style.backgroundImage = 'url(' + new URL('ping.webp', document.currentScript.src).href + ')';
  brand.after(ping);

  let gazeTimer, gazeFrame, pointer;
  function lookAhead() {
    clearTimeout(gazeTimer);
    cancelAnimationFrame(gazeFrame);
    gazeFrame = 0;
    ping.style.removeProperty('background-position');
    ping.classList.remove('watching');
  }
  function lookAtPointer() {
    gazeFrame = 0;
    const rect = ping.getBoundingClientRect();
    const dx = pointer.x - rect.left - rect.width / 2;
    const dy = pointer.y - rect.top - rect.height / 2;
    const index = (Math.round(Math.atan2(dx, -dy) * 8 / Math.PI) + 16) % 16;
    ping.classList.add('watching');
    ping.style.backgroundPosition = Math.hypot(dx, dy) < 14 ? '0% 0%' :
      ((index % 8) * 100 / 7) + '% ' + (index < 8 ? 75 : 100) + '%';
    if (run) gazeFrame = requestAnimationFrame(lookAtPointer);
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || !ping.classList.contains('perched')) return;
    pointer = {x:event.clientX, y:event.clientY};
    if (!gazeFrame) gazeFrame = requestAnimationFrame(lookAtPointer);
    clearTimeout(gazeTimer);
    gazeTimer = setTimeout(lookAhead, 1300);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', lookAhead);
  let timer, run;
  function stopRun() {
    clearTimeout(timer);
    timer = undefined;
    if (run) run.cancel();
    run = null;
  }
  function schedule(delay = 18000 + Math.random() * 14000) {
    if (!ping.classList.contains('perched') || document.hidden || reduced.matches ||
        timer !== undefined || run || !ping.animate) return;
    timer = setTimeout(dash, delay);
  }
  function dash() {
    timer = undefined;
    if (ping.matches(':hover,:focus-visible') || menuButton?.getAttribute('aria-expanded') === 'true') {
      schedule(4000);
      return;
    }
    const target = menuButton?.offsetWidth ? menuButton : primaryNav;
    if (!target) return;
    const space = target.getBoundingClientRect().left - ping.getBoundingClientRect().right - 7;
    if (space < 12) return;
    // Same eight wing frames and cadence as the nest and drag animations.
    const beat = 105;
    const count = Math.max(8, Math.ceil(space / 26));
    const leg = count * beat;
    const pause = 850;
    const total = 2 * leg + pause;
    const frames = [];
    function flight(start, outbound) {
      const row = outbound ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const position = (i % 8) * 100 / 7 + '% ' + row * 25 + '%';
        // Hold each sprite frame while the owl travels smoothly along the arc.
        for (const edge of [0, 1]) {
          const t = (i + edge) / count;
          const progress = (1 - Math.cos(Math.PI * t)) / 2;
          const x = space * (outbound ? progress : 1 - progress);
          const y = -Math.sin(Math.PI * t) * Math.min(8, space / 10);
          frames.push({offset:(start + t * leg) / total,
            translate:x+'px '+y+'px',backgroundPosition:position});
        }
      }
    }
    flight(0, true);
    for (const time of [leg, leg + pause]) {
      frames.push({offset:time / total,translate:space+'px 0px',backgroundPosition:'0% 0%'});
    }
    flight(leg + pause, false);
    run = ping.animate(frames, {duration:total});
    run.onfinish = () => { run = null; schedule(); };
  }
  function update() {
    const away = nest ? nest.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom : scrollY > 160;
    ping.classList.toggle('perched', away);
    if (!away || document.hidden || reduced.matches) { stopRun(); lookAhead(); }
    else schedule(3200);
  }
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
  ping.addEventListener('pointerenter', () => run?.pause());
  ping.addEventListener('pointerleave', () => run?.play());
  ping.addEventListener('focus', () => { if (ping.matches(':focus-visible')) { stopRun(); schedule(); } });
  new ResizeObserver(() => { stopRun(); update(); }).observe(nav);
  ping.onclick = () => {
    closeMenu();
    scrollTo({top:0, behavior:reduced.matches ? 'instant' : 'smooth'});
  };
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  addEventListener('pageshow', update);
  update();
})();

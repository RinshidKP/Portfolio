const menuButton=document.querySelector('.menu');
const primaryNav=document.querySelector('.navlinks');
function closeMenu(){primaryNav?.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');}
menuButton?.addEventListener('click',()=>{const open=primaryNav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
primaryNav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
const interests={bike:['🏍️','My bike, my kind of freedom','Long roads, unexpected turns, and the simple joy of riding. My bike deserves a chapter of its own.'],travel:['⛰️','A little further down the road','The destination matters, but the roads, discoveries, and food stops are half the adventure.'],food:['🍜','Food is a serious priority','Great meals and places worth going back to. This is one of the most important chapters.'],music:['🎧','Always a soundtrack','Some music for the ride, some for late nights, some just because it sounds right.'],movies:['🎬','Stories worth remembering','Movies, characters, and scenes that stay with me long after the credits roll.'],learning:['📚','Still figuring things out','I like studying, experimenting, and finally understanding something that once seemed impossible.'],sleep:['🌙','Professional recharger','Rest, recharge, repeat. Yes, sleep gets its own chapter.']};
function activateInterest(id){const data=interests[id], target=document.getElementById('interest-detail');if(!data||!target)return;document.querySelectorAll('[data-interest]').forEach(b=>{const selected=b.dataset.interest===id;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});target.innerHTML='<h3>'+data[0]+' '+data[1]+'</h3><p>'+data[2]+'</p>';target.classList.remove('reveal');void target.offsetWidth;target.classList.add('reveal')};document.querySelectorAll('[data-interest]').forEach(b=>b.addEventListener('click',()=>activateInterest(b.dataset.interest)));if(document.querySelector('[data-interest]'))activateInterest('bike');
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(el=>{const active=el===b;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});document.querySelectorAll('[data-category]').forEach(c=>{c.hidden=b.dataset.filter!=='all'&&c.dataset.category!==b.dataset.filter})}));

/* Ping in the header: peeps down, upside down, in the gap between the nav links and "Say hello".
   Home page: shows once the hero Ping (next to "RINSHID.") has scrolled out of view, hides when it's back.
   Other pages: shows once you've scrolled down a little. Tap it to go back to the top. */
(() => {
  const script = document.currentScript;
  const nav = document.querySelector('.site-header .nav');
  const cta = nav && nav.querySelector('.nav-cta');
  if (!script || !cta || nav.querySelector('[data-ping-peek]')) return;
  const header = nav.closest('header') || nav;
  const src = new URL('ping.webp', script.src).href;
  const home = !!document.querySelector('script[src$="ping.js"]') && !!document.querySelector('.hero .portrait-frame');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const peek = document.createElement('button');
  peek.type = 'button';
  peek.dataset.pingPeek = '';
  peek.setAttribute('aria-label', 'Ping the owl: back to top');
  peek.title = 'Back to top';
  peek.style.cssText = 'position:absolute;z-index:5;top:0;left:0;width:54px;aspect-ratio:12/13;padding:0;border:none;border-radius:35%;background:transparent url("' + src + '") no-repeat 0 0 / 800% 500%;cursor:pointer;transform:translateY(-105%) rotate(180deg);visibility:hidden';
  if (getComputedStyle(nav).position === 'static') nav.style.position = 'relative';
  nav.append(peek);
  let shown = false, frame;
  function place() {
    // Centre Ping between "Say hello" and whatever visible item sits left of it (the links, or the menu button on small screens).
    const n = nav.getBoundingClientRect(), c = cta.getBoundingClientRect();
    let left = n.left;
    for (const el of nav.children) {
      if (el === cta || el === peek) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.right <= c.left && r.right > left) left = r.right;
    }
    const w = peek.offsetWidth, gap = c.left - left;
    const x = gap >= w + 16 ? left + (gap - w) / 2 : c.left - w - 8;
    peek.style.left = (x - n.left) + 'px';
    peek.style.top = (header.getBoundingClientRect().top - n.top) + 'px';
  }
  function blink(t) {
    const p = t % 4600;
    const col = p < 3800 ? 0 : p < 3930 ? 1 : p < 4000 ? 2 : p < 4110 ? 3 : p < 4220 ? 4 : 5;
    peek.style.backgroundPosition = (100 * col / 7) + '% 0%';
    frame = requestAnimationFrame(blink);
  }
  function homePingHidden() {
    // The hero Ping (or the portrait it sits by, while Ping loads or is being dragged) is out of view.
    const el = document.querySelector('.hero [data-ping]') || document.querySelector('.hero .portrait-frame');
    const r = el.getBoundingClientRect();
    return r.bottom <= header.getBoundingClientRect().bottom || r.top >= innerHeight;
  }
  function update() {
    const show = home ? homePingHidden() : scrollY > 160;
    if (show === shown) return;
    shown = show;
    peek.style.transition = reduced.matches ? 'none' : show ? 'transform .55s cubic-bezier(.34,1.56,.64,1),visibility 0s' : 'transform .3s ease-in,visibility 0s .3s';
    peek.style.transform = (show ? 'translateY(-36%)' : 'translateY(-105%)') + ' rotate(180deg)';
    peek.style.visibility = show ? 'visible' : 'hidden';
    cancelAnimationFrame(frame);
    if (show && !reduced.matches) frame = requestAnimationFrame(blink);
    else peek.style.backgroundPosition = '0% 0%';
  }
  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }
  peek.onclick = () => scrollTo({top: 0, behavior: reduced.matches ? 'auto' : 'smooth'});
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', () => { place(); update(); });
  reduced.addEventListener('change', () => { shown = null; update(); });
  if (document.fonts) document.fonts.ready.then(place);
  place();
  update();
})();

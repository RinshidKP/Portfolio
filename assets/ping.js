/* Ping for rinshid.dev. Load with defer alongside app.js.
   Wide screens: Ping stands in the gap between the heading and the portrait.
   Narrow screens: Ping sits in the portrait's top-right corner. */
(() => {
  const frame = document.querySelector('.hero .portrait-frame');
  const grid = frame && frame.parentElement;
  if (!frame || !grid || grid.querySelector('[data-ping]')) return;
  const sheet = new Image();
  sheet.onload = () => {
    const pet = document.createElement('button');
    pet.type = 'button';
    pet.dataset.ping = '';
    const shadow = document.createElement('div');
    shadow.setAttribute('aria-hidden', 'true');
    shadow.style.cssText = 'position:absolute;z-index:2;width:52px;height:10px;border-radius:50%;background:radial-gradient(closest-side,#000a,#0000);pointer-events:none;transition:opacity .2s';
    const base = `position:absolute;z-index:3;aspect-ratio:12/13;padding:0;border:none;border-radius:35%;background:transparent url("${sheet.src}") no-repeat 0 0 / 800% 500%;cursor:pointer;touch-action:manipulation;outline-offset:-2px;`;
    const wide = matchMedia('(min-width: 1060px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frameId, start, visible = false, looking = -1, last = '', inGap = false;

    function place() {
      inGap = wide.matches;
      last = '';
      if (inGap) {
        if (getComputedStyle(grid).position === 'static') grid.style.position = 'relative';
        const w = 104, h = w * 13 / 12;
        const left = frame.offsetLeft - w / 2 - 136;
        const top = frame.offsetTop + frame.offsetHeight * 0.30;
        pet.style.cssText = base + `width:${w}px;left:${left}px;top:${top}px`;
        shadow.style.left = (left + w / 2 - 26) + 'px';
        shadow.style.top = (top + h - 6) + 'px';
        grid.append(pet, shadow);
      } else {
        pet.style.cssText = base + 'top:3%;right:3%;width:clamp(48px,18%,78px)';
        shadow.remove();
        frame.append(pet);
      }
    }
    function draw(row, col) {
      const pos = (100 * col / 7) + '% ' + (row * 25) + '%';
      if (pos !== last) pet.style.backgroundPosition = last = pos;
    }
    function tick(t) {
      if (reduced.matches && !pet.disabled) return sync();
      if (!visible || reduced.matches || document.hidden) return;
      if (start != null) {
        const ms = t - start;
        const u = Math.min(1, ms / 2200);
        const x = (1 - Math.cos(2 * Math.PI * u)) / 2;
        const y = Math.sin(Math.PI * u);
        const flap = Math.floor(ms / 105) % 8;
        if (inGap) {
          // Fly right over the portrait, then come back to the same spot.
          pet.style.transform = 'translate(' + (x * frame.offsetWidth * .55) + 'px,' + (-y * 70) + 'px)';
          shadow.style.opacity = String(1 - y * .8);
          draw(u < .5 ? 1 : 2, flap);
        } else {
          pet.style.transform = 'translate(' + (-x * frame.clientWidth * .65) + 'px,' + (-y * frame.clientHeight * .022) + 'px)';
          draw(u < .5 ? 2 : 1, flap);
        }
        if (u === 1) reset();
      } else if (looking >= 0) draw(3 + (looking >> 3), looking % 8);
      else {
        const phase = t % 4600;
        draw(0, phase < 3800 ? 0 : phase < 3930 ? 1 : phase < 4000 ? 2 : phase < 4110 ? 3 : phase < 4220 ? 4 : 5);
      }
      frameId = requestAnimationFrame(tick);
    }
    function reset() {
      start = null;
      pet.style.transform = '';
      shadow.style.opacity = '1';
      draw(0, 0);
    }
    function sync() {
      cancelAnimationFrame(frameId);
      reset();
      pet.setAttribute('aria-label', reduced.matches ? 'Ping the owl' : 'Make Ping the owl fly');
      pet.disabled = reduced.matches;
      pet.style.cursor = pet.disabled ? 'default' : 'pointer';
      tick(performance.now());
    }
    pet.onclick = () => {
      if (!reduced.matches && start == null) {
        looking = -1;
        start = performance.now();
      }
    };
    document.addEventListener('pointermove', e => {
      if (!visible || reduced.matches || start != null || e.pointerType !== 'mouse') return;
      const r = pet.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      looking = Math.hypot(x, y) < 24 ? -1 : (Math.round(Math.atan2(x, -y) * 8 / Math.PI) + 16) % 16;
    }, {passive: true});
    document.documentElement.addEventListener('pointerleave', () => looking = -1);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    let resizeTimer;
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { place(); sync(); }, 120);
    });
    place();
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(frame);
  };
  sheet.src = new URL('ping.webp', document.currentScript.src).href;
})();

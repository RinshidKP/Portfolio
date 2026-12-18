/* Ping for rinshid.dev. Load with defer alongside app.js.
   Wide screens: Ping perches right after "RINSHID." in the heading
   (or in the gap beside the portrait if there isn't room).
   Narrow screens: Ping sits in the portrait's top-right corner.
   Drag Ping anywhere on screen; let go and leave it alone and it flies back home.
   Tap Ping while it is away to send it home straight away. */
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
    const base = `position:absolute;z-index:3;aspect-ratio:12/13;padding:0;border:none;border-radius:35%;background:transparent url("${sheet.src}") no-repeat 0 0 / 800% 500%;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;outline-offset:-2px;`;
    const wide = matchMedia('(min-width: 1060px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frameId, start, visible = false, looking = -1, last = '', inGap = false;

    // Drag state. While dragged, Ping is lifted onto <body> so the portrait frame can't clip it.
    const HOME_DELAY = 900; // ms Ping waits after being let go before flying home
    const off = {x: 0, y: 0};
    let lifted = false, drag = null, ret = null, idle, hx = 0, hy = 0, face = 1, skipClick = false;

    function place() {
      inGap = wide.matches;
      last = '';
      if (inGap) {
        if (getComputedStyle(grid).position === 'static') grid.style.position = 'relative';
        const w = 104, h = w * 13 / 12;
        // Default: in the gap beside the portrait.
        let left = frame.offsetLeft - w / 2 - 136;
        let top = frame.offsetTop + frame.offsetHeight * 0.30;
        // Preferred: perched on the baseline right after "RINSHID." in the heading.
        const heading = document.querySelector('.hero h1');
        if (heading) {
          const mark = document.createElement('span');
          mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
          (heading.querySelector('em') || heading).append(mark);
          const b = mark.getBoundingClientRect(), g = grid.getBoundingClientRect();
          mark.remove();
          const L = b.left - g.left - grid.clientLeft + 16;
          const T = b.top - g.top - grid.clientTop - h + 6;
          if (L + w + 12 <= frame.offsetLeft) { left = L; top = T; }
        }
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
    function setOff(x, y) {
      off.x = x;
      off.y = y;
      pet.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
    function clampOff(x, y) {
      // Keep Ping inside the visible window while dragging.
      const vx = hx - scrollX, vy = hy - scrollY;
      const W = document.documentElement.clientWidth, H = innerHeight;
      return [
        Math.min(Math.max(x, -vx), W - pet.offsetWidth - vx),
        Math.min(Math.max(y, -vy), H - pet.offsetHeight - vy)
      ];
    }
    function lift() {
      const r = pet.getBoundingClientRect();
      hx = r.left + scrollX;
      hy = r.top + scrollY;
      pet.style.cssText = base + `z-index:60;width:${r.width}px;left:${hx}px;top:${hy}px;cursor:grabbing`;
      last = '';
      document.body.append(pet);
      shadow.style.opacity = '.3';
      lifted = true;
    }
    function land() {
      clearTimeout(idle);
      drag = null;
      ret = null;
      lifted = false;
      off.x = off.y = 0;
      place();
      reset();
    }
    function flyHome() {
      clearTimeout(idle);
      if (!lifted) return;
      if (!visible || reduced.matches || document.hidden) return land();
      const dist = Math.hypot(off.x, off.y);
      ret = {fx: off.x, fy: off.y, t0: performance.now(), dur: Math.min(1400, Math.max(500, dist * 1.6))};
    }

    function tick(t) {
      if (reduced.matches && !pet.disabled) return sync();
      if (!visible || reduced.matches || document.hidden) {
        if (lifted && !drag) land();
        return;
      }
      const wing = Math.floor(t / 105) % 8;
      if (lifted) {
        if (ret) {
          // Fly back home along a gentle arc.
          const u = Math.min(1, (t - ret.t0) / ret.dur);
          const k = u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
          const arc = Math.sin(Math.PI * u) * Math.min(50, Math.hypot(ret.fx, ret.fy) * .2);
          setOff(ret.fx * (1 - k), ret.fy * (1 - k) - arc);
          draw(ret.fx > 0 ? 2 : 1, wing);
          if (u === 1) land();
        } else if (drag && drag.moved) {
          draw(face, wing);
        } else {
          // Let go: hover and flap in place until it's time to go home.
          pet.style.transform = 'translate(' + off.x + 'px,' + (off.y + Math.sin(t / 240) * 3) + 'px)';
          draw(face, wing);
        }
      } else if (start != null) {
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
      if (lifted) {
        if (!drag && (reduced.matches || document.hidden || !visible)) land();
      } else reset();
      pet.setAttribute('aria-label', reduced.matches ? 'Ping the owl' : 'Make Ping the owl fly');
      pet.disabled = reduced.matches;
      if (!lifted) pet.style.cursor = pet.disabled ? 'default' : 'grab';
      tick(performance.now());
    }

    pet.onclick = () => {
      if (skipClick || lifted) return;
      if (!reduced.matches && start == null) {
        looking = -1;
        start = performance.now();
      }
    };

    // Dragging
    pet.addEventListener('pointerdown', e => {
      if (pet.disabled || start != null || e.button > 0) return;
      clearTimeout(idle);
      ret = null;
      drag = {id: e.pointerId, x0: e.clientX, y0: e.clientY, px: e.clientX, ox: off.x, oy: off.y, moved: false};
    });
    addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 6) return; // small wobble = still a click
        drag.moved = true;
        looking = -1;
        if (!lifted) lift();
        pet.style.cursor = 'grabbing';
        try { pet.setPointerCapture(drag.id); } catch (_) {}
      }
      if (e.clientX - drag.px > 1) face = 1;
      else if (e.clientX - drag.px < -1) face = 2;
      drag.px = e.clientX;
      const [x, y] = clampOff(drag.ox + dx, drag.oy + dy);
      setOff(x, y);
    });
    function drop(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      if (!lifted) return;
      skipClick = true;
      setTimeout(() => { skipClick = false; });
      pet.style.cursor = 'grab';
      if (moved) idle = setTimeout(flyHome, HOME_DELAY);
      else flyHome(); // tapped while away: go home now
    }
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);

    document.addEventListener('pointermove', e => {
      if (!visible || reduced.matches || lifted || start != null || e.pointerType !== 'mouse') return;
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
      resizeTimer = setTimeout(() => { if (lifted) land(); else place(); sync(); }, 120);
    });
    place();
    // Web fonts change the heading's width, so measure again once they've loaded.
    if (document.fonts) document.fonts.ready.then(() => { if (!lifted) place(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(frame);
  };
  sheet.src = new URL('ping.webp', document.currentScript.src).href;
})();


/* Peek: once the reader reaches the bottom of the page, Ping peeps down from the top edge of the window.
   Tap it to go back to the top. Hides again as soon as you scroll up. */
(() => {
  const script = document.currentScript;
  const hero = document.querySelector('.hero');
  if (!script || !hero || document.querySelector('[data-ping-peek]')) return;
  const src = new URL('ping.webp', script.src).href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const peek = document.createElement('button');
  peek.type = 'button';
  peek.dataset.pingPeek = '';
  peek.setAttribute('aria-label', 'Back to top');
  peek.title = 'Back to top';
  peek.style.cssText = 'position:fixed;z-index:59;top:0;right:clamp(16px,8vw,120px);width:clamp(56px,7vw,84px);aspect-ratio:12/13;padding:0;border:none;border-radius:35%;background:transparent url("' + src + '") no-repeat 0 0 / 800% 500%;cursor:pointer;transform:translateY(-105%) rotate(180deg);visibility:hidden';
  let shown = false, heroVisible = true, frame;
  function blink(t) {
    const p = t % 4600;
    const col = p < 3800 ? 0 : p < 3930 ? 1 : p < 4000 ? 2 : p < 4110 ? 3 : p < 4220 ? 4 : 5;
    peek.style.backgroundPosition = (100 * col / 7) + '% 0%';
    frame = requestAnimationFrame(blink);
  }
  function update() {
    const doc = document.documentElement;
    const atBottom = doc.scrollHeight - innerHeight > 200 && scrollY + innerHeight >= doc.scrollHeight - 48;
    // Stay hidden while the hero (Ping's home) is on screen or while Ping is being dragged.
    const show = atBottom && !heroVisible && !document.querySelector('body > [data-ping]');
    if (show === shown) return;
    shown = show;
    peek.style.transition = reduced.matches ? 'none' : show ? 'transform .55s cubic-bezier(.34,1.56,.64,1),visibility 0s' : 'transform .35s ease-in,visibility 0s .35s';
    peek.style.transform = (show ? 'translateY(-40%)' : 'translateY(-105%)') + ' rotate(180deg)';
    peek.style.visibility = show ? 'visible' : 'hidden';
    cancelAnimationFrame(frame);
    if (show && !reduced.matches) frame = requestAnimationFrame(blink);
    else peek.style.backgroundPosition = '0% 0%';
  }
  peek.onclick = () => scrollTo({top: 0, behavior: reduced.matches ? 'auto' : 'smooth'});
  document.body.append(peek);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  reduced.addEventListener('change', () => { shown = null; update(); });
})();

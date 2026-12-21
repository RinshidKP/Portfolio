/* Ping lives on the branch, can be dragged, and flies back to the nest. */
(() => {
  const frame = document.querySelector('.ride .nest');
  if (!frame || frame.querySelector('[data-ping]')) return;
  const sheet = new Image();
  sheet.onload = () => {
    const pet = document.createElement('button');
    pet.type = 'button';
    pet.dataset.ping = '';
    const base = `position:absolute;z-index:3;aspect-ratio:12/13;padding:0;border:none;border-radius:35%;background:transparent url("${sheet.src}") no-repeat 0 0 / 800% 500%;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;outline-offset:-2px;`;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frameId, start, visible = false, looking = -1, last = '';

    // Drag state. While dragged, Ping is lifted onto <body> so the portrait frame can't clip it.
    const HOME_DELAY = 900; // ms Ping waits after being let go before flying home
    const off = {x: 0, y: 0};
    let lifted = false, drag = null, ret = null, idle, hx = 0, hy = 0, face = 1, skipClick = false;

    function place() {
      last = '';
      pet.style.cssText = base + 'width:34%;left:36%;bottom:20%';
      frame.append(pet);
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
        pet.style.transform = `translate(${-x * frame.clientWidth}px,${-y * frame.clientHeight * .55}px)`;
        draw(u < .5 ? 2 : 1, flap);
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
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(frame);
  };
  sheet.src = new URL('ping.webp', document.currentScript.src).href;
})();

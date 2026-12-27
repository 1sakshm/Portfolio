// things that can be picked up, thrown and dropped
export const toys = (stage, o) => {
  const ac = new AbortController(),
    sig = { signal: ac.signal },
    all = [],
    zones = [];
  let raf = 0,
    last = 0;
  const G = o.gravity || 2600,
    step4 = (v) => Math.round(v / 4) * 4;
  const box = () => {
    const b = stage.getBoundingClientRect(),
      k = b.width / 1600 || 1;
    return { k, l: Math.max(0, -b.left / k), r: Math.min(1600, (window.innerWidth - b.left) / k) };
  };
  // where the styles put a thing: a phone has another arrangement than a wide screen
  const at = (el) => {
    const b = stage.getBoundingClientRect(),
      e = el.getBoundingClientRect(),
      k = b.width / 1600 || 1;
    return [e.left - b.left, e.top - b.top, e.width, e.height].map((v) => step4(v / k));
  };
  const put = (t) => {
    t.el.style.transform =
      t.x || t.y || t.r
        ? 'translate(' +
          (step4(t.x) / t.w) * 100 +
          '%, ' +
          (step4(t.y) / t.h) * 100 +
          '%) rotate(' +
          Math.round(t.r / 15) * 15 +
          'deg)'
        : '';
    if (t.onMove) t.onMove(t);
  };
  const rest = (t) => {
    t.vx = t.vy = t.vr = 0;
    t.mode = 'rest';
    t.r = Math.round(t.r / 90) * 90 * (t.roll ? 1 : 0);
  };
  const move = (t, d, b) => {
    t.vy += G * d;
    t.x += t.vx * d;
    t.y += t.vy * d;
    t.r += t.vr * d;
    const cx = t.x0 + t.x + t.w / 2,
      cy = t.y0 + t.y + t.h / 2;
    for (const z of zones)
      if (!t.hit.has(z) && cx > z.x && cx < z.x + z.w && cy > z.y && cy < z.y + z.h) {
        t.hit.add(z);
        if (z.cb(t, Math.hypot(t.vx, t.vy)) !== false) {
          t.vx *= -0.45;
          t.vy = -Math.abs(t.vy) * 0.3 - 180;
        }
      }
    if (t.mode !== 'air') return;
    const lo = b.l - t.x0,
      hi = b.r - t.x0 - t.w;
    if (t.x < lo) {
      t.x = lo;
      t.vx = Math.abs(t.vx) * 0.5;
    }
    if (t.x > hi) {
      t.x = hi;
      t.vx = -Math.abs(t.vx) * 0.5;
    }
    const f = (typeof t.floor === 'function' ? t.floor(t) : t.floor) - t.y0 - t.h;
    if (t.y >= f && t.vy > 0) {
      const v = t.vy;
      t.y = f;
      if (v < 150) rest(t);
      else {
        t.vy = -v * t.bounce;
        t.vx *= 0.7;
        t.vr *= 0.6;
      }
      if (t.onLand) t.onLand(t, v);
    }
  };
  const tick = (now) => {
    const d = Math.min(0.033, (now - last) / 1000 || 0.016),
      b = box();
    last = now;
    let on = false;
    for (const t of all)
      if (t.mode === 'air') {
        move(t, d, b);
        put(t);
        if (t.mode === 'air') on = true;
      }
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  const fly = (t, vx, vy) => {
    t.vx = vx;
    t.vy = vy;
    t.vr = Math.max(-720, Math.min(720, vx * 0.6)) * (t.spin ?? 1);
    t.hit = new Set();
    t.mode = 'air';
    if (o.calm) {
      const b = box();
      for (let i = 0; i < 900 && t.mode === 'air'; i++) move(t, 0.016, b);
      if (t.mode === 'air') rest(t);
      put(t);
    } else if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const add = (el, q) => {
    const t = {
      el,
      x: 0,
      y: 0,
      r: 0,
      vx: 0,
      vy: 0,
      vr: 0,
      bounce: 0.4,
      floor: o.floor,
      mode: 'home',
      hit: new Set(),
      ...q,
      x0: q.x,
      y0: q.y,
    };
    t.x = t.y = 0;
    all.push(t);
    let g = null,
      moved = false;
    t.toss = (vx, vy) => fly(t, vx, vy);
    t.set = (x, y, r = 0) => {
      t.x = x - t.x0;
      t.y = y - t.y0;
      t.r = r;
      put(t);
    };
    t.home = () => {
      t.mode = 'home';
      const go = !o.calm && (t.x || t.y);
      const was = el.style.transform;
      t.x = t.y = t.r = t.vx = t.vy = 0;
      put(t);
      if (go) el.animate([{ transform: was }, { transform: 'none' }], { duration: 260, easing: 'steps(8)' });
    };
    el.style.touchAction = 'none';
    el.style.userSelect = 'none';
    el.style.cursor = q.fixed ? 'pointer' : 'grab';
    el.addEventListener('dragstart', (e) => e.preventDefault(), sig);
    el.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button || q.fixed) return;
        const b = box();
        moved = false;
        g = {
          id: e.pointerId,
          px: e.clientX,
          py: e.clientY,
          x: t.x,
          y: t.y,
          k: b.k,
          s: [[performance.now(), e.clientX, e.clientY]],
          mode: t.mode,
        };
        el.setPointerCapture(e.pointerId);
      },
      sig,
    );
    el.addEventListener(
      'pointermove',
      (e) => {
        if (!g || e.pointerId !== g.id) return;
        const dx = e.clientX - g.px,
          dy = e.clientY - g.py;
        if (!moved && Math.hypot(dx, dy) < 6) return;
        if (!moved) {
          moved = true;
          t.mode = 'held';
          t.r = 0;
          el.style.cursor = 'grabbing';
          if (t.onGrab) t.onGrab(t);
        }
        t.x = g.x + dx / g.k;
        t.y = g.y + dy / g.k;
        g.s.push([performance.now(), e.clientX, e.clientY]);
        if (g.s.length > 12) g.s.shift();
        put(t);
        if (t.onDrag) t.onDrag(t, e);
      },
      sig,
    );
    const up = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const h = g;
      g = null;
      if (!moved) return;
      el.style.cursor = 'grab';
      const now = performance.now(),
        a = h.s.find((p) => now - p[0] < 90) || h.s[h.s.length - 1],
        z = h.s[h.s.length - 1],
        d = Math.max(0.016, (z[0] - a[0]) / 1000),
        c = (v) => Math.max(-2600, Math.min(2600, v));
      const vx = now - z[0] > 90 ? 0 : c((z[1] - a[1]) / h.k / d),
        vy = now - z[0] > 90 ? 0 : c((z[2] - a[2]) / h.k / d);
      if (t.onDrop && t.onDrop(t, vx, vy) === false) return;
      fly(t, vx, vy);
    };
    el.addEventListener('pointerup', up, sig);
    el.addEventListener('pointercancel', up, sig);
    el.addEventListener(
      'click',
      (e) => {
        if (moved) {
          moved = false;
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (t.onTap) t.onTap(t, e);
      },
      { ...sig, capture: true },
    );
    return t;
  };
  const zone = (x, y, w, h, cb) => {
    const z = { x, y, w, h, cb };
    zones.push(z);
    return z;
  };
  return {
    at,
    add,
    zone,
    box,
    all,
    stop: () => {
      ac.abort();
      cancelAnimationFrame(raf);
      raf = 0;
      for (const t of all) {
        t.mode = 'home';
        t.x = t.y = t.r = 0;
        put(t);
      }
    },
  };
};

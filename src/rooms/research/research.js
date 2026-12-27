export const state = { rs_open: 'map', rs_pos: 50, rs_k: 2, rs_cut: 200, rs_mir: true, rs_see: 'n' };

// what the markup shows: every {{name}} in research.html comes from here. `this` is the building
export function vals(r) {
  {
    const s = this.state;
    for (const k of ['eye', 'blink', 'map', 'codec', 'hat', 'colour']) {
      r['rs_on_' + k] = (e) => {
        this.setState({ rs_open: k });
        // on a small screen the paper opens further down than the wall
        if (e.target.closest('.rs_cut') && matchMedia('(max-width: 999px)').matches)
          document.querySelector('.rs_gs').scrollIntoView({
            block: 'start',
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          });
      };
      r['rs_p_' + k] = s.rs_open === k ? 'true' : 'false';
      r['rs_d_' + k] = s.rs_open === k ? 'block' : 'none';
    }
    r.rs_pos = s.rs_pos;
    r.rs_left = s.rs_pos + '%';
    r.rs_clip = 'inset(0 0 0 ' + s.rs_pos + '%)';
    r.rs_move = (e) => this.setState({ rs_pos: Number(e.target.value) });
    const me = [0.537, 0.564, 0.601, 0.667, 0.73, 0.81],
      di = [0.499, 0.498, 0.501, 0.507, 0.512, 0.513],
      n = ['5', '10', '25', '50', '100', 'All'],
      gy = (v) => (232 - ((v - 0.5) / 0.35) * 208).toFixed(1),
      k = s.rs_k;
    r.rs_k = k;
    r.rs_setk = (e) => this.setState({ rs_k: Number(e.target.value) });
    r.rs_gx = 60 + k * 62;
    r.rs_gy = gy(me[k]);
    r.rs_gd = gy(di[k]);
    r.rs_score = me[k].toFixed(2);
    r.rs_kt = k === 5 ? 'All the labelled photos' : n[k] + ' photos of each kind';
    r.rs_ks =
      (k === 5 ? 'with every labelled photo.' : 'with ' + n[k] + ' photos of each kind.') +
      ' Shown one person looking at the camera and one looking away, it would pick the right one about ' +
      Math.round(me[k] * 100) +
      ' times in 100.';
    const sw = [
        10.48, 10.48, 10.48, 10.48, 10.43, 10.43, 10.43, 10.32, 10.25, 10.17, 9.67, 9.67, 9.6, 8.7, 8.7, 8.01, 7.8, 6.56, 5.37,
        5.29, 4.13, 3.38, 3.38, 2.78, 2.68, 2.21, 1.99, 1.99, 1.63, 1.47, 1.47, 1.25, 1.25, 1.18, 1.03, 1.03, 1.03, 0.95, 0.95,
        0.95, 0.93,
      ],
      c = s.rs_cut,
      bx = 46 + (c / 400) * 340;
    r.rs_cut = c;
    r.rs_setcut = (e) => this.setState({ rs_cut: Number(e.target.value) });
    r.rs_bx = bx.toFixed(1);
    r.rs_bw = (bx - 46).toFixed(1);
    r.rs_by = (232 - (sw[Math.round(c / 10)] / 12) * 208).toFixed(1);
    r.rs_ft = sw[Math.round(c / 10)].toFixed(1);
    r.rs_cutt = c + ' milliseconds';
    r.rs_mp = s.rs_mir ? 'true' : 'false';
    r.rs_mf = s.rs_mir ? '#b9cf4c' : '#6b2f69';
    r.rs_flip = () => this.setState({ rs_mir: !this.state.rs_mir });
    const V = {
      n: [['#e4572e', '#4f9d3a', '#f2b705', '#b5651d', '#2e86ab', '#8e44ad'], 'orange', 'brown'],
      p: [['#7f7128', '#a1902f', '#d0b700', '#7d6e0f', '#7384ad', '#2360b0'], 'orange', 'brown'],
      d: [['#a29128', '#978942', '#dec61c', '#90801d', '#6278aa', '#4267aa'], 'green', 'brown'],
      t: [['#fb324f', '#489888', '#ffa49c', '#c75357', '#009092', '#8c5772'], 'green', 'blue'],
    };
    for (const q of ['n', 'p', 'd', 't']) {
      r['rs_see_' + q] = () => this.setState({ rs_see: q });
      r['rs_sp_' + q] = s.rs_see === q ? 'true' : 'false';
    }
    V[s.rs_see][0].forEach((h, i) => {
      r['rs_c' + i] = h;
    });
    r.rs_cs =
      s.rs_see === 'n'
        ? 'Six colours, all easy to tell apart. Now try the other three.'
        : 'The hardest pair to tell apart is now the ' + V[s.rs_see][1] + ' and the ' + V[s.rs_see][2] + '.';
  }
}

// everything in the room that can be touched
export const kit = (stage, page, toys, calm, self) => {
  const M = {
      at: { eye: [48, 69], blink: [48, 110], codec: [208, 28], hat: [304, 69], colour: [304, 110] },
      box: [72, 60, 206, 118],
      cols: 9,
      rows: 8,
      poses: {
        map: [1, 0, 0, 120, 233],
        eye: [4, 24, -1, 76, 192],
        blink: [7, 24, -1, 76, 192],
        codec: [10, 8, 1, 120, 227],
        hat: [13, 30, 1, 120, 269],
        colour: [16, 25, 1, 120, 275],
      },
      pin: { at: [239, 103], first: 19, dx: [-16, 0, 16, 32], dy: [-24, 24, 4], lean: 0.55 },
      sheet: { box: [6, 5, 62, 44], turns: 5 },
    },
    REST = 14,
    ac = new AbortController(),
    sig = { signal: ac.signal },
    q = (s) => stage.querySelector(s);
  const me = q('.rs_me'),
    art = me.querySelector('img'),
    pinEl = q('.rs_pin'),
    back = q('.rs_back'),
    P = M.pin,
    spots = [
      [24, -16],
      [-20, 12],
      [32, 20],
      [-16, -20],
      [0, 0],
    ];
  const T = toys(stage, { floor: 624, calm }),
    late = new Set(),
    wait = (f, ms) => {
      const id = setTimeout(() => {
        late.delete(id);
        f();
      }, ms);
      late.add(id);
      return id;
    },
    drop = (id) => {
      clearTimeout(id);
      late.delete(id);
    };
  let k = 'map',
    lift = 3,
    want = 'map',
    run = 0,
    hop = 0,
    spot = 0,
    gone = false;
  const p = { x: 0, y: 0 };
  // how far to the side I stand (nearer the middle when the screen is narrow, so the whole hand stays in view), and which drawing, once the arm is all the way up
  const near = () => P.dx.reduce((a, d, i) => (Math.abs(d - p.x) < Math.abs(P.dx[a] - p.x) ? i : a), 0),
    away = () => p.x || p.y;
  const aside = ([, st, look, x0, x1]) => {
    const v = T.box();
    return look < 0 ? Math.max(st, Math.ceil(v.l / 4) + 4 - x0) : look ? Math.min(st, Math.floor(v.r / 4) - 4 - x1) : st;
  };
  const side = (n) => (n !== 'map' ? aside(M.poses[n]) : away() ? p.x - P.dx[near()] * P.lean : 0);
  const draw = () => {
    const up = lift === 3,
      n = !lift
        ? 0
        : up && k === 'map' && away()
          ? P.first + Math.round((p.y - P.dy[0]) / P.dy[2]) * P.dx.length + near()
          : M.poses[k][0] + lift - 1,
      st = Math.round(REST + ((side(k) - REST) * lift) / 3);
    art.style.transform = 'translate(' + (-(n % M.cols) * 100) / M.cols + '%, ' + (-Math.floor(n / M.cols) * 100) / M.rows + '%)';
    me.style.transform = st ? 'translate(' + (st * 100) / M.box[2] + '%, 0)' : '';
  };
  // every pose is three drawings away from standing still, so a new wish half way simply turns round
  const step = () => {
    run = 0;
    if (gone) return;
    if (k !== want && lift) lift--;
    else if (lift < 3) {
      k = want;
      lift++;
    }
    draw();
    if (k !== want || lift < 3) run = wait(step, 80);
  };
  const point = (n) => {
    want = n;
    if (gone) return;
    if (calm) {
      k = n;
      lift = 3;
      draw();
    } else if (!run) step();
  };
  const pin = T.add(pinEl, {
    x: (P.at[0] - 12) * 4,
    y: (P.at[1] - 12) * 4,
    w: 96,
    h: 96,
    spin: 0,
    onGrab: () => {
      drop(hop);
      hop = 0;
      useMap();
    },
    onDrag: (t) => place(Math.round(t.x / 4), Math.round(t.y / 4)),
    onDrop: () => false,
    onTap: () => {
      useMap();
      const s = spots[spot++ % spots.length];
      glide(s[0], s[1]);
    },
  });
  const useMap = () => {
    if (self.state.rs_open !== 'map') self.setState({ rs_open: 'map' });
    point('map');
  };
  const place = (x, y) => {
    p.x = Math.max(-28, Math.min(36, x));
    p.y = Math.max(P.dy[0], Math.min(P.dy[1], y));
    pin.set(pin.x0 + p.x * 4, pin.y0 + p.y * 4);
    back.style.visibility = away() ? 'visible' : 'hidden';
    if (k === 'map' && lift === 3) draw();
  };
  const glide = (x, y) => {
    drop(hop);
    hop = 0;
    if (calm) {
      place(x, y);
      return;
    }
    const a = { ...p };
    let i = 0;
    const go = () => {
      i++;
      place(Math.round(a.x + ((x - a.x) * i) / 6), Math.round(a.y + ((y - a.y) * i) / 6));
      hop = i < 6 ? wait(go, 50) : 0;
    };
    go();
  };
  pinEl.addEventListener(
    'keydown',
    (e) => {
      const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
      if (!d) return;
      e.preventDefault();
      drop(hop);
      hop = 0;
      useMap();
      place(p.x + d[0], p.y + d[1]);
    },
    sig,
  );
  back.addEventListener(
    'click',
    () => {
      const kb = document.activeElement === back;
      spot = 0;
      useMap();
      glide(0, 0);
      if (kb) pinEl.focus({ preventScroll: true });
    },
    sig,
  );
  // a sheet swings on its own pin when it is touched
  const moving = new Set(),
    sheets = {};
  stage.querySelectorAll('[data-row]').forEach((b) => {
    sheets[b.dataset.rs] = b;
  });
  const turn = (n, f) => {
    const b = sheets[n];
    b.querySelector('img').style.transform =
      'translate(' + (-f * 100) / M.sheet.turns + '%, ' + (-b.dataset.row * 100) / 5 + '%)';
  };
  const ring = (n, on) => page.querySelectorAll('.rs_w[data-rs="' + n + '"]').forEach((b) => b.classList.toggle('rs_sw_', on));
  const swing = (n, f) => {
    if (calm || !sheets[n] || moving.has(n)) return;
    moving.add(n);
    ring(n, true);
    let i = 0;
    const go = () => {
      turn(n, f[i]);
      if (++i < f.length) wait(go, 60);
      else {
        moving.delete(n);
        ring(n, false);
      }
    };
    go();
  };
  page.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-rs]');
      if (!b) return;
      const n = b.dataset.rs;
      point(n);
      swing(n, [3, 1, 3, 0, 4, 2, 4, 0, 3, 3, 0, 4, 0]);
    },
    sig,
  );
  page.querySelectorAll('[data-rs]').forEach((b) =>
    b.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType === 'mouse') swing(b.dataset.rs, [3, 3, 0, 4, 4, 0]);
      },
      sig,
    ),
  );
  stage.addEventListener(
    'mousedown',
    (e) => {
      if (e.target.closest('[data-rs]')) e.preventDefault();
    },
    sig,
  );
  // the paper ball: thrown at the light if there is one burning, otherwise at me
  const ballEl = q('.rs_ball'),
    ball = T.add(ballEl, {
      x: Math.round((ballEl.offsetLeft / stage.offsetWidth) * 1600),
      y: 580,
      w: 88,
      h: 88,
      floor: 668,
      bounce: 0.45,
      onTap: (t) => {
        if (t.mode === 'air') return;
        const v = T.box(),
          at = self.light && self.light.aim();
        if (t.x0 + t.x > v.r - 60 || t.x0 + t.x < v.l) t.set(Math.max(v.l, Math.min(v.r - 88, t.x0 + t.x)), t.y0 + t.y);
        t.mark = at ? 1 : 0;
        const c = t.x0 + t.x + 44,
          d = t.y0 + t.y + 44,
          [ax, ay] = at || [(155 + REST) * 4, 400],
          D = at ? 1.05 : 0.6;
        t.toss((ax - c) / D, (ay - d) / D - 1300 * D);
      },
      onGrab: (t) => {
        t.mark = 0;
      },
    });
  const flinch = () => {
    if (gone || run || calm) return;
    let i = 0;
    const go = () => {
      if (gone) return;
      i++;
      lift = i < 4 ? 3 - i : i < 9 ? 0 : i - 8;
      draw();
      if (lift < 3 || i < 4) run = wait(go, 80);
      else run = 0;
      if (lift === 3 && i > 4) {
        run = 0;
        step();
      }
    };
    go();
  };
  T.zone(556, 300, 180, 330, (t) => {
    if (gone || t.mark) return false;
    flinch();
  });
  place(0, 0);
  draw();
  const open = self.state.rs_open;
  if (M.poses[open] && open !== 'map') point(open);
  return {
    seat: REST,
    zone: T.zone,
    wow: flinch,
    leave: async () => {
      drop(run);
      run = 0;
      gone = true;
      while (lift) {
        lift--;
        draw();
        await new Promise((ok) => wait(ok, 80));
      }
      me.style.visibility = 'hidden';
    },
    back() {
      me.style.visibility = '';
      gone = false;
      k = want;
      lift = 0;
      draw();
      step();
    },
    stop() {
      gone = false;
      me.style.visibility = '';
      ac.abort();
      late.forEach((id) => clearTimeout(id));
      late.clear();
      T.stop();
      k = 'map';
      lift = 3;
      p.x = p.y = 0;
      draw();
      back.style.visibility = 'hidden';
      for (const n in sheets) {
        turn(n, 0);
        ring(n, false);
      }
    },
  };
};

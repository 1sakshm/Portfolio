export const state = { pr_still: false };

// what the markup shows: every {{name}} in projects.html comes from here. `this` is the building
export function vals(r) {
  r.pr_page = this.state.pr_still ? 'pr_page pr_still' : 'pr_page';
  r.pr_check = (e) => {
    const page = e.currentTarget.closest('.pr_page');
    for (let p = page && page.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if (o !== 'visible' && o !== 'clip') {
        this.setState({ pr_still: p.scrollHeight <= p.clientHeight + 1 });
        return;
      }
    }
  };
}

// everything in the room that can be touched
export const kit = (stage, page, toys, calm, self) => {
  const root = stage.querySelector('.pr_st'),
    one = (s) => root.querySelector(s),
    ac = new AbortController(),
    sig = { signal: ac.signal };
  const strip = one('.pr_me img'),
    fingers = one('.pr_hand'),
    rabbit = one('.pr_rab img'),
    says = one('.pr_say'),
    knot = one('.pr_knot'),
    lines = [...root.querySelectorAll('[data-line]')],
    tidy = [...page.querySelectorAll('.pr_all')],
    inked = [root, page.querySelector('.pr_page'), page.querySelector('.pr_edge')];
  const FRAMES = [
      'rest',
      'left',
      'right',
      'blink',
      'wow',
      'wowl',
      'grin',
      'down',
      'rub1',
      'rub2',
      'dip',
      'duck',
      'catch',
      'stop',
      'wave1',
      'wave2',
      'truce',
      'aim',
      'tie1',
      'tie2',
    ],
    SIZE = {
      teal: [31, 127, 23, 32],
      amber: [56, 138, 17, 22],
      plum: [75, 131, 20, 28],
      cube: [308, 85, 21, 25],
      octa: [330, 82, 23, 28],
      pyr: [354, 85, 22, 25],
      pliers: [314, 150, 38, 17],
    },
    ARC = [
      [812, 427],
      [802, 409],
      [788, 384],
      [772, 358],
      [756, 339],
      [738, 329],
      [718, 325],
      [700, 324],
      [684, 323],
      [672, 320],
      [664, 318],
      [657, 318],
      [648, 320],
      [637, 326],
      [624, 336],
      [612, 345],
      [604, 352],
    ],
    INKS = { teal: '#8ff0e6', amber: '#ffd45e', plum: '#e0ccff' },
    HELD = [1143, 478],
    FACE = [984, 390],
    G = 2600;
  const all = {},
    timers = new Set(),
    moves = new Set(),
    off = (e, on) => e.classList.toggle('pr_off', on);
  let away = false,
    frame = 'rest',
    turn = 0,
    act = 0,
    busy = false,
    broken = false,
    tied = false,
    tying = false,
    ducked = false,
    hits = 0,
    near = 0,
    shots = 0,
    caught = null,
    ink = '',
    next = 0;
  const wait = (ms, f) => {
    const id = setTimeout(() => {
      timers.delete(id);
      f();
    }, ms);
    timers.add(id);
    return id;
  };
  const step = (el, frames, ms) => {
    if (calm || !el.animate) return;
    const a = el.animate(
      frames.map((t) => ({ transform: t, easing: 'steps(1)' })),
      ms,
    );
    moves.add(a);
    a.onfinish = () => moves.delete(a);
  };
  const jaws = (on) => pliers.el.classList.toggle('pr_go', on);
  const tell = (t) => {
    says.textContent = t;
  };
  // my picture, and the piece of thread that goes with it
  const show = (n) => {
    if (away || (n === frame && turn)) return;
    turn = 1;
    frame = n;
    strip.style.transform = n === 'rest' ? '' : 'translateX(' + (-FRAMES.indexOf(n) * 100) / FRAMES.length + '%)';
    const l = n === 'tie1' || n === 'tie2' ? n : broken ? 'cut' : n === 'dip' || n === 'duck' ? 'slack' : 'held';
    for (const g of lines) off(g, g.dataset.line !== l);
    off(knot, !(tied && l === 'held'));
  };
  const play = (seq, done) => {
    if (away) {
      if (done) done();
      return;
    }
    clearTimeout(act);
    timers.delete(act);
    busy = true;
    let s = calm ? [seq.reduce((a, b) => (b[1] > a[1] ? b : a))].map(([n, ms]) => [n, Math.max(ms, 1100)]) : seq,
      i = 0;
    const go = () => {
      if (i === s.length) {
        busy = false;
        ducked = false;
        if (done) done();
        else show('rest');
        return;
      }
      const [n, ms] = s[i++];
      show(n);
      act = wait(ms, go);
    };
    go();
  };
  const touched = () => {
    for (const b of tidy) off(b, false);
  };
  const look = (x) => {
    if (!busy) show(x < 860 ? 'left' : x > 1110 ? 'right' : 'rest');
  };
  const paint = (k) => {
    ink = k;
    for (const e of inked)
      if (e) {
        if (k) {
          e.style.setProperty('--pr_th', INKS[k]);
          e.style.setProperty('--pr_rim', '#140c10');
        } else {
          e.style.removeProperty('--pr_th');
          e.style.removeProperty('--pr_rim');
        }
      }
  };
  const wag = (h, w) => {
    const y = (n) => 'translateY(' + (n * 100) / 76 + '%)',
      x = (n) => 'translateX(' + (n * 100) / 84 + '%)';
    if (h) step(rabbit, [0, -2, -4, -5, -5, -4, -2, 0, -1, -1, 0].map(y), 420);
    else step(rabbit, [0, 1, 1, -1, -1, 1, 0].map(x), 380);
    if (w && !busy) play([['left', 650]]);
  };
  // cutting the thread, and me tying it again
  const cut = () => {
    if (broken || tying || frame === 'dip' || frame === 'duck') return;
    letGo();
    broken = tying = true;
    tied = false;
    touched();
    jaws(false);
    pliers.shut = true;
    turn = 0;
    tell('The thread is cut. Saksham ties it again.');
    play([[calm ? 'wowl' : 'wow', 750]], () => {
      broken = false;
      play(
        [
          ['tie1', 260],
          ['tie2', 260],
          ['tie1', 260],
          ['tie2', 260],
          ['tie1', 260],
          ['tie2', 420],
        ],
        () => {
          tied = true;
          tying = false;
          turn = 0;
          play([['grin', 800]]);
        },
      );
    });
  };
  // catching a thing, and putting it back where it lives
  const letGo = () => {
    if (!caught) return;
    const t = caught;
    caught = null;
    t.mine = false;
    off(fingers, true);
    return t;
  };
  const goHome = (t) => {
    t.mine = true;
    if (calm || t.mode === 'home') {
      t.mine = false;
      t.home();
      return;
    }
    const T0 = 0.52;
    t.toss(-t.x / T0, -t.y / T0 - (G * T0) / 2);
    t.back = wait(T0 * 1000, () => {
      t.mine = false;
      t.home();
    });
  };
  const grab = (t) => {
    caught = t;
    t.mode = 'held';
    t.mine = true;
    t.set(HELD[0] - t.w / 2, HELD[1] - t.h / 2, 0);
    off(fingers, false);
    tell('Caught it.');
    play([['catch', 950]], () => {
      const c = letGo();
      if (c) goHome(c);
      play([['grin', 700]]);
    });
  };
  const duck = () => {
    ducked = true;
    tell('Saksham ducks.');
    play([
      ['dip', 70],
      ['duck', 900],
      ['dip', 90],
      ['grin', 500],
    ]);
  };
  const hurt = (t, v, head) => {
    hits++;
    const n = hits > 5 ? (hits - 6) % 15 : -1;
    if (n === 0) {
      tell('Saksham holds up a hand.');
      play([
        ['wow', 260],
        ['stop', 1400],
      ]);
      return;
    }
    if (n === 5) {
      tell('Saksham holds up a sign that says “Truce?”');
      play([
        ['wow', 260],
        ['truce', 2300],
      ]);
      return;
    }
    if (n === 10) {
      tell('Saksham holds up a sign that says “Good aim”');
      play([
        ['wow', 260],
        ['aim', 2300],
      ]);
      return;
    }
    if (!head) {
      tell('It bounces off Saksham’s shirt.');
      play([
        ['down', 650],
        ['grin', 500],
      ]);
      return;
    }
    if (t.key in INKS) {
      tell('Saksham rubs their head.');
      play([
        ['blink', 110],
        ['rub1', 200],
        ['rub2', 200],
        ['rub1', 200],
        ['rub2', 200],
        ['rub1', 200],
        ['grin', 500],
      ]);
      return;
    }
    if (v > 1000) {
      tell('That was a surprise.');
      play([
        ['wow', 700],
        ['blink', 130],
        ['wow', 130],
        ['blink', 130],
        ['grin', 450],
      ]);
      return;
    }
    tell('Saksham blinks and grins.');
    play([
      ['blink', 190],
      ['grin', 900],
    ]);
  };
  const T = toys(stage, { floor: 640, calm, gravity: G }),
    hop = (t) =>
      step(
        t.el.querySelector('img'),
        [0, -2, -3, -3, -2, 0].map((n) => 'translateY(' + (n * 400) / t.h + '%)'),
        260,
      );
  // a tap throws the thing at me: at my face, faster at my face, then at my chest
  const atMe = (t) => {
    t.mine = false;
    const lamp = shots % 4 === 3 && self.light && self.light.aim();
    if (lamp) {
      shots++;
      t.mark = 1;
      const cx = t.x0 + t.x + t.w / 2,
        cy = t.y0 + t.y + t.h / 2,
        D = Math.max(0.45, Math.min(1, Math.abs(lamp[0] - cx) / 700));
      t.toss((lamp[0] - cx) / D, (lamp[1] - cy) / D - (G * D) / 2);
      return;
    }
    t.mark = 0;
    const n = (shots++ % 4) % 3,
      tx = n === 2 ? 1060 : FACE[0],
      ty = n === 2 ? 580 : FACE[1],
      cx = t.x0 + t.x + t.w / 2,
      cy = t.y0 + t.y + t.h / 2,
      D = Math.max(0.34, Math.min(0.6, Math.abs(tx - cx) / 700)) * (n === 1 ? 0.62 : 1);
    t.toss((tx - cx) / D, (ty - cy) / D - (G * D) / 2);
  };
  const snip = (t) => {
    if (tying) return;
    if (calm) {
      cut();
      return;
    }
    t.mode = 'held';
    t.mine = true;
    const ax = t.x,
      ay = t.y,
      bx = 700 - t.x0,
      by = 300 - t.y0;
    jaws(true);
    t.shut = false;
    for (let i = 1; i <= 8; i++)
      wait(i * 45, () => {
        if (t.mode === 'held' && t.mine)
          t.set(t.x0 + ax + ((bx - ax) * i) / 8, t.y0 + ay + ((by - ay) * i) / 8 - Math.sin((i / 8) * Math.PI) * 60);
      });
    wait(700, () => {
      if (t.mode === 'held' && t.mine) goHome(t);
    });
  };
  for (const el of root.querySelectorAll('[data-toy]')) {
    const k = el.dataset.toy,
      [x, y, w, h] = SIZE[k].map((v) => v * 4),
      shade = one('[data-shade="' + k + '"]');
    all[k] = T.add(el, {
      key: k,
      x,
      y,
      w,
      h,
      bounce: 0.42,
      floor: k === 'pliers' ? 664 : 640,
      spin: k in INKS ? 0.6 : 1,
      onTap: (q) => {
        touched();
        if (q === caught) return;
        if (k in INKS) {
          hop(q);
          paint(ink === k ? '' : k);
          tell(ink ? 'The thread is ' + { teal: 'teal', amber: 'amber', plum: 'purple' }[k] + ' now.' : 'The thread is white again.');
        } else if (k === 'pliers') {
          if (q.mode !== 'air' && !q.mine) snip(q);
        } else if (q.mode !== 'air') atMe(q);
      },
      onGrab: (q) => {
        q.mark = 0;
        touched();
        if (q === caught) letGo();
        clearTimeout(q.back);
        q.mine = false;
        q.held = true;
        if (k === 'pliers') {
          jaws(true);
          q.shut = false;
        }
      },
      onDrag: (q) => look(q.x0 + q.x + q.w / 2),
      onDrop: (q) => {
        q.held = false;
        if (k === 'pliers') jaws(false);
        if (!busy)
          wait(700, () => {
            if (!busy && !Object.values(all).some((o) => o.held)) show('rest');
          });
      },
      onMove: (q) => {
        off(shade, !!(q.x || q.y));
        if (k !== 'pliers' || q.mode === 'home' || (q.mine && q.shut)) return;
        const l = q.x0 + q.x,
          u = q.y0 + q.y;
        if (ARC.some(([a, b]) => a > l && a < l + q.w && b > u + 8 && b < u + q.h - 8)) cut();
      },
    });
  }
  const pliers = all.pliers,
    free = (t) => !t.mine && !t.mark && !tying && !away;
  T.zone(740, 170, 500, 470, (t, v) => {
    if (!free(t) || ducked) return false;
    if (t === pliers || (v > 1700 && ++near % 3 === 0)) duck();
    return false;
  });
  const meet = (head) => (t, v) => {
    if (t.mine || t.mark || ducked || away) return false;
    if (tying || t === pliers) return;
    if (hits % 5 === 2 && !caught) {
      hits++;
      grab(t);
      return false;
    }
    hurt(t, v, head);
  };
  const head = T.zone(884, 292, 192, 190, meet(true));
  T.zone(860, 482, 270, 160, (t, v) => (t.hit.has(head) ? false : meet(false)(t, v)));
  T.zone(470, 345, 270, 285, (t, v) => {
    if (t.mine) return false;
    wag(v > 700, true);
    return v > 900 ? false : undefined;
  });
  const tap = (el, f) => el && el.addEventListener('click', f, sig);
  tap(one('.pr_rab'), () => {
    wag(true, true);
    tell('The rabbit hops.');
  });
  tap(one('.pr_hi'), () => {
    if (busy || away) return;
    tell('Saksham waves.');
    play([
      ['wave1', 200],
      ['wave2', 200],
      ['wave1', 200],
      ['wave2', 200],
      ['wave1', 200],
      ['wave2', 260],
      ['grin', 400],
    ]);
  });
  for (const b of page.querySelectorAll('.pr_toss'))
    tap(b, () => {
      touched();
      const list = ['cube', 'teal', 'pyr', 'amber', 'octa', 'pliers', 'plum'];
      for (let i = 0; i < list.length; i++) {
        const t = all[list[next++ % list.length]];
        if (t.mode === 'air' || t.mode === 'held') continue;
        const b = T.box(),
          l = t.x0 + t.x,
          right = l > 800;
        if (l < b.l || l + t.w > b.r) t.set(right ? b.r - t.w : b.l, 300);
        atMe(t);
        return;
      }
    });
  const reset = () => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    for (const a of moves) a.cancel();
    moves.clear();
    letGo();
    busy = broken = tied = tying = ducked = false;
    hits = near = next = shots = turn = 0;
    paint('');
    jaws(false);
    show('rest');
  };
  for (const b of tidy)
    tap(b, (e) => {
      reset();
      for (const t of T.all) {
        t.mine = t.held = false;
        t.home();
      }
      for (const q of tidy) off(q, true);
      tell('Everything is back in its place.');
      if (!e.detail) all.cube.el.focus({ preventScroll: true });
    });
  // if something around the page scrolls on its own, show the thread already drawn
  const seen = self && self.renderVals && self.renderVals();
  if (seen && seen.pr_check) seen.pr_check({ currentTarget: { closest: () => page.querySelector('.pr_page') } });
  // the pipes at the end of the page run only while they are near the screen
  const wall = page.querySelector('[data-bm]'),
    pipes = (root, toys, calm) => {
      return ((root, calm, D, FIRST) => {
        const q = (s) => root.querySelector(s),
          cv = q('.bm_c'),
          g = cv.getContext('2d'),
          say = q('.bm_say'),
          all = q('.bm_all'),
          img = (k) => q('.bm_src .bm_i_' + k),
          bits = img('bits'),
          ac = new AbortController(),
          on = (e, t, f) => e.addEventListener(t, f, { signal: ac.signal });
        const SP = D.sprites,
          narrow = matchMedia('(max-width: 759px)'),
          rnd = (a, b) => a + Math.random() * (b - a),
          clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
          names = Object.keys(D.counts);
        let R,
          key,
          leaks,
          drops,
          puddles,
          me,
          raf = 0,
          last = 0,
          timers = [],
          seen = true,
          away = 0,
          ready = false,
          dead = false,
          mode,
          flood,
          duck,
          spin,
          dry,
          clank,
          fixedN,
          tick,
          lines = '',
          box;
        const later = (f, ms) => {
          const t = setTimeout(() => {
            timers = timers.filter((x) => x !== t);
            if (!dead) f();
          }, ms);
          timers.push(t);
          return t;
        };
        const speak = (t) => {
          if (t !== lines) {
            lines = t;
            say.textContent = t;
          }
        };
        const live = () => leaks.filter((l) => !l.done),
          lost = (p) => leaks.filter((l) => l.p === p && !l.done && l.k !== 'crack').length,
          left = (p) => Math.max(0, D.counts[p] - lost(p));
        const spr = (k, x, y) => {
          const s = SP[k];
          g.drawImage(bits, s[0], s[1], s[2], s[3], x, y, s[2], s[3]);
        };
        const home = () => ({ x: R.home, dir: -1, frame: 'idle', act: 'home', t: 0, go: 0, dist: 0, job: null, bang: 0 });
        function fresh() {
          for (const t of timers) clearTimeout(t);
          timers = [];
          cancelAnimationFrame(raf);
          raf = 0;
          key = narrow.matches ? 'tall' : 'wide';
          R = D.rooms[key];
          if (cv.width !== R.w || cv.height !== R.h) {
            cv.width = R.w;
            cv.height = R.h;
          }
          leaks = [];
          drops = [];
          puddles = [];
          me = home();
          mode = 'calm';
          flood = 0;
          duck = null;
          spin = 0;
          dry = false;
          clank = {};
          fixedN = 0;
          tick = 0;
          box = 0;
          root.classList.remove('bm_live');
          all.classList.remove('bm_on');
        }
        // ---------- breaking
        const runAt = (p, x, y) => {
          const rs = R.runs.map((r, i) => [r, i]).filter((a) => a[0][0] === p);
          rs.sort((a, b) => Math.abs(a[0][2] + 6 - y) - Math.abs(b[0][2] + 6 - y));
          return rs[0];
        };
        const seat = (r, i) => r[1] + 10 + (i - r[3]) * D.cw[r[0]] + (D.cw[r[0]] - 3) / 2;
        function leak(k, p, ri, i, side) {
          const r = R.runs[ri],
            w = r[4] * D.cw[p] + 20,
            x = k === 'loose' ? (side < 0 ? r[1] + 1 : r[1] + w - 1) : seat(r, i);
          const l = { k, p, ri, i, side, x, y: r[2] + 6, t: 0, v: 0, done: false, fly: null };
          if (k === 'pop')
            l.fly = {
              x: x - 4,
              y: r[2] - 3,
              vx: rnd(-70, 70),
              vy: rnd(-190, -110),
              r: 0,
              fy: R.floor + rnd(16, Math.min(64, R.h - R.floor - 24)),
              rest: 0,
              back: 0,
            };
          leaks.push(l);
          return l;
        }
        function hit(p, x, y, keyed) {
          const mine = leaks.filter((l) => l.p === p && !l.done);
          clank[p] = 0.22;
          if (mode === 'burst' || mode === 'main') {
            return null;
          }
          let [r, ri] = x == null ? R.runs.map((r, i) => [r, i]).filter((a) => a[0][0] === p)[0] : runAt(p, x, y);
          const cw = D.cw[p],
            popped = new Set(leaks.filter((l) => l.k === 'pop' && l.p === p && !l.done).map((l) => l.i));
          let l = null;
          if (keyed || x == null) {
            const free = [];
            for (const [q2, j] of R.runs.map((r, i) => [r, i]))
              if (q2[0] === p) for (let i = q2[3]; i < q2[3] + q2[4]; i++) if (!popped.has(i)) free.push([j, i]);
            if (free.length && mine.length < 3 && mine.length !== 1) {
              const [j, i] = free[Math.floor(Math.random() * free.length)];
              l = leak('pop', p, j, i);
            } else if (!mine.some((m) => m.k === 'loose') && left(p) > 0) l = leak('loose', p, ri, 0, 1);
          } else {
            const u = x - r[1] - 10,
              i = Math.floor(u / cw) + r[3];
            if (u < 0 || i >= r[3] + r[4]) {
              if (left(p) > 0 && !mine.some((m) => m.k === 'loose' && m.ri === ri)) l = leak('loose', p, ri, 0, u < 0 ? -1 : 1);
            } else if (popped.has(i)) {
              if (!mine.some((m) => m.k === 'crack' && m.i === i)) l = leak('crack', p, ri, i);
            } else if (left(p) > 0 && popped.size < 9) l = leak('pop', p, ri, i);
          }
          if (!l) return null;
          const n = live().length,
            broke = new Set(live().map((m) => m.p)).size;
          all.classList.add('bm_on');
          if (broke >= names.length || n >= 22) {
            mode = 'burst';
            flood = Math.max(flood, 0.02);
            speak('That was the last one. All ten leak, but all 99 fixes are still merged.');
          } else
            speak(
              n >= 3
                ? `${n} leaks! I’m running. All 99 fixes are still merged.`
                : l.k === 'loose'
                  ? `${p} came loose, so ${left(p)} of ${D.counts[p]} fixes hold. I’m on my way.`
                  : l.k === 'crack'
                    ? `Now the ${p} pipe has a crack in it too. Hold on.`
                    : `${p} lost a collar, so ${left(p)} of ${D.counts[p]} fixes hold. I’m on my way.`,
            );
          wakeUp();
          return l;
        }
        function burst() {
          if (mode === 'burst' || mode === 'main') return;
          for (const p of names) {
            const n = D.counts[p],
              rs = R.runs.map((r, i) => [r, i]).filter((a) => a[0][0] === p);
            let k = Math.min(n, n > 40 ? 7 : n > 12 ? 3 : n > 8 ? 2 : 1);
            for (let t = 0; t < 40 && k > 0; t++) {
              const [r, j] = rs[t % rs.length],
                i = r[3] + Math.floor(Math.random() * r[4]);
              if (!leaks.some((l) => l.p === p && l.k === 'pop' && !l.done && Math.abs(l.i - i) < 1)) {
                leak('pop', p, j, i);
                k--;
              }
            }
            if (n === 15 || n === 9 || n === 2) if (left(p) > 0) leak('loose', p, rs[0][1], 0, n === 9 ? -1 : 1);
          }
          mode = 'burst';
          flood = Math.max(flood, 0.02);
          spin = 6;
          all.classList.add('bm_on');
          speak('The main valve! Everything leaks, but all 99 fixes are still merged.');
          wakeUp();
        }
        // ---------- water
        const wet = (l) => !l.done && !dry && !l.shut;
        function water(dt) {
          for (const l of leaks) {
            if (l.done) continue;
            l.t += dt;
            if (!wet(l)) continue;
            const rate = l.k === 'pop' ? (l.t < 0.5 ? 110 : 58) : l.k === 'crack' ? 130 : 120,
              n = rate * dt + (l.c || 0);
            l.c = n % 1;
            for (let i = 0; i < Math.floor(n) && drops.length < 520; i++) {
              let vx, vy;
              if (l.k === 'pop') {
                vx = rnd(-16, 16);
                vy = rnd(0, 50);
              } else if (l.k === 'crack') {
                vx = rnd(-90, 90);
                vy = rnd(-230, -120);
              } else {
                vx = l.side * rnd(50, 150);
                vy = rnd(-90, 10);
              }
              drops.push({
                x: l.x + rnd(-2, 2),
                y: l.y + sag(l) + (l.k === 'crack' ? -7 : 3),
                vx,
                vy,
                s: Math.random() < 0.3 ? 2 : Math.random() < 0.7 ? 3 : 4,
                c: Math.floor(rnd(0, 3)),
                fy: R.floor + rnd(14, Math.min(60, R.h - R.floor - 20)),
                l,
              });
            }
          }
          for (const d of drops) {
            d.vy += 560 * dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            const f = flood > 0.05 ? Math.min(d.fy, surf() + rnd(4, 30)) : d.fy;
            if (d.vy > 0 && d.y >= f) {
              d.dead = true;
              if (d.l) pool(d.x, d.fy, 0.08 * d.s);
              if (d.s > 2 && Math.random() < 0.4)
                drops.push({ x: d.x, y: f - 1, vx: rnd(-40, 40), vy: rnd(-90, -40), s: 1, c: 2, fy: d.fy });
            }
          }
          drops = drops.filter((d) => !d.dead && d.x > -6 && d.x < R.w + 6);
          for (const p of puddles) {
            p.v = Math.max(0, p.v - dt * (p.fed > 0 ? 0.4 : 5 + p.v * 0.5));
            p.fed -= dt;
          }
          puddles = puddles.filter((p) => p.v > 0);
          const up = mode === 'burst' && !dry;
          flood = clamp(flood + (up ? dt * 0.42 : flood > 0 ? -dt * 0.75 : 0), 0, 1);
        }
        function pool(x, y, v) {
          let b = null;
          for (const p of puddles) if (Math.abs(p.x - x) < 30 && (!b || Math.abs(p.x - x) < Math.abs(b.x - x))) b = p;
          if (!b) {
            if (puddles.length > 26) return;
            b = { x: Math.round(x), y: R.floor + 34 + Math.round(rnd(-8, 8)), v: 0, fed: 0 };
            puddles.push(b);
          }
          b.v = Math.min(60, b.v + v);
          b.fed = 1.2;
        }
        const surf = () => R.floor - Math.round(10 * flood),
          knee = () => R.feet - Math.round(34 * flood);
        const sag = (l) => (l.k === 'loose' && !l.done ? 8 : 0);
        // ---------- the plumber
        const pose = (y) => {
          const v = y - R.feet;
          let b = 'M';
          for (const k in D.fix) if (Math.abs(D.fix[k][1] - v) < Math.abs(D.fix[b][1] - v)) b = k;
          return b;
        };
        const spot = (x, y) => {
          const k = pose(y);
          return { x: clamp(x - D.fix[k][0], 40, R.w - 2), k };
        };
        function next() {
          const L = live();
          if (!L.length) return null;
          if (L.length < 3) return L.reduce((a, b) => (a.t >= b.t ? a : b));
          return L.reduce((a, b) => (Math.abs(spot(a.x, a.y).x - me.x) <= Math.abs(spot(b.x, b.y).x - me.x) ? a : b));
        }
        function set(act, t = 0) {
          me.act = act;
          me.t = t;
        }
        function mend(l) {
          l.shut = true;
          if (l.fly) {
            l.fly.back = 0.001;
            l.fly.sx = l.fly.x;
            l.fly.sy = l.fly.y;
          } else l.done = true;
        }
        function closed(l) {
          l.done = true;
          fixedN++;
          me.lastp = l.p;
          if (!leaks.some((m) => !m.done && m.p === l.p) && live().length) speak(`${l.p} is back to ${D.counts[l.p]}.`);
        }
        function walkTo(x, dt, fast) {
          const v = fast ? 265 : 118,
            d = x - me.x,
            s = Math.sign(d);
          if (Math.abs(d) <= v * dt) {
            me.x = x;
            return true;
          }
          me.x += s * v * dt;
          me.dist += v * dt;
          const f = fast ? 21.5 : 7.4;
          me.frame = (fast ? (s < 0 ? 'y' : 'x') : s < 0 ? 'l' : 'r') + (Math.floor(me.dist / f) % (fast ? 8 : 12));
          if (puddles.some((p) => Math.abs(p.x - me.x) < 12) && Math.random() < dt * 22 && drops.length < 400)
            drops.push({ x: me.x + rnd(-10, 10), y: R.feet - 3, vx: rnd(-50, 50), vy: rnd(-90, -40), s: 2, c: 1, fy: R.feet });
          return false;
        }
        function think(dt) {
          me.t += dt;
          me.bang = Math.max(0, me.bang - dt);
          const L = live(),
            many = L.length >= 3 || mode === 'main';
          if (mode === 'burst' && !['panic', 'torun', 'valve'].includes(me.act)) {
            set('panic');
            me.bang = 0.9;
          }
          switch (me.act) {
            case 'home':
              if (L.length) {
                set('see');
                me.bang = 0.7;
                me.frame = 'see';
              } else if (!leaks.some((l) => !l.done) && !drops.length && !puddles.length && flood <= 0 && !duck) {
                rest();
                return false;
              }
              break;
            case 'see':
              me.frame = 'see';
              if (me.t > 0.45) {
                me.job = next();
                set(me.job ? 'go' : 'back');
              }
              break;
            case 'go': {
              if (!me.job || me.job.done) {
                me.job = next();
                if (!me.job) {
                  set(fixedN > 2 ? 'wipe' : 'proud');
                  break;
                }
              }
              const s = spot(me.job.x, me.job.y);
              if (walkTo(s.x, dt, many)) set('fix');
              break;
            }
            case 'fix': {
              const k = pose(me.job.y),
                T = mode === 'main' ? 0.34 : many ? 0.6 : 1.15;
              me.frame = k + [0, 1, 2, 1][Math.floor(me.t * (many ? 14 : 9)) % 4];
              if (me.t > T * 0.7 && !me.job.shut) mend(me.job);
              if (me.t > T && !(me.job.fly && !me.job.done)) {
                if (!me.job.told) {
                  me.job.told = true;
                  closed(me.job);
                }
                me.job = next();
                if (me.job) set('go');
                else {
                  speak(
                    mode === 'main'
                      ? 'Main valve open again, and all 99 are back in place.'
                      : `${me.lastp} is back to ${D.counts[me.lastp]}. All 99 are in place.`,
                  );
                  if (mode === 'main') {
                    dry = false;
                    spin = -6;
                  }
                  const w = fixedN > 2;
                  mode = 'calm';
                  set(w ? 'wipe' : 'proud');
                }
              }
              break;
            }
            case 'proud':
              me.frame = 'idle';
              if (L.length) {
                set('see');
                me.bang = 0.5;
              } else if (me.t > 0.7) set('back');
              break;
            case 'wipe':
              me.frame = 'w' + (Math.floor(me.t * 4) % 2);
              if (me.t > 1.7) set(L.length ? 'see' : 'back');
              break;
            case 'back':
              fixedN = 0;
              if (L.length) {
                set('see');
                me.bang = 0.6;
                break;
              }
              if (walkTo(R.home, dt, false)) {
                me.frame = 'idle';
                set('home');
              }
              break;
            case 'panic':
              me.frame = 'p' + (Math.floor(me.t * 7) % 2);
              if (me.t > 1.5) set('torun');
              break;
            case 'torun': {
              const s = spot(R.valve[0], R.valve[1]);
              if (walkTo(s.x, dt, true)) {
                set('valve');
                speak('Where was that main valve? Here.');
              }
              break;
            }
            case 'valve':
              me.frame = pose(R.valve[1]) + [0, 1, 2, 1][Math.floor(me.t * 8) % 4];
              spin = -3;
              if (me.t > 1.5) {
                dry = true;
                spin = 0;
                mode = 'main';
                speak('Water off. Now one pipe after the other.');
                me.job = next();
                set('go');
              }
              break;
          }
          return true;
        }
        function collars(dt) {
          for (const l of leaks) {
            const f = l.fly;
            if (!f) continue;
            if (f.back) {
              f.back += dt * 5;
              if (f.back >= 1) {
                l.fly = null;
                l.done = true;
                l.shine = 0.3;
              }
              continue;
            }
            if (f.rest) continue;
            f.vy += 620 * dt;
            f.x += f.vx * dt;
            f.y += f.vy * dt;
            f.r += dt * 14;
            f.x = clamp(f.x, 2, R.w - 24);
            if (f.y > f.fy - 18 && f.vy > 0) {
              f.y = f.fy - 18;
              f.vy *= -0.42;
              f.vx *= 0.6;
              if (Math.abs(f.vy) < 60) {
                f.rest = 1;
                f.r = 0;
              }
            }
          }
          for (const l of leaks) if (l.shine) l.shine = Math.max(0, l.shine - dt);
          if (leaks.length > 60) leaks = leaks.filter((l) => !l.done || l.shine);
          for (const p in clank) {
            clank[p] -= dt;
            if (clank[p] <= 0) delete clank[p];
          }
          tick += dt;
          box += spin * dt;
          if (duck) {
            duck.x += duck.v * dt;
            if (duck.x > R.w + 40) duck = null;
          } else if (mode === 'burst' && flood > 0.45 && !me.ducked) {
            me.ducked = true;
            duck = { x: -36, v: R.w / 5.2 };
          }
          if (mode === 'calm') me.ducked = false;
        }
        // ---------- drawing, whole native pixels only
        const BL = ['#60aad0', '#346e96', '#b4e4f2'],
          px = (x, y, w, h, c) => {
            g.fillStyle = c;
            g.fillRect(Math.round(x), Math.round(y), w, h);
          };
        function oval(x, y, rx, ry, c) {
          g.fillStyle = c;
          for (let j = -ry; j <= ry; j++) {
            const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2)));
            if (w > 0) g.fillRect(x - w, y + j, w * 2, 1);
          }
        }
        function pipe(r, ri) {
          const p = r[0],
            n = r[4],
            cw = D.cw[p],
            id = p + '_' + n,
            A = SP['p_' + id],
            B = SP['b_' + id],
            mine = leaks.filter((l) => l.ri === ri && !l.done),
            off = mine.filter((l) => l.k === 'pop'),
            lo = mine.find((l) => l.k === 'loose'),
            W = A[2],
            J = clank[p] ? (Math.floor(clank[p] * 40) % 2 ? 1 : -1) : 0,
            x0 = r[1] - 4,
            y0 = r[2] - 4 + J;
          const cuts = new Set([0, W]);
          for (const l of off) {
            const a = 4 + 10 + (l.i - r[3]) * cw - 1;
            cuts.add(a);
            cuts.add(a + cw - 1);
          }
          const dy = (u) => (lo ? Math.round(9 * (lo.side > 0 ? u / W : 1 - u / W)) : 0);
          if (lo) for (let u = 1; u < W; u++) if (dy(u) !== dy(u - 1)) cuts.add(u);
          const c = [...cuts].sort((a, b) => a - b);
          for (let i = 0; i < c.length - 1; i++) {
            const a = c[i],
              w = c[i + 1] - a,
              bare = off.some((l) => {
                const s = 4 + 10 + (l.i - r[3]) * cw - 1;
                return a >= s && a < s + cw - 1;
              }),
              s = bare ? B : A;
            g.drawImage(bits, s[0] + a, s[1], w, s[3], x0 + a, y0 + dy(a), w, s[3]);
          }
          for (const l of mine)
            if (l.k === 'crack') spr('crack', Math.round(l.x) - 6, r[2] - 2 + J + dy(l.x - x0));
            else if (l.k === 'pop') px(l.x - 1, r[2] + 4 + J + dy(l.x - x0), 3, 3, '#0e090c');
        }
        function draw() {
          const im = img(key);
          g.clearRect(0, 0, R.w, R.h);
          g.globalAlpha = 1;
          g.drawImage(im, 0, 0);
          R.runs.forEach(pipe);
          for (const p of names) {
            const [x0, y] = R.nums[p];
            let x = x0;
            const low = lost(p) > 0;
            for (const c of String(left(p))) {
              spr('n' + c, x, y + (low && clank[p] ? -1 : 0));
              x += D.adv[c];
            }
          }
          spr('v' + (((Math.floor(box * 4) % 4) + 4) % 4), R.valve[0] - 21, R.valve[1] - 21);
          if (flood <= 0) {
            for (const p of puddles) {
              const rx = Math.min(60, 6 + Math.sqrt(p.v) * 8);
              oval(p.x, p.y, Math.round(rx) + 1, Math.round(rx * 0.2) + 1, '#2c5c82');
            }
            for (const p of puddles) {
              const rx = Math.min(60, 6 + Math.sqrt(p.v) * 8);
              oval(p.x, p.y, Math.round(rx), Math.round(rx * 0.2), '#60a8cc');
            }
            for (const p of puddles) {
              const rx = Math.min(60, 6 + Math.sqrt(p.v) * 8);
              if (rx > 12) {
                px(p.x - rx * 0.5, p.y - rx * 0.1, Math.round(rx * 0.5), 1, '#b4e4f2');
                px(p.x + rx * 0.1, p.y + rx * 0.06, Math.round(rx * 0.3), 1, '#8cc8e2');
              }
            }
          }
          for (const l of leaks)
            if (l.fly && l.fly.rest && !l.fly.back) {
              const f = l.fly;
              px(f.x + 3, f.y + 17, 17, 2, 'rgba(0,0,0,.2)');
              spr('t3', Math.round(f.x), Math.round(f.y - 2));
            }
          const bob = flood > 0.3 ? Math.round(Math.sin(tick * 3) * 2) - Math.round(flood * 12) : 0;
          if (flood > 0) {
            const s = surf();
            g.fillStyle = 'rgba(72,148,190,.78)';
            g.fillRect(0, s, R.w, R.h - s);
            px(0, s, R.w, 1, '#d8f2f8');
            px(0, s + 1, R.w, 1, '#2c5c82');
            for (let i = 0; i < 26; i++) {
              const y = s + 6 + ((i * 37) % Math.max(8, R.h - s - 8)),
                x = ((i * 97 + tick * (14 + (i % 5) * 6)) % (R.w + 40)) - 30;
              px(x, y, 10 + (i % 4) * 5, 1, i % 3 ? '#8cc8e2' : '#d8f2f8');
            }
          }
          spr('box', R.box[0], R.box[1] + bob);
          const s = SP['m_' + me.frame],
            mx = Math.round(me.x) - s[4],
            my = R.feet - s[5];
          if (flood > 0) {
            const k = knee() - my;
            g.drawImage(bits, s[0], s[1], s[2], k, mx, my, s[2], k);
            g.globalAlpha = 0.32;
            g.drawImage(bits, s[0], s[1] + k, s[2], s[3] - k, mx, my + k, s[2], s[3] - k);
            g.globalAlpha = 1;
            const w = 30 + Math.round(Math.sin(tick * 6) * 4);
            px(me.x - w, knee() - 1, w * 2, 1, '#d8f2f8');
            px(me.x - w - 6, knee() + 2, w * 2 + 12, 1, '#8cc8e2');
          } else g.drawImage(bits, s[0], s[1], s[2], s[3], mx, my, s[2], s[3]);
          if (duck)
            spr(
              'duck',
              Math.round(duck.x),
              Math.round(flood > 0.12 ? R.feet - 26 - 36 * flood + Math.sin(tick * 4) * 2 : R.feet - 28 - Math.abs(Math.sin(tick * 7)) * 7),
            );
          for (const l of leaks) {
            const f = l.fly;
            if (f && f.back) {
              const u = clamp(f.back, 0, 1),
                r = R.runs[l.ri],
                tx = l.x - 4 - 6,
                ty = r[2] - 6;
              spr(
                u > 0.75 ? 't2' : 't0',
                Math.round(f.sx + (tx - f.sx) * u),
                Math.round(f.sy + (ty - f.sy) * u - Math.sin(u * Math.PI) * 26),
              );
            } else if (f && !f.rest) spr('t' + (Math.floor(f.r) % 4), Math.round(f.x), Math.round(f.y));
            if (l.shine) {
              px(l.x - 9, l.y - 14, 2, 2, '#fff6d8');
              px(l.x + 8, l.y - 12, 2, 2, '#fff6d8');
              px(l.x - 1, l.y - 18, 2, 3, '#fff6d8');
            }
          }
          for (const d of drops) {
            px(d.x, d.y, d.s, d.s + (Math.abs(d.vy) > 150 ? 1 : 0), BL[d.c]);
          }
          if (me.bang > 0) spr('bang', Math.round(me.x) + 26, R.feet - SP.m_idle[5] - 10 - (me.bang > 0.5 ? 2 : 0));
        }
        // ---------- running, resting, pausing
        function rest() {
          fresh();
          blink();
          later(() => {
            if (!live().length) speak(FIRST);
          }, 5200);
        }
        let bt = 0;
        function blink() {
          if (calm || !ready) return;
          clearTimeout(bt);
          bt = later(
            () => {
              if (!seen || root.classList.contains('bm_live')) return;
              me.frame = 'blink';
              draw();
              root.classList.add('bm_live');
              later(() => {
                if (mode === 'calm' && me.act === 'home' && !live().length) {
                  me.frame = 'idle';
                  root.classList.remove('bm_live');
                }
                blink();
              }, 130);
            },
            rnd(3200, 6400),
          );
        }
        function loop(t) {
          raf = 0;
          if (dead || !seen) return;
          const dt = clamp((t - last) / 1000, 0, 0.05);
          last = Math.max(last, t);
          water(dt);
          collars(dt);
          if (!think(dt)) return;
          draw();
          raf = requestAnimationFrame(loop);
        }
        function wakeUp() {
          if (!ready) return;
          root.classList.add('bm_live');
          if (calm) {
            still();
            return;
          }
          if (!raf && seen) {
            last = performance.now();
            draw();
            raf = requestAnimationFrame(loop);
          }
        }
        // reduced motion: three still pictures, broken, being mended, whole
        let stage = 0;
        function still() {
          if (stage) return drawStill();
          stage = 1;
          drawStill();
          const go = () => {
            const L = live();
            if (!L.length) {
              stage = 0;
              fresh();
              speak('All 99 are back in place.');
              later(() => speak(FIRST), 5200);
              return;
            }
            const big = mode === 'burst';
            stage = 2;
            const l = L[0],
              s = big ? spot(...R.valve) : spot(l.x, l.y);
            me.x = s.x;
            me.frame = s.k + '1';
            me.bang = 0;
            if (big) {
              dry = true;
              flood = 0.3;
              duck = { x: R.w * 0.3, v: 0 };
              speak('Main valve off. Now one pipe after the other.');
            } else speak(L.length > 2 ? `${L.length} leaks, one after the other.` : `Tightening ${l.p}.`);
            drops = [];
            draw();
            later(() => {
              if (big || L.length > 2)
                for (const m of L) {
                  m.done = true;
                  m.fly = null;
                }
              else {
                l.done = true;
                l.fly = null;
              }
              if (!live().length) puddles = [];
              speak(big || L.length > 2 ? 'All repaired.' : `${l.p} is back to ${D.counts[l.p]}.`);
              me.frame = 'idle';
              me.x = R.home;
              flood = 0;
              duck = null;
              draw();
              stage = 1;
              later(go, 1300);
            }, 1900);
          };
          later(go, 2300);
        }
        function drawStill() {
          me.x = R.home;
          me.frame = mode === 'burst' ? 'p0' : 'see';
          me.bang = 1;
          drops = [];
          const f = flood;
          for (let i = 0; i < 45; i++) water(1 / 60);
          flood = mode === 'burst' ? 1 : f;
          for (const l of leaks)
            if (l.fly) {
              l.fly.rest = 1;
              l.fly.y = l.fly.fy - 18;
              l.fly.x = clamp(l.x - 10 + l.fly.vx * 0.5, 2, R.w - 24);
            }
          if (mode === 'burst') duck = { x: R.w * 0.42, v: 0 };
          draw();
        }
        on(root, 'click', (e) => {
          const b = e.target.closest('[data-bmk]');
          if (!b || !root.contains(b)) return;
          const k = b.dataset.bmk;
          if (k === 'all') {
            const f = document.activeElement === b;
            fresh();
            stage = 0;
            speak('All 99 are back in place.');
            blink();
            if (f) q('.bm_b').focus({ preventScroll: true });
            return;
          }
          if (k === 'valve') {
            burst();
            return;
          }
          const c = cv.getBoundingClientRect(),
            keyed = !e.detail;
          hit(k, keyed ? null : ((e.clientX - c.left) / c.width) * R.w, keyed ? null : ((e.clientY - c.top) / c.height) * R.h, keyed);
        });
        on(narrow, 'change', () => {
          fresh();
          stage = 0;
          speak(FIRST);
          blink();
        });
        const pause = () => {
            if (!seen) return;
            seen = false;
            away = Date.now();
            cancelAnimationFrame(raf);
            raf = 0;
          },
          go = () => {
            if (seen || dead) return;
            seen = true;
            if (Date.now() - away > 2500) {
              fresh();
              stage = 0;
              speak(FIRST);
              blink();
            } else if (live().length || root.classList.contains('bm_live')) {
              if (!calm) wakeUp();
            } else blink();
          };
        let inView = true;
        const io = new IntersectionObserver((es) => {
          inView = es[es.length - 1].isIntersecting;
          inView && !document.hidden ? go() : pause();
        });
        io.observe(cv);
        on(document, 'visibilitychange', () => {
          document.hidden ? pause() : inView && go();
        });
        fresh();
        speak(FIRST);
        const need = [bits, img('wide'), img('tall')];
        Promise.all(need.map((i) => (i.decode ? i.decode().catch(() => {}) : 0))).then(() => {
          if (dead) return;
          ready = need.every((i) => i.naturalWidth > 0);
          if (live().length) wakeUp();
          else blink();
        });
        return {
          stop() {
            dead = true;
            ac.abort();
            io.disconnect();
            fresh();
            g.clearRect(0, 0, R.w, R.h);
            lines = '';
            say.textContent = FIRST;
          },
          peek: () => ({
            leaks: live().map((l) => [l.k, l.p, l.i]),
            left: Object.fromEntries(names.map((p) => [p, left(p)])),
            act: me.act,
            x: me.x,
            frame: me.frame,
            mode,
            flood,
            drops: drops.length,
            puddles: puddles.length,
            running: !!raf,
            key,
            ready,
            timers: timers.length,
            seen,
          }),
        };
      })(
        root,
        calm,
        {
          sprites: {
            m_T0: [0, 0, 106, 286, 58, 282],
            m_T2: [107, 0, 112, 286, 64, 282],
            m_T1: [220, 0, 105, 285, 57, 281],
            m_H0: [326, 0, 126, 248, 78, 244],
            m_H2: [453, 0, 132, 248, 84, 244],
            m_H1: [586, 0, 125, 247, 77, 243],
            m_p1: [712, 0, 121, 242, 65, 238],
            m_see: [834, 0, 113, 241, 65, 237],
            m_x0: [0, 287, 116, 241, 27, 237],
            m_y0: [117, 287, 133, 241, 91, 237],
            m_x3: [251, 287, 98, 241, 33, 237],
            m_y3: [350, 287, 112, 241, 76, 237],
            m_x4: [463, 287, 94, 241, 27, 237],
            m_y4: [558, 287, 106, 241, 72, 237],
            m_x7: [665, 287, 121, 241, 33, 237],
            m_y7: [787, 287, 125, 241, 89, 237],
            m_p0: [0, 529, 122, 241, 65, 237],
            m_idle: [123, 529, 113, 240, 65, 236],
            m_blink: [237, 529, 113, 240, 65, 236],
            m_r3: [351, 529, 80, 240, 27, 236],
            m_l3: [432, 529, 112, 240, 78, 236],
            m_r9: [545, 529, 80, 240, 27, 236],
            m_l9: [626, 529, 112, 240, 78, 236],
            m_M0: [739, 529, 144, 240, 96, 236],
            m_M1: [0, 771, 144, 240, 96, 236],
            m_M2: [145, 771, 144, 240, 96, 236],
            m_L0: [290, 771, 134, 240, 86, 236],
            m_L1: [425, 771, 135, 240, 87, 236],
            m_L2: [561, 771, 136, 240, 88, 236],
            m_B0: [698, 771, 131, 240, 83, 236],
            m_B1: [830, 771, 130, 240, 82, 236],
            m_B2: [0, 1012, 128, 240, 80, 236],
            m_w0: [129, 1012, 93, 240, 45, 236],
            m_w1: [223, 1012, 87, 240, 45, 236],
            m_r2: [311, 1012, 87, 239, 27, 235],
            m_l2: [399, 1012, 116, 239, 82, 235],
            m_r4: [516, 1012, 85, 239, 27, 235],
            m_l4: [602, 1012, 106, 239, 72, 235],
            m_r8: [709, 1012, 85, 239, 27, 235],
            m_l8: [795, 1012, 106, 239, 72, 235],
            m_r10: [902, 1012, 87, 239, 27, 235],
            m_l10: [0, 1253, 116, 239, 82, 235],
            m_x1: [117, 1253, 113, 238, 25, 234],
            m_y1: [231, 1253, 125, 238, 89, 234],
            m_x2: [357, 1253, 103, 238, 25, 234],
            m_y2: [461, 1253, 115, 238, 83, 234],
            m_x5: [577, 1253, 90, 238, 25, 234],
            m_y5: [668, 1253, 108, 238, 76, 234],
            m_x6: [777, 1253, 103, 238, 25, 234],
            m_y6: [881, 1253, 115, 238, 83, 234],
            m_r0: [0, 1493, 105, 237, 29, 233],
            m_l0: [106, 1493, 130, 237, 86, 233],
            m_r1: [237, 1493, 101, 237, 29, 233],
            m_l1: [339, 1493, 126, 237, 85, 233],
            m_r5: [466, 1493, 88, 237, 27, 233],
            m_l5: [555, 1493, 101, 237, 67, 233],
            m_r6: [657, 1493, 91, 237, 29, 233],
            m_l6: [749, 1493, 103, 237, 66, 233],
            m_r7: [853, 1493, 90, 237, 29, 233],
            m_l7: [0, 1731, 101, 237, 67, 233],
            m_r11: [102, 1731, 99, 237, 27, 233],
            m_l11: [202, 1731, 126, 237, 85, 233],
            box: [329, 1731, 68, 52],
            v0: [398, 1731, 43, 43],
            v1: [442, 1731, 43, 43],
            v2: [486, 1731, 43, 43],
            v3: [530, 1731, 43, 43],
            duck: [574, 1731, 34, 30],
            bang: [609, 1731, 17, 24],
            t0: [627, 1731, 23, 23],
            t1: [651, 1731, 23, 23],
            t2: [675, 1731, 23, 23],
            t3: [699, 1731, 23, 23],
            n0: [723, 1731, 9, 22],
            n1: [733, 1731, 6, 22],
            n2: [740, 1731, 10, 22],
            n3: [751, 1731, 10, 22],
            n4: [762, 1731, 9, 22],
            n5: [772, 1731, 9, 22],
            n6: [782, 1731, 10, 22],
            n7: [793, 1731, 9, 22],
            n8: [803, 1731, 10, 22],
            n9: [814, 1731, 10, 22],
            p_SageMath_10: [825, 1731, 128, 21],
            b_SageMath_10: [0, 1969, 128, 21],
            p_MUIOGO_2: [129, 1969, 48, 21],
            b_MUIOGO_2: [178, 1969, 48, 21],
            p_kornia_53: [227, 1969, 611, 21],
            b_kornia_53: [0, 1991, 611, 21],
            p_pyinfra_9: [612, 1991, 118, 21],
            b_pyinfra_9: [731, 1991, 118, 21],
            p_kornia_27: [0, 2013, 325, 21],
            b_kornia_27: [326, 2013, 325, 21],
            p_FireForm_15: [652, 2013, 178, 21],
            b_FireForm_15: [831, 2013, 178, 21],
            'p_Open Food Facts_3': [0, 2035, 58, 21],
            'b_Open Food Facts_3': [59, 2035, 58, 21],
            p_Firefox_1: [118, 2035, 38, 21],
            b_Firefox_1: [157, 2035, 38, 21],
            p_kornia_26: [196, 2035, 314, 21],
            b_kornia_26: [511, 2035, 314, 21],
            'p_ns-3_1': [826, 2035, 38, 21],
            'b_ns-3_1': [865, 2035, 38, 21],
            p_Kestra_2: [904, 2035, 48, 21],
            b_Kestra_2: [953, 2035, 48, 21],
            p_Dokploy_3: [0, 2057, 58, 21],
            b_Dokploy_3: [59, 2057, 58, 21],
            c10: [118, 2057, 9, 19],
            c11: [128, 2057, 10, 19],
            crack: [139, 2057, 13, 17],
          },
          counts: {
            kornia: 53,
            FireForm: 15,
            SageMath: 10,
            pyinfra: 9,
            Dokploy: 3,
            'ns-3': 1,
            'Open Food Facts': 3,
            MUIOGO: 2,
            Firefox: 1,
            Kestra: 2,
          },
          cw: {
            kornia: 11,
            FireForm: 10,
            SageMath: 10,
            pyinfra: 10,
            Dokploy: 10,
            'ns-3': 10,
            'Open Food Facts': 10,
            MUIOGO: 10,
            Firefox: 10,
            Kestra: 10,
          },
          col: {
            kornia: ['#152e2a', '#244f49', '#306c64', '#388278', '#4b998f'],
            FireForm: ['#442118', '#75392a', '#a04d38', '#c45c42', '#df7155'],
            SageMath: ['#182438', '#2a3f60', '#385584', '#4266a0', '#557cb9'],
            pyinfra: ['#352a10', '#5b481d', '#7c6227', '#96762c', '#af8d3e'],
            Dokploy: ['#1b321c', '#2e5631', '#3f7542', '#4a8e4e', '#5ea662'],
            'ns-3': ['#171c2a', '#293149', '#374264', '#404e78', '#53628f'],
            'Open Food Facts': ['#2a1828', '#492a44', '#64385d', '#784270', '#8f5586'],
            MUIOGO: ['#391922', '#612b3b', '#853a50', '#a24460', '#bb5875'],
            Firefox: ['#4a2610', '#80421d', '#af5a27', '#d66c2c', '#f2823e'],
            Kestra: ['#1f2c33', '#354b58', '#486778', '#567c92', '#6b93aa'],
          },
          fix: { T: [-46, -272], H: [-66, -234], M: [-84, -180], L: [-76, -126], B: [-70, -72] },
          adv: { 0: 7, 1: 4, 2: 8, 3: 8, 4: 7, 5: 7, 6: 8, 7: 7, 8: 8, 9: 8 },
          rooms: {
            wide: {
              w: 816,
              h: 290,
              floor: 176,
              feet: 278,
              home: 738,
              valve: [604, 98],
              box: [638, 138],
              drain: [560, 226],
              runs: [
                ['kornia', 40, 38, 0, 53],
                ['FireForm', 16, 92, 0, 15],
                ['SageMath', 204, 92, 0, 10],
                ['pyinfra', 342, 92, 0, 9],
                ['Dokploy', 470, 92, 0, 3],
                ['ns-3', 10, 146, 0, 1],
                ['Open Food Facts', 82, 146, 0, 3],
                ['MUIOGO', 236, 146, 0, 2],
                ['Firefox', 314, 146, 0, 1],
                ['Kestra', 412, 146, 0, 2],
              ],
              nums: {
                kornia: [85, 13],
                FireForm: [79, 67],
                SageMath: [273, 67],
                pyinfra: [393, 67],
                Dokploy: [523, 67],
                'ns-3': [43, 121],
                'Open Food Facts': [197, 121],
                MUIOGO: [285, 121],
                Firefox: [365, 121],
                Kestra: [459, 121],
              },
            },
            tall: {
              w: 450,
              h: 332,
              floor: 270,
              feet: 318,
              home: 412,
              valve: [322, 246],
              box: [312, 268],
              drain: [150, 300],
              runs: [
                ['kornia', 36, 40, 0, 27],
                ['kornia', 36, 78, 27, 26],
                ['FireForm', 16, 132, 0, 15],
                ['Dokploy', 204, 132, 0, 3],
                ['Kestra', 282, 132, 0, 2],
                ['SageMath', 16, 186, 0, 10],
                ['pyinfra', 158, 186, 0, 9],
                ['MUIOGO', 286, 186, 0, 2],
                ['Open Food Facts', 16, 240, 0, 3],
                ['ns-3', 164, 240, 0, 1],
                ['Firefox', 239, 240, 0, 1],
              ],
              nums: {
                kornia: [81, 15],
                FireForm: [79, 107],
                Dokploy: [257, 107],
                Kestra: [329, 107],
                SageMath: [85, 161],
                pyinfra: [209, 161],
                MUIOGO: [335, 161],
                'Open Food Facts': [131, 215],
                'ns-3': [197, 215],
                Firefox: [290, 215],
              },
            },
          },
        },
        'Go on, break something. I’ll come and fix it.',
      );
    };
  let flow = null,
    eye = null;
  if (wall && pipes && window.IntersectionObserver) {
    eye = new IntersectionObserver(
      (s) => {
        const on = s[s.length - 1].isIntersecting;
        if (on && !flow) flow = pipes(wall, toys, calm) || {};
        else if (!on && flow) {
          if (flow.stop) flow.stop();
          flow = null;
        }
      },
      { rootMargin: '400px 0px' },
    );
    eye.observe(wall);
  }
  const lineOf = (n) => {
    for (const g of lines) off(g, g.dataset.line !== n);
    off(knot, true);
  };
  return {
    zone: T.zone,
    wow: () => {
      if (!busy && !away)
        play([
          ['wow', 700],
          ['blink', 130],
          ['grin', 500],
        ]);
    },
    leave: async () => {
      while (busy || tying) await new Promise((ok) => wait(120, ok));
      away = true;
      one('.pr_me').style.visibility = 'hidden';
      lineOf('slack');
      for (const k of ['cube', 'octa', 'pyr']) all[k].el.style.zIndex = all[k].mode === 'home' ? '' : 3;
    },
    back() {
      away = false;
      one('.pr_me').style.visibility = '';
      for (const k of ['cube', 'octa', 'pyr']) all[k].el.style.zIndex = '';
      turn = 0;
      show('rest');
      play([['grin', 700]]);
    },
    stop() {
      away = false;
      one('.pr_me').style.visibility = '';
      for (const k of ['cube', 'octa', 'pyr']) all[k].el.style.zIndex = '';
      ac.abort();
      if (eye) eye.disconnect();
      if (flow && flow.stop) flow.stop();
      flow = null;
      reset();
      T.stop();
      tell('');
      for (const b of tidy) off(b, true);
    },
  };
};

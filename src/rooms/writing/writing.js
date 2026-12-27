import { phone } from '../../scripts/screen.js';

export const state = { wr_i: 0 };

// what the markup shows: every {{name}} in writing.html comes from here. `this` is the building
export function vals(r) {
  const wr_names = [
      'From Pixels to Polygons',
      'How Many Labels Does Eye-Contact Detection Need?',
      'Georeferencing a 1926 Survey of India Sheet',
      'MorsEye: typing Morse code with your eyelids',
      'Truepix: a lossless image codec for archives',
      'Proof of Aperiodicity of the Hat Tile Using the Golden Ratio',
      'Unraveling the Impact of Color Selection on Data Visualization Accessibility',
    ],
    wr_n = wr_names.length,
    wr_i = this.state.wr_i;
  const wr_pick = (k) => (e) => {
    const from = e && e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest('.wr_room') : null;
    this.setState({ wr_i: k });
    const box = from && from.querySelector('.wr_spread');
    if (!box) return;
    requestAnimationFrame(() => {
      const top = box.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.55)
        box.scrollIntoView({
          block: 'start',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    });
  };
  for (let k = 0; k < wr_n; k++) {
    r['wr_go' + k] = wr_pick(k);
    r['wr_p' + k] = k === wr_i ? 'true' : 'false';
    r['wr_d' + k] = k === wr_i ? 'grid' : 'none';
    r['wr_t' + k] = k === wr_i ? 'translateY(40px)' : 'none';
  }
  r.wr_now = wr_names[wr_i];
  r.wr_prev = wr_pick((wr_i + wr_n - 1) % wr_n);
  r.wr_next = wr_pick((wr_i + 1) % wr_n);
}

// everything in the room that can be touched
export const kit = (stage, page, toys, calm, self) => {
  const root = stage && stage.querySelector('.wr_live');
  if (!root) return { stop() {} };
  const ac = new AbortController(),
    $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)],
    on = (el, ev, f) => el.addEventListener(ev, f, { signal: ac.signal });
  const B = {};
  for (const b of $$('[data-k]')) B[b.dataset.k] = b;
  const im = (k) => B[k].querySelector('.wr_im'),
    pan = $('.wr_pan'),
    F = $('.wr_face'),
    pageEl = $('.wr_page'),
    eyes = B.l0.querySelector('.wr_im .wr_im'),
    unit = $('.wr_su'),
    sayT = $('.wr_sayt'),
    sayS = $('.wr_says'),
    zs = $$('.wr_z');
  const blue = $('.wr_blue'),
    orange = $('.wr_orange'),
    snap = $('.wr_snap'),
    chain = $('.wr_chain'),
    bird = $('.wr_bird'),
    worm = $('.wr_worm'),
    mark = $('.wr_mark'),
    hollow = $('.wr_hollow'),
    sq = $('.wr_sq'),
    long = $('.wr_long'),
    bigIm = B.big.querySelector('.wr_im');
  const lit = [
      self.el && self.el.querySelector('[data-hd]'),
      page.querySelector('.hm_back'),
      page.querySelector('.wr_over'),
    ].filter(Boolean),
    small = matchMedia('(max-width: 999px), (hover: none)');
  // a phone has the shelves elsewhere: where to look at them, how the bird gets to my head, where the last book lands, and the bookworm's other hole
  const W = phone()
    ? { l: [139, 92, 3.5], u: [254, 26, 2.5], r: [144, 37, 2.5], bird: [-34, 41, 12], drop: [-30, 114], hole: [18, -62] }
    : { l: [139, 92, 3.5], u: [341, 44, 2.5], r: [333, 99, 2.5], bird: [-121, 23, 34], drop: [-7, 52], hole: [205, 0] };
  // timers belong to a named job; starting a job again, or ending it, drops everything it still had planned
  const jobs = new Map(),
    end = (k) => {
      (jobs.get(k) || []).forEach(clearTimeout);
      jobs.delete(k);
    },
    job = (k) => {
      end(k);
      const l = [];
      jobs.set(k, l);
      return (ms, f) => {
        l.push(setTimeout(f, ms));
      };
    };
  const at = (x, y, more) =>
    'translate(calc(var(--wr_u) * ' + Math.round(x) + '), calc(var(--wr_u) * ' + Math.round(y) + '))' + (more || '');
  const put = (el, x, y, more) => {
      el.style.transform = x || y || more ? at(x, y, more) : '';
    },
    fr = (el, n) => {
      el.className = el.className.replace(/wr_k_\w+/, 'wr_k_' + n);
    },
    no = (el, hide) => {
      el.classList.toggle('wr_no', hide);
    },
    name = (k, s) => B[k].setAttribute('aria-label', s);
  const walk = (go, t0, gap, el, pts) => {
    pts.forEach((p, i) => go(t0 + i * gap, () => put(el, p[0], p[1], p[2])));
    return t0 + pts.length * gap;
  };
  const homes = {};
  for (const k in B) homes[k] = B[k].getAttribute('aria-label');
  let night = false,
    out = '',
    fell = false,
    turned = false,
    pile = 0,
    tile = 0,
    mug = 0,
    dull = 0,
    pages = 0,
    spot = 0,
    side = 0,
    zoom = '',
    seen = false,
    dozing = false;
  const say = (t, s, ms) => {
    end('say');
    sayT.textContent = t || '';
    sayS.textContent = s || '';
    if (ms) job('say')(ms, () => say());
  };
  const messy = () => night || out || fell || turned || pile || tile || mug,
    mark1 = () => {
      B.tidy.classList.toggle('wr_off', !messy());
    };
  const look = (n, ms) => {
    if (night) return;
    fr(F, 'f_' + n);
    job('face')(ms || 1200, () => fr(F, 'f_down'));
  };
  // ---- where you stand: small screens look left and right, and step up to a shelf
  const cam = (still) => {
    const b = stage.getBoundingClientRect(),
      u = b.width / 400 || 4,
      l = Math.max(0, -b.left / u),
      r = Math.min(400, (document.documentElement.clientWidth - b.left) / u),
      cut = l > 46 || r < 374;
    if (!small.matches) zoom = '';
    if (!cut) side = 0;
    let x = 0,
      y = 0,
      k = 1;
    if (zoom) {
      const c = W[zoom];
      k = c[2];
      x = Math.min(l, Math.max(r - 400 * k, (l + r) / 2 - k * c[0]));
      y = 82 - k * c[1];
    } else if (side < 0) x = Math.max(0, l - 42);
    else if (side > 0) x = Math.min(0, r - 380);
    const was = cam.v || [0, 0, 1],
      to = [Math.round(x), Math.round(y), k],
      set = (q) => put(pan, q[0], q[1], q[2] === 1 ? '' : ' scale(' + q[2] + ')'),
      go = job('cam');
    cam.v = to;
    if (calm || still || was.join() === to.join()) set(to);
    else [0.25, 0.55, 0.8, 1].forEach((p, i) => go(i * 55, () => set(p === 1 ? to : was.map((v, n) => v + (to[n] - v) * p))));
    root.classList.toggle('wr_zoom', !!zoom);
    no(B.step, !zoom);
    no(B.tidy, !!zoom);
    B.lkl.classList.toggle('wr_off', !cut || !!zoom || side < 0);
    B.lkr.classList.toggle('wr_off', !cut || !!zoom || side > 0);
    for (const g of $$('.wr_shf')) {
      const q = [...g.querySelectorAll('.wr_b')],
        off = small.matches && zoom !== g.dataset.s,
        cur = q.find((e) => e === document.activeElement) || q.find((e) => e.tabIndex === 0) || q[0];
      q.forEach((e) => {
        e.tabIndex = !off && e === cur ? 0 : -1;
      });
    }
  };
  const wide = () => {
    if (zoom) {
      side = zoom === 'l' ? 0 : 1;
      zoom = '';
      cam();
    }
  };
  // ---- the light
  const row = (n) => {
    for (let i = 0; i < 4; i++) root.classList.toggle('wr_n' + i, i === n);
    lit.forEach((e) => e.classList.toggle('wr_lit', n > 0));
  };
  const snore = (yes) => {
    const go = job('z');
    zs.forEach((z) => no(z, !yes || !calm));
    if (!yes || calm) return;
    const round = () => {
      zs.forEach((z, i) => {
        put(z, 0, 1);
        go(i * 520, () => no(z, false));
        go(i * 520 + 420, () => put(z, 0, 0));
        go(2300, () => no(z, true));
      });
      go(2900, round);
    };
    round();
  };
  const peep = (first) => {
    const go = job('peep'),
      p = im('peep');
    no(B.peep, !night || turned);
    if (!night || turned) return;
    if (fell) spot = 0;
    put(B.peep, spot ? W.hole[0] : 0, spot ? W.hole[1] : 0);
    fr(p, 'peep1');
    if (calm) return;
    const blink = () => {
      fr(p, 'peep0');
      go(140, () => fr(p, 'peep1'));
      go(2700, blink);
    };
    go(first ? 400 : 1700, blink);
  };
  const light = (off) => {
    night = off;
    dozing = off && !calm;
    const go = job('light');
    end('face');
    snore(false);
    end('peep');
    no(B.peep, true);
    name('lamp', off ? 'Lamp. Turn the light on' : homes.lamp);
    name('me', off ? 'Saksham, asleep. Wake them for a moment' : homes.me);
    const nap = () => {
      dozing = false;
      row(3);
      fr(F, 'f_shut');
      snore(true);
      peep(true);
      say('Lights out', 'Some things only show in the dark.');
    };
    if (calm) {
      if (off) nap();
      else {
        row(0);
        fr(F, 'f_down');
        say('Good morning', 'Now, where was I?', 5000);
      }
      mark1();
      return;
    }
    walk(go, 0, 70, chain, [
      [0, 2],
      [0, 3],
      [0, 1],
      [0, 0],
    ]);
    row(1);
    if (off) {
      say();
      go(190, () => {
        row(2);
        fr(F, 'f_open');
      });
      [
        [760, 'shut'],
        [900, 'open'],
        [1300, 'left'],
        [1650, 'right'],
        [2050, 'open'],
      ].forEach((q) => go(q[0], () => fr(F, 'f_' + q[1])));
      go(2350, () => row(3));
      go(2750, () => fr(F, 'f_shut'));
      go(2900, () => fr(F, 'f_open'));
      go(3300, nap);
    } else {
      go(110, () => {
        row(0);
        fr(F, 'f_open');
        say('Good morning', 'Now, where was I?', 5000);
      });
      [
        [700, 'shut'],
        [840, 'open'],
        [1100, 'shut'],
        [1240, 'open'],
        [1900, 'down'],
      ].forEach((q) => go(q[0], () => fr(F, 'f_' + q[1])));
    }
    mark1();
  };
  const poke = () => {
    if (dozing) return;
    snore(false);
    row(3);
    const go = job('face');
    say('Five more minutes', '', 3500);
    fr(F, 'f_open');
    if (!calm) {
      go(500, () => fr(F, 'f_left'));
      go(900, () => fr(F, 'f_right'));
    }
    go(1400, () => {
      fr(F, 'f_shut');
      snore(true);
      peep();
    });
  };
  // ---- books on the wall
  const pull = (go, k, more) => {
    B[k].classList.add('wr_up');
    if (calm) put(im(k), 0, 5, more);
    else
      walk(go, 0, 50, im(k), [
        [0, 2],
        [0, 4],
        [0, 5, more],
      ]);
  };
  const flat = (k) => {
    B[k].classList.remove('wr_up');
    im(k).classList.remove('wr_gone');
    put(im(k), 0, 0);
  };
  const back = () => {
    const k = out;
    end('egg');
    out = '';
    if (!k) return;
    const go = job('back' + k);
    B[k].setAttribute('aria-pressed', 'false');
    for (const e of [mark, hollow, sq, long, bird, worm]) no(e, true);
    mark.style.clipPath = long.style.clipPath = '';
    no(eyes, true);
    put(bird, 0, 0);
    flat(k);
    if (!calm && k !== 'l2' && k !== 'u1') {
      put(im(k), 0, 3);
      go(60, () => put(im(k), 0, 0));
    }
    if (k === 'l2' && !calm) {
      no(worm, false);
      fr(worm, 'w0');
      go(160, () => no(worm, true));
    }
    mark1();
  };
  const unroll = (go, t0, el, n, ms) => {
    no(el, false);
    if (calm) return t0;
    el.style.clipPath = 'inset(0 0 100% 0)';
    for (let i = 1; i <= n; i++)
      go(t0 + i * ms, () => {
        el.style.clipPath = i === n ? '' : 'inset(0 0 ' + Math.round(100 - (i / n) * 100) + '% 0)';
      });
    return t0 + n * ms;
  };
  const eggs = {
    l0: (go) => {
      look('left');
      pull(go, 'l0');
      no(eyes, false);
      fr(eyes, 'eyes1');
      const done = () => say('Blink and you’ll read it', 'Four blinks, then two. That is HI in Morse.');
      if (calm) return done();
      say('Blink and you’ll read it', 'It has something to say.');
      let t = 900;
      for (const w of [4, 2]) {
        for (let i = 0; i < w; i++) {
          go(t, () => fr(eyes, 'eyes0'));
          go(t + 150, () => fr(eyes, 'eyes1'));
          t += 340;
        }
        t += 560;
      }
      go(t - 300, done);
    },
    l1: (go) => {
      wide();
      look('left');
      pull(go, 'l1');
      unroll(go, 160, mark, 9, 45);
      say('A bookmark from MorsEye', 'Ignoring the shortest blinks cut false triggers from 10.5 to 4.1 a minute.');
    },
    l2: (go) => {
      look('left');
      no(worm, false);
      if (turned) {
        fr(worm, 'wx');
        say('Nobody home', 'Try behind the other shelf.');
        return;
      }
      say('Occupied', 'The bookworm is on chapter two. Come back later.');
      if (calm) {
        fr(worm, 'w3');
        return;
      }
      fr(worm, 'wx');
      const loop = () => {
        [
          [0, 'w2'],
          [900, 'w3'],
          [1900, 'w4'],
          [2040, 'w3'],
          [2700, 'w2'],
        ].forEach((q) => go(q[0], () => fr(worm, q[1])));
        go(3400, loop);
      };
      go(260, () => fr(worm, 'w0'));
      go(480, () => fr(worm, 'w1'));
      go(980, loop);
    },
    l3: (go) => {
      wide();
      look('left');
      pull(go, 'l3');
      const open = () => {
        im('l3').classList.add('wr_gone');
        no(hollow, false);
      };
      if (tile) {
        say('Hollow', 'Empty now. The tile is on the desk.');
        calm ? open() : go(200, open);
        return;
      }
      say('Hollow', 'One hat tile. It covers a floor and never repeats.');
      tile = 1;
      fr(im('tile'), 'tile');
      if (calm) {
        open();
        no(B.tile, false);
        return;
      }
      go(200, () => {
        open();
        no(B.tile, false);
        put(im('tile'), -1, -53);
      });
      let t = 760,
        y = -53,
        v = 1;
      const pts = [];
      while (y < 0) {
        y = Math.min(0, y + v);
        v += 1.6;
        pts.push([-1 * (y < -20), y]);
      }
      [-5, -7, -5, 0, -2, 0].forEach((q) => pts.push([0, q]));
      walk(go, t, 40, im('tile'), pts);
    },
    u1: (go) => {
      wide();
      B.u1.classList.add('wr_up');
      im('u1').classList.add('wr_gone');
      no(bird, false);
      say('Very light reading', 'It always comes back.');
      const [X, Y, up] = W.bird,
        home = () => {
          back();
          if (sayT.textContent === 'Very light reading') say();
        };
      if (calm) {
        put(bird, X, Y);
        fr(bird, 'b0');
        if (!night) {
          fr(F, 'f_open');
          end('face');
        }
        go(3200, () => {
          if (!night) fr(F, 'f_down');
          home();
        });
        return;
      }
      look('right', 1500);
      const N = 22,
        wing = ['b2', 'b1', 'b0', 'b1'],
        way = (p) => [X * p, Y * p - up * Math.sin(Math.PI * p) + 3 * Math.sin(p * 19)],
        fly = (t0, rev) => {
          for (let i = 0; i <= N; i++)
            go(t0 + i * 85, () => {
              const p = i / N,
                q = way(rev ? 1 - p : p);
              put(bird, q[0], q[1]);
              fr(bird, wing[i % 4]);
            });
          return t0 + N * 85;
        };
      let t = fly(0);
      go(t + 40, () => {
        put(bird, X, Y);
        fr(bird, 'b0');
        if (!night) {
          fr(F, 'f_open');
          end('face');
        }
      });
      go(t + 900, () => {
        if (!night) fr(F, 'f_grin');
      });
      t = fly(t + 2300, true);
      go(t - N * 85, () => look('right', 1400));
      go(t + 60, home);
    },
    u2: (go) => {
      wide();
      look('right');
      pull(go, 'u2');
      unroll(go, 200, long, 12, 70);
      say('The short version', 'There is more.');
    },
    r2: (go) => {
      look('right');
      pull(go, 'r2');
      say('Lossless', 'Squeezed small, and not a page missing.');
      const s = (n, x) => {
        im('r2').classList.add('wr_gone');
        no(sq, false);
        fr(sq, n);
        put(sq, x, 0);
      };
      if (calm) return s('sq2', 3);
      go(420, () => s('sq1', 0));
      go(640, () => s('sq2', 3));
      go(760, () => s('sq1', 0));
      go(900, () => s('sq2', 3));
    },
  };
  const plain = ['Just a book.', 'Also just a book.', 'Still just a book.', 'You are thorough.'];
  const fall = () => {
    wide();
    fell = true;
    look('right', 1800);
    say('Chain reaction', 'Tap one to stand them all up again.');
    const go = job('fall'),
      rot = (d) => (d ? ' rotate(' + d + 'deg)' : ''),
      last = [
        [0, 0, rot(25)],
        [0, 0, rot(30)],
        [0, 0, rot(45)],
        [0, 0, rot(90)],
        [...W.drop, rot(90)],
      ];
    if (spot) peep();
    last.forEach((q, i) => {
      const el = im('r' + i);
      if (calm) return put(el, q[0], q[1], q[2]);
      const t = i * 130,
        a = [25, 30, 45, 90, 90][i];
      [0.3, 0.65, 1].forEach((p, n) => go(t + n * 60, () => put(el, 0, 0, rot(Math.round(a * p)))));
      if (i === 4) {
        let y = 0,
          v = 2,
          n = 0;
        while (y < W.drop[1]) {
          y = Math.min(W.drop[1], y + v);
          v += 3;
          const Y = y;
          go(t + 220 + n++ * 40, () => put(el, (W.drop[0] * Y) / W.drop[1], Y, rot(90)));
        }
        walk(go, t + 220 + n * 40, 50, im('mug'), [
          [0, -2],
          [1, -1],
          [0, 0],
        ]);
      }
    });
    mark1();
  };
  const stand = () => {
    fell = false;
    const go = job('fall');
    put(im('mug'), 0, 0);
    for (let i = 0; i < 5; i++) {
      const el = im('r' + i);
      if (calm) put(el, 0, 0);
      else {
        put(el, 0, -2);
        go(60 + i * 60, () => put(el, 0, 0));
      }
    }
    look('right');
    mark1();
  };
  const turn = (yes) => {
    turned = yes;
    const go = job('turn'),
      swap = () => {
        no(B.room, !yes);
        no($('.wr_plank'), yes);
        no($('.wr_shf_u'), yes);
        if (!yes) put(im('u0'), 0, 0);
      },
      sc = (k) => {
        unit.style.transform = k === 1 ? '' : 'scaleX(' + k + ')';
      };
    if (yes) {
      say('That was not a book', 'Somebody lives behind this shelf.');
      look('right', 1800);
    } else say();
    if (night) peep();
    const f = document.activeElement === B.u0 || document.activeElement === B.room,
      foc = () => {
        if (f) (yes ? B.room : B.u0).focus({ preventScroll: true });
      };
    if (calm) {
      swap();
      foc();
    } else {
      let t = 0;
      if (yes) {
        put(im('u0'), 0, 0, ' rotate(12deg)');
        go(110, () => put(im('u0'), 0, 0, ' rotate(24deg)'));
        t = 380;
      }
      [0.8, 0.5, 0.15].forEach((k, i) => go(t + i * 70, () => sc(k)));
      go(t + 210, () => {
        swap();
        foc();
      });
      [0.5, 0.8, 1].forEach((k, i) => go(t + 280 + i * 70, () => sc(k)));
    }
    mark1();
  };
  const book = (k) => {
    if (k[0] === 'r' && fell) {
      stand();
      say();
      return;
    }
    if (k === 'u0') {
      back();
      turn(true);
      return;
    }
    if (k === 'r0') {
      back();
      fall();
      return;
    }
    if (out === k) {
      back();
      say();
      return;
    }
    back();
    if (!eggs[k]) {
      const go = job('wob' + k);
      look(k[0] === 'l' ? 'left' : 'right');
      say(plain[Math.min(dull++, 3)], '', 3500);
      if (!calm)
        walk(go, 0, 60, im(k), [
          [1, 0],
          [-1, 0],
          [1, 0],
          [0, 0],
        ]);
      return;
    }
    out = k;
    B[k].setAttribute('aria-pressed', 'true');
    end('back' + k);
    eggs[k](job('egg'));
    mark1();
  };
  // ---- on the desk
  const desk = () => {
    const go = job('pile');
    look('left');
    pile = (pile + 1) % 3;
    put(blue, 0, 0);
    put(orange, 0, 0);
    no(snap, true);
    no(orange, false);
    if (pile === 1) {
      say('Snap', 'Careful, that one bites.', 4500);
      const jaw = (o) => {
        no(snap, !o);
        no(orange, o);
      };
      if (calm) {
        jaw(true);
        go(900, () => jaw(false));
      } else [0, 260, 420, 680].forEach((t, i) => go(t, () => jaw(i % 2 === 0)));
    } else if (pile === 2) {
      say('Ta-da', 'Nothing fell over.');
      if (calm) {
        put(blue, 31, 0);
        put(orange, 0, 6);
      } else {
        walk(go, 0, 40, blue, [
          [4, 0],
          [11, 0],
          [19, 0],
          [26, 0],
          [30, 0],
          [31, 0],
        ]);
        walk(go, 150, 40, orange, [
          [0, 1],
          [0, 3],
          [0, 6],
          [0, 5],
          [0, 6],
        ]);
      }
    } else say();
    mark1();
  };
  const flip = () => {
    const go = job('tile'),
      t = im('tile'),
      f = () => fr(t, tile === 2 ? 'tile2' : 'tile');
    tile = tile === 2 ? 1 : 2;
    say('Flipped', 'The pattern needs a few of them turned over.', 6000);
    if (calm) f();
    else {
      walk(go, 0, 45, t, [
        [0, -4],
        [0, -7],
        [0, -8],
        [0, -7],
        [0, -4],
        [0, 0],
      ]);
      go(110, f);
    }
  };
  const leaf = () => {
    if (night) return poke();
    const go = job('leaf');
    say(['Just one more page.', 'And one more.', 'Last one. Really.'][pages++ % 3], '', 3500);
    if (calm) {
      no(pageEl, false);
      place('pg1');
      go(500, () => no(pageEl, true));
      return;
    }
    [
      ['pg0', 0],
      ['pg1', 130],
      ['pg2', 260],
    ].forEach((q) =>
      go(q[1], () => {
        no(pageEl, false);
        place(q[0]);
      }),
    );
    go(420, () => no(pageEl, true));
    look('right', 330);
    go(340, () => look('left', 420));
  };
  const place = (n) => {
    fr(pageEl, n);
    const p = { pg0: [0, 0], pg1: [-8, -3], pg2: [-33, 0] }[n];
    put(pageEl, p[0], p[1]);
  };
  const cup = (n, quick) => {
    const go = job('mug'),
      had = document.activeElement === B.big || document.activeElement === B.mug;
    mug = n;
    im('mug').classList.toggle('wr_gone', !!n);
    no(B.big, !n);
    B.big.style.transform = '';
    if (n === 1) {
      say('From pixels', 'There is another side to it.');
      fr(bigIm, 'm0');
      B.big.setAttribute('aria-label', homes.big);
      const steam = (i) => {
        fr(bigIm, i % 2 ? 'm2' : 'm1');
        if (!calm) go(420, () => steam(i + 1));
      };
      if (calm) steam(0);
      else {
        [0.3, 0.6, 0.85, 1].forEach((k, i) =>
          go(i * 55, () => {
            B.big.style.transform = k === 1 ? '' : 'scale(' + k + ')';
          }),
        );
        B.big.style.transform = 'scale(.3)';
        go(600, () => steam(0));
      }
      if (!night) {
        fr(F, 'f_grin');
        job('face')(1800, () => fr(F, 'f_down'));
      }
    }
    if (n === 2) {
      say('to polygons', 'Like the book. Now look under it.');
      B.big.setAttribute('aria-label', 'The same heart in polygons is on the other side. Look under the mug');
      if (calm) fr(bigIm, 'm4');
      else {
        [0.7, 0.25].forEach((k, i) =>
          go(i * 60, () => {
            B.big.style.transform = 'scaleX(' + k + ')';
          }),
        );
        go(120, () => fr(bigIm, 'm4'));
        [0.6, 1].forEach((k, i) =>
          go(180 + i * 60, () => {
            B.big.style.transform = k === 1 ? '' : 'scaleX(' + k + ')';
          }),
        );
      }
    }
    if (n === 3) {
      say('', 'Tap it once more to put it down.');
      B.big.setAttribute('aria-label', 'Under the mug it says: If you can read this, the tea is on you. Put it down');
      if (calm) fr(bigIm, 'm3');
      else {
        [0.8, 0.45].forEach((k, i) =>
          go(i * 60, () => {
            B.big.style.transform = 'scaleY(' + k + ')';
          }),
        );
        go(120, () => fr(bigIm, 'm3'));
        [0.75, 1].forEach((k, i) =>
          go(180 + i * 60, () => {
            B.big.style.transform = k === 1 ? '' : 'scaleY(' + k + ')';
          }),
        );
      }
      if (!night) {
        fr(F, 'f_open');
        job('face')(1500, () => fr(F, 'f_down'));
      }
    }
    if (!n && !quick) say();
    if (had) (n ? B.big : B.mug).focus({ preventScroll: true });
    mark1();
  };
  const hello = () => {
    if (night) return poke();
    say('Hm?', 'Nearly at the good part.', 4000);
    fr(F, 'f_open');
    const go = job('face');
    go(700, () => fr(F, 'f_grin'));
    go(2000, () => fr(F, 'f_down'));
  };
  const eyesGo = () => {
    const go = job('peep');
    if (!seen) say('Something blinked', 'It is only the bookworm.', 5000);
    else say(['Now over there.', 'And back again.'][spot], '', 3000);
    seen = true;
    fr(im('peep'), 'peep0');
    const hop = () => {
      spot = fell ? 0 : 1 - spot;
      peep();
    };
    if (calm) return hop();
    go(130, () => no(B.peep, true));
    go(900, hop);
  };
  // ---- everything as it was
  const reset = () => {
    for (const k of [...jobs.keys()]) end(k);
    back();
    for (const k of [...jobs.keys()]) end(k);
    for (const k in B) {
      B[k].setAttribute('aria-label', homes[k] || '');
      if (!homes[k]) B[k].removeAttribute('aria-label');
      B[k].removeAttribute('aria-pressed');
      B[k].classList.remove('wr_up');
    }
    for (const e of $$('.wr_pan .wr_im, .wr_su, .wr_big, .wr_peep')) {
      e.style.transform = '';
      e.classList.remove('wr_gone');
    }
    for (const e of [B.room, B.tile, B.peep, B.big, snap, pageEl, ...zs]) no(e, true);
    for (const e of [$('.wr_plank'), $('.wr_shf_u'), orange]) no(e, false);
    fr(F, 'f_down');
    fr(im('tile'), 'tile');
    fr(bigIm, 'm0');
    row(0);
    night = fell = turned = seen = dozing = false;
    out = '';
    pile = tile = mug = spot = dull = pages = 0;
    say();
    mark1();
  };
  const acts = {
    lamp: () => light(!night),
    me: hello,
    red: leaf,
    pile: desk,
    tile: flip,
    room: () => turn(false),
    mug: () => cup(1),
    big: () => cup((mug + 1) % 4),
    peep: eyesGo,
    tidy: () => {
      const f = document.activeElement === B.tidy;
      reset();
      say('All tidy', '', 2500);
      if (f) B.lamp.focus({ preventScroll: true });
    },
    lkl: () => {
      side--;
      cam();
      if (B.lkl.classList.contains('wr_off')) B.lkr.focus({ preventScroll: true });
    },
    lkr: () => {
      side++;
      cam();
      if (B.lkr.classList.contains('wr_off')) B.lkl.focus({ preventScroll: true });
    },
    step: () => {
      const z = zoom;
      side = z === 'l' ? 0 : 1;
      zoom = '';
      cam();
      B['near_' + z].focus({ preventScroll: true });
    },
  };
  for (const k in B)
    on(B[k], 'click', () => {
      if (acts[k]) acts[k]();
      else if (k.startsWith('near_')) {
        zoom = k.slice(5);
        cam();
        $('.wr_shf_' + zoom + ' .wr_b').focus({ preventScroll: true });
      } else book(k);
    });
  for (const g of $$('.wr_shf'))
    on(g, 'keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key],
        q = [...g.querySelectorAll('.wr_b')],
        i = q.indexOf(document.activeElement);
      if (!d || i < 0) return;
      e.preventDefault();
      const n = q[(i + d + q.length) % q.length];
      q.forEach((b) => {
        b.tabIndex = b === n ? 0 : -1;
      });
      n.focus({ preventScroll: true });
    });
  on(root, 'focusin', (e) => {
    const k = e.target.dataset && e.target.dataset.k;
    if (!k || zoom || !e.target.matches(':focus-visible') || !e.target.closest('.wr_pan')) return;
    const s = /^(lamp|pile)$/.test(k) ? -1 : /^(mug|room|u\d|r\d|near_u|near_r)$/.test(k) ? 1 : 0;
    if (s !== side) {
      side = s;
      cam();
    }
  });
  on(window, 'resize', () => cam(true));
  reset();
  cam(true);
  return {
    stop() {
      ac.abort();
      reset();
      zoom = '';
      side = 0;
      cam.v = null;
      pan.style.transform = '';
      end('cam');
      root.classList.remove('wr_zoom');
    },
  };
};

import { phone } from '../../scripts/screen.js';
export const state = { ct_on: '' };

// what the markup shows: every {{name}} in contact.html comes from here. `this` is the building
export function vals(r) {
  const ct_calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ct_root = (e) => (e && e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest('.ct_page') : null);
  const ct_pick = (k, e) => {
    const on = this.state.ct_on === k ? '' : k,
      p = ct_root(e);
    this.setState({ ct_on: on });
    if (on && p)
      setTimeout(() => {
        const t = p.querySelector('.ct_tray');
        if (t) t.scrollIntoView({ block: 'nearest', behavior: ct_calm() ? 'auto' : 'smooth' });
      }, 60);
  };
  [
    ['G', 'GitHub'],
    ['L', 'LinkedIn'],
    ['E', 'Email'],
    ['R', 'Resume'],
  ].forEach(([k, n]) => {
    const on = this.state.ct_on === k;
    r['ct_x' + k] = on ? 'true' : 'false';
    r['ct_a' + k] = on ? 'Put the ' + n + ' letter back' : 'Open the ' + n + ' letter';
    r['ct_d' + k] = on ? 'block' : 'none';
    r['ct_o' + k] = (e) => ct_pick(k, e);
  });
  r.ct_shut = (e) => {
    const k = this.state.ct_on,
      p = ct_root(e);
    this.setState({ ct_on: '' });
    const b = p && p.querySelector('[data-ct="' + k + '"]');
    if (b) b.focus();
  };
}

// everything in the room that can be touched
export const kit = (stage, page, toys, calm, self) => {
  const $ = (s) => stage.querySelector(s),
    ac = new AbortController(),
    sig = { signal: ac.signal },
    timers = new Set();
  let dead = false;
  const later = (f, ms) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (!dead) f();
      }, ms);
      timers.add(t);
      return t;
    },
    drop = (t) => {
      clearTimeout(t);
      timers.delete(t);
    };
  const wait = (ms) => new Promise((ok) => later(ok, ms)),
    rnd = (a, b) => a + Math.random() * (b - a),
    any = (l) => l[Math.floor(Math.random() * l.length)];
  const strip = (k) => {
    const e = $('[data-f="' + k + '"]'),
      n = +e.dataset.n,
      i = e.firstElementChild;
    return {
      e,
      i,
      at: 0,
      to(f) {
        this.at = f;
        i.style.transform = f ? 'translateX(' + (-f / n) * 100 + '%)' : '';
      },
    };
  };
  const show = (e, on) => {
      e.style.opacity = on ? '1' : '';
    },
    shift = (e, x, y, w, h) => {
      e.style.transform = x || y ? 'translate(' + (x / w) * 100 + '%, ' + (y / h) * 100 + '%)' : '';
    };
  const on = (k, f) => $('[data-k="' + k + '"]').addEventListener('click', f, sig),
    S = {};
  for (const k of [
    'me',
    'cat',
    'needle',
    'h',
    'm',
    's',
    'street',
    'leaf',
    'big',
    'item',
    'card',
    'small',
    'month',
    'day',
    'ada',
    'kofi',
    'mira',
    'olof',
    'box',
  ])
    S[k] = strip(k);
  // the paper note: the one place where the room says something
  const note = page.querySelector('.ct_note');
  let nt = 0;
  const say = (t, quiet) => {
    note.setAttribute('aria-live', quiet ? 'off' : 'polite');
    note.textContent = t;
    note.classList.add('ct_on');
    drop(nt);
    nt = later(() => note.classList.remove('ct_on'), Math.max(4600, t.length * 80));
  };
  const tidy = page.querySelector('.ct_tidy'),
    moved = () => tidy.classList.add('ct_on');
  const inView = () => {
    const b = stage.getBoundingClientRect();
    return !document.hidden && b.bottom > 160 && b.top < innerHeight - 160;
  };
  // ---- the clock: the visitor's own time
  let ct = 0;
  const tick = () => {
    drop(ct);
    const d = new Date(),
      h = d.getHours(),
      m = d.getMinutes();
    S.h.to((h % 12) * 5 + Math.floor(m / 12));
    S.m.to(m);
    S.s.to(d.getSeconds());
    S.street.to(h >= 7 && h < 17 ? 0 : (h >= 17 && h < 19) || (h >= 5 && h < 7) ? 1 : 2);
    ct = later(tick, 1005 - (Date.now() % 1000));
  };
  tick();
  show(S.h.e, 1);
  show(S.m.e, 1);
  if (!calm) show(S.s.e, 1);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!document.hidden) tick();
    },
    sig,
  );
  const N =
      'twelve one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
        ' ',
      ),
    num = (n) => (n <= 20 ? (n ? N[n] : 'twelve') : 'twenty-' + N[n - 20]);
  const words = (d) => {
    const h = d.getHours(),
      m = d.getMinutes(),
      part = h < 5 || h > 20 ? 'at night' : h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : 'in the evening',
      H = (q) => num(q % 12),
      mins = (q) => num(q) + (q % 5 ? (q === 1 ? ' minute' : ' minutes') : '');
    return (
      (m === 0
        ? H(h) + ' o’clock'
        : m === 15
          ? 'a quarter past ' + H(h)
          : m === 30
            ? 'half past ' + H(h)
            : m === 45
              ? 'a quarter to ' + H(h + 1)
              : m < 30
                ? mins(m) + ' past ' + H(h)
                : mins(60 - m) + ' to ' + H(h + 1)) +
      ' ' +
      part
    );
  };
  on('clock', () => {
    tick();
    say('It is ' + words(new Date()) + ' where you are.');
  });
  // ---- the figure: one thing at a time
  const P = { base: 0, look: 1, take: 2, up: 3, down: 4, fond: 5, hm: 6, duck1: 7, duck2: 8, gone: 9, mug: 10, blink: 11 },
    ENV = [0, 1, 5, 6, 11],
    mark = $('.ct_mark');
  let stamped = false,
    idle = true,
    line = Promise.resolve();
  const pose = (p) => {
    S.me.to(P[p]);
    show(mark, stamped && ENV.includes(P[p]));
  };
  const mine = (f) =>
    (line = line.then(async () => {
      idle = false;
      await f();
      pose('base');
      idle = true;
    }));
  const blink = () =>
    later(
      async () => {
        if (idle) {
          pose('blink');
          await wait(130);
          if (idle) pose('base');
        }
        blink();
      },
      rnd(2600, 6000),
    );
  if (!calm) blink();
  const pad = $('.ct_stamper'),
    MO = 'January February March April May June July August September October November December'.split(' ');
  let queued = false;
  on('me', () => {
    if (queued) return;
    queued = true;
    if (!idle) say('In a moment. One thing at a time.');
    const d = new Date(),
      t = 'Stamped with today’s date: ' + d.getDate() + ' ' + MO[d.getMonth()] + '.',
      ink = () => {
        S.month.to(d.getMonth());
        S.day.to(d.getDate() - 1);
        stamped = true;
        moved();
      };
    if (calm) {
      ink();
      pose('base');
      say(t);
      queued = false;
      return;
    }
    mine(async () => {
      pad.style.opacity = '0';
      pose('up');
      await wait(420);
      pose('down');
      await wait(170);
      pose('up');
      await wait(260);
      pose('down');
      await wait(200);
      ink();
      pad.style.opacity = '';
      say(t);
      queued = false;
      pose('look');
      await wait(300);
    });
  });
  // ---- things that can be carried about, and the scales
  // where a thing can stand: from, to, height. The pan of the scales is the second one. A phone has another arrangement
  const small = phone(),
    [PAN, PANY] = small ? [167, 21] : [81, 125],
    STAND = small
      ? [
          [99, 223, 53],
          [150, 184, PANY],
          [-9, 228, 157],
          [187, 226, 176],
        ]
      : [
          [21, 67, 111],
          [64, 98, PANY],
          [-9, 228, 157],
          [337, 376, 176],
        ];
  const sc = $('[data-k="scales"]'),
    T = toys(stage, {
      calm,
      floor: (t) => {
        const cx = (t.x0 + t.x + t.w / 2) / 4,
          b = (t.y0 + t.y + t.h) / 4,
          was = t.lb ?? b;
        let f = 208;
        for (const [l, r, y] of [
          ...STAND,
          ...load
            .filter((q) => q !== t && q.mode !== 'air' && q.mode !== 'held')
            .map((q) => {
              const c = (q.x0 + q.x + q.w / 2) / 4;
              return [c - q.vw / 2, c + q.vw / 2, (q.y0 + q.y + q.h) / 4 - q.vh];
            }),
        ])
          if (cx > l && cx < r && y >= was - 1 && y < f) f = y;
        t.lb = b;
        return f * 4;
      },
    }),
    load = [];
  const low = (t) => {
      t.lb = (t.y0 + t.y + t.h) / 4;
    },
    onPan = (t) => t.mode === 'rest' && Math.abs((t.x0 + t.x + t.w / 2) / 4 - PAN) < 17.5 && (t.y0 + t.y + t.h) / 4 < PANY + 2;
  let last = '';
  const kg = (g) => (g >= 1000 ? Math.floor(g / 1000) + '\u00a0kg ' : '') + (g % 1000 ? (g % 1000) + '\u00a0g' : ''),
    weigh = () => {
      const l = load.filter(onPan),
        g = l.reduce((a, t) => a + t.g, 0),
        k = l.map((t) => t.n).join(' and ');
      S.needle.to(Math.min(8, Math.round(g / 340)));
      if (k && k !== last) say('On the scales: ' + k + '. ' + kg(g).trim() + '.');
      last = k;
    };
  // whatever stood on something that is taken away falls down
  const loose = (t) => {
    for (const q of load)
      if (q !== t && q.mode === 'rest') {
        low(q);
        q.toss(0, 0);
      }
  };
  const thing = (k, vw, vh, g, n) => {
    const el = $('[data-k="' + k + '"]'),
      [x, y, w, h] = T.at(el);
    const t = T.add(el, {
      x,
      y,
      w,
      h,
      vw,
      vh,
      g,
      n,
      spin: 0,
      bounce: 0.25,
      onGrab: (q) => {
        moved();
        loose(q);
        weigh();
      },
      onDrop: (q) => {
        low(q);
      },
      onLand: (q) => {
        if (q.mode === 'rest' && Math.abs(q.x) < 4 && Math.abs(q.y) < 4) q.mode = 'home';
        weigh();
      },
      onTap: (q) => {
        if (onPan(q)) {
          q.home();
          loose(q);
          weigh();
          return;
        }
        loose(q);
        const seen = small || T.box().l < 256;
        if (seen) {
          moved();
          q.set(PAN * 4 - q.w / 2, (PANY - (small ? 14 : 42)) * 4 - q.h);
        }
        low(q);
        q.toss(0, seen ? 0 : -620);
      },
    });
    load.push(t);
    return t;
  };
  thing('parcel', 19, 16, 900, 'a small parcel');
  thing('plant', 15, 24, 1400, 'the plant');
  const mug = thing('mug', 13, 14, 300, 'the mug');
  sc.addEventListener(
    'click',
    () => {
      const l = load.filter(onPan);
      if (l.length) {
        l.forEach((t) => t.home());
        weigh();
        say('The scales are empty again.');
      } else say('Nothing on the scales. Drag something from the shelf onto them, or tap it.');
    },
    sig,
  );
  // ---- the cat
  const G = (x, y) => 5 + (y + 1) * 3 + x + 1,
    C = { sleep0: 0, sleep1: 1, ear: 2, tail: 3, yawn: 4, blink: 14, purr0: 15, purr1: 16, paw1: 17, paw2: 18, wag: 19 },
    heart = $('.ct_heart'),
    fake = $('.ct_fall'),
    catB = $('[data-k="cat"]');
  let awake = false,
    acting = false,
    since = 0,
    eyes = G(0, 0),
    strokes = 0,
    radio = false;
  const cat = (f) => S.cat.to(typeof f === 'number' ? f : C[f]),
    gaze = (x, y) => {
      eyes = G(x, y);
      if (awake && !acting) cat(eyes);
    };
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!awake || calm) return;
      const b = stage.getBoundingClientRect(),
        k = b.width / 400,
        dx = (e.clientX - b.left) / k - 151,
        dy = (e.clientY - b.top) / k - 131;
      gaze(dx < -14 ? -1 : dx > 14 ? 1 : 0, dy < -14 ? -1 : dy > 14 ? 1 : 0);
    },
    { ...sig, passive: true },
  );
  const act = async (f) => {
    if (acting) return;
    acting = true;
    since = Date.now();
    await f();
    acting = false;
    cat(awake ? eyes : 'sleep0');
    catB.setAttribute('aria-label', awake ? 'The cat, awake. Stroke it' : 'The cat, asleep. Wake it');
  };
  const wake = () =>
    act(async () => {
      cat('yawn');
      await wait(calm ? 0 : 620);
      awake = true;
    });
  const purr = () =>
    act(async () => {
      strokes++;
      if (idle) pose('fond');
      if (calm) {
        cat('purr0');
        show(heart, 1);
        await wait(1800);
      } else {
        for (let i = 0; i < 7; i++) {
          cat(i % 2 ? 'purr1' : 'purr0');
          show(heart, i < 6);
          shift(heart, i % 2, -i * 2, 9, 9);
          await wait(270);
        }
      }
      show(heart, 0);
      shift(heart, 0, 0, 9, 9);
      if (idle) pose('base');
      awake = true;
    });
  const push = () =>
    act(async () => {
      if (mug.mode !== 'home' || mug.away || here) {
        cat('wag');
        await wait(500);
        return;
      }
      mug.away = true;
      const m = $('[data-k="mug"]');
      if (!calm) {
        cat(G(1, 1));
        await wait(500);
        cat('wag');
        await wait(380);
        cat(G(1, 1));
        await wait(320);
      }
      if (mug.mode !== 'home') {
        mug.away = false;
        return;
      }
      m.style.visibility = 'hidden';
      show(fake, 1);
      const go = (x, y) => shift(fake, x, y, 18, 15);
      if (!calm) {
        cat('paw1');
        await wait(260);
        cat('paw2');
        go(1, 0);
        await wait(180);
        cat('paw1');
        await wait(300);
        cat('paw2');
        go(3, 0);
        await wait(140);
        for (const [x, y] of [
          [4, -1],
          [5, 1],
          [5, 4],
          [5, 8],
          [6, 12],
          [6, 16],
        ]) {
          go(x, y);
          await wait(45);
        }
      }
      show(fake, 0);
      go(0, 0);
      say(any(['The mug had to go, apparently.', 'One mug, one counter, one cat.', 'It fell. The cat saw nothing.']), true);
      cat('blink');
      await wait(calm ? 0 : 500);
      cat(G(-1, 0));
      mine(async () => {
        if (calm) {
          pose('mug');
          await wait(1400);
        } else {
          pose('hm');
          await wait(800);
          pose('duck1');
          await wait(110);
          pose('duck2');
          await wait(110);
          pose('gone');
          await wait(760);
          pose('duck2');
          await wait(110);
          pose('duck1');
          await wait(110);
          pose('mug');
          await wait(900);
        }
        m.style.visibility = '';
        mug.away = false;
      });
      await wait(calm ? 0 : 900);
    });
  let rub = 0,
    rx = null,
    rt = 0,
    slid = false;
  catB.addEventListener(
    'pointerdown',
    (e) => {
      slid = false;
      rx = e.clientX;
      rub = 0;
    },
    sig,
  );
  catB.addEventListener(
    'pointerleave',
    () => {
      rx = null;
      rub = 0;
    },
    sig,
  );
  catB.addEventListener(
    'pointermove',
    (e) => {
      const now = Date.now();
      if (rx === null || now - rt > 500) rub = 0;
      else rub += Math.abs(e.clientX - rx);
      rx = e.clientX;
      rt = now;
      if (rub > stage.getBoundingClientRect().width * 0.16) {
        rub = 0;
        slid = e.buttons > 0;
        purr();
      }
    },
    sig,
  );
  catB.addEventListener(
    'click',
    () => {
      if (slid) {
        slid = false;
        return;
      }
      if (!awake) wake();
      else if (strokes && strokes % 3 === 0 && !mug.away && mug.mode === 'home') {
        strokes++;
        push();
      } else purr();
    },
    sig,
  );
  let own = Date.now() + rnd(15000, 22000);
  const breathe = () =>
    later(
      () => {
        const now = Date.now();
        if (!acting) {
          if (!awake) {
            const r = Math.random();
            cat(
              radio ? (S.cat.at === 3 ? 'sleep0' : 'tail') : S.cat.at ? 'sleep0' : r < 0.1 ? 'ear' : r < 0.18 ? 'tail' : 'sleep1',
            );
            if (now > own && inView()) wake();
          } else if (now - since > 9000 && now > own && inView()) {
            own = now + rnd(45000, 70000);
            push();
          } else if (now - since > 26000) {
            awake = false;
            own = Math.max(own, now + 40000);
            act(async () => {
              cat('blink');
              await wait(500);
            });
          } else if (radio) cat(S.cat.at === 19 ? eyes : 'wag');
          else if (Math.random() < 0.22) {
            cat('blink');
            later(() => {
              if (!acting && awake) cat(eyes);
            }, 130);
          }
        }
        breathe();
      },
      radio ? 420 : awake ? 900 : S.cat.at > 1 ? 260 : 1150,
    );
  if (!calm) breathe();
  // ---- radio
  const rb = $('[data-k="radio"]'),
    notes = $('.ct_notes');
  let beat = 0;
  const hop = () => {
    if (!radio) return;
    beat++;
    shift(notes, (beat % 2) * 3, -(beat % 4) * 2, 9, 9);
    later(hop, 420);
  };
  const tune = (v) => {
    radio = v;
    rb.setAttribute('aria-pressed', v ? 'true' : 'false');
    show(notes, v);
    shift(notes, 0, 0, 9, 9);
    if (v && !calm) hop();
  };
  on('radio', () => {
    tune(!radio);
    say(radio ? 'The radio is on. You will have to imagine the tune.' : 'The radio is off.');
    if (radio) moved();
  });
  // ---- the letter slot
  const CARD = [
    'A card from Research: a map from 1926, laid over today’s.',
    'A card from Projects: this rabbit is one thread, 213 steps without a break.',
    'A card from Experience: I mentored more than 40 students at The Earth Foundation.',
    'A card from Writing: my book, From Pixels to Polygons, came out in 2023.',
  ];
  let ck = -1,
    post = false;
  const cy = (y) => shift(S.card.e, 0, y, 29, 21);
  on('slot', async () => {
    if (post) return;
    post = true;
    ck = (ck + 1) % 4;
    cy(0);
    S.card.to(ck);
    show(S.card.e, 1);
    if (!calm)
      for (const y of [4, 8, 8, 13, 17, 21]) {
        cy(y);
        await wait(90);
      }
    if (!calm)
      for (const y of [23, 26]) {
        cy(y);
        await wait(50);
      }
    cy(29);
    moved();
    say(CARD[ck]);
    if (!calm && !awake) {
      cat('ear');
    }
    post = false;
  });
  // ---- the big parcel
  const INS = [
    'The wire rabbit, on a day out from Projects.',
    'A globe, on its way back to the classroom.',
    'A red book for the Writing room.',
    'My white headphones. So that is where they went.',
  ];
  let ik = -1,
    open = false,
    fuss = false;
  const iy = (y) => shift(S.item.e, 0, y, 28, 30);
  const lid = async (v) => {
    if (fuss || v === open) return;
    fuss = true;
    if (v) {
      ik = (ik + 1) % 4;
      S.item.to(ik);
      S.big.to(1);
      if (!calm) await wait(110);
      S.big.to(2);
      show(S.item.e, 1);
      if (!calm)
        for (const y of [24, 16, 9, 3, -2]) {
          iy(y);
          await wait(60);
        }
      iy(0);
      moved();
      say(INS[ik]);
    } else {
      if (!calm)
        for (const y of [8, 18, 28]) {
          iy(y);
          await wait(60);
        }
      show(S.item.e, 0);
      S.big.to(1);
      if (!calm) await wait(110);
      S.big.to(0);
    }
    open = v;
    fuss = false;
    $('[data-k="big"]').setAttribute('aria-expanded', v ? 'true' : 'false');
  };
  on('big', () => lid(!open));
  // ---- customers
  const WHO = [
    ['ada', 1, 0, '“A parcel for my sister. The string is old, but it holds.”', '“Thank you. Give the cat my best.”'],
    ['kofi', 0, 1, '“Hello! I think you have a parcel for me.”', '“That’s the one. Thanks!”'],
    ['mira', 1, 2, '“Could this one go out today?”', '“Perfect. See you next week.”'],
    ['box', 2, 0, 'Nobody brought this parcel. It walked in by itself.', 'It only wanted to be sent somewhere sunny.'],
    ['olof', 0, 3, '“The card says you have something for me.”', '“Good. I was worried the cat had it.”'],
  ];
  let wi = Math.floor(Math.random() * 3),
    here = null,
    next = 0;
  const door = async (v) => {
    show(S.street.e, 1);
    show(S.leaf.e, 1);
    if (v)
      for (const i of [0, 1, 2]) {
        S.leaf.to(i);
        await wait(110);
      }
    else {
      for (const i of [1, 0]) {
        S.leaf.to(i);
        await wait(110);
      }
      show(S.leaf.e, 0);
      show(S.street.e, 0);
    }
  };
  const pk = S.small.e,
    py = (y) => shift(pk, 0, y, 36, 26),
    X = [24, 21, 17, 12, 7, 3],
    doorB = $('[data-k="door"]');
  const visit = async (asked) => {
    drop(next);
    const [id, gives, box, hello, bye] = WHO[wi],
      c = S[id],
      at = (f, x) => {
        c.to(f);
        shift(c.e, x, 0, 140, 158);
      };
    wi = (wi + 1) % WHO.length;
    here = id;
    doorB.setAttribute('aria-label', 'A customer is at the counter');
    S.small.to(box);
    py(0);
    if (calm) {
      at(13, 0);
      show(c.e, 1);
      if (gives === 1) {
        at(14, 0);
        show(pk, 1);
      }
      if (gives === 2) at(15, 0);
      pose('look');
      say(hello);
      await wait(6000);
      show(pk, 0);
      at(gives === 2 ? 13 : 16, 0);
      say(bye);
      await wait(5000);
      show(c.e, 0);
      pose('base');
      here = null;
      doorB.setAttribute('aria-label', 'Open the door for the next customer');
      return;
    }
    await door(1);
    at(0, X[0]);
    show(c.e, 1);
    await wait(360);
    for (let i = 1; i < 6; i++) {
      at(i, X[i]);
      await wait(210);
    }
    at(gives === 0 ? 15 : 13, 0);
    door(0);
    if (awake && !acting) gaze(1, 0);
    let done;
    mine(
      () =>
        new Promise((ok) => {
          done = ok;
        }),
    );
    while (!done) await wait(120);
    pose('look');
    say(hello, !asked);
    await wait(1900);
    if (gives === 1) {
      pose('take');
      await wait(700);
      at(14, 0);
      show(pk, 1);
      await wait(900);
      at(15, 0);
      pose('look');
      await wait(500);
      pose('duck1');
      py(6);
      await wait(110);
      pose('duck2');
      py(17);
      await wait(110);
      pose('gone');
      py(26);
      show(pk, 0);
      await wait(560);
      pose('duck2');
      await wait(110);
      pose('duck1');
      await wait(110);
      pose('look');
    } else if (gives === 0) {
      pose('duck1');
      await wait(110);
      pose('duck2');
      await wait(110);
      pose('gone');
      await wait(700);
      py(26);
      show(pk, 1);
      pose('duck2');
      py(17);
      await wait(110);
      pose('duck1');
      py(6);
      await wait(110);
      py(0);
      pose('take');
      await wait(800);
      pose('look');
      at(14, 0);
      await wait(700);
      show(pk, 0);
      at(13, 0);
      await wait(700);
    } else {
      pose('hm');
      await wait(900);
      at(14, 0);
      await wait(260);
      at(15, 0);
      pose('look');
      await wait(1500);
      at(16, 0);
      await wait(700);
      at(15, 0);
      await wait(500);
      at(14, 0);
      await wait(200);
      at(13, 0);
    }
    say(bye, !asked);
    if (gives === 1) at(16, 0);
    await wait(gives === 1 ? 1500 : 1300);
    pose('base');
    done();
    at(12, 0);
    door(1);
    await wait(240);
    for (let i = 5; i > 0; i--) {
      at(6 + i, X[i]);
      await wait(210);
    }
    at(6, X[0]);
    await wait(260);
    show(c.e, 0);
    at(0, 0);
    await door(0);
    here = null;
    doorB.setAttribute('aria-label', 'Open the door for the next customer');
    plan(rnd(26000, 44000));
  };
  const plan = (ms) => {
    if (calm) return;
    drop(next);
    next = later(() => {
      if (here) return;
      if (inView()) visit(false);
      else plan(6000);
    }, ms);
  };
  plan(rnd(9000, 13000));
  on('door', () => {
    if (here) say(here === 'box' ? 'The parcel would rather not say.' : 'One at a time, please.');
    else visit(true);
  });
  for (const k of ['research', 'projects', 'experience', 'writing']) on('to_' + k, () => self.go(k));
  // ---- put everything back
  tidy.addEventListener(
    'click',
    () => {
      load.forEach((t) => t.home());
      last = '';
      weigh();
      lid(false);
      show(S.card.e, 0);
      cy(0);
      stamped = false;
      pose(Object.keys(P)[S.me.at]);
      tune(false);
      tidy.classList.remove('ct_on');
      say('Everything is back in its place.');
      catB.focus({ preventScroll: true });
    },
    sig,
  );
  let free = null;
  const shelf = () => {
    // on a phone the scales are on the wall, so what lies on them is behind me too
    for (const t of load) t.el.style.zIndex = t.mode === 'home' || (small && t.y0 + t.y + t.h < 480) ? '' : 3;
  };
  return {
    zone: T.zone,
    wow: () => {
      if (idle) {
        pose('look');
        later(() => {
          if (idle) pose('base');
        }, 900);
      }
    },
    leave: () =>
      new Promise((ok) => {
        if (!idle) say('In a moment. One thing at a time.');
        mine(
          () =>
            new Promise((done) => {
              free = done;
              shelf();
              pose('gone');
              ok();
            }),
        );
      }),
    back() {
      for (const t of load) t.el.style.zIndex = '';
      pose('base');
      if (free) free();
      free = null;
    },
    stop() {
      for (const t of load) t.el.style.zIndex = '';
      dead = true;
      ac.abort();
      timers.forEach(clearTimeout);
      timers.clear();
      T.stop();
      note.classList.remove('ct_on');
      note.textContent = '';
      tidy.classList.remove('ct_on');
      for (const k in S) {
        S[k].to(0);
        show(S[k].e, 0);
        shift(S[k].e, 0, 0, 1, 1);
      }
      for (const e of [mark, heart, notes, fake, pad]) {
        show(e, 0);
        e.style.transform = '';
      }
      $('[data-k="mug"]').style.visibility = '';
      rb.setAttribute('aria-pressed', 'false');
      $('[data-k="big"]').setAttribute('aria-expanded', 'false');
      doorB.setAttribute('aria-label', 'Open the door for the next customer');
      catB.setAttribute('aria-label', 'The cat, asleep. Wake it');
    },
  };
};

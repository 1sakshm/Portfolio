// The building: the home page, its five rooms, and the way in and out of them.
import { Live } from './live.js';
import { withSky, skyState, skyVals } from './sky.js';
import { toys } from './toys.js';
import { lamp } from './lamp.js';
import { PHONE } from './screen.js';

export const ROOMS = ['research', 'projects', 'experience', 'writing', 'contact'];
const INK = '#23130f';
const HEADER_INK = { experience: '#2a1710' };
// where each room sits in the picture of the building, in pixels of that picture (400 x 437)
const PLACE = {
  research: [14, 68, 182, 108],
  projects: [204, 68, 182, 108],
  experience: [14, 191, 182, 108],
  writing: [204, 191, 182, 108],
  contact: [14, 314, 372, 108],
};
const PICTURE = [400, 437];
const TIME = 1080; // how long the way into a room takes, in ms
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pathOf = (room) => '/' + room;
const roomOf = (path) => (ROOMS.includes(path.replace(/^\/|\/$/g, '')) ? path.replace(/^\/|\/$/g, '') : '');

export class Building extends withSky(Live) {
  rooms = {}; // the scripts of the rooms that are open or ready
  toys = toys;
  lamp = lamp;

  constructor(at = '', loaders = {}) {
    super();
    this.loaders = loaders;
    this.state = { on: '', at, ph: at ? 'page' : 'home', hy: 0, ...skyState() };
  }

  add(name, room) {
    this.rooms[name] = room;
    this.state = { ...room.state, ...this.state };
  }

  // every {{name}} of the home page and the header; the rooms add their own
  vals() {
    const { on, at, ph, hy, nt_p: time } = this.state;
    const r = {
      hm_sk: 'nt_' + time + (time === 'night' ? ' hm_night' : '') + (at ? ' hm_in' : ''),
      hm_ink: time === 'night' && !at ? '#fff3df' : HEADER_INK[at] || INK,
      hm_hd: ph === 'page' ? 'none' : 'block',
      hm_hp: ph === 'home' ? 'relative' : 'absolute',
      hm_ht: (ph === 'home' ? 0 : -hy) + 'px',
      hm_hw: ph === 'home' ? 'auto' : this.vw || 'auto',
      hm_hr: ph === 'home' ? 'var(--sb)' : '0px',
      hm_go_home: (e) => this.follow(e, ''),
      hm_cur_home: at ? undefined : 'page',
      v_none: on ? 'hidden' : 'visible',
      off: () => this.setState({ on: '' }),
      sk_run: ph === 'home',
    };
    for (const k of ROOMS) {
      r['v_' + k] = on === k ? 'visible' : 'hidden';
      r['o_' + k] = on && on !== k ? '1' : '0';
      r['on_' + k] = () => {
        this.ready(k).catch(() => {});
        if (!this.busy) this.setState({ on: k });
      };
      r['hm_pd_' + k] = at === k ? 'block' : 'none';
      r['hm_cur_' + k] = at === k ? 'page' : undefined;
      r['hm_go_' + k] = (e) => this.follow(e, k);
    }
    skyVals.call(this, r);
    for (const k in this.rooms) this.rooms[k].vals.call(this, r);
    return r;
  }

  // ---- start
  start(root) {
    this.el = root;
    this.attach(root);
    this.paint();
    this.fit();
    this.clockOn();
    if (this.state.at) this.wake(this.state.at);
    addEventListener('popstate', () => this.catchUp());
    // a phone that is turned on its side gets the other arrangement of the room, so its things are measured again
    matchMedia(PHONE).addEventListener('change', () => {
      if (this.state.at && !this.busy) this.wake(this.state.at);
    });
  }

  q(s) {
    return this.el.querySelector(s);
  }

  // the width of the scrollbar and the height of the roof, for the styles
  fit() {
    const e = document.documentElement,
      was = e.style.overflowY,
      house = this.q('.hm_bw');
    e.style.overflowY = 'scroll';
    const bar = window.innerWidth - e.clientWidth;
    e.style.overflowY = was;
    this.el.style.setProperty('--sb', Math.max(0, Math.min(24, bar)) + 'px');
    const roof = () => house.offsetHeight && this.el.style.setProperty('--rf', house.offsetHeight + 'px');
    roof();
    new ResizeObserver(roof).observe(house);
  }

  // ---- the things in a room, while somebody is in it
  wake(name) {
    this.nap();
    const page = this.q('[data-pg="' + name + '"]'),
      room = this.rooms[name];
    if (!page || !room) return;
    this.kit = room.kit(page.querySelector('[data-stage]'), page, this.toys, reduced(), this) || null;
    if (this.kit) this.light = this.lamp(name, page.querySelector('[data-sw]'), reduced(), this, this.kit);
  }

  nap() {
    const { kit, light } = this;
    this.kit = this.light = null;
    light?.stop();
    kit?.stop?.();
  }

  // ---- addresses
  follow(e, to) {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)) return;
    e?.preventDefault();
    this.go(to);
  }

  // back and forward in the browser
  catchUp() {
    const to = roomOf(location.pathname);
    if (!this.busy && to !== this.state.at) this.go(to, false);
  }

  // fetch a room that is not in this page yet: its markup from its own address, and its script
  ready(name) {
    this.coming ||= {};
    return (this.coming[name] ||= this.fetchRoom(name).catch((err) => {
      delete this.coming[name];
      throw err;
    }));
  }

  async fetchRoom(name) {
    if (this.rooms[name] && this.q('[data-pg="' + name + '"]')) return;
    const [answer, room] = await Promise.all([fetch(pathOf(name)), this.loaders[name]()]);
    if (!answer.ok) throw Error(answer.status + ' ' + name);
    const page = new DOMParser().parseFromString(await answer.text(), 'text/html'),
      mine = document.querySelector('meta[name=version]')?.content;
    if (page.querySelector('meta[name=version]')?.content !== mine)
      throw Error('the site has changed since this page was opened');
    const article = document.importNode(page.querySelector('[data-pg="' + name + '"]'), true);
    article.style.display = 'none';
    this.add(name, room);
    this.q('main').append(article);
    this.attach(article);
    this.paint();
  }

  async go(to, push = true) {
    const from = this.state.at;
    if (this.busy) return;
    if (to === from) {
      window.scrollTo(0, 0);
      return;
    }
    this.busy = true;
    try {
      if (to) await this.ready(to);
    } catch {
      location.assign(pathOf(to)); // no luck: open it the ordinary way
      return;
    }
    history.scrollRestoration = 'manual';
    if (push) history.pushState(null, '', pathOf(to));
    document.title = (to ? this.q('[data-pg="' + to + '"]') : this.el).dataset.title;
    this.nap();
    if (reduced() || !this.el.animate) this.cut(to);
    else {
      try {
        if (from) await this.play(from, false, !to);
        if (to) await this.play(to, true, true);
      } catch (err) {
        console.error(err);
        (this.an || []).forEach((a) => a.cancel());
        this.cut(to);
      }
    }
    this.busy = false;
    this.catchUp();
  }

  // without the zoom
  cut(to) {
    if (to) this.last = to;
    this.setState({ on: '', at: to, ph: to ? 'page' : 'home', hy: 0 }, () => {
      window.scrollTo(0, 0);
      this.land(to);
      if (to) this.wake(to);
    });
  }

  // keyboards and screen readers continue from the new page
  land(to) {
    const h = to
      ? [...this.el.querySelectorAll('[data-pg="' + to + '"] h1')].find((e) => e.getClientRects().length)
      : this.q('[data-room="' + (this.last || 'research') + '"]');
    if (!h) return;
    if (to) h.tabIndex = -1;
    h.focus({ preventScroll: true });
    if (!to) this.setState({ on: '' });
  }

  // the zoom into a room (into = true) or back out of it. The room in the building and the scene of its page are drawn on the
  // same pixels, so both are moved and scaled together and one fades into the other
  async play(name, into, last) {
    const page = this.q('[data-pg="' + name + '"]'),
      scene = page.querySelector('[data-sw]'),
      house = this.q('[data-bld]'),
      home = this.q('[data-home]'),
      y = window.scrollY,
      R = PLACE[name],
      drawn = (img) => Promise.race([img.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 700))]);
    this.vw = window.innerWidth + 'px';
    let wash = null;
    if (into) {
      await drawn(scene.querySelector('img'));
      this.last = name;
      this.back = y;
      await this.set({ at: name, ph: 'in', on: '', hy: y });
      window.scrollTo(0, 0);
    } else {
      house.querySelectorAll('img').forEach((i) => (i.loading = 'eager'));
      await drawn(house.querySelector('img'));
      if (y > 0) {
        wash = page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'both' });
        await wash.finished;
      }
      await this.set({ ph: 'out', on: '', hy: 0 });
      window.scrollTo(0, 0);
      const r = this.q('[data-room="' + name + '"]').getBoundingClientRect(),
        all = home.getBoundingClientRect(),
        vh = window.innerHeight;
      let hy = this.last === name && this.back != null ? this.back : r.bottom <= vh ? 0 : r.top - 90;
      hy = Math.round(Math.max(0, Math.min(hy, all.bottom - vh)));
      this.back = null;
      this.last = name;
      if (hy) await this.set({ hy });
      this.to = hy;
    }
    const snap = (e, prop, side) => {
      e.style[prop] = '0px';
      const v = e.getBoundingClientRect()[side];
      e.style[prop] = Math.round(v) - v + 'px';
    };
    snap(scene, 'marginLeft', 'left');
    snap(scene, 'marginTop', 'top');
    snap(house, 'left', 'left');
    snap(house, 'top', 'top');
    const hr = home.getBoundingClientRect(),
      br = house.getBoundingClientRect(),
      sr = scene.getBoundingClientRect(),
      s = br.width / PICTURE[0],
      v = house.querySelector('img').getBoundingClientRect().height / PICTURE[1],
      t = sr.width / 400,
      ox = (400 - R[2]) / 2,
      oy = 60;
    const move = (mx, my, k, l) => 'translate(' + mx + 'px, ' + my + 'px) scale(' + k + ', ' + l + ')',
      still = 'translate(0px, 0px) scale(1, 1)',
      z = 0.86,
      easing = 'cubic-bezier(.5, 0, .2, 1)';
    const run = (e, frames) => e.animate(frames, { duration: TIME, fill: 'both', direction: into ? 'normal' : 'reverse' }),
      K = t / s,
      L = t / v,
      big = move(
        sr.left + (ox - R[0]) * t - hr.left - K * (br.left - hr.left),
        sr.top + (oy - R[1]) * t - hr.top - L * (br.top - hr.top),
        K,
        L,
      ),
      small = move(br.left + (R[0] - ox) * s - sr.left, br.top + (R[1] - oy) * v - sr.top, s / t, v / t);
    const early = [
        { opacity: 1, offset: 0 },
        { opacity: 0, offset: 0.18 },
        { opacity: 0, offset: 1 },
      ],
      late = [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: 0.76 },
        { opacity: 1, offset: 1 },
      ],
      an = (this.an = []);
    an.push(
      run(home, [
        { transform: still, offset: 0, easing },
        { transform: big, offset: z },
        { transform: big, offset: 1 },
      ]),
      run(scene, [
        { transform: small, offset: 0, easing },
        { transform: still, offset: z },
        { transform: still, offset: 1 },
      ]),
      run(scene, [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: 0.3 },
        { opacity: 1, offset: 0.66 },
        { opacity: 1, offset: 1 },
      ]),
    );
    this.el.querySelectorAll('[data-early]').forEach((e) => an.push(run(e, early)));
    page.querySelectorAll('[data-late]').forEach((e) => an.push(run(e, late)));
    if ((into ? y : this.to) > 40) an.push(run(this.q('[data-hd]'), late));
    if (wash) {
      an.push(page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'both' }));
      wash.cancel();
    }
    await Promise.all(an.map((a) => a.finished));
    await this.set(into ? { ph: 'page', hy: 0 } : { at: '', ph: 'home', hy: 0 });
    an.forEach((a) => a.cancel());
    this.an = [];
    window.scrollTo(0, into ? 0 : this.to);
    if (!last) return;
    this.land(into ? name : '');
    if (into) this.wake(name);
  }
}

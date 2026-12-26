// the sky over the building and the soil under it: time of day, planes, birds, animals
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const timeOfDay = (d = new Date()) => {
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= 5 && h < 8 ? 'morning' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19.5 ? 'evening' : 'night';
};
export const skyState = () => ({
  // the time of day: morning, day, evening or night
  nt_p: timeOfDay(),
  nt_was: '',
  nt_want: timeOfDay() === 'night',
  nt_man: false,
  sk_pd: 'none',
  sk_pk: false,
  sk_n: reduced() ? 1 : 0,
  sk_g: reduced() ? 1 : 0,
  sk_still: reduced(),
  sk_stop: reduced(),
  sk_say: '',
});
export const withSky = (Base) =>
  class extends Base {
    now() {
      return timeOfDay();
    }
    turn(to, keep) {
      if (!keep) {
        clearTimeout(this.ntT);
        this.ntT = 0;
      }
      const was = this.state.nt_p;
      if (to === was) return;
      const still = this.state.at || this.state.sk_still;
      this.setState({ nt_p: to, nt_was: still ? '' : was, nt_want: keep ? this.state.nt_want : to === 'night' });
    }
    flip() {
      const dark = !this.state.nt_want;
      this.setState({ nt_want: dark, nt_man: true });
      clearTimeout(this.ntT);
      this.ntT = 0;
      const p = this.state.nt_p,
        end = dark ? 'night' : 'day',
        via = dark ? 'evening' : 'morning';
      if (p === end) return;
      if (this.state.at || this.state.sk_still || p === via || (dark ? p !== 'day' : p !== 'night')) {
        this.turn(end, true);
        return;
      }
      this.turn(via, true);
      this.ntT = setTimeout(() => this.turn(end, true), 3000);
    }
    clockOn() {
      this.ntI = setInterval(() => {
        if (!this.state.nt_man && !this.busy) this.turn(this.now());
      }, 20000);
    }
    clockOff() {
      clearInterval(this.ntI);
      clearTimeout(this.ntT);
    }
    async peek() {
      if (this.busy || !this.el) return;
      this.busy = true;
      const an = [];
      try {
        await this.set({ sk_pd: 'block', sk_pk: true, sk_say: '' });
        const pk = this.q('[data-pk]'),
          home = this.q('[data-home]'),
          hd = this.q('[data-hd]'),
          pw = pk.querySelector('.sk_pw'),
          bg = pk.querySelector('.sk_pb'),
          me = this.q('[data-me]').getBoundingClientRect(),
          box = pk.getBoundingClientRect(),
          hr = home.getBoundingClientRect();
        const p = Math.max(2, Math.floor(Math.min(box.width / 120, box.height / 220)));
        pk.style.setProperty('--p', p + 'px');
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !pk.animate,
          cx = box.left + box.width / 2,
          cy = box.top + box.height / 2,
          mx = me.left + me.width / 2,
          my = me.top + me.height / 2,
          K = (84 * p) / me.width,
          D = 1300;
        const stay = (ms) =>
            new Promise((ok) => {
              this.enough = ok;
              setTimeout(ok, ms);
            }),
          run = (e, k) => {
            const a = e.animate(k, { duration: D, fill: 'both', easing: 'cubic-bezier(.45, 0, .3, 1)' });
            an.push(a);
            return a;
          };
        if (!calm) {
          const N = 24,
            H = [],
            W = [];
          for (let i = 0; i <= N; i++) {
            const e = i / N,
              f = e * e * (3 - 2 * e),
              g = Math.min(e, 0.66),
              z = Math.pow(K, g),
              h = g * g * (3 - 2 * g),
              x = mx + (cx - mx) * h,
              y = my + (cy - my) * h;
            H.push({
              offset: e,
              transform:
                'translate(' +
                (x - hr.left - (mx - hr.left) * z) +
                'px, ' +
                (y - hr.top - (my - hr.top) * z) +
                'px) scale(' +
                z +
                ')',
            });
            W.push({
              offset: e,
              transform:
                'translate(' + (mx - cx) * (1 - f) + 'px, ' + (my - cy) * (1 - f) + 'px) scale(' + Math.pow(K, e - 1) + ')',
            });
          }
          run(home, H);
          run(pw, W);
          run(pw, [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.42 },
            { opacity: 1, offset: 0.62 },
            { opacity: 1, offset: 1 },
          ]);
          run(bg, [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: 0.5 },
            { opacity: 1, offset: 0.66 },
            { opacity: 1, offset: 1 },
          ]);
          if (hd)
            run(hd, [
              { opacity: 1, offset: 0 },
              { opacity: 0, offset: 0.25 },
              { opacity: 0, offset: 1 },
            ]);
          await Promise.all(an.map((a) => a.finished));
        }
        await this.set({ sk_say: 'p3' });
        await stay(calm ? 3200 : 2500);
        await this.set({ sk_say: '' });
        if (!calm) {
          an.forEach((a) => a.reverse());
          await Promise.all(an.map((a) => a.finished));
        }
      } catch (err) {
        console.error(err);
      }
      await this.set({ sk_pd: 'none', sk_pk: false, sk_say: '' });
      an.forEach((a) => a.cancel());
      this.busy = false;
    }
  };
export function skyVals(r) {
  {
    const s = this.state,
      SKY = [
        ['wait', 3],
        ['p1'],
        ['p1', 'leg'],
        ['wait', 7],
        ['bird'],
        ['wait', 9],
        ['p3'],
        ['p3', 'leg'],
        ['wait', 8],
        ['hat'],
        ['wait', 10],
        ['p2'],
      ],
      GND = [['wait', 6], ['mole'], ['wait', 11], ['rabbit'], ['wait', 8], ['worm'], ['wait', 13], ['hedgehog']],
      SAY = {
        p1: 'Any room. They all open.',
        p2: 'Watch the lights: four dots, then two. That is HI in Morse.',
        hat: 'This bird is a hat tile. Copies of it fill any floor, and the pattern never repeats.',
        mole: 'So bright up here.',
        rabbit: '192 edges, one closed thread.',
        worm: 'I was only stretching.',
        hedgehog: 'Nobody here but a pine cone.',
        map: 'Mysore, 1926, by the Survey of India. A computer matched it to today’s map, 50.8 metres off at a typical point.',
        fossil: 'A hat tile. Copies of it fill any floor, and in 2023 it was proved that the pattern never repeats.',
      },
      own = (e) => !e || e.target === e.currentTarget;
    r.sk_hit_p3 = () => this.peek();
    r.sk_r_p3 = '';
    r.sk_pd = s.sk_pd;
    r.sk_back = () => {
      if (this.enough) this.enough();
    };
    r.sk_pm = s.sk_say === 'p3' && s.sk_still ? 'sk_pgrin' : 'sk_pwave';
    r.sk_ph = s.sk_say === 'p3' ? 'sk_hon' : '';
    for (const k of ['day', 'morning', 'evening', 'night'])
      r['nt_l_' + k] = s.nt_p === k ? (s.nt_was ? 'sk_new' : 'sk_now') : s.nt_was === k ? 'sk_was' : '';
    r.nt_done = (e) => {
      if (own(e) && this.state.nt_was) this.setState({ nt_was: '' });
    };
    r.nt_dark = s.nt_p === 'night';
    r.nt_light = !r.nt_dark;
    r.nt_on = s.nt_want ? 'true' : 'false';
    r.nt_flip = () => this.flip();
    r.nt_next = () => {
      this.setState({ nt_man: true });
      this.turn({ morning: 'day', day: 'evening', evening: 'night', night: 'morning' }[this.state.nt_p]);
    };
    const a = SKY[s.sk_n % SKY.length],
      b = GND[s.sk_g % GND.length],
      go = !!r.sk_run && !s.sk_stop && !s.sk_pk,
      first = s.sk_still && s.sk_n === 1 && s.sk_g === 1;
    r.sk_c = (go ? '' : 'sk_off ') + (first ? 'sk_first' : '');
    for (const k of ['wait', 'bird', 'hat', 'p1', 'p2', 'p3']) r['sk_d_' + k] = a[0] === k ? 'block' : 'none';
    for (const k of ['p1', 'p2', 'p3']) {
      const l = a[0] === k && a[1] === 'leg';
      r['sk_l_' + k] = l ? 'sk_leg' : '';
      r['sk_x_' + k] = l;
    }
    for (const k of ['mole', 'rabbit', 'worm', 'hedgehog']) r['sk_d_' + k] = b[0] === k ? 'block' : 'none';
    r.sk_d_gwait = b[0] === 'wait' ? 'block' : 'none';
    r.sk_wt = (a[0] === 'wait' ? a[1] + (s.sk_n === 0 || s.sk_n % SKY.length ? 0 : 6) : 9) + 's';
    r.sk_gwt = (b[0] === 'wait' ? b[1] + (s.sk_g === 0 || s.sk_g % GND.length ? 0 : 5) : 9) + 's';
    for (const k of Object.keys(SAY)) {
      const on = s.sk_say === k;
      r['sk_s_' + k] = on ? 'block' : 'none';
      r['sk_r_' + k] = !on
        ? ''
        : k in { mole: 1, worm: 1, rabbit: 1, hedgehog: 1 }
          ? go
            ? 'sk_pose' + (k === 'rabbit' ? ' sk_nod' : '')
            : 'sk_pose'
          : go
            ? 'sk_nod'
            : '';
      r['sk_o_' + k] = on ? 'sk_open' : '';
      r['sk_hit_' + k] = () => this.setState({ sk_say: k });
    }
    r.sk_msg = s.sk_say === 'p3' ? 'Saksham waves and says: Hi!' : SAY[s.sk_say] || '';
    r.sk_next = (e) => {
      if (own(e))
        this.setState({
          sk_n: this.state.sk_n + 1,
          sk_say: ['p1', 'p2', 'p3', 'hat'].includes(this.state.sk_say) ? '' : this.state.sk_say,
        });
    };
    r.sk_turn = (e) => {
      if (own(e)) this.setState({ sk_g: this.state.sk_g + 1 });
    };
    r.sk_hush = (e) => {
      if (own(e)) this.setState({ sk_say: '' });
    };
    r.sk_toggle = () => this.setState({ sk_stop: !this.state.sk_stop });
    r.sk_pl = s.sk_stop ? 'Play' : 'Pause';
    r.sk_pn = r.sk_pl + ' the moving sky and animals';
  }
}

import { useEffect, useRef } from 'react';
import { PORTRAIT, PORTRAIT_COLS as COLS, PORTRAIT_ROWS as ROWS } from '../portrait';
import { blinkMorse, findEgg, toast } from '../eggs';

const CW = 8;
const CH = 10;

/** Portrait drawn from 0s and 1s. Decodes from noise on load, scrambles under the pointer, blinks Morse. */
export function BinaryPortrait() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = COLS * CW * dpr;
    canvas.height = ROWS * CH * dpr;
    ctx.scale(dpr, dpr);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = COLS * ROWS;
    const level = new Uint8Array(n);
    const bit = new Uint8Array(n);
    const revealAt = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      level[i] = PORTRAIT.charCodeAt(i) - 48;
      bit[i] = Math.random() < 0.5 ? 0 : 1;
      const y = Math.floor(i / COLS);
      revealAt[i] = reduced ? 0 : 250 + (y / ROWS) * 1300 + Math.random() * 700;
    }

    let colors = { hi: '#ece8dc', glow: '108,192,240' };
    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      colors = {
        hi: s.getPropertyValue('--text').trim() || colors.hi,
        glow: s.getPropertyValue('--portrait-rgb').trim() || colors.glow,
      };
    };
    readColors();

    let pointer: { x: number; y: number } | null = null;
    let flash = 0; // extra brightness while blinking Morse
    let start = 0;
    let last = 0;
    let visible = true;
    let raf = 0;
    let timers: number[] = [];

    const revealEnd = reduced ? 0 : 2400;
    const lit: number[] = []; // indices of non-empty cells, for cheap random flips
    for (let i = 0; i < n; i++) if (level[i]) lit.push(i);
    let hot = new Set<number>(); // cells near the pointer on the previous tick
    let lastFlash = 0;
    let settled = false; // true once a complete, fully decoded frame is on the canvas

    const drawCell = (i: number, revealed: boolean) => {
      const x = i % COLS;
      const y = (i - x) / COLS;
      let lv = level[i];
      if (!revealed) {
        // undecoded noise, everywhere, until the scan line passes
        if (Math.random() < 0.82) return;
        lv = 2;
        bit[i] ^= 1;
      } else if (lv === 0) return;
      let near = 0;
      if (pointer) {
        const d = Math.hypot(x - pointer.x, (y - pointer.y) * (CH / CW));
        if (d < 9) {
          near = 1 - d / 9;
          if (Math.random() < near * 0.6) bit[i] ^= 1;
        }
      }
      const tone = Math.min(1, Math.pow(lv / 9, 1.7) + near * 0.35 + flash * 0.3);
      ctx.fillStyle = `rgba(${colors.glow},${(tone * 0.4).toFixed(3)})`;
      ctx.fillRect(x * CW, y * CH, CW - 1.5, CH - 1.5);
      ctx.globalAlpha = 0.2 + tone * 0.8;
      ctx.fillStyle = colors.hi;
      ctx.fillText(bit[i] ? '1' : '0', x * CW + 0.5, y * CH);
      ctx.globalAlpha = 1;
    };

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || t - last < 70) return;
      last = t;
      if (!start) start = t;
      const elapsed = t - start;
      ctx.font = `600 ${CH}px "Martian Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'top';

      // Full repaint only while decoding or blinking Morse. Afterwards just the
      // handful of cells that changed are repainted, which keeps scrolling smooth.
      if (!settled || flash !== lastFlash) {
        lastFlash = flash;
        ctx.clearRect(0, 0, COLS * CW, ROWS * CH);
        for (let i = 0; i < n; i++) drawCell(i, elapsed >= revealAt[i]);
        settled = elapsed > revealEnd;
        return;
      }
      const dirty = new Set<number>(hot);
      hot = new Set();
      if (pointer) {
        const px = Math.round(pointer.x);
        const py = Math.round(pointer.y);
        for (let y = Math.max(0, py - 8); y <= Math.min(ROWS - 1, py + 8); y++)
          for (let x = Math.max(0, px - 9); x <= Math.min(COLS - 1, px + 9); x++) {
            const i = y * COLS + x;
            if (level[i]) hot.add(i), dirty.add(i);
          }
      } else if (!reduced) {
        for (let k = 0; k < 40; k++) {
          const i = lit[(Math.random() * lit.length) | 0];
          bit[i] ^= 1;
          dirty.add(i);
        }
      }
      dirty.forEach((i) => {
        ctx.clearRect((i % COLS) * CW, Math.floor(i / COLS) * CH, CW, CH);
        drawCell(i, true);
      });
    };
    raf = requestAnimationFrame(draw);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const toCell = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: ((e.clientX - r.left) / r.width) * COLS, y: ((e.clientY - r.top) / r.height) * ROWS };
    };
    const leave = () => (pointer = null);

    const onMorse = (e: Event) => {
      const code = (e as CustomEvent<string>).detail;
      timers.forEach(clearTimeout);
      timers = [];
      const unit = 110;
      let at = 0;
      for (const ch of code) {
        if (ch === '.' || ch === '-') {
          const len = ch === '.' ? unit : unit * 3;
          timers.push(window.setTimeout(() => (flash = 1), at), window.setTimeout(() => (flash = 0), at + len));
          at += len + unit;
        } else at += ch === '/' ? unit * 2 : unit * 2;
      }
    };

    const click = () => {
      blinkMorse('hi');
      toast('.... ..  — that was "hi" in Morse');
      findEgg('portrait');
    };

    canvas.addEventListener('pointermove', toCell);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('click', click);
    window.addEventListener('portrait:morse', onMorse);
    const onTheme = () => {
      readColors();
      settled = false;
    };
    window.addEventListener('theme:change', onTheme);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      timers.forEach(clearTimeout);
      canvas.removeEventListener('pointermove', toCell);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('click', click);
      window.removeEventListener('portrait:morse', onMorse);
      window.removeEventListener('theme:change', onTheme);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="portrait"
      role="img"
      aria-label="Portrait of Saksham Sharma drawn with the digits 0 and 1"
    />
  );
}

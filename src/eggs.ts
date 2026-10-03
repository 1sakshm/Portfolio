// Easter-egg helpers: discovery tracking, bit rain, Morse, colour-vision simulation.

export const TERMINAL_EGGS = ['konami', 'matrix', 'sudo', 'rm', 'morse', 'hat', 'cvd', 'vim', 'portrait', 'coffee'] as const;
export const PAGE_EGGS = ['name', 'tagline', 'phi', 'timeline', 'idle', 'hire', 'ripple', 'away', 'copy', 'end'] as const;
export const EGGS = [...TERMINAL_EGGS, ...PAGE_EGGS] as const;
export type Egg = (typeof EGGS)[number];
const KEY = 'saksham.eggs';

export function foundEggs(): Egg[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function findEgg(egg: Egg): void {
  const found = new Set(foundEggs());
  if (found.has(egg)) return;
  found.add(egg);
  try {
    localStorage.setItem(KEY, JSON.stringify([...found]));
  } catch {
    /* storage unavailable: eggs just won't persist */
  }
  window.dispatchEvent(new CustomEvent('eggs:change'));
}

export function toast(text: string): void {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3100);
}

const MORSE: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---',
  k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-',
  u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
};

export function toMorse(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((w) => [...w].map((c) => MORSE[c] ?? '').filter(Boolean).join(' '))
    .filter(Boolean)
    .join(' / ');
}

/** Ask the hero portrait to blink a message in Morse, the way MorsEye reads it. */
export function blinkMorse(text: string): void {
  window.dispatchEvent(new CustomEvent('portrait:morse', { detail: toMorse(text) }));
}

export function bitRain(seconds = 7): void {
  if (document.getElementById('bitRain')) return;
  const c = document.createElement('canvas');
  c.id = 'bitRain';
  c.className = 'bit-rain';
  document.body.appendChild(c);
  const ctx = c.getContext('2d')!;
  const size = 16;
  c.width = innerWidth;
  c.height = innerHeight;
  const drops = Array.from({ length: Math.ceil(c.width / size) }, () => Math.random() * -40);
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f0a63a';
  const end = performance.now() + seconds * 1000;
  let last = 0;
  const tick = (t: number) => {
    if (t > end) {
      c.classList.add('out');
      setTimeout(() => c.remove(), 600);
      return;
    }
    requestAnimationFrame(tick);
    if (t - last < 50) return;
    last = t;
    ctx.fillStyle = 'rgba(10, 11, 26, 0.16)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = `${size}px "Martian Mono", monospace`;
    ctx.fillStyle = accent;
    drops.forEach((y, i) => {
      ctx.fillText(Math.random() < 0.5 ? '0' : '1', i * size, y * size);
      drops[i] = y * size > c.height && Math.random() > 0.97 ? 0 : y + 1;
    });
  };
  requestAnimationFrame(tick);
}

export const CVD_MODES = ['protanopia', 'deuteranopia', 'tritanopia'] as const;

/** Simulate a colour vision deficiency across the whole page ('off' clears it). */
export function setCvd(mode: string): boolean {
  const root = document.documentElement;
  if (mode === 'off') {
    root.style.filter = '';
    return true;
  }
  if (!(CVD_MODES as readonly string[]).includes(mode)) return false;
  root.style.filter = `url(#cvd-${mode})`;
  return true;
}

export const THEMES = ['night', 'phosphor', 'crt'] as const;

export function setTheme(theme: string): boolean {
  if (!(THEMES as readonly string[]).includes(theme)) return false;
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new CustomEvent('theme:change'));
  return true;
}

export function onKonami(run: () => void): () => void {
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let pos = 0;
  const handler = (e: KeyboardEvent) => {
    pos = e.key === seq[pos] ? pos + 1 : e.key === seq[0] ? 1 : 0;
    if (pos === seq.length) {
      pos = 0;
      run();
    }
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}

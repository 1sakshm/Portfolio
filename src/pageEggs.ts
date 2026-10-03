// The ten secrets that live on the page itself (no terminal needed).
import { findEgg, toast } from './eggs';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && /INPUT|TEXTAREA/.test(t.tagName);

/** A ring of 0s and 1s flying out from a point. */
export function burst(x: number, y: number, count = 18): void {
  if (reduced()) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'bit';
    el.textContent = Math.random() < 0.5 ? '0' : '1';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 70 + Math.random() * 110;
    el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(0.4)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)' },
    ).onfinish = () => el.remove();
  }
}

/** Scramble an element's text into bits, then resolve it back. */
function scramble(el: HTMLElement): void {
  if (el.dataset.busy) return;
  el.dataset.busy = '1';
  const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE) as Text | undefined;
  if (!node) return;
  const text = node.data;
  let frame = 0;
  const total = 26;
  const timer = window.setInterval(() => {
    frame++;
    const solved = Math.floor((frame / total) * text.length);
    node.data = [...text]
      .map((c, i) => (c === ' ' || i < solved ? c : Math.random() < 0.5 ? '0' : '1'))
      .join('');
    if (frame >= total) {
      clearInterval(timer);
      node.data = text;
      delete el.dataset.busy;
    }
  }, 45);
}

/** Golden spiral drawn across the screen. */
function goldenSpiral(): void {
  if (document.getElementById('spiral')) return;
  const c = document.createElement('canvas');
  c.id = 'spiral';
  c.className = 'bit-rain';
  c.width = innerWidth;
  c.height = innerHeight;
  document.body.appendChild(c);
  const ctx = c.getContext('2d')!;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const b = Math.log(1.618033988749895) / (Math.PI / 2);
  const maxTheta = Math.PI * 7;
  const scale = (Math.min(c.width, c.height) * 0.48) / Math.exp(b * maxTheta);
  const start = performance.now();
  const draw = (t: number) => {
    const p = Math.min(1, (t - start) / 2600);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let th = 0; th <= maxTheta * p; th += 0.03) {
      const r = scale * Math.exp(b * th);
      ctx.lineTo(c.width / 2 + r * Math.cos(th), c.height / 2 + r * Math.sin(th));
    }
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = '14px "Martian Mono", monospace';
    ctx.fillText('φ = 1.6180339887…', c.width / 2 + 14, c.height / 2 - 14);
    if (p < 1) requestAnimationFrame(draw);
    else {
      setTimeout(() => c.classList.add('out'), 1800);
      setTimeout(() => c.remove(), 2500);
    }
  };
  requestAnimationFrame(draw);
}

export function initPageEggs(): () => void {
  const ac = new AbortController();
  const on = <K extends keyof DocumentEventMap>(
    target: Document | Window | Element,
    type: K | string,
    fn: (e: any) => void,
    opts: AddEventListenerOptions = {},
  ) => target.addEventListener(type, fn as EventListener, { signal: ac.signal, ...opts });

  // 1. name: click the big name
  on(document, 'click', (e: MouseEvent) => {
    const h1 = (e.target as HTMLElement).closest('h1');
    if (h1) {
      scramble(h1);
      findEgg('name');
    }
  });

  // 2. statement: triple-click the tagline
  on(document, 'click', (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.statement');
    if (!el || e.detail < 3 || el.dataset.busy) return;
    const original = el.textContent!;
    el.dataset.busy = '1';
    el.textContent = 'I also hide things in websites for people like you.';
    getSelection()?.removeAllRanges();
    findEgg('tagline');
    setTimeout(() => {
      el.textContent = original;
      delete el.dataset.busy;
    }, 4000);
  });

  // 3. phi: the small φ in the footer
  on(document, 'click', (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('.phi')) {
      goldenSpiral();
      findEgg('phi');
    }
  });

  // 4. timeline: light up all three experience markers
  on(document, 'click', (e: MouseEvent) => {
    const node = (e.target as HTMLElement).closest('.node');
    if (!node) return;
    node.classList.add('lit');
    burst(e.clientX, e.clientY, 8);
    const all = document.querySelectorAll('.node');
    if (document.querySelectorAll('.node.lit').length === all.length) {
      findEgg('timeline');
      setTimeout(() => all.forEach((n) => n.classList.remove('lit')), 2500);
    }
  });

  // 5. idle: 40 seconds without input starts a bouncing-logo screensaver
  let idleTimer = 0;
  let saver: HTMLElement | null = null;
  let saverRaf = 0;
  const stopSaver = () => {
    cancelAnimationFrame(saverRaf);
    saver?.remove();
    saver = null;
  };
  const startSaver = () => {
    if (saver || document.hidden) return;
    saver = document.createElement('div');
    saver.className = 'saver';
    saver.innerHTML = '<span>~/saksham</span>';
    document.body.appendChild(saver);
    const logo = saver.firstElementChild as HTMLElement;
    let x = 80, y = 80, dx = 2.2, dy = 1.7;
    const step = () => {
      const w = innerWidth - logo.offsetWidth;
      const h = innerHeight - logo.offsetHeight;
      x += dx;
      y += dy;
      if (x <= 0 || x >= w) { dx = -dx; logo.classList.toggle('alt'); }
      if (y <= 0 || y >= h) { dy = -dy; logo.classList.toggle('alt'); }
      logo.style.transform = `translate(${Math.max(0, Math.min(w, x))}px, ${Math.max(0, Math.min(h, y))}px)`;
      saverRaf = requestAnimationFrame(step);
    };
    step();
    findEgg('idle');
  };
  const resetIdle = () => {
    stopSaver();
    clearTimeout(idleTimer);
    if (!reduced()) idleTimer = window.setTimeout(startSaver, 40000);
  };
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((t) =>
    on(window, t, resetIdle, { passive: true }),
  );
  resetIdle();

  // 6. hire: type the word "hire" anywhere on the page
  let typed = '';
  on(window, 'keydown', (e: KeyboardEvent) => {
    if (isTyping(e.target) || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'hire') {
      typed = '';
      burst(innerWidth / 2, innerHeight / 2, 40);
      toast('Good instinct. Taking you to the contact section.');
      findEgg('hire');
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // 7. ripple: double-click any empty part of the page
  on(document, 'dblclick', (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    // only empty space counts: the target must be a layout container, not text or a control
    if (!/^(HTML|BODY|MAIN|SECTION|HEADER|FOOTER|NAV|UL|OL|DL|DIV)$/.test(t.tagName) || t.closest('.terminal')) return;
    getSelection()?.removeAllRanges();
    burst(e.clientX, e.clientY, 22);
    findEgg('ripple');
  });

  // 8. away: leave the tab and come back
  const title = document.title;
  on(document, 'visibilitychange', () => {
    if (document.hidden) document.title = 'come back, the bits miss you';
    else if (document.title !== title) {
      document.title = title;
      toast('Welcome back. The bits missed you.');
      findEgg('away');
    }
  });

  // 9. copy: copy anything from the page
  on(document, 'copy', () => {
    toast('Copied. Imitation is the sincerest form of flattery.');
    findEgg('copy');
  });

  // 10. end: keep scrolling after you hit the bottom
  let pushes = 0;
  const push = () => {
    if (innerHeight + scrollY < document.documentElement.scrollHeight - 2) return void (pushes = 0);
    if (++pushes < 4 || document.querySelector('.the-end')) return;
    const el = document.createElement('p');
    el.className = 'the-end';
    el.textContent = 'EOF. There is nothing below this. Go build something.';
    document.querySelector('.footer')?.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    findEgg('end');
  };
  on(window, 'wheel', (e: WheelEvent) => e.deltaY > 0 && push(), { passive: true });
  on(window, 'keydown', (e: KeyboardEvent) => ['ArrowDown', 'PageDown', 'End'].includes(e.key) && !isTyping(e.target) && push());
  let touchY = 0;
  on(window, 'touchstart', (e: TouchEvent) => (touchY = e.touches[0].clientY), { passive: true });
  on(window, 'touchend', (e: TouchEvent) => touchY - e.changedTouches[0].clientY > 40 && push(), { passive: true });

  return () => {
    ac.abort();
    clearTimeout(idleTimer);
    stopSaver();
    document.title = title;
  };
}

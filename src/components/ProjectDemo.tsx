import { useEffect, useRef, useState } from 'react';

// Tiny looping terminal animations, one per project. Each takes a tick count and returns a text frame.
const bar = (n: number, of: number, on = '▓', off = '░') => on.repeat(n) + off.repeat(Math.max(0, of - n));

const DEMOS: Record<string, (t: number) => string> = {
  // a face glancing at and away from the camera, classified on each frame
  fewgaze(t) {
    const at = Math.floor(t / 6) % 2 === 0;
    const eyes = at ? '(◉ ◉)' : '(◔ ◔)';
    return ` ${eyes}  ${at ? '→ camera' : '→ away  '}\n eye contact? ${at ? 'yes' : 'no '}\n 9 geometry features\n AUROC 0.81, unseen people`;
  },
  // features matched between the old sheet and the modern map
  mapalign(t) {
    const i = t % 24;
    const n = Math.min(6, Math.floor(i / 2));
    const dots = '·'.repeat(n) + ' '.repeat(6 - n);
    return ` 1926 ┌──────┐  osm ┌──────┐\n      │${dots}│ ───► │${dots}│\n      └──────┘      └──────┘\n ${n < 6 ? 'matching features...' : 'LoFTR median err 53.9 m'}`;
  },
  // a memory game clearing pair by pair
  utopia(t) {
    const sym = ['◆', '●', '▲', '■', '★', '♥'];
    const step = Math.floor(t / 4) % 9;
    const matched = Math.min(step, 6);
    const peek = step < 6 && t % 4 >= 2 ? step : -1;
    const card = (pair: number) => (pair < matched || pair === peek ? `[${sym[pair]}]` : '[?]');
    const top = sym.map((_, j) => card(j)).join('');
    const bottom = sym.map((_, j) => card((j + 4) % 6)).join('');
    return ` memory        ${matched}/6 pairs\n ${top}\n ${bottom}\n ${matched === 6 ? 'cleared! next game >' : 'find the matching pair'}`;
  },
  // an eye blinking out Morse, decoded live
  morseye(t) {
    const word = 'HELLO';
    const codes = ['....', '.', '.-..', '.-..', '---'];
    const flat = codes.join(' ');
    const i = t % (flat.length + 8);
    const sent = flat.slice(0, i);
    const letters = sent.split(' ').length - (sent.endsWith(' ') || i >= flat.length ? 0 : 1);
    const blinking = i < flat.length && flat[i] !== ' ' && t % 2 === 0;
    const eye = blinking ? '( ─ )' : '( ● )';
    return `   ${eye}   ${eye}\n blink > ${sent}\n text  > ${word.slice(0, i >= flat.length ? 5 : Math.max(0, letters))}${i >= flat.length ? '' : '▌'}\n ${i >= flat.length ? 'decoded without a keyboard' : 'reading eye blinks...'}`;
  },
  // a transaction fanning out into linked accounts, risk rising
  graphsentinel(t) {
    const i = t % 22;
    const rows = [' txn#4821 ─┬─ acct A ─ dev 7', '           ├─ acct B ─ ip x2', '           └─ acct C ─ case!'];
    const shown = rows.map((r, k) => (i > k * 3 ? r.slice(0, 11 + Math.max(0, (i - k * 3) * 3)) : k ? '' : ' txn#4821'));
    const risk = Math.min(6, Math.floor(i / 3));
    return `${shown.join('\n')}\n risk ${bar(risk, 6)} ${(risk * 0.14).toFixed(2)}${risk === 6 ? ' flag' : ''}`;
  },
  // an image turning into an audio waveform and back
  securepixel(t) {
    const px = '█▓▒░▓█▒░█▓▒░▓█▒░';
    const wave = '▁▃▅▇▅▃▁▂▄▆█▆▄▂▁▃';
    const i = t % 44;
    const enc = Math.min(16, i);
    const dec = Math.max(0, Math.min(16, i - 22));
    return ` image ${px}\n wav   ${wave.slice(0, enc)}\n image ${px.slice(0, dec)}\n ${dec === 16 ? 'restored, lossless ✓' : i > 16 ? 'decrypting...' : 'encrypting to audio...'}`;
  },
  // a network training: activations flicker, loss falls
  nntui(t) {
    const i = t % 40;
    const act = (k: number) => (Math.sin(t * 0.9 + k * 1.7) > 0.2 ? '(●)' : Math.sin(t * 0.9 + k * 1.7) > -0.4 ? '(o)' : '(·)');
    const loss = (0.69 * Math.exp(-i / 8)).toFixed(3);
    return ` ${act(0)}─┬─${act(2)}─┬─${act(5)}\n ${act(1)}─┼─${act(3)}─┤   epoch ${String(i * 5).padStart(3)}\n      └─${act(4)}─┘   loss ${loss}\n ${bar(Math.min(12, Math.floor(i / 3)), 12, '█', '·')}`;
  },
  // a suggestion being typed in the user's own style
  codemuse(t) {
    const code = 'return sum(i.price for i in items)';
    const i = t % (code.length + 14);
    const typed = code.slice(0, Math.min(code.length, i * 2));
    const done = i * 2 >= code.length;
    return ` def cart_total(items):\n   ${typed.slice(0, 24)}${!done && typed.length <= 24 ? '▌' : ''}\n   ${typed.slice(24)}${!done && typed.length > 24 ? '▌' : ''}\n ${done ? '✓ matches your snake_case' : '# learning your style...'}`;
  },
};

export function ProjectDemo({ id }: { id: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const [tick, setTick] = useState(12);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setTick((n) => n + 1), 240);
    });
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);
  const demo = DEMOS[id];
  if (!demo) return null;
  return (
    <pre ref={ref} className="demo" aria-hidden>
      {demo(tick)}
    </pre>
  );
}

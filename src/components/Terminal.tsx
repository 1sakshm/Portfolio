import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EDUCATION, EXPERIENCE, HONORS, PROFILE, PROJECTS, PUBLICATIONS, SECTIONS, SKILLS } from '../data';
import { bitRain, blinkMorse, CVD_MODES, EGGS, PAGE_EGGS, TERMINAL_EGGS, findEgg, foundEggs, setCvd, setTheme, THEMES, toMorse } from '../eggs';

type Rect = { x: number; y: number; w: number; h: number };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const defaultRect = (): Rect => {
  const w = Math.min(880, innerWidth);
  const h = Math.min(440, Math.round(innerHeight * 0.62));
  return { x: (innerWidth - w) / 2, y: innerHeight - h - 16, w, h };
};

type Line = { id: number; node: ReactNode; cls?: string };
let nextId = 0;

const COMMANDS: [string, string][] = [
  ['help', 'list commands'],
  ['about', 'who I am'],
  ['projects', 'what I have built'],
  ['open <name>', 'open a project, e.g. open morseye'],
  ['experience', 'where I have worked'],
  ['research', 'papers and the book'],
  ['honors', 'awards'],
  ['skills', 'languages and tools'],
  ['contact', 'email and profiles'],
  ['resume', 'download the PDF'],
  ['theme <name>', THEMES.join(' | ')],
  ['secrets', 'how many easter eggs you have found'],
  ['clear', 'clear the screen'],
  ['exit', 'close the terminal'],
];
const NAMES = [
  ...COMMANDS.map(([c]) => c.split(' ')[0]),
  'whoami', 'ls', 'cat', 'neofetch', 'matrix', 'morse', 'hat', 'phi', 'cvd', 'vim', 'sudo', 'coffee', 'echo', 'date', 'history', 'goto',
];

const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

export function Terminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [lines, setLines] = useState<Line[]>([
    { id: nextId++, node: 'Type "help" to see what this can do. Tab completes, ↑ recalls.', cls: 'dim' },
  ]);
  const [value, setValue] = useState('');
  const [vim, setVim] = useState(false);
  const [rect, setRect] = useState<Rect | null>(null);
  const [mode, setMode] = useState<'normal' | 'max' | 'min'>('normal');
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setRect((r) => r ?? defaultRect());
    setMode((m) => (m === 'min' ? 'normal' : m));
    const t = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => {
    body.current?.scrollTo(0, body.current.scrollHeight);
  }, [lines]);

  const print = (node: ReactNode, cls?: string) => setLines((l) => [...l, { id: nextId++, node, cls }]);

  const run = (raw: string) => {
    const text = raw.trim();
    print(
      <>
        <span className="prompt">{vim ? ':' : 'saksham@bits:~$'}</span> {raw}
      </>,
    );
    if (!text) return;
    history.current.unshift(text);
    cursor.current = -1;

    if (vim) {
      if ([':q', ':q!', ':wq', 'q', 'q!', 'wq', ':x'].includes(text)) {
        setVim(false);
        print('You escaped vim. Most people never do.', 'ok');
        findEgg('vim');
      } else print('E492: Not an editor command. (hint: :q!)', 'err');
      return;
    }

    const [cmd, ...rest] = text.replace(/^\//, '').split(/\s+/);
    const arg = rest.join(' ');
    const section = SECTIONS.find((s) => s.cmd === text);
    if (section) {
      goTo(section.id);
      return print(`Scrolled to ${section.label.toLowerCase()}.`, 'dim');
    }

    switch (cmd.toLowerCase()) {
      case 'help':
        return print(
          <div className="t-grid">
            {COMMANDS.map(([c, d]) => (
              <div key={c}>
                <b>{c}</b>
                <span>{d}</span>
              </div>
            ))}
            <div>
              <b>…</b>
              <span>and {TERMINAL_EGGS.length} things that are not listed here</span>
            </div>
          </div>,
        );
      case 'about':
      case 'whoami':
        goTo('about');
        return print(
          <>
            {PROFILE.name}. {PROFILE.intro}
            <br />
            {EDUCATION.degree}, {EDUCATION.school} ({EDUCATION.when}).
          </>,
        );
      case 'projects':
      case 'work':
        goTo('projects');
        return print(
          <div className="t-grid">
            {PROJECTS.map((p) => (
              <div key={p.id}>
                <b>{p.id}</b>
                <span>
                  {p.name}: {p.kind.toLowerCase()}
                </span>
              </div>
            ))}
          </div>,
        );
      case 'open': {
        const p = PROJECTS.find((x) => x.id === arg.toLowerCase() || x.name.toLowerCase() === arg.toLowerCase());
        if (!p) return print(`No project called "${arg}". Run "projects" for the list.`, 'err');
        window.open(p.live ?? p.code, '_blank', 'noopener');
        return print(`Opening ${p.name}…`, 'ok');
      }
      case 'experience':
        goTo('experience');
        return print(
          <div className="t-grid">
            {EXPERIENCE.map((e) => (
              <div key={e.org}>
                <b>{e.when}</b>
                <span>
                  {e.role}, {e.org}
                </span>
              </div>
            ))}
          </div>,
        );
      case 'research':
      case 'publications':
        goTo('research');
        return print(
          <>
            {PUBLICATIONS.map((p) => (
              <div key={p.title}>
                <A href={p.url}>{p.title}</A> <span className="dim">({p.when})</span>
              </div>
            ))}
          </>,
        );
      case 'honors':
      case 'awards':
        goTo('honors');
        return print(
          <div className="t-grid">
            {HONORS.map((h) => (
              <div key={h.text}>
                <b>{h.when}</b>
                <span>{h.text}</span>
              </div>
            ))}
          </div>,
        );
      case 'skills':
        return print(
          <div className="t-grid">
            {SKILLS.map((s) => (
              <div key={s.group}>
                <b>{s.group}</b>
                <span>{s.items.join(', ')}</span>
              </div>
            ))}
          </div>,
        );
      case 'contact':
      case 'email':
      case 'social':
        goTo('contact');
        return print(
          <>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <br />
            <A href={PROFILE.linkedin}>linkedin.com/in/sakshm</A> · <A href={PROFILE.github}>github.com/1sakshm</A>
          </>,
        );
      case 'resume':
      case 'cv':
        window.open(PROFILE.resume, '_blank');
        return print('Opening the résumé PDF…', 'ok');
      case 'goto':
        if (document.getElementById(arg)) return goTo(arg);
        return print(`No section "${arg}". Try: ${SECTIONS.map((s) => s.id).join(', ')}`, 'err');
      case 'theme':
        if (setTheme(arg)) return print(`Theme set to ${arg}.`, 'ok');
        return print(`Usage: theme ${THEMES.join(' | ')}`, 'err');
      case 'clear':
      case 'cls':
        return setLines([]);
      case 'exit':
      case 'quit':
        return onClose();
      case 'history':
        return print(<pre>{[...history.current].reverse().join('\n')}</pre>);
      case 'echo':
        return print(arg);
      case 'date':
        return print(new Date().toString());
      case 'ls':
        return print('about.md  projects/  publications/  experience.log  honors.txt  contact.sh  .secrets');
      case 'cat':
        if (arg === '.secrets') return print('Nice try. Run "secrets" instead.', 'dim');
        if (/about/.test(arg)) return run('about');
        if (/honors/.test(arg)) return run('honors');
        if (/experience/.test(arg)) return run('experience');
        return print(`cat: ${arg || '(nothing)'}: No such file`, 'err');
      case 'neofetch':
        return print(
          <pre>{`  01101  saksham@bits
 1100110 ------------
 0110011 os      BITS Pilani, CS '29
  10101  shell   python, c#, c++, ts
 0011010 focus   vision, HCI, accessibility
01100110 papers  2 (+1 book)
         uptime  since 2022`}</pre>,
        );
      case 'secrets': {
        const found = foundEggs();
        return print(
          <>
            {found.length}/{EGGS.length} found{found.length ? `: ${found.join(', ')}` : ''}.
            <br />
            <span className="dim">
              In here ({TERMINAL_EGGS.length}): an old cheat code, a film from 1999, root access, my portrait, a
              13-sided tile, three ways of seeing colour, an editor nobody can quit, deleting everything, dots and
              dashes, caffeine.
              <br />
              On the page ({PAGE_EGGS.length}): my name, my tagline, a Greek letter, three squares, doing nothing,
              a four-letter word recruiters like, empty space, leaving, borrowing, going too far.
            </span>
          </>,
        );
      }
      // --- easter eggs ---
      case 'matrix':
        bitRain();
        findEgg('matrix');
        return print('Wake up, Saksham…', 'ok');
      case 'sudo':
        findEgg('sudo');
        return print('saksham is not in the sudoers file. This incident will be reported to his mother.', 'err');
      case 'rm':
        if (!/-\w*r/.test(arg)) return print('rm: missing operand', 'err');
        findEgg('rm');
        document.body.classList.add('wiped');
        print('Deleting portfolio…', 'err');
        setTimeout(() => {
          document.body.classList.remove('wiped');
          print('Restored from backup. I keep backups.', 'ok');
        }, 2600);
        return;
      case 'morse': {
        if (!arg) return print('Usage: morse <text>. Watch the portrait.', 'err');
        blinkMorse(arg);
        findEgg('morse');
        goTo('top');
        return print(toMorse(arg), 'ok');
      }
      case 'hat':
        findEgg('hat');
        return print(
          <>
            <pre>{`   __/\\__
  /      \\__      13 sides, one shape,
  \\         \\     never repeats.
  /__     __/
     \\___/`}</pre>
            The Hat is a single tile that covers the plane but never periodically.{' '}
            <A href={PUBLICATIONS.find((p) => p.title.includes('Hat Tile'))!.url}>My note on it uses φ.</A>
          </>,
        );
      case 'phi':
        return print('φ = 1.6180339887498948482…  (also try "hat")');
      case 'cvd':
        if (setCvd(arg)) {
          if (arg !== 'off') findEgg('cvd');
          return print(
            arg === 'off'
              ? 'Colour simulation off.'
              : `Simulating ${arg}. This palette was picked to survive it. "cvd off" to reset.`,
            'ok',
          );
        }
        return print(`Usage: cvd ${CVD_MODES.join(' | ')} | off`, 'err');
      case 'vim':
      case 'vi':
        setVim(true);
        return print('~\n~  VIM - Vi IMproved\n~  Good luck leaving.\n~', 'dim pre');
      case 'coffee':
      case 'chai':
        findEgg('coffee');
        return print('418: I am a teapot. Chai is on, though. ☕', 'ok');
      case '42':
        return print('The answer. Now, what was the question?');
      case 'hello':
      case 'hi':
        return print('Hello! Say it back in Morse: morse hello');
      default:
        return print(`${cmd}: command not found. Run "help".`, 'err');
    }
  };

  // Drag the title bar to move, drag the corner to resize (desktop widths only).
  const startDrag = (e: React.PointerEvent, kind: 'move' | 'resize') => {
    if (mode !== 'normal' || !rect || innerWidth < 700) return;
    if (kind === 'move' && (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const s = rect;
    const px = e.clientX;
    const py = e.clientY;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - px;
      const dy = ev.clientY - py;
      setRect(
        kind === 'move'
          ? { ...s, x: clamp(s.x + dx, 0, innerWidth - 120), y: clamp(s.y + dy, 0, innerHeight - 44) }
          : { ...s, w: clamp(s.w + dx, 340, innerWidth - s.x), h: clamp(s.h + dy, 200, innerHeight - s.y) },
      );
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.classList.remove('dragging');
    };
    document.body.classList.add('dragging');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const toggleMax = () => setMode((m) => (m === 'max' ? 'normal' : 'max'));
  const toggleMin = () => setMode((m) => (m === 'min' ? 'normal' : 'min'));
  const style =
    rect && mode === 'normal'
      ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h }
      : rect && mode === 'min'
        ? { left: clamp(rect.x, 0, Math.max(0, innerWidth - 320)) }
        : undefined;

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && open && onClose();
    const fit = () => setRect((r) => (r ? defaultRect() : r));
    window.addEventListener('keydown', esc);
    window.addEventListener('resize', fit);
    return () => {
      window.removeEventListener('keydown', esc);
      window.removeEventListener('resize', fit);
    };
  }, [open, onClose]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(value);
      setValue('');
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current;
      cursor.current = Math.max(-1, Math.min(h.length - 1, cursor.current + (e.key === 'ArrowUp' ? 1 : -1)));
      setValue(cursor.current < 0 ? '' : h[cursor.current]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const hit = NAMES.filter((n) => n.startsWith(value.toLowerCase()));
      if (hit.length === 1) setValue(hit[0] + ' ');
      else if (hit.length > 1 && value) print(hit.join('  '), 'dim');
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <aside className={`terminal ${mode}${open ? ' open' : ''}`} style={style} aria-label="Terminal" aria-hidden={!open}>
      <header onPointerDown={(e) => startDrag(e, 'move')} onDoubleClick={toggleMax}>
        <span className="dots">
          <button type="button" className="close" onClick={onClose} aria-label="Close terminal" title="Close" />
          <button
            type="button"
            className="minimize"
            onClick={toggleMin}
            aria-label={mode === 'min' ? 'Restore terminal' : 'Minimize terminal'}
            title={mode === 'min' ? 'Restore' : 'Minimize'}
          />
          <button
            type="button"
            className="maximize"
            onClick={toggleMax}
            aria-label={mode === 'max' ? 'Restore terminal size' : 'Maximize terminal'}
            title={mode === 'max' ? 'Restore' : 'Maximize'}
          />
        </span>
        <span className="t-title">saksham@bits: ~</span>
        <span className="t-hint">drag to move</span>
      </header>
      <div className="t-body" ref={body} onClick={() => input.current?.focus()}>
        <div aria-live="polite">
          {lines.map((l) => (
            <div key={l.id} className={`t-line ${l.cls ?? ''}`}>
              {l.node}
            </div>
          ))}
        </div>
        <label className="t-input">
          <span className="prompt">{vim ? ':' : 'saksham@bits:~$'}</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal command"
          />
        </label>
      </div>
      <div className="t-chips">
        {['help', 'projects', 'neofetch', 'secrets'].map((c) => (
          <button key={c} type="button" onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
      <span className="t-resize" onPointerDown={(e) => startDrag(e, 'resize')} aria-hidden />
    </aside>
  );
}

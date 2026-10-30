import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BinaryPortrait } from './components/BinaryPortrait';
import { OpenSource } from './components/OpenSource';
import { ProjectDemo } from './components/ProjectDemo';
import { Terminal } from './components/Terminal';
import {
  EDUCATION, EXPERIENCE, HONORS, MORE_PROJECTS, PROFILE, PROJECTS, PUBLICATIONS, SECTIONS, SKILLS,
} from './data';
import { bitRain, EGGS, findEgg, foundEggs, onKonami } from './eggs';
import { initPageEggs } from './pageEggs';
import { initSmoothScroll } from './smoothScroll';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Types its text once, the first time it scrolls into view. */
function Typed({ text, speed = 38 }: { text: string; speed?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(reducedMotion() ? text.length : 0);
  useEffect(() => {
    if (shown >= text.length) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let i = 0;
        timer = window.setInterval(() => {
          setShown(++i);
          if (i >= text.length) clearInterval(timer);
        }, speed);
      },
      { threshold: 0.6 },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span ref={ref} aria-hidden>
      {text.slice(0, shown)}
      {shown < text.length && <span className="caret" />}
    </span>
  );
}

/** Rotating "currently" line in the hero: types, pauses, deletes, moves on. */
function Now({ items }: { items: string[] }) {
  const [text, setText] = useState(items[0]);
  useEffect(() => {
    if (reducedMotion()) return;
    let item = 0;
    let len = items[0].length;
    let dir = -1;
    let timer = 0;
    const step = () => {
      const full = items[item];
      if (dir > 0) {
        len++;
        setText(full.slice(0, len));
        if (len >= full.length) {
          dir = -1; // hold the finished sentence before deleting it
          timer = window.setTimeout(step, 2400);
        } else timer = window.setTimeout(step, 45);
      } else {
        len--;
        if (len <= 0) {
          item = (item + 1) % items.length;
          len = 0;
          dir = 1;
          setText('');
          timer = window.setTimeout(step, 300);
        } else {
          setText(full.slice(0, len));
          timer = window.setTimeout(step, 22);
        }
      }
    };
    timer = window.setTimeout(step, 2400);
    return () => clearTimeout(timer);
  }, [items]);
  return (
    <p className="now">
      <span className="prompt">now:</span> {text}
      <span className="caret" />
    </p>
  );
}

function Boot({ onDone }: { onDone: () => void }) {
  const lines = ['booting saksham.os', 'loading computer vision ......... ok', 'loading accessibility .......... ok', 'decoding portrait from binary'];
  const [count, setCount] = useState(1);
  useEffect(() => {
    const t = window.setInterval(() => setCount((c) => c + 1), 230);
    const done = window.setTimeout(onDone, 230 * lines.length + 250);
    const skip = () => onDone();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      clearInterval(t);
      clearTimeout(done);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="boot" aria-hidden>
      <div>
        {lines.slice(0, count).map((l) => (
          <p key={l}>
            <span className="prompt">&gt;</span> {l}
          </p>
        ))}
        <span className="caret" />
      </div>
    </div>
  );
}

function Section({ id, children }: { id: (typeof SECTIONS)[number]['id']; children: ReactNode }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return (
    <section id={id} className="section">
      <p className="cmd">
        <span className="prompt">$</span> <Typed text={s.cmd} />
      </p>
      <h2>{s.label}</h2>
      {children}
    </section>
  );
}

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

export default function App() {
  const skipBoot = (() => {
    try {
      return reducedMotion() || sessionStorage.getItem('booted') === '1';
    } catch {
      return true;
    }
  })();
  const [booting, setBooting] = useState(!skipBoot);
  const [termOpen, setTermOpen] = useState(false);
  const [eggs, setEggs] = useState(0);
  const logoClicks = useRef(0);

  useEffect(() => {
    setEggs(foundEggs().length);
    const update = () => setEggs(foundEggs().length);
    window.addEventListener('eggs:change', update);
    const offKonami = onKonami(() => {
      bitRain();
      findEgg('konami');
    });
    const keys = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).tagName === 'INPUT';
      if ((e.key === '`' && !typing) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        setTermOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', keys);
    const offPageEggs = initPageEggs();
    const offSmooth = initSmoothScroll();
    return () => {
      offPageEggs();
      offSmooth();
      window.removeEventListener('eggs:change', update);
      window.removeEventListener('keydown', keys);
      offKonami();
    };
  }, []);

  const finishBoot = () => {
    setBooting(false);
    try {
      sessionStorage.setItem('booted', '1');
    } catch {
      /* ignore */
    }
  };

  const logoClick = () => {
    if (++logoClicks.current % 5 === 0) {
      bitRain(5);
      findEgg('matrix');
    }
  };

  return (
    <>
      {booting && <Boot onDone={finishBoot} />}
      <a className="skip" href="#about">
        Skip to content
      </a>

      <nav className="nav" aria-label="Sections">
        <a href="#top" className="logo" onClick={logoClick}>
          <span className="prompt">~/</span>saksham
        </a>
        <div className="nav-links">
          {SECTIONS.filter((s) => s.id !== 'opensource' && s.id !== 'honors').map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.id}
            </a>
          ))}
        </div>
        <button type="button" className="term-btn" onClick={() => setTermOpen((o) => !o)} aria-expanded={termOpen}>
          <span aria-hidden>&gt;_</span> terminal <kbd>`</kbd>
        </button>
      </nav>

      <main id="top">
        <header className="hero">
          <div className="hero-text">
            <p className="cmd">
              <span className="prompt">$</span> whoami
            </p>
            <h1>{PROFILE.name}</h1>
            <p className="statement">{PROFILE.statement}</p>
            <Now items={PROFILE.now} />
            <div className="actions">
              <a className="btn primary" href="#projects">
                See projects
              </a>
              <a className="btn" href={PROFILE.resume} target="_blank" rel="noopener noreferrer">
                Download résumé
              </a>
              <a className="btn" href={`mailto:${PROFILE.email}`}>
                Email me
              </a>
            </div>
          </div>
          <div className="hero-portrait">{!booting && <BinaryPortrait />}</div>
        </header>

        <Section id="about">
          <div className="about">
            <div>
              <p className="lead">{PROFILE.intro}</p>
              <p>
                That has meant a study of how few labels it takes to detect eye contact, a way to type with your
                eyes, a learning platform for neurodivergent students, and a study of which chart colours survive
                colour blindness. Alongside it I have written an exploratory note on aperiodic tilings and a book on 3D
                simulation in Unity, and mentored 40+ students on climate research.
              </p>
              <p className="edu">
                <b>{EDUCATION.school}</b>
                <br />
                {EDUCATION.degree}, {EDUCATION.when}
              </p>
            </div>
            <dl className="skills">
              {SKILLS.map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd>{s.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>

        <Section id="projects">
          <ul className="listing">
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <div className="p-name">
                  <h3>{p.name}</h3>
                  <span>{p.kind}</span>
                  <ProjectDemo id={p.id} />
                </div>
                <div className="p-body">
                  <p>{p.desc}</p>
                  <p className="tech">{p.tech.join(' / ')}</p>
                </div>
                <div className="p-links">
                  {p.live && <Ext href={p.live}>Live site</Ext>}
                  {p.code && <Ext href={p.code}>Source</Ext>}
                </div>
              </li>
            ))}
          </ul>
          <p className="cmd more-cmd">
            <span className="prompt">$</span> ls -l projects/more/
          </p>
          <ul className="more">
            {MORE_PROJECTS.map((m) => (
              <li key={m.name}>
                <span className="perm" aria-hidden>
                  -rwxr-xr-x
                </span>
                <Ext href={m.url}>{m.name}</Ext>
                <span>{m.desc}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="opensource">
          <p className="lead narrow">
            I send fixes to projects I use or admire, mostly computer vision libraries and mathematical software.
            Most of it is in kornia: 37 merged pull requests, largely in 3D geometry.{' '}
            <a href="/kornia.html">My five best PRs and five best reviews, explained</a>.
          </p>
          <OpenSource />
        </Section>

        <Section id="experience">
          <ol className="timeline">
            {EXPERIENCE.map((e) => (
              <li key={e.org}>
                <button type="button" className="node" aria-label={`Mark ${e.org}`} />
                <p className="when">{e.when}</p>
                <div>
                  <h3>{e.role}</h3>
                  <p className="org">
                    {e.org}, {e.place}
                  </p>
                  <ul>
                    {e.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="research">
          <ul className="pubs">
            {PUBLICATIONS.map((p) => (
              <li key={p.title}>
                <p className="when">
                  {p.venue}, {p.when}
                </p>
                <h3>
                  <Ext href={p.url}>{p.title}</Ext>
                </h3>
                <p>{p.desc}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="honors">
          <ol className="honors">
            {HONORS.map((h) => (
              <li key={h.text}>
                <span className="when">{h.when}</span>
                <span>{h.text}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="contact">
          <p className="lead narrow">
            I am open to internships and research collaborations, especially in computer vision, HCI and
            accessibility.
          </p>
          <a className="big-mail" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
          <p className="contact-links">
            <Ext href={PROFILE.linkedin}>LinkedIn</Ext>
            <Ext href={PROFILE.github}>GitHub</Ext>
            <Ext href={PROFILE.x}>X</Ext>
            <Ext href={PROFILE.resume}>Résumé (PDF)</Ext>
          </p>
        </Section>
      </main>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} Saksham Sharma{' '}
          <button type="button" className="phi" aria-label="Golden ratio">
            φ
          </button>
        </span>
        <button type="button" onClick={() => setTermOpen(true)}>
          {eggs}/{EGGS.length} secrets found. Press ` to look for the rest.
        </button>
      </footer>

      <Terminal open={termOpen} onClose={() => setTermOpen(false)} />

      {/* Colour-vision simulation matrices used by the "cvd" terminal command */}
      <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
        <filter id="cvd-protanopia">
          <feColorMatrix values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0" />
        </filter>
        <filter id="cvd-deuteranopia">
          <feColorMatrix values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0" />
        </filter>
        <filter id="cvd-tritanopia">
          <feColorMatrix values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0" />
        </filter>
      </svg>
    </>
  );
}

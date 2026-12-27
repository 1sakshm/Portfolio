// Builds the site into dist/. Every address gets a complete page that can be read without any script.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import { compile } from './compile.mjs';
import { PHONE, LOW } from '../src/scripts/screen.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  SRC = path.join(ROOT, 'src'),
  OUT = path.join(ROOT, 'dist');
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const hash = (x) => createHash('sha256').update(x).digest('hex').slice(0, 10);
// [[email]] shown when there is an email [[else]] shown when there is none [[end]], and [[=email]] for the address itself
export const choose = (html, site) =>
  html
    .replace(/\[\[(\w+)\]\]([\s\S]*?)\[\[else\]\]([\s\S]*?)\[\[end\]\]/g, (m, k, yes, no) => (site[k] ? yes : no))
    .replace(/\[\[=(\w+)\]\]/g, (m, k) => attr(site[k]));
// (--phone) and (--low) in styles and pages stand for the two small screens described in scripts/screen.js
const small = (t) => t.replaceAll('(--phone)', PHONE).replaceAll('(--low)', LOW);
const attr = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
// the order matters: later files win
const STYLES = [
  'styles/fonts',
  'styles/base',
  'styles/sky',
  'rooms/research/research',
  'rooms/projects/projects',
  'rooms/experience/experience',
  'rooms/writing/writing',
  'rooms/contact/contact',
  'styles/colours',
  'styles/night',
  'styles/lamp',
  'styles/night-2',
];

export async function build({ quiet = false } = {}) {
  const fresh = '?' + Date.now();
  const { site, pages } = await import(pathToFileURL(path.join(SRC, 'site.mjs')).href + fresh);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  if (fs.existsSync(path.join(ROOT, 'public'))) fs.cpSync(path.join(ROOT, 'public'), OUT, { recursive: true });

  // pictures and fonts get a name that changes with what is in them, so that browsers may keep them for ever
  const names = {},
    used = new Set();
  for (const dir of ['pictures', 'fonts']) {
    fs.mkdirSync(path.join(OUT, dir));
    for (const f of fs.readdirSync(path.join(SRC, dir))) {
      if (f.endsWith('.txt')) {
        fs.copyFileSync(path.join(SRC, dir, f), path.join(OUT, dir, f));
        continue;
      }
      const bytes = fs.readFileSync(path.join(SRC, dir, f)),
        e = path.extname(f);
      names[`/${dir}/${f}`] = `/${dir}/${f.slice(0, -e.length)}.${hash(bytes)}${e}`;
      fs.writeFileSync(path.join(OUT, names[`/${dir}/${f}`]), bytes);
    }
  }
  const real = (t, from) =>
    t.replace(/\/(pictures|fonts)\/[\w.-]+\.(?:webp|svg|png|woff2)/g, (m) => {
      if (!names[m]) throw Error(`${from}: there is no ${m}`);
      used.add(m);
      return names[m];
    });

  // styles and scripts
  const css = await esbuild.transform(small(real(STYLES.map((f) => read(f + '.css')).join('\n'), 'styles')), {
    loader: 'css',
    minify: true,
    target: ['chrome111', 'safari16.4', 'firefox115'],
  });
  const cssName = `/assets/site.${hash(css.code)}.css`;
  fs.mkdirSync(path.join(OUT, 'assets'));
  fs.writeFileSync(path.join(OUT, cssName), css.code);
  const js = await esbuild.build({
    entryPoints: [path.join(SRC, 'scripts/main.js')],
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    metafile: true,
    write: true,
    outdir: path.join(OUT, 'assets'),
    entryNames: '[name].[hash]',
    chunkNames: '[name].[hash]',
    target: ['chrome111', 'safari16.4', 'firefox115'],
    plugins: [
      {
        name: 'pictures',
        setup(b) {
          b.onLoad({ filter: /src[\\/].*\.js$/ }, (a) => ({
            contents: real(fs.readFileSync(a.path, 'utf8'), a.path),
            loader: 'js',
          }));
        },
      },
    ],
  });
  const chunk = {};
  for (const [f, o] of Object.entries(js.metafile.outputs))
    if (o.entryPoint)
      chunk[path.basename(o.entryPoint, '.js')] = {
        file: '/assets/' + path.basename(f),
        needs: o.imports.filter((i) => i.kind === 'import-statement').map((i) => '/assets/' + path.basename(i.path)),
      };
  const boot = (await esbuild.transform(read('scripts/boot.js'), { minify: true })).code.trim();
  const csp = `default-src 'self'; script-src 'self' 'sha256-${createHash('sha256').update(boot).digest('base64')}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'`;

  // the pages, filled with the state they start in: by day, nothing opened yet
  const { Building, ROOMS } = await import(await bundle('scripts/building.js'));
  const scripts = {};
  for (const k of ROOMS) scripts[k] = await import(await bundle(`rooms/${k}/${k}.js`));
  const version = hash(
    JSON.stringify([site, pages]) +
      css.code +
      chunk.main.file +
      ROOMS.map((k) => read(`rooms/${k}/${k}.html`)).join('') +
      read('home.html') +
      read('page.html'),
  );
  const today = new Date().toISOString().slice(0, 10);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    affiliation: { '@type': 'CollegeOrUniversity', name: 'BITS Pilani' },
    sameAs: [site.github, site.linkedin],
  };

  for (const at of ['', ...ROOMS]) {
    const b = new Building(at);
    b.state.nt_p = 'day';
    b.state.nt_want = false;
    if (at) b.add(at, scripts[at]);
    const { title, about } = pages[at];
    let body = read('page.html')
      .replace('{title}', attr(pages[''].title))
      .replace('{home}', () => read('home.html'))
      .replace('{room}', () => (at ? read(`rooms/${at}/${at}.html`).replace('{title}', attr(title)) : ''));
    if (at) body = body.replace(/(<img\b)(?=[^>]*\/pictures\/(?:calm|nt-building)\.webp)/g, '$1 loading="lazy"');
    body = small(compile(choose(body, site), b.vals())).replace('{boot}', () => `<script>${boot}</script>`);
    const url = site.url + '/' + at;
    const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${attr(about)}">
<meta name="version" content="${version}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(about)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/preview.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A pixel-art brick building with Saksham Sharma’s name on the roof and Saksham in each of its five rooms">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#a9d3e6">
<link rel="icon" href="/icon.png" type="image/png">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="preload" href="${names['/fonts/gabarito-latin-wght-normal.woff2']}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${names['/fonts/jersey-10-latin-400-normal.woff2']}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${cssName}">
${[chunk.main, at && chunk[at]]
  .filter(Boolean)
  .flatMap((c) => [c.file, ...c.needs])
  .filter((f, i, a) => a.indexOf(f) === i)
  .map((f) => `<link rel="modulepreload" href="${f}">`)
  .join('\n')}
<script type="module" src="${chunk.main.file}"></script>${at ? '' : `\n<script type="application/ld+json">${JSON.stringify(person)}</script>`}
</head>
<body>
`;
    fs.writeFileSync(path.join(OUT, (at || 'index') + '.html'), head + real(body, at || 'home') + '</body>\n</html>\n');
  }
  fs.writeFileSync(path.join(OUT, '404.html'), real(read('404.html').replace('{css}', cssName).replace('{csp}', csp), '404'));
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  fs.writeFileSync(
    path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...ROOMS].map((k) => `<url><loc>${site.url}/${k}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
  );

  const spare = ['/pictures/ct-email.webp', '/pictures/ct-resume.webp', '/pictures/ct-none.webp'],
    idle = Object.keys(names).filter((n) => !used.has(n) && !spare.includes(n));
  if (site.resume.startsWith('/') && !fs.existsSync(path.join(OUT, site.resume)))
    throw Error(`the resume ${site.resume} is not in public/`);
  if (!quiet) {
    if (idle.length) console.log('not used anywhere:', idle.join(' '));
    if (!site.email || !site.resume)
      console.log(
        'still to be added in src/site.mjs:',
        [!site.email && 'email', !site.resume && 'resume'].filter(Boolean).join(', '),
      );
  }
  return OUT;
}

// the same scripts, for use here in Node
async function bundle(f) {
  const r = await esbuild.build({ entryPoints: [path.join(SRC, f)], bundle: true, format: 'esm', write: false });
  return 'data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].contents).toString('base64');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t = Date.now();
  await build();
  console.log('built in', Date.now() - t, 'ms');
}

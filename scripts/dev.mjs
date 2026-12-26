// Shows the site at http://localhost:4321 and builds it again whenever something in src/ or public/ changes.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  DIST = path.join(ROOT, 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.pdf': 'application/pdf',
};

// the same addresses as on the real server: /research is research.html
export function serve(port, dir = DIST) {
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname),
      file = path.join(dir, name === '/' ? 'index.html' : name);
    const found = file.startsWith(dir) && [file, file + '.html'].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    res.writeHead(found ? 200 : 404, {
      'content-type': TYPES[found ? path.extname(found) : '.html'] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    fs.createReadStream(found || path.join(dir, '404.html')).pipe(res);
  });
  return new Promise((ok) => server.listen(port, 'localhost', () => ok(server)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build();
  await serve(4321);
  console.log('http://localhost:4321');
  let wait;
  for (const d of ['src', 'public'])
    fs.watch(path.join(ROOT, d), { recursive: true }, () => {
      clearTimeout(wait);
      wait = setTimeout(
        () =>
          build({ quiet: true }).then(
            () => console.log('built again', new Date().toLocaleTimeString()),
            (e) => console.error(e.message),
          ),
        200,
      );
    });
}

// what comes out of the build: complete pages, no loose ends
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { build, choose } from '../scripts/build.mjs';
import { compile } from '../scripts/compile.mjs';

const OUT = await build({ quiet: true });
const PAGES = ['index', 'research', 'projects', 'experience', 'writing', 'contact'];
const html = Object.fromEntries([...PAGES, '404'].map((p) => [p, fs.readFileSync(path.join(OUT, p + '.html'), 'utf8')]));
const exists = (u) =>
  [u, u + '.html', path.join(u, 'index.html')].some(
    (f) => fs.existsSync(path.join(OUT, f)) && fs.statSync(path.join(OUT, f)).isFile(),
  );

test('nothing is left to fill in', () => {
  for (const p in html)
    assert.doesNotMatch(
      html[p].replace(/data-b="[^"]*"/g, ''),
      /\{\{|\[\[|\{(title|boot|home|room|css|csp)\}|undefined|\bNaN\b/,
      p,
    );
});
test('every picture, script, style and page that is linked exists', () => {
  for (const p in html) for (const [, u] of html[p].matchAll(/(?:src|href)="(\/[^"#?]*)"/g)) assert.ok(exists(u), p + ' → ' + u);
  for (const f of fs.readdirSync(path.join(OUT, 'assets')))
    for (const [u] of fs.readFileSync(path.join(OUT, 'assets', f), 'utf8').matchAll(/\/(pictures|fonts)\/[\w.-]+/g))
      assert.ok(exists(u), f + ' → ' + u);
});
test('each address has its own room, title, description and address', () => {
  for (const p of PAGES) {
    const rooms = [...html[p].matchAll(/data-pg="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual(rooms, p === 'index' ? [] : [p]);
    assert.match(html[p], new RegExp(`rel="canonical" href="https://saksharma\\.tech/${p === 'index' ? '' : p}"`));
    assert.ok(html[p].match(/name="description" content="([^"]*)"/)[1].length <= 170, p + ' description');
  }
  for (const what of [/<title>[^<]*/, /name="description" content="[^"]*/])
    assert.equal(new Set(PAGES.map((p) => html[p].match(what)[0])).size, PAGES.length);
});
test('every image has an alt text, every id is used once', () => {
  for (const p in html) {
    for (const [tag] of html[p].matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\balt=/, p + ' ' + tag);
    const ids = [...html[p].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, p);
  }
});
test('nothing is loaded from other sites', () => {
  for (const p in html)
    for (const [tag] of html[p].matchAll(
      /<(?:img|script|iframe|source|video|link rel="(?:stylesheet|preload|modulepreload|icon)")\b[^>]*>/g,
    ))
      assert.doesNotMatch(tag, /(?:src|href)="(?:https?:)?\/\//, p);
});
test('email and resume appear once they are there', () => {
  const raw = fs.readFileSync(new URL('../src/rooms/contact/contact.html', import.meta.url), 'utf8');
  const without = choose(raw, {}),
    withBoth = choose(raw, { email: 'someone@example.com', resume: '/resume.pdf' });
  assert.equal(without.split('till to be added').length - 1, 4);
  assert.doesNotMatch(without, /mailto:/);
  assert.doesNotMatch(withBoth, /till to be added|ct-none|\[\[/);
  assert.equal(withBoth.split('href="mailto:someone@example.com"').length - 1, 2);
  assert.equal(withBoth.split('href="/resume.pdf"').length - 1, 2);
});
test('markup is filled in and noted for the scripts', () => {
  const v = { a: 'x', no: undefined, f() {}, w: '3px', t: 'a < b' };
  assert.equal(
    compile('<p class="{{a}} y" title="{{no}}" onClick="{{f}}" style="color: red; width: {{w}}">{{t}}</p>', v),
    '<p class="x y" style="color: red; width: 3px" data-b="@class={{a}} y|@title={{no}}|!click=f|$width={{w}}|#={{t}}">a &lt; b</p>',
  );
  assert.equal(compile('<p>under {{w}} wide</p>', v), '<p>under <span data-b="#={{w}}">3px</span> wide</p>');
  assert.throws(() => compile('<p>{{gone}}</p>', v), /gone/);
});
test('Contact has the email and the resume, Writing has no unwritten notes', () => {
  assert.match(html.contact, /href="mailto:[^"@]+@[^"]+"/);
  assert.match(html.contact, /href="\/[^"]+\.pdf"/);
  assert.doesNotMatch(html.contact, /till to be added/);
  assert.doesNotMatch(html.writing, /not written|Idea/);
  assert.equal(html.writing.match(/class="wr_open/g).length, 7);
});

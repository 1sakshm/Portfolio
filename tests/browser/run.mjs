// The site in a real browser: addresses, back and forward, night, slow and broken connections, no scripts.
// node tests/browser/run.mjs [part]   parts: ways, trouble, night
import { build } from '../../scripts/build.mjs';
import { serve } from '../../scripts/dev.mjs';
import { open, sleep } from './chrome.mjs';

const ROOMS = ['projects', 'experience', 'research', 'writing', 'contact'];
const PARTS = {
  async ways(b, at, is) {
    const now = () =>
      b.ev(
        `const s=[...document.querySelectorAll('[data-pg]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.pg).join(); return [location.pathname, s || 'home', document.title.split(' – ')[0], document.querySelector('.hm_nv [aria-current]')?.textContent, document.activeElement.tagName].join(' ')`,
      );
    // going from room to room is two zooms with a short gap, so wait until nothing has moved for a while
    const calm = async () => {
      const moving = `return document.querySelector('.hm_root').getAnimations({subtree:true}).some(a=>!(a instanceof CSSAnimation||a instanceof CSSTransition))`;
      for (let quiet = 0, i = 0; quiet < 6 && i < 150; i++) {
        await sleep(100);
        quiet = (await b.ev(moving)) ? 0 : quiet + 1;
      }
    };
    const link = async (s) => {
      const [x, y] = await b.ev(
        `const e=[...document.querySelectorAll('${s}')].find(e=>e.getClientRects().length); e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]`,
      );
      await b.click(x, y);
      await calm();
    };
    const T = (k) => k[0].toUpperCase() + k.slice(1);
    await b.go(at + '/');
    is('home', await now(), '/ home Saksham Sharma Home BODY');
    for (const k of ROOMS) {
      await link(`[data-room="${k}"]`);
      is('into ' + k, await now(), `/${k} ${k} ${T(k)} ${T(k)} H1`);
      await link(`[data-pg="${k}"] .hm_back`);
      is('out of ' + k, await now(), '/ home Saksham Sharma Home A');
    }
    await link('.hm_nv a[href="/writing"]');
    await link('.hm_nv a[href="/contact"]');
    is('from room to room', await now(), '/contact contact Contact Contact H1');
    await b.ev('history.back()');
    await calm();
    is('back', await now(), '/writing writing Writing Writing H1');
    await b.ev('history.back()');
    await calm();
    is('back again', await now(), '/ home Saksham Sharma Home A');
    await b.ev('history.forward()');
    await calm();
    is('forward', await now(), '/writing writing Writing Writing H1');
    await b.ev('history.back();setTimeout(()=>history.forward(),300)');
    await sleep(500);
    await calm();
    await calm();
    is('changing my mind half way', await now(), '/writing writing Writing Writing H1');
    for (const k of ROOMS) {
      await b.go(at + '/' + k);
      is('straight to ' + k, await now(), `/${k} ${k} ${T(k)} ${T(k)} BODY`);
    }
    is(
      'a new tab stays a new tab',
      await b.ev(
        `const a=document.querySelector('.hm_nv a'); let kept; addEventListener('click',e=>{kept=!e.defaultPrevented;e.preventDefault()},{once:true}); a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,ctrlKey:true})); return kept`,
      ),
      true,
    );
  },
  async trouble(b, at, is) {
    const shown = () =>
      b
        .ev(
          `return location.pathname+' '+([...document.querySelectorAll('[data-pg]')].find(e=>e.getClientRects().length)?.dataset.pg||'home')`,
        )
        .catch(() => '');
    await b.send('Network.enable');
    await b.send('Emulation.setScriptExecutionDisabled', { value: true });
    for (const k of ['', ...ROOMS]) {
      await b.send('Page.navigate', { url: at + '/' + k });
      await sleep(700);
      const { root } = await b.send('DOM.getDocument', { depth: 1 }),
        { nodeIds } = await b.send('DOM.querySelectorAll', {
          nodeId: root.nodeId,
          selector: k ? `[data-pg="${k}"] h1` : '.hm_tx p',
        });
      const seen = await Promise.all(
        nodeIds.map((nodeId) =>
          b.send('DOM.getBoxModel', { nodeId }).then(
            () => 1,
            () => 0,
          ),
        ),
      );
      is('without scripts: ' + (k || 'home') + ' can be read', seen.includes(1), true);
    }
    await b.send('Emulation.setScriptExecutionDisabled', { value: false });
    await b.send('Network.setBlockedURLs', { urls: ['*/assets/writing.*'] });
    await b.go(at + '/');
    await sleep(900);
    await b.ev(`document.querySelector('[data-room="writing"]').click()`);
    await sleep(1500);
    is(
      'a script that does not arrive: the page opens the ordinary way',
      await b.ev(`return location.pathname+' '+!!document.querySelector('[data-pg=writing] h1')?.getClientRects().length`),
      '/writing true',
    );
    b.errors.length = 0; // the blocked file is meant to fail
    await b.send('Network.setBlockedURLs', { urls: [] });
    await b.go(at + '/');
    await b.send('Network.setCacheDisabled', { cacheDisabled: true });
    await b.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 400,
      downloadThroughput: 200000,
      uploadThroughput: 90000,
    });
    await b.send('Page.navigate', { url: at + '/' });
    let ms = 0;
    for (
      ;
      ms < 15000 &&
      !(await b.ev(`return !!document.querySelector('.hm_root')&&!document.querySelector('[data-b]')`).catch(() => false));
      ms += 100
    )
      await sleep(100);
    await b.ev(`document.querySelector('[data-room="contact"]').click()`);
    for (; ms < 40000 && (await shown()) !== '/contact contact'; ms += 100) await sleep(100);
    is('on a slow phone network the room still opens', await shown(), '/contact contact');
    await b.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
  },
  async night(b, at, is) {
    const look = `const r=document.querySelector('.hm_root'); return [[...r.classList].filter(c=>c!=='hm_root').sort((a,b)=>'nt_'===b.slice(0,3)?1:'nt_'===a.slice(0,3)?-1:a<b?-1:1).join(' '), getComputedStyle(r).backgroundColor, document.querySelector('.hm_dn').getAttribute('aria-checked')].join(' | ')`;
    await b.send('Network.enable');
    for (const [h, name, on] of [
      [23, 'nt_night hm_night', true],
      [12, 'nt_day', false],
      [18, 'nt_evening', false],
      [6, 'nt_morning', false],
    ])
      for (const k of ['', 'research']) {
        await b.hour(h);
        await b.send('Network.setBlockedURLs', { urls: ['*/assets/*.js'] });
        await b.send('Page.navigate', { url: at + '/' + k });
        await sleep(900);
        const early = await b.ev(look);
        await b.send('Network.setBlockedURLs', { urls: [] });
        await b.go(at + '/' + k);
        is(`${h}:00 ${k || 'home'} looks the same before the scripts are there`, early, await b.ev(look));
        is(
          `${h}:00 ${k || 'home'} is ${name}`,
          early.startsWith((k ? name.replace(' ', ' hm_in ') + (on ? '' : ' hm_in') : name) + ' |') && early.endsWith('| ' + on),
          true,
        );
      }
    b.errors.length = 0; // the scripts were blocked on purpose
  },
};

const parts = process.argv[2] ? [process.argv[2]] : Object.keys(PARTS);
if (!process.env.BUILT) await build({ quiet: true });
let bad = 0;
await Promise.all(
  parts.map(async (part) => {
    const n = 4500 + Object.keys(PARTS).indexOf(part),
      server = await serve(n),
      b = await open(n + 5000);
    const is = (what, got, want) => {
      const ok = got === want;
      if (!ok) bad++;
      console.log(ok ? 'ok  ' : 'BAD ', what, ok ? '' : `\n       got  ${got}\n       want ${want}`);
    };
    try {
      await PARTS[part](b, 'http://localhost:' + n, is);
      is(part + ': no errors in the console', b.errors.join('\n'), '');
    } catch (e) {
      bad++;
      console.log('BAD ', part, e);
    }
    await b.close();
    server.close();
    server.closeAllConnections();
  }),
);
console.log(bad ? bad + ' failed' : 'all fine');
process.exit(bad ? 1 : 0);

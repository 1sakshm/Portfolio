// Takes the picture that shows up when somebody shares a link: node scripts/preview.mjs
import { build } from './build.mjs';
import { serve } from './dev.mjs';
import { open, sleep } from '../tests/browser/chrome.mjs';
await build({ quiet: true });
const server = await serve(4390),
  page = await open(9390);
try {
  await page.hour(12);
  await page.go('http://localhost:4390/', 1200, 630);
  await page.ev(
    `const s = document.createElement('style'); s.textContent = '.sk_sky>:not(.sk_ph), .hm_hd, .sk_soil .sk_an, .sk_soil button, .hm_cd { visibility: hidden !important } .hm_tx p { font-size: 34px !important; line-height: 1.3 !important; width: 560px !important; max-width: none !important }'; document.head.append(s)`,
  );
  await sleep(300);
  await page.shot('public/preview.png');
} finally {
  await page.close();
  server.close();
}

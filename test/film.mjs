/* A contact sheet of the homepage lesson, step by step: node test/film.mjs [width height] */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { serve } from '../scripts/serve.mjs';
const [w, h] = [Number(process.argv[2] || 1440), Number(process.argv[3] || 900)];
const { server, url } = await serve({ root: 'dist' }); mkdirSync('test/output/shots', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: w, height: h } }), shots = [];
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(url + 'index.html'); await p.evaluate(() => document.fonts.ready);
console.log(w, h, 'moving drawing:', await p.evaluate(() => document.documentElement.classList.contains('staged')));
for (const id of ['math', 'science']) {
  await p.evaluate((i) => document.querySelector(`[data-show=${i}]`).click(), id);
  await p.evaluate((i) => document.querySelector(`[data-lesson=${i}]`).scrollIntoView({ block: 'start', behavior: 'instant' }), id);
  for (let n = 1; n <= 5; n++) {
    if (n > 1) await p.click(`[data-lesson=${id}] [data-next]`);
    await p.waitForTimeout(800); shots.push((await p.screenshot()).toString('base64'));
  }
}
const cw = w > 700 ? 600 : 210, q = await b.newPage({ viewport: { width: (cw + 6) * 5, height: 500 } });
await q.setContent('<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:6px">' + shots.map((s) => `<img width="${cw}" src="data:image/png;base64,${s}">`).join(''));
await q.screenshot({ path: `test/output/shots/film-${w}x${h}.png`, fullPage: true });
await b.close(); server.close();

/* A contact sheet of a whole page while scrolling: node test/walk.mjs page width height [frames] */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { serve } from '../scripts/serve.mjs';
const [name = 'index', w = '1440', h = '900', frames = '24'] = process.argv.slice(2);
const { server, url } = await serve({ root: 'dist' }); mkdirSync('test/output/shots', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h } }), shots = [];
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text()));
await p.goto(`${url}${name}.html`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1300);
const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let i = 0; i < +frames; i++) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (max * i) / (+frames - 1)); await p.waitForTimeout(350); shots.push((await p.screenshot()).toString('base64')); }
console.log(name, w, h, await p.evaluate(() => [document.documentElement.className, document.documentElement.scrollHeight, document.documentElement.scrollWidth]));
const cw = +w > 700 ? 470 : 200, cols = +w > 700 ? 4 : 8, q = await b.newPage({ viewport: { width: (cw + 6) * cols, height: 500 } });
await q.setContent('<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:6px">' + shots.map((s) => `<img width="${cw}" src="data:image/png;base64,${s}">`).join(''));
await q.screenshot({ path: `test/output/shots/walk-${name}-${w}.png`, fullPage: true }); await b.close(); server.close();

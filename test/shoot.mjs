/* Screenshots for review: node test/shoot.mjs [page ...] */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { serve } from '../scripts/serve.mjs';
const { server, url } = await serve({ root: 'dist' });
const out = 'test/output/shots'; mkdirSync(out, { recursive: true });
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['index'];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
for (const w of (process.env.W || '1440,390').split(',').map(Number)) {
  const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 }, reducedMotion: 'reduce' });
  for (const n of pages) { await p.goto(url + n + '.html'); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${n}-${w}.png`, fullPage: !process.env.FOLD }); }
}
await b.close(); server.close();

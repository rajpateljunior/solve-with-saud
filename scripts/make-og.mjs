/* Redraws the social preview images. Needs: npm install, and Google Chrome. */
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { site, priceLine } from '../src/data/site.mjs';
import { courses } from '../src/data/courses.mjs';
import { plane } from '../src/figures.mjs';

const logo = `data:image/svg+xml;base64,${readFileSync('src/assets/img/logo.svg').toString('base64')}`;

const face = (w) => `@font-face{font-family:C;src:url(data:font/woff2;base64,${readFileSync(`src/assets/fonts/overlock-${w}.woff2`).toString('base64')});font-weight:${w}}`;
const p = plane({ ox: 800, oy: 560, sx: 104 });
const art = `<svg viewBox="0 0 1200 630" width="1200" height="630"><path stroke="#9CCDBB" d="${p.curve(-1, 4, 0, -0.7, 4.8)}"/><path stroke="#103C34" d="${p.curve(1, -2, 0, -0.45, 3.8)}"/><circle cx="${p.X(3)}" cy="${p.Y(3)}" r="19" fill="#D76B2B"/></svg>`;
const html = (title, line = `${priceLine}, one-on-one`) => `<style>${[400, 700, 900].map(face).join('')}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#DDF2E9;color:#103C34;font-family:C;position:relative}
body>svg{position:absolute;inset:0}svg path{fill:none;stroke-width:10;stroke-linecap:round}
.b{position:absolute;left:60px;top:48px;width:440px}
h1{position:absolute;left:64px;top:172px;margin:0;width:660px;font-weight:900;font-size:84px;line-height:1;letter-spacing:-.005em}
p{position:absolute;left:64px;bottom:56px;margin:0;font-size:36px;font-weight:700}</style>${art}<img class="b" src="${logo}"><h1>${title}</h1><p>${line}</p>`;

/* node scripts/make-og.mjs math privacy  redraws only those. */
const only = process.argv.slice(2);
mkdirSync('src/assets/og', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [id, t, line] of [['home', site.service.replace('&', '&amp;')], ...courses.map((c) => [c.id, `Online ${c.name} Tutoring with Saud`]),
  ['math', 'Online Math Tutoring with Saud'], ['science', 'Online Science Tutoring with Saud'], ['privacy', 'How privacy works here', 'What this site does with information']]) {
  await page.setContent(html(t, line));
  await page.evaluate(() => document.fonts.ready);
  if (!only.length || only.includes(id)) await page.screenshot({ path: `src/assets/og/${id}.png` });
}
await b.close();

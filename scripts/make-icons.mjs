/* Redraws the phone home-screen icon and the older-browser tab icon. Needs: npm install, and Google Chrome. */
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const mark = `data:image/svg+xml;base64,${readFileSync('src/assets/img/icon.svg').toString('base64')}`;
mkdirSync('src/root', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const draw = async (size, inset, background) => {
  const page = await b.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>html,body{margin:0;background:${background}}img{display:block;width:${size - inset * 2}px;height:${size - inset * 2}px;margin:${inset}px;object-fit:contain}</style><img src="${mark}">`);
  const png = await page.screenshot({ omitBackground: background === 'transparent' });
  await page.close();
  return png;
};
writeFileSync('src/root/apple-touch-icon.png', await draw(180, 22, '#FAFBF8'));
/* An .ico file is a short header in front of a PNG. */
const png = await draw(48, 0, 'transparent'), head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 48; head[7] = 48; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
writeFileSync('src/root/favicon.ico', Buffer.concat([head, png]));
await b.close();

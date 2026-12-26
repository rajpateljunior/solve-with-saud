/* Writes the logo files from src/data/logo-paths.json, a trace of the approved logo in the site's green. */
import { readFileSync, writeFileSync } from 'node:fs';
const { green, orange } = JSON.parse(readFileSync('src/data/logo-paths.json', 'utf8'));
const parts = (d) => d.split(/(?=M)/).map((p) => ({ p, x: Math.min(...p.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0)) }));
const pick = (d, f) => parts(d).filter(({ x }) => f(x)).map(({ p }) => p).join('');
export const ORANGE = '#D76B2B';
export const shapes = { s: pick(green, (x) => x < 220), arrow: pick(orange, (x) => x < 220), solve: pick(green, (x) => x > 220), saud: pick(orange, (x) => x > 220) };
const path = (fill, d, t = '') => `<path fill="${fill}" fill-rule="evenodd"${t ? ` transform="${t}"` : ''} d="${d}"/>`;
const svg = (box, body) => { const [, , w, h] = box.split(' '); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}">${body}</svg>\n`; };
const files = {
  'img/logo.svg': (g, o) => svg('34 86 934 164', path(g, shapes.s) + path(o, shapes.arrow) + path(g, shapes.solve) + path(o, shapes.saud)),
  /* Two lines, for narrow screens. */
  'img/logo-stacked.svg': (g, o) => svg('34 86 520 164', path(g, shapes.s) + path(o, shapes.arrow) + path(g, shapes.solve, 'translate(86 14) scale(.66)') + path(o, shapes.saud, 'translate(-242 89) scale(.66)')),
};
if (process.argv[1]?.endsWith('make-logo.mjs')) {
  for (const [f, draw] of Object.entries(files)) {
    writeFileSync(`src/assets/${f}`, draw('#103C34', ORANGE));
    writeFileSync(`src/assets/${f.replace('.svg', '-light.svg')}`, draw('#FAFBF8', '#F08A4B'));
  }
  writeFileSync('src/assets/img/icon.svg', svg('0 0 200 200', `<rect width="200" height="200" rx="40" fill="#FAFBF8"/><g transform="translate(-26 -68)">${path('#103C34', shapes.s)}${path(ORANGE, shapes.arrow)}</g>`));
}

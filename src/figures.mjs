/*
  Every drawing on the site is generated here from the numbers in the problem,
  so the curves, lengths and atom counts are the real ones.

  Figures are drawn 360 units wide, about the width of a phone, so labels stay
  readable at the smallest size and scale up on larger screens.
*/

import { shapes } from '../scripts/make-logo.mjs';

const r = (n) => Math.round(n * 100) / 100;

/* Maps graph coordinates to SVG coordinates. */
export function plane({ ox, oy, sx, sy = sx }) {
  const X = (x) => r(ox + x * sx);
  const Y = (y) => r(oy - y * sy);
  return {
    X,
    Y,
    /* An exact piece of y = ax² + bx + c between x0 and x1. */
    curve(a, b, c, x0, x1) {
      const f = (x) => a * x * x + b * x + c;
      const cx = (x0 + x1) / 2;
      const cy = f(x0) + ((2 * a * x0 + b) * (x1 - x0)) / 2;
      return `M${X(x0)} ${Y(f(x0))}Q${X(cx)} ${Y(cy)} ${X(x1)} ${Y(f(x1))}`;
    },
    line(x0, y0, x1, y1, cls = 'thin') {
      return `<line class="${cls}" x1="${X(x0)}" y1="${Y(y0)}" x2="${X(x1)}" y2="${Y(y1)}"/>`;
    },
    dot(x, y, cls = 'dot', rad = 6) {
      return `<circle class="${cls}" cx="${X(x)}" cy="${Y(y)}" r="${rad}"/>`;
    },
  };
}

const text = (x, y, s, attrs = '') => `<text x="${r(x)}" y="${r(y)}" ${attrs}>${s}</text>`;

const svg = (id, h, title, body, w = 360) =>
  `<svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" id="fig-${id}" aria-label="${title}"><g aria-hidden="true">${body}</g></svg>`;

/* ---------- Homepage ---------- */

/* The logo's symbol, large. The arrow climbs as the page reaches its end. */
export function closingMark() {
  const part = (cls, d, extra = '') => `<svg class="${cls}" viewBox="30 82 194 172" width="194" height="172" aria-hidden="true" focusable="false"${extra}><path fill-rule="evenodd" d="${d}"/></svg>`;
  return `<div class="closing-art">${part('closing-s', shapes.s)}${part('closing-arrow', shapes.arrow, ' data-wipe')}</div>`;
}

/* ---------- Atoms and molecules ---------- */

const RAD = { H: 14, O: 20, C: 20 };
const atom = (el, x, y) =>
  `<g class="atom atom-${el}"><circle cx="${r(x)}" cy="${r(y)}" r="${RAD[el]}"/>${text(x, y + 5.5, el, 'text-anchor="middle"')}</g>`;

function bond(x1, y1, x2, y2, n = 1) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = (-(y2 - y1) / len) * 3.5;
  const ny = ((x2 - x1) / len) * 3.5;
  const one = (k) =>
    `<line class="bond" x1="${r(x1 + nx * k)}" y1="${r(y1 + ny * k)}" x2="${r(x2 + nx * k)}" y2="${r(y2 + ny * k)}"/>`;
  return n === 2 ? one(-1) + one(1) : one(0);
}

export const molecule = {
  H2: (x, y) => bond(x - 19, y, x + 19, y) + atom('H', x - 19, y) + atom('H', x + 19, y),
  O2: (x, y) => bond(x - 26, y, x + 26, y, 2) + atom('O', x - 26, y) + atom('O', x + 26, y),
  /* The two bonds in water open at about 104.5 degrees. */
  H2O(x, y) {
    const a = (52.25 * Math.PI) / 180;
    const d = 39;
    const hx = Math.sin(a) * d;
    const hy = Math.cos(a) * d;
    return (
      bond(x, y, x - hx, y + hy) + bond(x, y, x + hx, y + hy) +
      atom('O', x, y) + atom('H', x - hx, y + hy) + atom('H', x + hx, y + hy)
    );
  },
  CO2: (x, y) =>
    bond(x - 47, y, x, y, 2) + bond(x, y, x + 47, y, 2) +
    atom('C', x, y) + atom('O', x - 47, y) + atom('O', x + 47, y),
  CH4(x, y) {
    const pts = [[-28, -28], [28, -28], [-28, 28], [28, 28]];
    return (
      pts.map(([a, b]) => bond(x, y, x + a, y + b)).join('') +
      atom('C', x, y) + pts.map(([a, b]) => atom('H', x + a, y + b)).join('')
    );
  },
};

const plus = (x, y) => text(x, y + 7, '+', 'class="op" text-anchor="middle"');

export const water = {
  before: svg('water-1', 108, 'Two hydrogen molecules, each with two H atoms, and one oxygen molecule with two O atoms.',
    molecule.H2(48, 54) + plus(102, 54) + molecule.H2(156, 54) + plus(210, 54) + molecule.O2(272, 54)),
  apart: svg('water-2', 108, 'The same six atoms drawn separately: four H atoms and two O atoms.',
    [[30, 34], [84, 72], [138, 34], [192, 72]].map(([x, y]) => atom('H', x, y)).join('') + atom('O', 256, 38) + atom('O', 312, 70)),
  after: svg('water-3', 108, 'Two water molecules. Each has one O atom joined to two H atoms.',
    molecule.H2O(90, 38) + plus(172, 54) + molecule.H2O(254, 38)),
};

/* ---------- Moving stages for the homepage lesson ----------
   Drawn here in their first position. site.js moves the parts when a step button is pressed,
   and gives the drawing a new label to match. The words inside are hidden from screen readers. */

const stage = (id, label, body) =>
  `<svg class="fig stage" data-stage="${id}" viewBox="0 0 360 150" width="360" height="150" role="img" aria-label="${label}" focusable="false"><g aria-hidden="true">${body}</g></svg>`;

/* $1 is 3.4 units wide, so $100 is 340. */
export const stages = {
  math: stage('math', 'A bar for $100, full length',
    `<rect class="s-base" data-p="base" x="10" y="44" width="340" height="58"/>` +
    [1, 2, 3, 4].map((k) => `<line class="s-cut" data-p="cut" x1="${r(10 + 54.4 * k)}" y1="44" x2="${r(10 + 54.4 * k)}" y2="102" opacity="0"/>`).join('') +
    [0, 1, 2, 3, 4].map((k) => `<g data-p="fifth" opacity="0">${text(37.2 + 54.4 * k, 79, '$16', 'text-anchor="middle"')}</g>`).join('') +
    `<rect class="s-gone" data-p="space" x="282" y="44" width="68" height="58" opacity="0"/>` +
    `<g data-p="off"><rect class="s-base" x="282" y="44" width="68" height="58"/><g data-p="offlabel" opacity="0">${text(316, 79, '−$20', 'text-anchor="middle"')}</g></g>` +
    `<g data-p="add" opacity="0"><rect class="s-hot" x="10" y="44" width="54.4" height="58"/>${text(37.2, 79, '$16', 'text-anchor="middle" class="on-hot"')}</g>` +
    `<g data-p="l100">${text(24, 79, '$100')}</g><g data-p="l80" opacity="0">${text(24, 79, '$80')}</g>` +
    `<g data-p="ask" opacity="0">${text(316, 81, '?', 'text-anchor="middle" class="huge hot"')}</g>` +
    `<line class="axis" x1="10" y1="118" x2="350" y2="118"/>` +
    [0, 20, 40, 60, 80, 100].map((v) => `<line class="axis" x1="${10 + v * 3.4}" y1="114" x2="${10 + v * 3.4}" y2="122"/>`).join('') +
    text(10, 140, '$0', 'class="sm"') + `<g data-p="axis80" opacity="0">${text(282, 140, '$80', 'text-anchor="middle" class="sm"')}</g>` + text(350, 140, '$100', 'text-anchor="end" class="sm"') +
    `<g data-p="short" opacity="0">${text(350, 30, '$96, which is $4 short', 'text-anchor="end" class="hot"')}</g>`),
  science: stage('science', 'Two hydrogen molecules, each with two H atoms, and one oxygen molecule with two O atoms',
    '<line class="bond" data-p="bond"/>'.repeat(8) +
    [102, 210].map((x) => `<g data-p="plus">${plus(x, 66)}</g>`).join('') + `<g data-p="plus2" opacity="0">${plus(172, 66)}</g>` +
    [[29, 66], [67, 66], [137, 66], [175, 66]].map(([x, y]) => `<g data-p="atom" transform="translate(${x} ${y})">${atom('H', 0, 0)}</g>`).join('') +
    [[246, 66], [298, 66]].map(([x, y]) => `<g data-p="atom" transform="translate(${x} ${y})">${atom('O', 0, 0)}</g>`).join('') +
    `<g data-p="count" opacity="0">${text(4, 138, 'Before: 4 H, 2 O', 'class="tag"')}${text(356, 138, 'After: 4 H, 2 O', 'text-anchor="end" class="tag"')}</g>`),
};

/* ---------- Course figures ---------- */

function cups() {
  const x0 = 62, w = 72, h = 58, gap = 18;
  const letters = 'AAABBBCCCDDD';
  let out = '';
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 4), col = i % 4;
    const x = x0 + col * w, y = 10 + row * (h + gap), g = letters[i];
    out += `<g class="cell g-${g}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${text(x + w / 2, y + 27, '¼', 'text-anchor="middle" class="big"')}${text(x + w / 2, y + 47, g, 'text-anchor="middle" class="tag"')}</g>`;
  }
  for (let k = 0; k < 3; k++) {
    const y = 10 + k * (h + gap);
    out += `<rect class="frame" x="${x0}" y="${y}" width="${w * 4}" height="${h}"/>` + text(4, y + h / 2 + 5, `Cup ${k + 1}`);
  }
  return svg('cups', 240, 'Three cups cut into quarters. The twelve quarters are labeled in groups of three: A, B, C and D.', out);
}

function lines() {
  const p = plane({ ox: 44, oy: 276, sx: 36, sy: 4.6 });
  let g = '';
  for (let x = 1; x <= 8; x++) g += p.line(x, 0, x, 55, 'grid') + text(p.X(x), 296, x, 'text-anchor="middle" class="sm"');
  for (let y = 10; y <= 50; y += 10) g += p.line(0, y, 8.4, y, 'grid') + text(38, p.Y(y) + 5, `$${y}`, 'text-anchor="end" class="sm"');
  g += p.line(0, 0, 8.4, 0, 'axis') + p.line(0, 0, 0, 55, 'axis');
  g += p.line(5, 0, 5, 35, 'guide') + p.line(0, 35, 5, 35, 'guide');
  g += p.line(0, 10, 8.4, 52, 'curve') + p.line(0, 25, 8.4, 41.8, 'curve curve-b');
  g += p.dot(5, 35);
  g += text(p.X(6.75), p.Y(49.5), 'Gym A', 'text-anchor="end"') + text(p.X(8.35), p.Y(34.2), 'Gym B', 'text-anchor="end"');
  g += text(p.X(5) + 9, p.Y(27.6), '5 visits, $35', 'class="hot"');
  g += text(p.X(4.2), 316, 'Number of visits', 'text-anchor="middle" class="sm"');
  return svg('lines', 322, 'Line graph of total cost. Gym A is y = 5x + 10 and Gym B is y = 2x + 25. They cross at 5 visits and $35.', g);
}

function triangles() {
  /* Sides: AB = 6, AC = 7.5, BC = 9. A is placed from those lengths. */
  const ax = (36 + 81 - 56.25) / 18;
  const ay = Math.sqrt(36 - ax * ax);
  const p = plane({ ox: 26, oy: 212, sx: 34.5 });
  const A = [ax, ay], B = [0, 0], C = [9, 0];
  const at = (from, to, t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  const D = at(A, B, 4 / 6), E = at(A, C, 4 / 6);
  const pt = ([x, y]) => `${p.X(x)},${p.Y(y)}`;
  const mid = (a, b) => at(a, b, 0.5);
  const lab = (q, dx, dy, s, c = '') => text(p.X(q[0]) + dx, p.Y(q[1]) + dy, s, `text-anchor="middle" ${c}`);
  const g =
    `<polygon class="shape" points="${pt(A)} ${pt(B)} ${pt(C)}"/><polygon class="shape inner" points="${pt(A)} ${pt(D)} ${pt(E)}"/>` +
    lab(A, 0, -10, 'A', 'class="pt"') + lab(B, -14, 16, 'B', 'class="pt"') + lab(C, 12, 18, 'C', 'class="pt"') +
    lab(D, -16, 4, 'D', 'class="pt"') + lab(E, 16, 2, 'E', 'class="pt"') +
    lab(mid(A, D), -14, 2, '4') + lab(mid(D, B), -14, 4, '2') + lab(mid(B, C), 0, 26, '9') +
    lab(mid(D, E), 0, 24, 'DE = ?', 'class="hot"');
  return svg('triangles', 250, 'Triangle ABC with D on AB and E on AC. DE is parallel to BC. AD = 4, DB = 2, BC = 9 and DE is unknown.', g);
}

function ball() {
  const p = plane({ ox: 108, oy: 258, sx: 70, sy: 3.3 });
  let g = '';
  for (let x = -1; x <= 3; x++) g += p.line(x, 0, x, 70, 'grid') + text(p.X(x), 278, x < 0 ? '−1' : x, 'text-anchor="middle" class="sm"');
  for (const y of [16, 32, 48, 64]) g += p.line(-1.3, y, 3.35, y, 'grid') + text(12, p.Y(y) + 5, y, 'text-anchor="start" class="sm"');
  g += p.line(-1.3, 0, 3.4, 0, 'axis') + p.line(0, 0, 0, 72, 'axis');
  g += `<path class="curve dashed" d="${p.curve(-16, 32, 48, -1, 0)}"/><path class="curve" d="${p.curve(-16, 32, 48, 0, 3)}"/>`;
  g += p.dot(-1, 0, 'dot open') + p.dot(0, 48, 'dot plain', 5) + p.dot(1, 64, 'dot plain', 5) + p.dot(3, 0);
  g += text(p.X(1), p.Y(64) - 12, 'Peak, 64 ft', 'text-anchor="middle"') + text(p.X(0) + 14, p.Y(48) + 18, 'Start, 48 ft');
  g += text(p.X(3) - 14, p.Y(0) - 12, 'Lands', 'text-anchor="end" class="hot"');
  g += text(p.X(1), 300, 'Seconds after the throw', 'text-anchor="middle" class="sm"');
  return svg('ball', 306, 'Graph of h = −16t² + 32t + 48. It crosses zero at t = −1 and t = 3 and peaks at 64 feet when t = 1.', g);
}

function circle() {
  const p = plane({ ox: 180, oy: 158, sx: 118 });
  const c = Math.cos(Math.PI / 6), s = 0.5;
  const arc = (from, to, rad) => {
    const a = (d) => [180 + rad * Math.cos((d * Math.PI) / 180), 158 - rad * Math.sin((d * Math.PI) / 180)].map(r).join(' ');
    return `M${a(from)}A${rad} ${rad} 0 0 0 ${a(to)}`;
  };
  const g =
    `<circle class="ring" cx="180" cy="158" r="118"/>` + p.line(-1.35, 0, 1.35, 0, 'axis') + p.line(0, -1.22, 0, 1.22, 'axis') +
    `<polygon class="shape inner" points="${p.X(0)},${p.Y(0)} ${p.X(-c)},${p.Y(0)} ${p.X(-c)},${p.Y(s)}"/>` +
    p.line(-c, s, c, s, 'guide') + p.line(0, 0, c, s, 'thin') + p.line(c, 0, c, s, 'thin') + p.line(0, 0, -c, s, 'curve') +
    `<path class="arc hot-line" d="${arc(0, 150, 30)}"/>` +
    p.dot(c, s, 'dot plain', 5) + p.dot(-c, s) +
    text(p.X(-c) - 6, p.Y(s) - 14, '150°', 'text-anchor="middle" class="hot"') + text(p.X(c) + 8, p.Y(s) - 14, '30°', 'text-anchor="middle"') +
    text(p.X(-c) + 9, p.Y(s / 2) + 14, '½') + text(p.X(-c / 2) - 4, p.Y(0) + 22, '√3/2', 'text-anchor="middle"') +
    text(p.X(-c / 2) + 6, p.Y(s / 2) - 10, '1', 'text-anchor="middle"') + text(p.X(0.05), p.Y(0.34), '150°', 'class="sm"');
  return svg('circle', 306, 'Unit circle with points at 30° and 150°. The point at 150° is √3/2 left of center and ½ above it.', g);
}

function machines() {
  const num = (x, y, s, hot) =>
    `<g class="num${hot ? ' num-hot' : ''}"><circle cx="${x}" cy="${y}" r="24"/>${text(x, y + 7, s, 'text-anchor="middle"')}</g>`;
  const box = (x, y, n, what) =>
    `<g class="box box-${n}"><rect x="${x}" y="${y - 32}" width="84" height="64" rx="4"/>${text(x + 42, y - 5, n, 'text-anchor="middle" class="big"')}${text(x + 42, y + 18, what, 'text-anchor="middle" class="sm"')}</g>`;
  const row = (y, a, mid, b, end) =>
    `<line class="axis" x1="26" y1="${y}" x2="334" y2="${y}"/>` + num(26, y, 3) + box(61, y, ...a) + num(180, y, mid) + box(215, y, ...b) + num(334, y, end, true);
  const g = ['square it', '×2, then +1'];
  return svg('machines', 256, 'Two paths starting at 3. Through g then f: 3, 9, 19. Through f then g: 3, 7, 49.',
    text(2, 22, 'f(g(3))', 'class="eqn"') + row(74, ['g', g[0]], 9, ['f', g[1]], 19) +
    text(2, 150, 'g(f(3))', 'class="eqn"') + row(202, ['f', g[1]], 7, ['g', g[0]], 49));
}

function secants() {
  const p = plane({ ox: 52, oy: 262, sx: 118, sy: 47 });
  let g = '';
  for (let x = 1; x <= 2; x++) g += p.line(x, -0.4, x, 5, 'grid') + text(p.X(x), 284, x, 'text-anchor="middle" class="sm"');
  for (let y = 1; y <= 4; y++) g += p.line(-0.2, y, 2.5, y, 'grid') + text(24, p.Y(y) + 5, y, 'text-anchor="end" class="sm"');
  g += p.line(-0.2, 0, 2.5, 0, 'axis') + p.line(0, -0.4, 0, 5.1, 'axis');
  /* Slope m through (1, 1): y = m(x − 1) + 1 */
  const through = (m, x0, x1, cls) => p.line(x0, m * (x0 - 1) + 1, x1, m * (x1 - 1) + 1, cls);
  g += through(3, 0.62, 2.2, 'thin dashed') + through(2.5, 0.55, 2.3, 'thin dashed') + through(2, 0.38, 2.42, 'tangent');
  g += `<path class="curve" d="${p.curve(1, 0, 0, -0.2, 2.24)}"/>`;
  g += p.dot(2, 4, 'dot plain', 5) + p.dot(1.5, 2.25, 'dot plain', 5) + p.dot(1, 1);
  g += text(p.X(2) - 12, p.Y(4) - 6, 'slope 3', 'text-anchor="end"') + text(p.X(1.5) - 14, p.Y(2.25) - 8, 'slope 2.5', 'text-anchor="end"') +
    text(p.X(1) + 14, p.Y(1) + 20, 'slope 2 at (1, 1)', 'class="hot"');
  return svg('secants', 292, 'Graph of y = x². Dashed secant lines from (1, 1) have slopes 3 and 2.5. The tangent line at (1, 1) has slope 2.', g);
}

function methane() {
  const tall = 268;
  return svg('methane', tall, 'Before: one CH₄ and two O₂ molecules. After: one CO₂ and two H₂O molecules.',
    text(2, 18, 'Before', 'class="tag"') + molecule.CH4(48, 76) + plus(107, 76) + molecule.O2(168, 76) + plus(230, 76) + molecule.O2(292, 76) +
    `<line class="axis" x1="0" y1="136" x2="360" y2="136"/>` +
    text(2, 164, 'After', 'class="tag"') + molecule.CO2(69, 216) + plus(147, 216) + molecule.H2O(203, 204) + plus(258, 216) + molecule.H2O(313, 204));
}

function punnett() {
  const x0 = 76, y0 = 62, s = 132, h = 92;
  const cells = [['PP', 'purple'], ['Pp', 'purple'], ['Pp', 'purple'], ['pp', 'white']];
  let g = text(x0 + s, 18, 'Parent 1: Pp', 'text-anchor="middle" class="sm"') + text(x0 + s / 2, 50, 'P', 'text-anchor="middle" class="big"') + text(x0 + s * 1.5, 50, 'p', 'text-anchor="middle" class="big"');
  g += text(4, y0 + h - 8, 'Parent', 'class="sm"') + text(4, y0 + h + 12, '2: Pp', 'class="sm"') + text(x0 - 16, y0 + h / 2 + 8, 'P', 'text-anchor="middle" class="big"') + text(x0 - 16, y0 + h * 1.5 + 8, 'p', 'text-anchor="middle" class="big"');
  cells.forEach(([k, colour], i) => {
    const x = x0 + (i % 2) * s, y = y0 + Math.floor(i / 2) * h;
    g += `<g class="cell ${colour === 'white' ? 'g-B hotcell' : 'g-A'}"><rect x="${x}" y="${y}" width="${s}" height="${h}"/>${text(x + s / 2, y + 44, k, 'text-anchor="middle" class="huge"')}${text(x + s / 2, y + 70, colour, 'text-anchor="middle"')}</g>`;
  });
  return svg('punnett', 254, 'Punnett square for Pp crossed with Pp. The boxes are PP purple, Pp purple, Pp purple and pp white.', g);
}

/* A cyclist gaining 2 m/s each second: x = t², so 0, 1, 4, 9 and 16 m. Below, speed against time. */
function motion() {
  const X = (m) => 22 + m * 19.6;
  let g = `<line class="axis" x1="${X(0)}" y1="62" x2="${X(16)}" y2="62"/>`;
  [0, 1, 2, 3, 4].forEach((t) => {
    const x = r(X(t * t));
    g += `<line class="axis" x1="${x}" y1="56" x2="${x}" y2="68"/>` + `<circle class="dot plain" cx="${x}" cy="40" r="6"/>` + text(x, 88, t * t, 'text-anchor="middle" class="sm"');
  });
  g += `<circle class="dot mover" cx="${X(16)}" cy="40" r="10"/>` + text(X(0) - 8, 18, 'One dot each second', 'class="sm"') + text(X(16) + 8, 108, 'Meters', 'text-anchor="end" class="sm"');
  const p = plane({ ox: 52, oy: 292, sx: 68, sy: 18 });
  g += `<polygon class="shape inner" points="${p.X(0)},${p.Y(0)} ${p.X(4)},${p.Y(8)} ${p.X(4)},${p.Y(0)}"/>`;
  for (const v of [2, 4, 6, 8]) g += p.line(0, v, 4.3, v, 'grid') + text(42, p.Y(v) + 5, v, 'text-anchor="end" class="sm"');
  for (const t of [1, 2, 3, 4]) g += p.line(t, 0, t, 8.6, 'grid') + text(p.X(t), 312, t, 'text-anchor="middle" class="sm"');
  g += p.line(0, 0, 4.3, 0, 'axis') + p.line(0, 0, 0, 8.6, 'axis') + p.line(0, 0, 4, 8, 'curve') + p.line(0, 4, 4, 4, 'tangent dashed') + p.dot(4, 8);
  g += text(p.X(2.72), p.Y(1.3), 'Area = 16 m', 'text-anchor="middle"') + text(p.X(0.1), p.Y(4) - 9, 'Average, 4 m/s', 'class="hot"') + text(p.X(3.8), p.Y(8) - 6, '8 m/s', 'text-anchor="end"');
  g += text(p.X(2.1), 332, 'Seconds', 'text-anchor="middle" class="sm"') + text(4, 126, 'Speed in m/s', 'class="sm"');
  return svg('motion', 338, 'Top: a cyclist at 0, 1, 4, 9 and 16 meters after 0, 1, 2, 3 and 4 seconds. Bottom: speed rising steadily from 0 to 8 m/s in 4 seconds, with an average of 4 m/s and an area of 16 meters.', g);
}

export const figures = { motion, cups, lines, triangles, ball, circle, machines, secants, methane, punnett };

/* ---------- Hand-drawn marks ---------- */

export const ink = {
  underline: '<svg class="ink ink-under" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M3 11C48 5 96 4 150 7s102 5 146-1M22 15c60-5 118-6 196-3"/></svg>',
};

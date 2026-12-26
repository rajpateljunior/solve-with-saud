/* Checks the words, facts, links and arithmetic, using fresh temporary builds: node test/static.mjs */
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, cleanUrl } from '../build.mjs';
import { site, goals } from '../src/data/site.mjs';
import { courses } from '../src/data/courses.mjs';

const BOOK = 'https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services';
/* Written out here as well as in site.mjs, so a slip in one is caught by the other. */
const SERVICE = { general: BOOK, math: `${BOOK}/FJ2B6OEFNVZFHJMEDA7ST7KI`, science: `${BOOK}/KGHPFRTDSWJO7LXELK5K5564` };
const SCIENCE = ['chemistry', 'biology', 'physics', 'science'];
const POLICIES = ['https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'https://www.goatcounter.com/help/privacy', 'https://policies.google.com/privacy', 'https://squareup.com/us/en/legal/general/privacy-no-account', 'https://www.figma.com/legal/privacy/'];
const ORDER = ['Pre-Algebra', 'Algebra I', 'Geometry', 'Algebra II', 'Trigonometry', 'Precalculus', 'Calculus I', 'Chemistry', 'Biology', 'Physics'];
const FILES = ['pre-algebra', 'algebra-1', 'geometry', 'algebra-2', 'trigonometry', 'precalculus', 'calculus-1', 'chemistry', 'biology', 'physics'];
let pass = 0; const fails = [];
const ok = (c, m) => { if (c) pass++; else fails.push(m); };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}\n    got ${JSON.stringify(a)}`);

const base = 'https://example.org/saud-tutoring/';
const out = mkdtempSync(join(tmpdir(), 'saud-static-'));
build({ out, siteUrl: base });
const plain = mkdtempSync(join(tmpdir(), 'saud-plain-'));
build({ out: plain, siteUrl: '' });

for (const dir of [plain, out]) {
  /* Google's ownership file (googleXXXX.html) is not a page. Search Console needs it to stay. */
  const files = readdirSync(dir).filter((f) => f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f));
  same(files.length, 15, `${dir}: 15 pages`);
  const seen = { title: new Set(), desc: new Set() };
  for (const f of files) {
    const h = readFileSync(join(dir, f), 'utf8');
    const text = h.replace(/<script type="application\/(ld\+)?json"[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const at = `${dir === out ? 'with address' : 'no address'}/${f}`;
    const title = /<title>(.*?)<\/title>/.exec(h)?.[1], desc = /name="description" content="(.*?)"/.exec(h)?.[1];
    ok(title && !seen.title.has(title), `${at}: unique title`); seen.title.add(title);
    ok(desc && !seen.desc.has(desc), `${at}: unique description`); seen.desc.add(desc);
    ok(desc.length <= 175, `${at}: description length ${desc.length}`);
    same((h.match(/<h1[ >]/g) || []).length, 1, `${at}: one h1`);
    for (const k of ['og:title', 'og:description', 'og:image', 'og:image:alt']) ok(h.includes(`property="${k}"`), `${at}: ${k}`);
    if (f !== '404.html') {
      const want = dir === out ? base + (f === 'index.html' ? '' : f) : `./${f === 'index.html' ? '' : f}`;
      same(/rel="canonical" href="(.*?)"/.exec(h)?.[1], want, `${at}: canonical`);
    } else ok(h.includes('noindex') && !h.includes('rel="canonical"'), `${at}: not indexed`);
    const og = /property="og:image" content="(.*?)"/.exec(h)[1].replace(base, '');
    ok(existsSync(join(dir, og)), `${at}: social image exists`);

    /* Booking links */
    const links = [...h.matchAll(/<a [^>]*>/g)].map((m) => m[0]);
    const square = links.filter((l) => l.includes('book.squareup'));
    const subject = ['index', 'privacy', '404'].includes(f.replace('.html', '')) ? 'general' : SCIENCE.includes(f.replace('.html', '')) ? 'science' : 'math';
    ok(square.length >= 2, `${at}: has booking links`);
    for (const l of square) {
      const place = /data-book="([\w-]+)"/.exec(l)?.[1], want = SERVICE[['header', 'footer'].includes(place) ? 'general' : subject];
      ok(l.includes(`href="${want}"`), `${at}: ${place} button opens the right Square service`);
      ok(l.includes('noreferrer') && l.includes('referrerpolicy="no-referrer"') && /data-book="[\w-]+"/.test(l), `${at}: Square link attributes`);
    }
    same(links.filter((l) => l.includes('data-book')).length, square.length, `${at}: booking buttons all go to Square`);
    same((h.match(/book\.squareup\.com/g) || []).length, square.length + (f === 'index.html' ? 2 : 0), `${at}: no other Square address`);

    /* Internal links and anchors */
    for (const l of links) {
      const href = /href="(.*?)"/.exec(l)[1];
      if (href.startsWith('https://book.')) continue;
      if (href.startsWith('https:')) { ok(f === 'privacy.html' && POLICIES.includes(href) && l.includes('noreferrer'), `${at}: outside link ${href}`); continue; }
      if (href.startsWith('mailto:')) { ok(['mailto:solvewithsaud@gmail.com', 'mailto:solvewithsaud@gmail.com?subject=Free%2010-minute%20call'].includes(href), `${at}: exact email address`); continue; }
      const [p, hash] = href.replace(/^\/(saud-tutoring\/)?/, '').split('#');
      const target = p ? join(dir, p) : join(dir, f);
      ok(existsSync(target), `${at}: ${href} exists`);
      if (hash && existsSync(target)) ok(readFileSync(target, 'utf8').includes(`id="${hash}"`), `${at}: ${href} anchor exists`);
    }
    for (const m of h.matchAll(/(?:src|href)="([^"#?]*assets\/[^"?]+)/g)) ok(existsSync(join(dir, m[1].replace(/^\/(saud-tutoring\/)?/, ''))), `${at}: ${m[1]} exists`);
    ok(!/src="(https?:)?\/\/|<link[^>]*href="(https?:)?\/\/(?!example\.org)/.test(h), `${at}: no outside resources`);
    if (f === 'privacy.html') same(POLICIES.filter((p) => !h.includes(`href="${p}"`)), [], `${at}: links to every service’s own policy`);
    ok(!/figma\.com\/(file|board|design)|meet\.google\.com/.test(h), `${at}: no private whiteboard or meeting address`);
    ok(!/<form|<input|<iframe|style="/.test(h), `${at}: no forms, frames or inline styles`);
    { const policy = /Content-Security-Policy" content="([^"]*)"/.exec(h)[1], counter = site.goatcounter && `https://${site.goatcounter}.goatcounter.com`;
      ok(policy.includes("form-action 'none'") && (counter ? policy.includes(`connect-src ${counter}`) : policy.includes("connect-src 'none'")), `${at}: security policy blocks outside requests`);
      same([...new Set(policy.match(/https?:[^\s;]+/g) || [])], counter ? [counter] : [], `${at}: the visitor counter is the only outside address allowed`); }
    const ids = [...h.matchAll(/ id="(.*?)"/g)].map((m) => m[1]);
    same(new Set(ids).size, ids.length, `${at}: unique ids`);

    /* Course order wherever a full list appears */
    for (const m of h.matchAll(/<(ol|ul|select)[^>]*>([\s\S]*?)<\/\1>/g)) {
      const found = [...m[2].matchAll(/>(Pre-Algebra|Algebra II|Algebra I|Geometry|Trigonometry|Precalculus|Calculus I|Chemistry|Biology|Physics)</g)].map((x) => x[1]);
      if (found.length > 1) same(found, ORDER.filter((n) => found.includes(n)), `${at}: course order`);
      if (found.length > 8) same(found, ORDER, `${at}: complete course list`);
    }

    /* Facts */
    { const foot = h.split('<footer')[1]; ok(/math\.html/.test(foot) && /science\.html/.test(foot) && !courses.some((c) => foot.includes(`${c.id}.html`)), `${at}: footer links to Math and Science only`); }
    ok(/<h2><a href="[^"]*privacy\.html">Your privacy<\/a><\/h2>/.test(h) && !h.split('<footer')[1].includes('How privacy works here'), `${at}: privacy heading is the link`);
    ok(!/middle and high school|questions from parents|Questions parents|Which course is it|hero-graph|rail-act/i.test(h), `${at}: no replaced wording or sections`);
    if (/middle school/i.test(h)) ok(!/middle school(?!, high school and college students)/i.test(h), `${at}: students described one way`);
    ok(h.includes('mailto:solvewithsaud@gmail.com'), `${at}: email shown`);
    same([...new Set(h.match(/[\w.+-]+@[\w-]+\.[a-z]+/g))], ['solvewithsaud@gmail.com'], `${at}: no other email`);
    ok(!/more than (10|ten)|Saud Tutoring|\bnine\b/i.test(h), `${at}: no old wording`);
    ok(h.includes('assets/img/logo.svg') && h.includes('aria-label="Solve with Saud'), `${at}: new logo and name`);
    for (const m of text.matchAll(/(\d+) minutes/g)) ok(m[1] === '60', `${at}: "${m[0]}"`);
    if (!['privacy.html', '404.html'].includes(f)) ok(text.includes('$75 for 60 minutes'), `${at}: price shown`);
    ok(!h.split('<footer')[1].includes('$75') && !(h.split('class="closing"')[1] || '').includes('$75'), `${at}: price not repeated at the end`);
    ok(!/middle school math|guarantee|discounted rate|free trial|free session|certified|testimonial|5-star|Zoom|\bour tutors\b|\bour team\b|\bPh\.?D/i.test(h), `${at}: no invented or barred claims`);
    if (f !== 'privacy.html' && f !== '404.html') {
      ok(text.includes('Google Meet') && text.includes('shared online whiteboard'), `${at}: says how sessions happen`);
      ok(text.includes('up to 24 hours before the session'), `${at}: cancellation terms`);
      ok(text.includes('within 24 hours') && text.includes('free 10-minute call'), `${at}: reply time and free call`);
      if (f === 'index.html') ok(/assets\/img\/saud-\d+\.webp/.test(h) && !h.includes('class="trust"') && text.includes('Hi, I’m Saud, an independent math and science tutor with over 10 years of tutoring experience. I work one-on-one with middle school, high school and college students. I graduated summa cum laude from Virginia Commonwealth University with a B.S. in Chemistry, and I earned my Master of Business Administration from Ashland University.') && text.includes('One-on-one online math and science tutoring'), `${at}: photo and credentials under Meet Saud only`);
      else ok(h.includes('class="who-photo"') && !h.includes('class="trust"') && text.includes('10+ years of tutoring experience'), `${at}: photo and credentials once, by the price`);
    }
    /* The menu always leads to the homepage's sections. Removed notes and sections stay gone. */
    same([...h.matchAll(/<nav (?:class="nav-wide" )?aria-label="(?:Main|Menu)"><ul>(.*?)<\/ul>/g)].map((m) => [...m[1].matchAll(/href="[^"#]*?(index\.html)?#(\w+)"/g)].map((x) => (x[1] || '') + '#' + x[2]).join()), Array(2).fill(['about', 'courses', 'example', 'session', 'questions'].map((x) => (f === 'index.html' ? '#' : 'index.html#') + x).join()), `${at}: menu opens the homepage`);
    ok(!/c-goals|One-on-one and online|See an example|book for (?:yourself|themselves)|class="price"|The same price for every course|Bring a problem like this one|data-book="example"/.test(h), `${at}: removed items stay removed`);
    /* Trust: nothing unfinished shown as finished, no "founder" introduction, no review without permission */
    ok(!/\bMBA\b|in progress/i.test(h), `${at}: the degree is spelled out`);
    ok(!/founder of|the founder/i.test(text), `${at}: no founder wording`);
    for (const q of h.matchAll(/<blockquote><p>“(.*?)”<\/p>/g)) ok(site.reviews.some((r) => r.quote === q[1]), `${at}: only approved reviews are shown`);
    ok(!('reviewsAwaitingPermission' in site), `${at}: no unapproved review in the public source`);
    ok(!/\[My child\]|\[[A-Z][^\]<]*\] said/.test(text), `${at}: no editing brackets`);
    ok(!/weekday evening|weekend morning|8–11|Eastern Time|exact openings/i.test(text), `${at}: no session hours`);
    ok(!/handles payment\. You can cancel|One student, one tutor\. The price|copy-btn/.test(h), `${at}: removed notes and copy button stay off`);
    ok([...h.matchAll(/<svg[^>]*role="img"[^>]*>/g)].every((m) => /aria-label="[^"]{12,}"/.test(m[0])) && !/<svg[^>]*role="img"[^>]*>(?!<g aria-hidden="true">)/.test(h), `${at}: drawings have one label and hide their inner words`);
    ok(!/class="drift"(?! aria-hidden="true")/.test(h), `${at}: decorative symbols are hidden from screen readers`);
    if (!['index.html', '404.html'].includes(f)) ok(og === `assets/og/${f.replace('.html', '')}.png` && !h.includes('Two curves crossing'), `${at}: its own share image and description`);
    ok(!/\b(AP|Honors)\b/.test(text), `${at}: no AP or Honors claim`);
    ok(!h.includes('class="reviews"') || site.reviews.length > 0, `${at}: reviews appear only when there are real ones`);
    if (f !== '404.html') { const d = JSON.parse(/ld\+json">(.*?)<\/script>/.exec(h)[1]); ok(site.degrees.every((x) => x.completed || !JSON.stringify(d).includes(x.school)), `${at}: unfinished degree is not given to search engines`); for (const n of d['@graph']) if (n.offers) same([n.offers.price, n.offers.priceCurrency], ['75', 'USD'], `${at}: price given to search engines`); }
    ok(existsSync(join(dir, 'favicon.ico')) && existsSync(join(dir, 'apple-touch-icon.png')) && h.includes('apple-touch-icon.png'), `${at}: icons`);
    ok(!/—/.test(text), `${at}: no em dashes`);
    ok(!/fbq|gtag|googletagmanager|facebook\.net|doubleclick|purchase/i.test(h), `${at}: no advertising code`);
  }
}

same(courses.map((c) => c.name), ORDER, 'data: course order');
same(courses.map((c) => c.id), FILES, 'data: filenames');
same([site.rate, site.minutes, site.booking], [75, 60, SERVICE], 'data: rate, length and Square addresses');
for (const c of courses) {
  const h = readFileSync(join(plain, `${c.id}.html`), 'utf8');
  ok(h.includes(`<h1>Online ${c.name} Tutoring with Saud</h1>`), `${c.id}: heading`);
  ok(h.includes(`<title>Online ${c.name} Tutoring with Saud`), `${c.id}: title`);
  for (const s of ['10+ years', 'Bachelor of Science in Chemistry', 'summa cum laude', 'Virginia Commonwealth University', 'Master of Business Administration', 'Ashland University']) ok(h.includes(s), `${c.id}: ${s}`);
  ok(c.topicNotes.length >= 3 && c.faq.length >= 3 && c.example.steps.length >= 3, `${c.id}: enough content`);
}
const combos = courses.flatMap((c) => goals.map((g) => c.goals[g.id]));
same(combos.length, 40, 'guide: 40 combinations');
same(new Set(combos.map((x) => x[0])).size, 40, 'guide: 40 different suggestions');
same(new Set(combos.map((x) => x[2])).size, 40, 'guide: 40 different things to bring');
/* No two course pages should share a sentence of course writing. */
const lines = courses.flatMap((c) => [c.opening, c.example.why, ...c.topicNotes.map((t) => t[1]), ...c.faq.flat()]);
same(new Set(lines).size, lines.length, 'courses: no repeated writing');

const js = readFileSync(join(plain, 'assets/js/site.js'), 'utf8');
const engine = readFileSync(join(plain, 'assets/js/scrollcraft.js'));
same(createHash('sha256').update(engine).digest('hex'), '9246fbe4e240a63cdaf33111edd724ee66118da87dc44af86039b0d1619164a1', 'script: the scroll engine is the unedited original');
ok(existsSync(join(plain, 'assets/js/scrollcraft-LICENSE.txt')), 'script: the engine license ships with it');
ok(js.includes('"adsEnabled":false'), 'script: advertising is off');
ok(!/fetch\(|XMLHttpRequest|sendBeacon|new Image|document\.cookie|sessionStorage|https?:\/\//.test(js), 'script: nothing that sends or stores visits');
/* Counting ships only with a code, and then only to that one address. */
ok(!existsSync(join(plain, 'assets/js/count.js')) || site.goatcounter, 'counting: nothing ships without a code');
const counted = mkdtempSync(join(tmpdir(), 'saud-count-'));
build({ out: counted, siteUrl: base, goatcounter: 'example-code' });
{ const h = readFileSync(join(counted, 'index.html'), 'utf8'), pr = readFileSync(join(counted, 'privacy.html'), 'utf8');
  ok(h.includes("connect-src https://example-code.goatcounter.com") && h.includes('assets/js/count.js'), 'counting: allowed address');
  ok(pr.includes('GoatCounter') && !pr.includes('Nothing listens') && !pr.includes('outside analytics'), 'counting: privacy page says so'); }
ok(!/purchase|conversion/i.test(js), 'script: no purchase events');
for (const bad of ['https://a.com/?utm_source=x', 'https://a.com/#x', 'ftp://a.com']) { let threw = false; try { cleanUrl(bad); } catch { threw = true; } ok(threw, `build refuses public address ${bad}`); }
same((readFileSync(join(out, 'sitemap.xml'), 'utf8').match(/<loc>/g) || []).length, 14, 'sitemap: 14 pages');

/* ---------- The arithmetic in the worked examples, recomputed ---------- */
const near = (a, b) => Math.abs(a - b) < 1e-9;
const rad = (d) => (d * Math.PI) / 180;
const atoms = (s) => { const n = {}; for (const t of s.split('+')) { const m = /^\s*(\d*)(.*)$/.exec(t); for (const a of m[2].trim().matchAll(/([A-Z][a-z]?)(\d*)/g)) n[a[1]] = (n[a[1]] || 0) + (Number(m[1]) || 1) * (Number(a[2]) || 1); } return JSON.stringify(Object.entries(n).sort()); };
const maths = {
  'algebra 2: vertex halfway between the zeros': near(-32 / (2 * -16), (3 + -1) / 2), 'price: 100, 80, 96': near(100 * 0.8, 80) && near(80 * 1.2, 96), 'price: 25% returns to 100': near(80 * 1.25, 100),
  'pre-algebra': near(3 / 0.75, 4) && near(4 / (2 / 3), 6) && 3 / 1.5 < 3,
  'algebra 1': 5 * 5 + 10 === 35 && 2 * 5 + 25 === 35 && 4 * 4 + 6 === 22 && 4 + 18 === 22,
  geometry: near((9 * 4) / 6, 6) && near(5 / (4 / 6), 7.5) && (9 * 4) / 2 === 18,
  'algebra 2': [3, -1].every((t) => -16 * t * t + 32 * t + 48 === 0) && -16 + 32 + 48 === 64 && -64 + 64 + 48 === 48,
  trigonometry: near(Math.sin(rad(150)), 0.5) && near(Math.cos(rad(150)), -Math.sqrt(3) / 2) && near(Math.sin(rad(210)), -0.5) && near(Math.cos(rad(210)), -Math.sqrt(3) / 2),
  precalculus: 2 * 9 + 1 === 19 && 7 ** 2 === 49 && [0, -2].every((x) => 2 * x * x + 1 === (2 * x + 1) ** 2) && 2 * 4 + 1 === 9,
  calculus: near((4 - 1) / 1, 3) && near((1.5 ** 2 - 1) / 0.5, 2.5) && near((1.1 ** 2 - 1) / 0.1, 2.1) && Math.abs((3.000001 ** 2 - 9) / 0.000001 - 6) < 1e-4,
  physics: 2 * 4 === 8 && ((0 + 8) / 2) * 4 === 16 && 0.5 * 2 * 4 ** 2 === 16 && 0.5 * 2 * 6 ** 2 === 36 && [0, 1, 2, 3, 4].every((t) => 0.5 * 2 * t * t === [0, 1, 4, 9, 16][t]),
  water: atoms('2H2+O2') === atoms('2H2O'), ammonia: atoms('N2+3H2') === atoms('2NH3'),
  methane: atoms('CH4+2O2') === atoms('CO2+2H2O'), propane: atoms('C3H8+5O2') === atoms('3CO2+4H2O'),
  punnett: ['P', 'p'].flatMap((a) => ['P', 'p'].map((b) => a + b)).filter((x) => x === 'pp').length === 1 && ['P', 'p'].flatMap((a) => ['p', 'p'].map((b) => a + b)).filter((x) => x === 'pp').length === 2,
};
for (const [k, v] of Object.entries(maths)) ok(v, `worked example: ${k}`);

/* Atom counts in the drawings */
const count = (svg, el) => (svg.match(new RegExp(`atom-${el}`, 'g')) || []).length;
const { water, figures } = await import('../src/figures.mjs');
for (const k of ['before', 'apart', 'after']) same([count(water[k], 'H'), count(water[k], 'O')], [4, 2], `water drawing, ${k}: 4 H and 2 O`);
const [mb, ma] = figures.methane().split('>After<');
for (const [n, s] of [['before', mb], ['after', ma]]) same([count(s, 'C'), count(s, 'H'), count(s, 'O')], [1, 4, 4], `methane drawing, ${n}: 1 C, 4 H, 4 O`);

/* Wording that has been corrected once and shouldn't slip back */
const all = JSON.stringify(courses) + readFileSync(join(plain, 'index.html'), 'utf8') + readFileSync(join(plain, 'science.html'), 'utf8');
for (const [bad, why] of [[/Why does dividing by a fraction/, 'dividing by a fraction needs its condition'], [/the number in front of x/, 'slope is m in y = mx + b'], [/own proof that it worked/, 'one number is not proof of an inverse'], [/radian as a distance/, 'a radian is arc length over radius'], [/gene as it becomes a protein/, 'a gene does not become a protein'], [/physics that uses algebra/, 'say algebra-based physics'], [/A costs 25 \+ 10/, 'show the substitution']]) ok(!bad.test(all), `wording: ${why}`);
{ const g = readFileSync(join(plain, 'geometry.html'), 'utf8'); same((g.match(/online session/gi) || []).length, 1, 'geometry: one question about online sessions'); }
{ const faqs = readdirSync(plain).filter((f) => f.endsWith('.html')).reduce((n, f) => n + (readFileSync(join(plain, f), 'utf8').split('class="faq"')[1]?.match(/<details>/g) || []).length, 0); same(faqs, 65, 'FAQ: 65 questions in all'); }
{ const p = readFileSync(join(plain, 'privacy.html'), 'utf8').replace(/<[^>]+>/g, ''); for (const w of ['Gmail', 'Google Meet', 'Figma', 'GoatCounter', 'GitHub', 'Global Privacy Control', 'parent or guardian', 'under 13', 'ask me to delete it', 'stops passing those codes along and doesn’t count the visit.']) ok(p.includes(w), `privacy: covers ${w}`); ok(!/\b(comply|compliant|COPPA|GDPR|secure|never share)\b/i.test(p), 'privacy: no compliance or security claims'); }
const waiting = Object.entries(site.privacyFacts).filter(([, v]) => !v).map(([k]) => k);

let total = 0; const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : (total += statSync(p).size); }); walk(plain);
console.log(`Static checks: ${pass} passed, ${fails.length} failed. The site is ${Math.round(total / 1024)} KB.`);
if (waiting.length) console.log(`  WAITING FOR SAUD: privacy facts not on the page yet: ${waiting.join(', ')} (src/data/site.mjs)`);
fails.forEach((f) => console.log('  FAIL ' + f));
process.exitCode = fails.length ? 1 : 0;

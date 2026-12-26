/*
  Drives the real pages in Chrome: node test/browser.mjs
  Sections are independent and run side by side. Run one alone with: node test/browser.mjs "Campaign"
  Every request that would leave this computer is intercepted and recorded, so Square is never reached.
*/
import { chromium } from 'playwright-core';
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:https';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { serve } from '../scripts/serve.mjs';
import { goals } from '../src/data/site.mjs';
import { courses } from '../src/data/courses.mjs';

const BOOK = 'https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services';
const SERVICE = { general: BOOK, math: `${BOOK}/FJ2B6OEFNVZFHJMEDA7ST7KI`, science: `${BOOK}/KGHPFRTDSWJO7LXELK5K5564` };
/* The header and footer always offer both services. Everything else on a subject's page opens that subject. */
const subjectOf = (p) => (['chemistry', 'biology', 'physics', 'science'].includes(p) ? 'science' : ['index', 'privacy', '404'].includes(p) ? 'general' : 'math');
const wants = (p, place) => (place === 'guide' ? SERVICE.math : SERVICE[['header', 'footer'].includes(place) ? 'general' : subjectOf(p)]);
/* Stand-ins, never published, so the turning panel is still tested while the site has one review. */
const QUOTES = ['One', 'Two', 'Three', 'Four', 'Five'].map((q) => ({ quote: `${q} stand-in quote for testing.`, by: 'Test only' }));
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const pages = ['index', ...courses.map((c) => c.id), 'math', 'science', 'privacy'];
const landing = pages.filter((p) => p !== 'privacy');
const sections = []; let group;
const section = (name, run) => sections.push({ name, run });
const ok = (c, m) => { if (c) group.pass++; else group.fails.push(m); };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

let main, ads, browser;
const standIn = { seen: [], server: null };
async function setup() {
  const certs = mkdtempSync(join(tmpdir(), 'saud-cert-')), key = join(certs, 'k.pem'), cert = join(certs, 'c.pem');
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=book.squareup.com', '-keyout', key, '-out', cert], { stdio: 'ignore' });
  standIn.server = createServer({ key: readFileSync(key), cert: readFileSync(cert) }, (q, r) => { standIn.seen.push({ url: `https://${q.headers.host}${q.url}`, referer: q.headers.referer ?? null }); r.end('<title>Stand-in</title>'); });
  await new Promise((k) => standIn.server.listen(0, '127.0.0.1', k));
  /* Host the built site at a repository path, as GitHub Pages would. */
  const dir = mkdtempSync(join(tmpdir(), 'saud-site-'));
  build({ out: dir, siteUrl: 'https://example.org/saud-tutoring/' });
  main = await serve({ root: dir, base: '/saud-tutoring/' });
  const adsDir = mkdtempSync(join(tmpdir(), 'saud-ads-'));
  build({ out: adsDir, siteUrl: 'https://example.org/', advertising: { enabled: true, adapterFile: 'test/stub-adapter.js', allowedHosts: [] } });
  ads = await serve({ root: adsDir });
  /* No outside host can be reached, even by a tab the interceptor misses. Square's name points at the stand-in. */
  browser = await chromium.launch({ args: ['--ignore-certificate-errors', `--host-resolver-rules=MAP book.squareup.com 127.0.0.1:${standIn.server.address().port}, MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`], executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
}

async function open({ width = 1280, height = 900, signal, js = true, touch = false, slowFonts = false, slow = 0, block, motion = 'reduce' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: js, hasTouch: touch, reducedMotion: motion });
  ctx.setDefaultTimeout(8000);
  const log = { outside: [], events: [], errors: [], failed: [] };
  await ctx.exposeBinding('__log', (_s, type, detail) => log.events.push({ type, detail }));
  await ctx.addInitScript((sig) => {
    if (sig === 'gpc') Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true });
    if (sig === 'dnt') Object.defineProperty(Navigator.prototype, 'doNotTrack', { get: () => '1' });
    const send = EventTarget.prototype.dispatchEvent;
    EventTarget.prototype.dispatchEvent = function (e) { if (e instanceof CustomEvent) window.__log(e.type, e.detail); return send.call(this, e); };
    window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((x) => { if (!x.hadRecentInput) window.__cls += x.value; })).observe({ type: 'layout-shift', buffered: true });
  }, signal);
  await ctx.route('**/*', async (route) => {
    const r = route.request(), u = new URL(r.url());
    if (u.hostname === 'localhost') { if (block && block.test(u.pathname)) return route.abort(); if (slow) await new Promise((k) => setTimeout(k, slow)); if (slowFonts && u.pathname.endsWith('.woff2')) await new Promise((k) => setTimeout(k, 500)); return route.continue(); }
    const h = await r.allHeaders();
    log.outside.push({ url: r.url(), method: r.method(), referer: h.referer ?? null, nav: r.isNavigationRequest() });
    return route.fulfill({ contentType: 'text/html', body: '<title>Intercepted</title>' });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => log.errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && log.errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && log.failed.push(r.url()));
  return { ctx, page, log, go: (p, q = '') => page.goto(`${main.url}${p}.html${q}`) };
}

/* ---------- 1. Layout and accessibility at every width ---------- */
/* 640 px is a 1280 px window at 200% zoom. */
for (const width of [320, 375, 390, 430, 640, 768, 1024, 1440]) section(`Layout and accessibility, 14 pages at ${width} px`, async () => {
  const s = await open({ width, height: width < 700 ? 844 : 900 });
  for (const p of pages) {
    const at = `${p} at ${width}`;
    await s.go(p); await s.page.evaluate(() => document.fonts.ready);
    const m = await s.page.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.sr'); };
      const w = document.documentElement.clientWidth;
      const over = [...document.querySelectorAll('main *, header *, footer *')].filter((e) => vis(e) && !e.closest('svg') && !e.closest('.skip') && e.getBoundingClientRect().right > w + 1).slice(0, 3).map((e) => e.className || e.tagName);
      const small = [...document.querySelectorAll('a, button, summary, select')].filter((e) => vis(e) && !e.closest('p:not(.actions):not(.crumb)') && !e.classList.contains('skip') && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim());
      const mark = document.querySelector('.wordmark').getBoundingClientRect(), txt = document.querySelector('.wordmark img').getBoundingClientRect(), btn = document.querySelector('.top [data-book]').getBoundingClientRect();
      const b = document.querySelector('[data-book=hero]')?.getBoundingClientRect();
      return { scroll: document.documentElement.scrollWidth - w, over, small, header: txt.right <= btn.left, heroBook: b ? b.bottom : 0, h: innerHeight, mark: mark.height };
    });
    ok(m.scroll <= 0, `${at}: scrolls sideways by ${m.scroll}`);
    same(m.over, [], `${at}: nothing past the right edge`);
    same(m.small, [], `${at}: controls at least 44 px tall`);
    ok(m.header, `${at}: header items overlap`);
    ok(m.heroBook <= m.h, `${at}: booking button on the first screen`);
    const rows = await s.page.evaluate(() => { const n = {}; document.querySelectorAll('.chips li').forEach((l) => { const y = Math.round(l.getBoundingClientRect().top); n[y] = (n[y] || 0) + 1; }); return Object.values(n); });
    if (rows.length) same(rows, width < 700 ? [2, 2, 2, 2, 2] : [5, 5], `${at}: courses in even rows`);
    await s.page.evaluate(axe);
    const v = await s.page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then((r) => r.violations.map((x) => `${x.id} (${x.nodes.map((n) => n.target).slice(0, 2).join('; ')})`)));
    same(v, [], `${at}: axe accessibility rules`);
  }
  same(s.log.errors, [], `${width}: console errors`); same(s.log.failed, [], `${width}: missing files`); same(s.log.outside, [], `${width}: outside requests`);
  await s.ctx.close();
});
section('Accessibility with everything open', async () => { /* Everything revealed: contrast and rules for hidden states too. */
  const s = await open({ width: 390, height: 844 }); await s.go('index');
  for (const id of ['math', 'science']) { await s.page.click(`[data-show=${id}]`); for (let i = 0; i < 4; i++) await s.page.click(`[data-lesson=${id}] [data-next]`); }
  await s.page.selectOption('#g-course', 'biology'); await s.page.selectOption('#g-goal', 'homework');
  await s.page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  await s.page.evaluate(axe);
  same(await s.page.evaluate(() => window.axe.run().then((r) => r.violations.map((x) => x.id + x.nodes[0].target))), [], 'homepage with everything open: axe');
  await s.ctx.close();
});

/* ---------- 2. Menu, keyboard, FAQ ---------- */
section('Mobile menu by touch and keyboard', async () => {
  const s = await open({ width: 390, height: 844, touch: true });
  await s.go('chemistry');
  const isOpen = () => s.page.evaluate(() => document.querySelector('.menu').open);
  await s.page.tap('.menu summary'); ok(await isOpen(), 'menu opens by touch');
  same(await s.page.locator('.menu nav a').allTextContents(), ['About Saud', 'Courses', 'How I teach', 'Session and price', 'FAQ'], 'menu links');
  await s.page.keyboard.press('Escape'); ok(!(await isOpen()), 'Escape closes the menu');
  same(await s.page.evaluate(() => document.activeElement.textContent), 'Menu', 'focus returns to the menu button');
  await s.page.keyboard.press('Enter'); ok(await isOpen(), 'menu opens by keyboard');
  await s.page.keyboard.press('Tab'); same(await s.page.evaluate(() => document.activeElement.textContent), 'About Saud', 'Tab enters the menu');
  await s.page.touchscreen.tap(20, 800); ok(!(await isOpen()), 'tapping outside closes it');
  for (const [label, hash] of [['About Saud', '#about'], ['How I teach', '#example'], ['Session and price', '#session'], ['FAQ', '#questions']]) {
    await s.page.tap('.menu summary'); await s.page.tap(`.menu a:has-text("${label}")`); same(s.page.url(), `${main.url}chemistry.html${hash}`, `${label} stays on the course page`);
  }
  await s.page.tap('.menu summary'); await s.page.tap('.menu a:has-text("Courses")'); await s.page.waitForURL('**/index.html#courses');
  ok(true, 'menu link reaches the course list');
  await s.page.tap('.menu summary'); await s.page.tap('.menu a:has-text("FAQ")'); ok(!(await isOpen()), 'same-page link closes the menu');
  await s.ctx.close();

});
section('Keyboard travel through whole pages', async () => {
  for (const [p, width] of [['index', 1440], ['index', 390], ['algebra-2', 390]]) {
    const k = await open({ width, height: 844 }); await k.go(p);
    let n = 0, hidden = [], noRing = []; const seen = [];
    for (; n < 90; n++) {
      await k.page.keyboard.press('Tab');
      const f = await k.page.evaluate(() => {
        const e = document.activeElement; if (!e || e === document.body) return null;
        const r = e.getBoundingClientRect(), c = getComputedStyle(e), top = document.querySelector('.top').getBoundingClientRect().bottom;
        const inHead = !!e.closest('.top') || e.classList.contains('skip');
        return { t: e.textContent.trim().slice(0, 40) || e.id, ring: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2, seen: r.height > 0 && (inHead || r.top >= top - 1) && r.bottom <= innerHeight + 1, y: r.top + scrollY, inHead };
      });
      if (!f) break; seen.push(f); if (!f.ring) noRing.push(f.t); if (!f.seen) hidden.push(f.t);
    }
    ok(seen.length > 15, `${p} ${width}: keyboard reaches ${seen.length} controls`);
    same(noRing, [], `${p} ${width}: visible focus`); same(hidden, [], `${p} ${width}: focused control not covered or off screen`);
    same(seen[0]?.t, 'Skip to the main content', `${p} ${width}: skip link first`);
    await k.ctx.close();
  }
});
section('FAQ disclosures', async () => {
  const f = await open(); let count = 0;
  for (const p of landing) {
    await f.go(p);
    for (const q of await f.page.locator('.faq details').all()) {
      await q.locator('summary').focus(); await f.page.keyboard.press('Enter');
      ok(await q.locator('p').isVisible(), `${p}: answer opens`); await f.page.keyboard.press('Space');
      ok(!(await q.locator('p').isVisible()), `${p}: answer closes`); count++;
    }
  }
  same(count, 65, 'every FAQ answer tried');
  group.notes.push(`${count} FAQ disclosures opened and closed by keyboard`);
  await f.ctx.close();
});

/* ---------- 3. Worked examples ---------- */
section('Worked examples', async () => {
  const s = await open({ width: 390, height: 844 }); await s.go('index');
  for (const id of ['math', 'science']) {
    const L = s.page.locator(`[data-lesson=${id}]`), other = s.page.locator(`[data-lesson=${id === 'math' ? 'science' : 'math'}]`);
    await s.page.locator(`[data-show=${id}]`).focus(); await s.page.keyboard.press('Enter');
    ok(await L.isVisible() && !(await other.isVisible()), `${id}: switch shows one example`);
    same(await s.page.getAttribute(`[data-show=${id}]`, 'aria-pressed'), 'true', `${id}: switch state announced`);
    same(await L.locator('.step:visible').count(), 1, `${id}: starts at step 1`);
    await L.locator('[data-next]').focus();
    for (let n = 2; n <= 5; n++) {
      await s.page.keyboard.press('Enter');
      same(await L.locator('.step:visible').count(), n, `${id}: step ${n} appears`);
      ok((await L.locator('[data-say]').textContent()).startsWith(`Step ${n}.`), `${id}: step ${n} announced`);
      ok(await L.locator('.step').nth(n - 1).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), `${id}: step ${n} is on screen`);
    }
    ok(!(await L.locator('[data-next]').isVisible()), `${id}: no next button after the last step`);
    same(await s.page.evaluate(() => document.activeElement.textContent), 'Start over', `${id}: focus moves to Start over`);
    await L.locator('.answer summary').click(); ok(await L.locator('.answer p').isVisible(), `${id}: thinking can be checked`);
    await L.locator('[data-reset]').click(); same(await L.locator('.step:visible').count(), 1, `${id}: reset`);
  }
  await s.page.setViewportSize({ width: 1440, height: 900 }); await s.page.click('[data-show=math]');
  for (let i = 0; i < 4; i++) await s.page.click('[data-lesson=math] [data-next]');
  const w = await s.page.evaluate(() => [...document.querySelectorAll('[data-lesson=math] .bar')].map((b) => { const full = b.getBoundingClientRect().width; return [...b.children].map((c) => Math.round((c.getBoundingClientRect().width / full) * 100)); }));
  same(w, [[100], [80, 20], [16, 16, 16, 16, 16], [80, 16, 4]], 'bars drawn in true proportion');
  await s.ctx.close();
  const c = await open();
  for (const x of courses) { await c.go(x.id); await c.page.click('.c-try summary'); ok(await c.page.locator('.c-try .answer p').isVisible(), `${x.id}: answer opens`); same(await c.page.locator('.c-steps li').count(), x.example.steps.length, `${x.id}: all steps shown`); }
  await c.ctx.close();
});

/* ---------- 4. Course links and the 40 combinations ---------- */
for (const width of [390, 1440]) section(`Ten course links and all 40 combinations at ${width} px`, async () => {
  const s = await open({ width, height: 900 });
  for (const c of courses) {
    await s.go('index'); await s.page.click(`#courses .chips a[href="${c.id}.html"]`); await s.page.waitForURL(`**/${c.id}.html`);
    same(await s.page.textContent('h1'), `Online ${c.name} Tutoring with Saud`, `${c.id} opens from the homepage at ${width}`);
  }
  await s.go('index'); const before = s.page.url(), events = s.log.events.length;
  for (const c of courses) for (const g of goals) {
    await s.page.selectOption('#g-course', c.id); await s.page.selectOption('#g-goal', g.id);
    const t = await s.page.innerText('#g-out'), [focus, detail, bring] = c.goals[g.id];
    ok(t.includes(focus) && t.includes(detail) && t.includes(bring), `${c.id} + ${g.id}: right suggestion`);
    same(await s.page.getAttribute('#g-out [data-book]', 'href'), SERVICE[c.group], `${c.id} + ${g.id}: Square link for ${c.group}`);
    same(await s.page.getAttribute('#g-out .link', 'href'), `${c.id}.html`, `${c.id} + ${g.id}: course link`);
  }
  same(s.page.url(), before, 'choices never reach the address bar'); same(s.log.events.length, events, 'choices cause no events'); same(s.log.outside, [], 'choices cause no requests');
  same(await s.page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, ''], 'choices are not stored');
  await s.page.reload(); same(await s.page.evaluate(() => [...document.querySelectorAll('.blanks select')].map((x) => x.value)), ['', ''], 'reload clears the choices');
  await s.ctx.close();
});

/* ---------- 5. Every booking button ---------- */
for (const width of [390, 1440]) for (const [part, list] of [['home, math courses to Trigonometry', pages.slice(0, 6)], ['remaining pages', [...pages.slice(6), '404']]]) section(`Every booking and availability button at ${width} px, ${part}`, async () => {
  let n = 0;
  const q = '?utm_source=google&gclid=TeSt_1234567890abc';
    const s = await open({ width, height: 900 });
    for (const p of list) {
      await s.go(p, q);
      if (p === 'index') { await s.page.selectOption('#g-course', 'geometry'); await s.page.selectOption('#g-goal', 'test'); }
      const total = await s.page.locator('a[data-book]').count();
      for (let i = 0; i < total; i++) {
        await s.go(p, q);
        if (p === 'index') { await s.page.selectOption('#g-course', 'geometry'); await s.page.selectOption('#g-goal', 'test'); }
        const a = s.page.locator('a[data-book]').nth(i), place = await a.getAttribute('data-book');
        s.log.outside.length = 0; s.log.events.length = 0;
        if (i % 2) await a.click(); else { await a.focus(); await s.page.keyboard.press('Enter'); }
        const to = wants(p, place); await s.page.waitForURL(to); n++;
        same(s.log.outside.filter((r) => r.nav), [{ url: to, method: 'GET', referer: null, nav: true }], `${p} ${place} ${width}: exact address, no referrer`);
        same(s.log.outside.filter((r) => !r.nav && !r.url.endsWith('favicon.ico')), [], `${p} ${place} ${width}: no other request`);
        same(s.log.events, [{ type: 'booking_click', detail: { page: p === 'index' ? 'home' : p === '404' ? 'not-found' : p, placement: place } }], `${p} ${place} ${width}: one minimal event`);
        same(await s.page.evaluate(() => document.referrer), '', `${p} ${place} ${width}: Square sees no referrer`);
      }
    }
    await s.ctx.close();
  group.notes.push(`${n} booking-button activations, half by mouse and half by keyboard, all intercepted before Square`);
});
section('Booking in a new tab, and right-click', async () => {
  const s = await open(); await s.go('index'); s.log.events.length = 0;
  /* Chrome starts this tab outside the interceptor, so it lands on a stand-in for Square on this computer. */
  const [tab] = await Promise.all([s.ctx.waitForEvent('page'), s.page.click('[data-book=hero]', { button: 'middle' })]); await tab.waitForURL(BOOK);
  same(s.log.events.length, 1, 'open in a new tab: one event');
  same(standIn.seen.filter((r) => !r.url.endsWith('favicon.ico')), [{ url: BOOK, referer: null }], 'open in a new tab: exact address, no referrer');
  s.log.events.length = 0; await s.page.click('[data-book=hero]', { button: 'right' }); same(s.log.events, [], 'right-click: no event');
  await s.ctx.close();
});

/* ---------- 6. Campaign codes ---------- */
section('Campaign codes, page views and privacy signals', async () => {
  const good = { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'chem-spring_26', utm_id: '1234567', utm_content: 'ad.2', utm_term: 'chemistry-tutor', gclid: 'EAIaIQobChMI_test-123', gbraid: '0AAAAAtest_gbraid', wbraid: 'Cj0KCQtest_wbraid', fbclid: 'IwZXh0bgNhZW0_test-1' };
  const all = '?' + new URLSearchParams(good);
  const params = (u) => Object.fromEntries(new URL(u).searchParams);
  let s = await open();
  await s.go('chemistry', all);
  same(s.log.events, [{ type: 'landing_page_view', detail: { page: 'chemistry' } }], 'tagged visit: one page view with only the page name');
  same(await s.page.getAttribute('link[rel=canonical]', 'href'), 'https://example.org/saud-tutoring/chemistry.html', 'canonical has no campaign codes');
  await s.page.click('.chips a:has-text("Biology")'); await s.page.waitForURL('**/biology.html**'); same(params(s.page.url()), good, 'all ten codes carried to another course');
  await s.page.click('.crumb a'); await s.page.waitForURL('**/index.html**'); same(params(s.page.url()), good, 'carried to the homepage'); same(new URL(s.page.url()).hash, '#courses', 'anchor kept');
  await s.page.selectOption('#g-course', 'geometry'); await s.page.selectOption('#g-goal', 'test');
  await s.page.click('#g-out .link'); await s.page.waitForURL('**/geometry.html**'); same(params(s.page.url()), good, 'carried from the guide, without the choices');
  same(await s.page.evaluate(() => [...document.querySelectorAll('[data-book]')].every((a) => a.href.startsWith('https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services') && !/[?#]/.test(a.href))), true, 'Square links untouched');
  same(await s.page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, ''], 'codes are not stored');
  await s.go('algebra-1'); await s.page.click('.chips a:has-text("Geometry")'); await s.page.waitForURL('**/geometry.html'); same(new URL(s.page.url()).search, '', 'untagged visit: clean links');
  const next = async (q) => { await s.go('algebra-1', q); return params(new URL(await s.page.getAttribute('.chips a', 'href'), s.page.url()).href); };
  same(await next('?utm_source=google&email=a%40b.com&student=Sam&course=algebra&ref=x'), { utm_source: 'google' }, 'unknown fields dropped');
  same(await next('?utm_source=google&utm_source=bing&utm_medium=cpc'), { utm_medium: 'cpc' }, 'duplicated field dropped');
  same(await next('?utm_term=my+child+is+failing&utm_content=sam%40mail.com&utm_campaign=%3Cscript%3E&utm_medium=' + 'a'.repeat(65)), {}, 'free text, email, markup and overlong values dropped');
  same(await next('?gclid=short&fbclid=' + 'a'.repeat(256) + '&wbraid=has%20space%20in%20it&utm_id='), {}, 'malformed click IDs dropped');
  same(await next('?UTM_SOURCE=google&utm_source=javascript:alert(1)'), {}, 'wrong case and script text dropped');
  await s.go('privacy'); s.log.events.length = 0; await s.page.reload(); same(s.log.events, [], 'privacy page is not a landing page');
  for (const p of landing) { s.log.events.length = 0; await s.go(p); same(s.log.events, [{ type: 'landing_page_view', detail: { page: p === 'index' ? 'home' : p } }], `${p}: one page view`); }
  await s.go('index'); await s.page.click('[data-book=hero]'); await s.page.waitForURL(BOOK); s.log.events.length = 0; await s.page.goBack(); await s.page.waitForSelector('h1');
  ok(s.log.events.every((e) => e.type === 'landing_page_view'), 'coming back from Square is never treated as a booking'); 
  await s.go('index', '?purchase=true&status=paid&booking=confirmed'); ok(s.log.events.every((e) => e.type === 'landing_page_view'), 'address-bar claims of payment do nothing');
  await s.ctx.close();
  for (const signal of ['gpc', 'dnt']) {
    s = await open({ signal }); await s.go('chemistry', all);
    same(await s.page.getAttribute('.chips a', 'href'), 'pre-algebra.html', `${signal}: codes not carried`);
    await s.page.click('[data-book=hero]'); await s.page.waitForURL(SERVICE.science);
    same(s.log.events, [], `${signal}: no events at all`); same(s.log.outside.filter((r) => r.nav).map((r) => [r.url, r.referer]), [[SERVICE.science, null]], `${signal}: booking still works`);
    await s.ctx.close();
  }
});

/* ---------- 7. Advertising consent ---------- */
section('Advertising: off by default, and consent in a separate test build', async () => {
  let s = await open(); await s.go('privacy');
  same(await s.page.evaluate(() => [SaudTutoring.consent.state(), SaudTutoring.consent.allow(), SaudTutoring.registerAdapter({ start() { window.__ran = 1; } }), window.__ran ?? null, localStorage.length]), ['unavailable', 'unavailable', false, null, 0], 'delivered site: consent and adapters cannot be switched on');
  same(await s.page.locator('[data-consent]').count(), 0, 'delivered site: no consent control');
  const blocked = await s.page.evaluate(async () => { try { await fetch('https://www.facebook.com/tr'); return false; } catch { return true; } });
  ok(blocked && s.log.outside.length === 0, 'delivered site: security policy stops outside requests');
  await s.ctx.close();

  const state = (p) => p.evaluate(() => ({ state: SaudTutoring.consent.state(), ...window.__adapter }));
  s = await open(); await s.page.goto(ads.url + 'chemistry.html');
  same(await state(s.page), { state: 'denied', started: 0, stopped: 0, events: [] }, 'test build: nothing runs before a choice');
  await s.page.goto(ads.url + 'privacy.html'); await s.page.click('[data-consent-allow]');
  same((await state(s.page)).state, 'granted', 'opt-in works'); same((await state(s.page)).started, 1, 'adapter starts once');
  await s.page.goto(ads.url + 'chemistry.html?utm_source=google&gclid=TeSt_1234567890abc');
  same(await state(s.page), { state: 'granted', started: 1, stopped: 0, events: [['landing_page_view', { page: 'chemistry' }]] }, 'after opt-in the adapter hears one minimal event');
  await s.page.goto(ads.url + 'privacy.html'); await Promise.all([s.page.waitForNavigation(), s.page.click('[data-consent-withdraw]')]);
  same(await state(s.page), { state: 'denied', started: 0, stopped: 0, events: [] }, 'withdrawal reloads without the adapter');
  same(await s.page.evaluate(() => localStorage.length), 0, 'withdrawal clears the stored choice');
  await s.page.goto(ads.url + 'chemistry.html'); same((await state(s.page)).events, [], 'nothing measured after withdrawal'); same(s.log.outside, [], 'no advertising requests');
  await s.ctx.close();
  for (const signal of ['gpc', 'dnt']) {
    s = await open({ signal }); await s.page.goto(ads.url + 'privacy.html');
    same(await s.page.evaluate(() => { localStorage.setItem('saud-ad-consent', 'granted'); return [SaudTutoring.consent.state(), SaudTutoring.consent.allow(), window.__adapter.started]; }), ['blocked', 'blocked', 0], `${signal}: overrides consent`);
    ok(!(await s.page.locator('[data-consent-allow]').isVisible()), `${signal}: no opt-in button`);
    await s.ctx.close();
  }
});

/* ---------- 8. Without JavaScript, hosting path, stability ---------- */
section('Without JavaScript, repository-path hosting and the 404 page', async () => {
  let s = await open({ js: false, width: 390, height: 844 }); await s.go('index');
  same(await s.page.locator('.step:visible').count(), 10, 'no JavaScript: both examples fully shown');
  same(await s.page.locator('.lesson-controls:visible, .switch:visible, .guide-tool:visible').count(), 0, 'no JavaScript: no dead controls');
  same(await s.page.locator('.guide-static li:visible').count(), 4, 'no JavaScript: goals still listed');
  await s.page.click('.menu summary'); ok(await s.page.locator('.menu nav').isVisible(), 'no JavaScript: menu opens');
  await s.page.click('.menu summary'); await s.page.click('.faq summary >> nth=0'); ok(await s.page.locator('.faq p').first().isVisible(), 'no JavaScript: FAQ opens');
  await s.page.click('[data-book=hero]'); await s.page.waitForURL(BOOK); same(s.log.outside.filter((r) => r.nav).map((r) => [r.url, r.referer]), [[BOOK, null]], 'no JavaScript: booking works without a referrer');
  await s.ctx.close();
  s = await open(); const r = await s.page.goto(main.url + 'nope/deeper/page'); same(r.status(), 404, 'unknown address returns the 404 page');
  same(await s.page.evaluate(() => getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)' || getComputedStyle(document.querySelector('.btn')).backgroundColor), 'rgb(16, 60, 52)', '404 page keeps its styles at a nested address');
  await s.page.click('main .btn'); await s.page.waitForURL('**/saud-tutoring/index.html'); ok(true, '404 leads home'); await s.ctx.close();
});
for (const width of [320, 360, 390, 430, 768, 1440]) section(`Layout stability with slow fonts at ${width} px`, async () => {
  let worst = 0;
  const s = await open({ width, height: 844, slowFonts: true, motion: 'no-preference' }), waiting = [...pages];
  /* Four tabs at a time. Each waits for its fonts, then a little longer for anything late. */
  await Promise.all([1, 2, 3, 4].map(async () => {
    const tab = await s.ctx.newPage();
    while (waiting.length) {
      const p = waiting.shift(); await tab.goto(`${main.url}${p}.html`); await tab.evaluate(() => document.fonts.ready);
      ok(await tab.evaluate(() => document.fonts.check('900 20px Overlock')), `${p} ${width}: fonts arrived`); await tab.waitForTimeout(400);
      const c = await tab.evaluate(() => window.__cls); worst = Math.max(worst, c); ok(c < 0.05, `${p} ${width}: layout shift ${c.toFixed(3)}`);
    }
  }));
  await s.ctx.close();
  group.notes.push(`Largest layout shift with fonts delayed half a second: ${worst.toFixed(3)} (good is under 0.1)`);
});
/* ---------- The homepage lesson with its moving drawing ---------- */
const staged = (page) => page.evaluate(() => document.documentElement.classList.contains('staged'));
const look = (page, id) => page.evaluate((i) => {
  const L = document.querySelector(`[data-lesson=${i}]`), box = (e) => e.getBoundingClientRect();
  const seen = [...L.querySelectorAll('.step')].filter((e) => getComputedStyle(e).visibility === 'visible');
  const stage = box(L.querySelector('.stage')), text = box(seen[0].querySelector('h4')), last = Math.max(...[...seen[0].children].map((e) => box(e).bottom));
  const add = L.querySelector('[data-p=add] rect'), base = L.querySelector('[data-p=base]'), axis = L.querySelector('[data-p=axis80]');
  return {
    seen: seen.map((e) => [...L.querySelectorAll('.step')].indexOf(e) + 1), count: L.querySelector('.count').textContent, say: L.querySelector('[data-say]').textContent,
    label: L.querySelector('.stage').getAttribute('aria-label'), wanted: seen[0].getAttribute('data-label'),
    clear: last <= box(L.querySelector('.lesson-controls')).top + 1, apart: stage.right <= text.left || stage.bottom <= text.top + 1, wide: document.documentElement.scrollWidth <= innerWidth,
    setup: box(L.querySelector('.lesson-head p')).height > 15 && box(L.querySelector('.lesson-head p')).width > 100, y: Math.round(box(L.querySelector('.lesson-controls')).top - box(L).top),
    axis: axis && +axis.getAttribute('opacity'), end: add && Math.round(((box(add).right - box(base).left) / box(base).width) * 80),
    atoms: [...L.querySelectorAll('.stage [data-p=atom]')].map((e) => e.textContent.trim()).sort().join(''),
    bonds: [...L.querySelectorAll('.stage [data-p=bond]')].map((e) => Math.round(e.getAttribute('opacity'))).join(''),
  };
}, id);
for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [844, 390], [320, 640]]) section(`Lesson buttons and moving drawing at ${width} by ${height}`, async () => {
  const s = await open({ width, height, motion: 'no-preference' }); await s.go('index'); await s.page.evaluate(() => document.fonts.ready);
  ok(await staged(s.page), 'the moving drawing is on');
  for (const id of ['math', 'science']) {
    await s.page.click(`[data-show=${id}]`); const L = s.page.locator(`[data-lesson=${id}]`), ys = new Set();
    for (const n of [1, 2, 3, 4, 5]) {
      if (n > 1) {
        await L.locator('[data-next]').focus(); await s.page.keyboard.press('Enter');
        /* The words change with the press, not after the drawing. */
        const at = await look(s.page, id); same([at.count, at.seen, at.say.startsWith(`Step ${n}.`), at.label === at.wanted], [`Step ${n} of 5`, [n], true, true], `${id} ${n}: count, step, announcement and drawing label change at once`);
        await s.page.waitForTimeout(800);
      }
      const v = await look(s.page, id); if (n < 5) ys.add(v.y);
      same(v.seen, [n], `${id} ${n}: only that step shows`); ok(v.label.length > 12, `${id} ${n}: drawing is described`);
      for (const k of ['clear', 'apart', 'wide', 'setup']) ok(v[k], `${id} ${n}: layout ${k}`);
      if (id === 'math') same(v.axis, n === 1 ? 0 : 1, `math ${n}: $80 on the number line only from step 2`);
      if (id === 'math' && n === 4) same(v.end, 96, 'the moved $16 ends at $96');
      if (id === 'science') { same(v.atoms, 'HHHHOO', `science ${n}: 4 H and 2 O`); same(v.bonds, { 1: '11110000', 2: '00000000' }[n] || '00001111', `science ${n}: bonds`); }
    }
    ok(Math.max(...ys) - Math.min(...ys) <= 1, `${id}: the buttons stay put`);
    same(await s.page.evaluate(() => document.activeElement.textContent), 'Start over', `${id}: focus moves to Start over`);
    await L.locator('.answer summary').click(); ok((await look(s.page, id)).clear, `${id}: the open answer fits`);
    await s.page.evaluate(axe); same(await s.page.evaluate(() => window.axe.run().then((r) => r.violations.map((x) => x.id + x.nodes[0].target))), [], `${id}: axe`);
    await L.locator('[data-reset]').click(); await s.page.waitForTimeout(800); const back = await look(s.page, id);
    same([back.seen, back.count, back.axis || 0, await L.locator('.answer').evaluate((d) => d.open)], [[1], 'Step 1 of 5', 0, false], `${id}: Start over resets everything`);
  }
  await s.ctx.close();
});
section('Scrolling never changes the lesson step', async () => {
  for (const [width, height, motion] of [[1280, 800, 'no-preference'], [390, 844, 'no-preference'], [390, 844, 'reduce']]) {
    const s = await open({ width, height, motion }); await s.go('index'); await s.page.click('[data-lesson=math] [data-next]');
    const count = () => s.page.textContent('[data-lesson=math] .count'), seen = [];
    for (let i = 0; i <= 14; i++) { await s.page.evaluate((k) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * k, behavior: 'instant' }), i / 14); await s.page.waitForTimeout(40); seen.push(await count()); }
    same([...new Set(seen)], ['Step 2 of 5'], `${width} ${motion}: still on step 2 after scrolling the whole page`); await s.ctx.close();
  }
  /* Two quick presses go two steps. */
  const s = await open({ motion: 'no-preference' }); await s.go('index'); await s.page.locator('[data-lesson=math] [data-next]').focus(); await s.page.keyboard.press('Enter'); await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(900);
  same((await look(s.page, 'math')).seen, [3], 'two quick presses reach step 3');
  await s.page.emulateMedia({ reducedMotion: 'reduce' }); await s.page.waitForTimeout(100);
  same([await staged(s.page), await s.page.locator('[data-lesson=math] .step:visible').count(), await s.page.locator('.stage:visible').count()], [false, 3, 0], 'asking for less motion gives stacked steps at the same place'); await s.ctx.close();
  const n = await open({ js: false, motion: 'no-preference' }); await n.go('index');
  same([await n.page.locator('.stage:visible').count(), await n.page.locator('.step:visible').count()], [0, 10], 'no JavaScript: every step shows, no moving picture'); await n.ctx.close();
});
section('Links to a section stop just below the header', async () => {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 640]]) {
    const s = await open({ width, height, motion: 'no-preference' });
    for (const p of ['index', 'chemistry', 'math']) for (const id of p === 'index' ? ['about', 'courses', 'example', 'session', 'questions'] : p === 'math' ? ['courses', 'session', 'questions'] : ['about', 'example', 'session', 'questions']) for (const fresh of [true, false]) {
      if (fresh) await s.go(p, `#${id}`); else { await s.go(p); await s.page.evaluate((i) => document.querySelector(`a[href="#${i}"]`).click(), id); }
      await s.page.evaluate(() => document.fonts.ready); await s.page.waitForTimeout(250);
      const v = await s.page.evaluate((i) => { const e = document.getElementById(i), bar = document.querySelector('.top').getBoundingClientRect().bottom, h = e.querySelector('h1,h2,h3'); return { gap: Math.round(e.getBoundingClientRect().top - bar), head: Math.round(h.getBoundingClientRect().top - bar), end: innerHeight + scrollY >= document.documentElement.scrollHeight - 2 }; }, id);
      ok(v.head >= 8 && (v.end || (v.gap >= 14 && v.gap <= 18)), `${p} #${id} at ${width}${fresh ? ', opened directly' : ', pressed'}: gap ${v.gap}, heading ${v.head}`);
    }
    await s.ctx.close();
  }
});
section('Email address can be copied, and intro-call links are counted as interest', async () => {
  const s = await open({ width: 390, height: 844 }); await s.ctx.grantPermissions(['clipboard-read', 'clipboard-write']); await s.go('index');
  same(await s.page.locator('.copy-btn:visible').count(), 1, 'one copy button, by the price');
  for (const i of [0]) { await s.page.evaluate(() => navigator.clipboard.writeText('')); await s.page.locator('.copy-btn').nth(i).focus(); await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(100);
    same([await s.page.evaluate(() => navigator.clipboard.readText()), await s.page.locator('.copy [role=status]').nth(i).textContent()], ['solvewithsaud@gmail.com', 'Email address copied.'], 'copy button: copies and says so');
    ok(await s.page.locator('.copy-btn.done .tick').isVisible() && !(await s.page.locator('.copy-btn .sheets').isVisible()), 'copy button: shows a tick'); }
  { const b = await s.page.locator('.copy-btn').boundingBox(); same([b.width, b.height, await s.page.getAttribute('.copy-btn', 'aria-label')], [44, 44, 'Copy email address'], 'copy button: small, square and named'); }
  await s.page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); }); await s.page.locator('.copy-btn').first().click(); await s.page.waitForTimeout(100);
  same(await s.page.evaluate(() => String(getSelection())), 'solvewithsaud@gmail.com', 'copying blocked: the address is selected instead');
  await s.page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault())); s.log.events.length = 0;
  for (const place of ['hero', 'price', 'questions']) await s.page.click(`[data-call=${place}]`);
  same(s.log.events, ['hero', 'price', 'questions'].map((placement) => ({ type: 'intro_call_click', detail: { page: 'home', placement } })), 'one small event each'); await s.ctx.close();
  const n = await open({ js: false }); await n.go('index'); same([await n.page.locator('.copy-btn:visible').count(), await n.page.locator('.address:visible').count()], [0, 2], 'no JavaScript: address shown, no dead button'); await n.ctx.close();
});
section('What a screen reader is given', async () => {
  const s = await open({ width: 1440, motion: 'no-preference' }); const cdp = await s.ctx.newCDPSession(s.page);
  for (const p of landing) {
    await s.go(p); await s.page.waitForTimeout(150);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree'), named = nodes.filter((n) => !n.ignored).map((n) => ({ role: n.role?.value, name: n.name?.value || '' }));
    const glyphs = await s.page.evaluate(() => [...document.querySelectorAll('.drift span')].map((e) => e.textContent)), inHero = await s.page.evaluate(() => [...document.querySelectorAll('.drift, .drift *')].every((e) => e.closest('[aria-hidden=true]')));
    ok(inHero, `${p}: decorative symbols hidden ${glyphs.join(' ')}`);
    const heads = await s.page.evaluate(() => [...document.querySelectorAll('[data-words]')].map((h) => h.getAttribute('aria-label')));
    for (const h of heads) ok(named.some((n) => n.role === 'heading' && n.name === h) && await s.page.evaluate((x) => { const e = [...document.querySelectorAll('[data-words]')].find((n) => n.getAttribute('aria-label') === x); return [...e.childNodes].every((n) => n.nodeType === 1 && n.getAttribute('aria-hidden') === 'true'); }, h), `${p}: "${h}" is one heading, not loose words`);
    const inner = await s.page.evaluate(() => [...document.querySelectorAll('svg[role=img] text')].filter((t) => !t.closest('[aria-hidden=true]')).length); same(inner, 0, `${p}: words inside drawings are not read one by one`);
    ok(named.filter((n) => ['image', 'img'].includes(n.role)).every((n) => n.name), `${p}: every exposed image has a name`);
  }
  await s.ctx.close();
});
section('Slow network, and scripts that never arrive', async () => {
  const s = await open({ width: 390, height: 844, slow: 700, motion: 'no-preference' }); await s.go('chemistry'); await s.page.evaluate(() => document.fonts.ready); await s.page.waitForTimeout(300);
  ok(await s.page.locator('h1').isVisible() && await s.page.locator('[data-book=hero]').isVisible(), 'every file 0.7 s late: page complete'); await s.ctx.close();
  for (const block of [/site\.js/, /scrollcraft\.js/, /boot\.js/, /\.woff2/, /\.js$/]) {
    const b = await open({ width: 390, height: 844, block, motion: 'no-preference' });
    for (const p of ['index', 'physics']) {
      await b.go(p); await b.page.waitForTimeout(300);
      const lost = await b.page.evaluate(async () => { const out = [];
        for (const e of document.querySelectorAll('main h1, main h2, main h3, main p, main li, main figure')) { if (!e.getClientRects().length || e.closest('.sr, details:not([open]), .drift')) continue; e.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((k) => requestAnimationFrame(k)); }
        await new Promise((k) => setTimeout(k, 900));
        for (const e of document.querySelectorAll('main h2, main [data-rise], main [data-wipe]')) if (e.getClientRects().length && (getComputedStyle(e).opacity !== '1' || /110%/.test(getComputedStyle(e).clipPath) || [...e.querySelectorAll('.word')].some((w) => getComputedStyle(w).opacity !== '1'))) out.push(e.textContent.slice(0, 30));
        return out; });
      same(lost, [], `${block} missing, ${p}: nothing left invisible`);
    }
    await b.ctx.close();
  }
});
section('FAQ questions use the row on phones', async () => {
  const s = await open({ width: 390, height: 844 });
  for (const p of landing) { await s.go(p); await s.page.evaluate(() => document.fonts.ready);
    const bad = await s.page.evaluate(() => [...document.querySelectorAll('.faq summary h3')].filter((h) => { return h.clientWidth < h.closest('summary').clientWidth - 45 || getComputedStyle(h).textWrapStyle === 'balance'; }).map((h) => h.textContent)); same(bad, [], `${p}: no question wraps early`); }
  await s.ctx.close();
});

/* ---------- The rest of the scroll motion ---------- */
const settle = (page) => page.waitForTimeout(120);
for (const [width, height] of [[1440, 900], [390, 844], [320, 640]]) for (const [part, pages] of [['first half of the pages', landing.slice(0, 7)], ['other half', landing.slice(7)]]) section(`Everything that moves settles at ${width} by ${height}, ${part}`, async () => {
  const s = await open({ width, height, motion: 'no-preference' });
  for (const p of pages) {
    await s.go(p); await s.page.evaluate(() => document.fonts.ready); await settle(s.page);
    ok(await s.page.evaluate(() => { const r = document.querySelector('[data-book=hero]').getBoundingClientRect(); return r.bottom <= innerHeight || innerHeight < 700; }), `${p}: booking button on the first screen`);
    const bad = await s.page.evaluate(async () => {
      const out = [], full = (e) => parseFloat(getComputedStyle(e).opacity) > 0.99;
      for (const e of document.querySelectorAll('[data-rise], [data-words], [data-wipe]')) {
        if (!e.getClientRects().length) continue;
        /* Bring the element to a quarter of the way down, or as far as the page goes. */
        scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.6, behavior: 'instant' });
        /* The page then stays still. The entrance has to finish without more scrolling. */
        for (let i = 0; i < 6 && !e.classList.contains('seen'); i++) await new Promise((k) => requestAnimationFrame(k));
        if (!e.classList.contains('seen')) out.push('never arrived: ' + e.textContent.slice(0, 30));
        await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})));
        const clip = getComputedStyle(e).clipPath;
        if (!e.hasAttribute('data-wipe') && ![e, ...e.querySelectorAll('.word')].every(full)) out.push('faded: ' + e.textContent.slice(0, 30));
        if (e.hasAttribute('data-wipe') && clip !== 'inset(-10%)') out.push('cut off: ' + (e.getAttribute('class') || e.tagName) + clip);
      }
      return out;
    });
    same(bad, [], `${p}: headings, steps and drawings finish appearing`);
    const wide = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(wide <= 0, `${p}: no sideways page scroll`);
  }
  await s.go('physics'); await s.page.evaluate(() => { const e = document.querySelector('.fig-act'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.15, behavior: 'instant' }); }); await settle(s.page); await s.page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  ok(await s.page.evaluate(() => { const c = (x) => { const r = x.getBoundingClientRect(); return r.left + r.width / 2; }; return Math.abs(c(document.querySelector('.mover')) - c([...document.querySelectorAll('.fig-motion .plain')].at(-1))) < 1; }), 'physics: the cyclist ends at 16 m');
  same(s.log.errors, [], 'no console errors'); same(s.log.outside, [], 'no outside requests');
  await s.ctx.close();
});
section('Turning motion off, large text and moved content', async () => {
  const s = await open({ width: 1280, height: 800, motion: 'no-preference' }); await s.go('index'); await settle(s.page);
  const plain = () => s.page.evaluate(() => !document.documentElement.classList.contains('motion') && [...document.querySelectorAll('[data-rise], .word')].every((e) => getComputedStyle(e).opacity === '1'));
  await s.page.emulateMedia({ reducedMotion: 'reduce' }); await s.page.waitForTimeout(200); ok(await plain(), 'asking for less motion shows everything at once');
  await s.page.emulateMedia({ reducedMotion: 'no-preference' }); await s.page.waitForTimeout(200); ok(!(await plain()), 'and back on');
  await s.page.setViewportSize({ width: 844, height: 390 }); await s.page.waitForTimeout(200); ok(await plain(), 'a phone on its side gets the still page');
  for (const [w, zoom] of [[1280, 200], [768, 200], [392, 200], [320, 200], [392, 250]]) {
    await s.page.setViewportSize({ width: w, height: 664 }); await s.page.evaluate((z) => { document.documentElement.style.setProperty('font-size', z + '%'); }, zoom); await s.page.waitForTimeout(300);
    same(await s.page.evaluate(() => { const t = document.querySelector('#courses').getBoundingClientRect(), n = document.querySelector('#example').getBoundingClientRect(); return [document.documentElement.scrollWidth <= innerWidth, t.bottom <= n.top + 1]; }), [true, true], `text at ${zoom}% and ${w} px: no sideways scroll or overlap`);
  }
  await s.ctx.close();
  const f = await open({ width: 1280, height: 800, motion: 'no-preference' }); await f.go('index'); await settle(f.page);
  await f.page.evaluate(() => document.querySelectorAll('.faq details').forEach((d) => { d.open = true; })); await settle(f.page);
  ok(await f.page.evaluate(() => ScrollCraft.instances[0].acts.every((a) => Math.abs(a.top - (a.el.getBoundingClientRect().top + scrollY)) < 2)), 'opening answers keeps the motion lined up');
  await f.ctx.close();
});

section('Session ideas fold on phones and show in full on wider screens', async () => {
  const s = await open({ width: 390, height: 844 });
  for (const c of courses) {
    await s.go(c.id); const b = s.page.locator('.goal-row button');
    same(await b.count(), 4, `${c.id}: four headings to press`); same(await s.page.locator('.goal-focus:visible').count(), 1, `${c.id}: the first is open`);
    await b.nth(2).focus(); await s.page.keyboard.press('Enter');
    same([await b.nth(2).getAttribute('aria-expanded'), await s.page.locator('.goal-focus:visible').count()], ['true', 2], `${c.id}: another opens by keyboard`);
    await b.nth(2).click(); same(await s.page.locator('.goal-focus:visible').count(), 1, `${c.id}: and closes`);
  }
  await s.page.evaluate(axe); same(await s.page.evaluate(() => window.axe.run().then((r) => r.violations.map((x) => x.id + x.nodes[0].target))), [], 'folded: axe');
  await s.page.setViewportSize({ width: 1280, height: 844 }); await s.page.waitForTimeout(150);
  same([await s.page.locator('.goal-row button').count(), await s.page.locator('.goal-focus:visible').count()], [0, 4], 'wider screen: all four show'); await s.ctx.close();
  const n = await open({ width: 390, height: 844, js: false }); await n.go('physics'); same(await n.page.locator('.goal-focus:visible').count(), 4, 'no JavaScript: all four show'); await n.ctx.close();
});
section('Course problems are stated in full on every width', async () => {
  const s = await open({ width: 320, height: 640, motion: 'no-preference' });
  for (const width of [320, 390, 1440]) { await s.page.setViewportSize({ width, height: 760 }); for (const c of courses) {
    await s.go(c.id); ok(await s.page.evaluate(() => { const p = document.querySelector('#example .lesson-head p').getBoundingClientRect(), f = document.querySelector('.c-fig').getBoundingClientRect(); return p.width > 100 && p.height > 15 && f.top - p.bottom >= 16; }), `${c.id} ${width}: problem shows, with space before the picture`);
  } }
  await s.ctx.close();
});
section('The logo at the end of the homepage draws itself where it can be seen', async () => {
  for (const [width, height] of [[1440, 900], [1021, 768], [1020, 768], [837, 906], [761, 900], [390, 760], [320, 640]]) {
    const s = await open({ width, height, motion: 'no-preference' }); await s.go('index'); await s.page.evaluate(() => document.fonts.ready);
    const clip = () => s.page.evaluate(() => getComputedStyle(document.querySelector('.closing-arrow')).clipPath);
    ok(/110%/.test(await clip()), `${width}: waits until it is reached`);
    await s.page.evaluate(() => { const e = document.querySelector('.closing-art'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * 0.4, behavior: 'instant' }); }); await s.page.waitForTimeout(2100);
    same(await clip(), 'inset(-10%)', `${width}: the arrow finishes`);
    ok(await s.page.evaluate(() => {
      const a = document.querySelector('.closing-art').getBoundingClientRect(), hit = (t) => t.right > a.left && t.left < a.right && t.bottom > a.top && t.top < a.bottom;
      return a.width >= 140 && a.left >= 0 && a.right <= innerWidth && ![...document.querySelectorAll('.closing .word, .closing .actions > *')].some((e) => hit(e.getBoundingClientRect()));
    }), `${width}: in view and clear of the words`); await s.ctx.close();
  }
});
section('Reviews take turns', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'saud-quotes-')); build({ out: dir, siteUrl: 'https://example.org/', reviews: QUOTES }); const five = await serve({ root: dir }), home = five.url + 'index.html';
  const s = await open({ width: 390, height: 844, motion: 'no-preference' });
  const now = () => s.page.evaluate(() => [...document.querySelectorAll('.reviews li')].map((e, i) => (getComputedStyle(e).visibility === 'visible' ? i : -1)).filter((i) => i >= 0));
  const total = QUOTES.length;
  await s.page.clock.install(); await s.page.goto(home); await s.page.evaluate(() => document.fonts.ready);
  const pass = async (ms) => { await s.page.clock.runFor(ms); await s.page.waitForTimeout(700); };
  await pass(30000); same(await now(), [0], 'waits until the section is in sight');
  await s.page.evaluate(() => document.querySelector('.reviews').scrollIntoView({ block: 'center', behavior: 'instant' })); await s.page.waitForTimeout(200);
  const tall = await s.page.evaluate(() => document.documentElement.scrollHeight);
  for (let i = 1; i <= total; i++) { await pass(7100); same(await now(), [i % total], `turn ${i}`); }
  same(await s.page.evaluate(() => document.documentElement.scrollHeight), tall, 'the page keeps its height');
  await s.page.hover('.reviews h2'); await pass(30000); same(await now(), [0], 'pointing at it holds it');
  await s.page.mouse.move(0, 0); await pass(7100); same(await now(), [1], 'and it carries on');
  await s.page.click('.turns button:nth-child(3)'); await s.page.mouse.move(0, 0); await s.page.waitForTimeout(700); same(await now(), [2], 'a dot goes to its review');
  await pass(30000); same(await now(), [2], 'and it stays there');
  for (let i = 0; i < total; i++) { await s.page.locator('.turns button').nth(i).focus(); await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(700); same([await now(), await s.page.locator('.turns button').nth(i).getAttribute('aria-current')], [[i], 'true'], `control ${i + 1} works by keyboard, and the others are out of sight and reach`); }
  await s.page.locator('.turns button').nth(2).click(); await s.page.waitForTimeout(900);
  same(await s.page.locator('.pause').count(), 0, 'no pause button');
  await s.page.evaluate(axe); same(await s.page.evaluate(() => window.axe.run('.reviews').then((r) => r.violations.map((x) => x.id))), [], 'axe');
  await s.page.emulateMedia({ reducedMotion: 'reduce' }); await s.page.waitForTimeout(200); same([(await now()).length, await s.page.locator('.turns').count()], [total, 0], 'less motion: a plain list of all of them');
  await s.ctx.close();
  /* On a phone: a tap and a swipe. */
  const t = await open({ width: 390, height: 844, motion: 'no-preference', touch: true }); await t.page.clock.install(); await t.page.goto(home);
  const at = () => t.page.evaluate(() => [...document.querySelectorAll('.reviews li')].findIndex((e) => e.classList.contains('now')));
  await t.page.evaluate(() => document.querySelector('.reviews').scrollIntoView({ block: 'center', behavior: 'instant' })); await t.page.waitForTimeout(200);
  await t.page.tap('.turns button:nth-child(2)'); same(await at(), 1, 'a tap chooses');
  await t.page.clock.runFor(7100); same(await at(), 1, 'and it stays after a tap');
  await t.page.evaluate(() => { const u = document.querySelector('.reviews ul'), go = (type, x) => { const p = new Touch({ identifier: 1, target: u, clientX: x, clientY: 300 }); u.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [p], changedTouches: [p], bubbles: true })); }; go('touchstart', 300); go('touchend', 120); });
  same(await at(), 2, 'a swipe goes to the next one'); await t.ctx.close();
  const n = await open({ width: 390, height: 844, js: false }); await n.page.goto(home); same(await n.page.locator('.reviews li:visible').count(), total, 'no JavaScript: all of them show'); await n.ctx.close();
  const one = await open({ width: 390, height: 844, motion: 'no-preference' });
  for (const [p, count] of [['index', 5], ['chemistry', 1], ['biology', 2]]) { await one.go(p); await one.page.waitForTimeout(900); same([await one.page.locator('.reviews li').count(), await one.page.locator('.reviews li:visible').count(), await one.page.locator('.turns').count()], [count, 1, count > 1 ? 1 : 0], `${p}, the real site: ${count} in all, one at a time`); }
  await one.go('index'); ok((await one.page.innerText('.reviews')).includes('“My child said she learned'), 'natural wording'); await one.ctx.close(); five.server.close();
});
section('Symbols behind course headings stay clear of the words', async () => {
  const s = await open({ width: 1024, height: 800 });
  for (const width of [1024, 1180, 1280, 1341, 1440, 1920]) { await s.page.setViewportSize({ width, height: 800 }); for (const p of landing.slice(1)) {
    await s.go(p); await s.page.evaluate(() => document.fonts.ready);
    same(await s.page.evaluate(() => {
      const r = document.createRange(); r.selectNodeContents(document.querySelector('h1'));
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return [...document.querySelectorAll('.drift span')].filter((e) => [...r.getClientRects(), document.querySelector('.price').getBoundingClientRect()].some((t) => hit(e.getBoundingClientRect(), t))).map((e) => e.textContent);
    }), [], `${p} at ${width}`);
  } }
  await s.ctx.close();
});
section('Visitor counting in a separate test build', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'saud-count-')); build({ out: dir, siteUrl: 'https://example.org/', goatcounter: 'example-code' }); const site = await serve({ root: dir });
  for (const signal of [undefined, 'gpc', 'dnt']) {
    const s = await open({ signal }); await s.ctx.addInitScript(() => { window.__countHere = true; window.__sent = []; navigator.sendBeacon = (u) => { window.__sent.push(u); return true; }; });
    await s.page.goto(site.url + 'chemistry.html?utm_source=google&utm_term=my+child&gclid=TeSt_1234567890abc');
    await s.page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault())); await s.page.click('[data-book=hero]'); await s.page.click('[data-call=price]');
    const sent = (await s.page.evaluate(() => window.__sent)).map((u) => { const x = new URL(u); return [x.origin + x.pathname, x.searchParams.get('p'), x.searchParams.get('q'), x.searchParams.get('e')]; });
    const to = 'https://example-code.goatcounter.com/count';
    same(sent, signal ? [] : [[to, '/chemistry', '?utm_source=google', null], [to, 'booking-chemistry-hero', null, 'true'], [to, 'intro-call-chemistry-price', null, 'true']], `${signal || 'no signal'}: one visit, one booking press, one call press, no click ID`);
    same(await s.page.evaluate(() => [localStorage.length, document.cookie]), [0, ''], 'counting stores nothing'); same(s.log.errors, [], 'no errors'); await s.ctx.close();
  }
  site.server.close();
});

section('Reduced motion', async () => {
  const s = await open({ motion: 'reduce' }); await s.go('index'); await s.page.click('[data-next]');
  same(await s.page.evaluate(() => document.getAnimations().length), 0, 'reduced motion: no animation'); await s.ctx.close();
});

/* ---------- Runner: each section in its own process ---------- */

if (process.env.SECTION) {
  const { name, run } = sections[Number(process.env.SECTION)];
  group = { name, pass: 0, fails: [], notes: [] };
  await setup();
  const t0 = Date.now();
  try { await run(); } catch (e) { group.fails.push('stopped early: ' + e.message.split('\n').slice(0, 6).join(' ')); }
  group.seconds = Math.round((Date.now() - t0) / 1000);
  await Promise.race([browser.close(), new Promise((k) => setTimeout(k, 5000))]);
  process.stdout.write(JSON.stringify(group), () => process.exit(0));
} else {
  const began = Date.now(), only = process.argv[2] || '';
  const queue = sections.map((x, i) => i).filter((i) => sections[i].name.includes(only)), results = [];
  const runOne = (i) => new Promise((done) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, SECTION: String(i) }, stdio: ['ignore', 'pipe', 'inherit'] });
    /* A stalled section is stopped and reported as a failure, never skipped. */
    const limit = Number(process.env.LIMIT || 45000), timer = setTimeout(() => { child.kill('SIGTERM'); setTimeout(() => child.kill('SIGKILL'), 3000).unref(); }, limit);
    let text = ''; child.stdout.on('data', (d) => { text += d; });
    child.on('close', () => { clearTimeout(timer); try { results[i] = JSON.parse(text); } catch { results[i] = { name: sections[i].name, pass: 0, fails: ['stalled or crashed: no result returned'], notes: [] }; } done(); });
  });
  const lanes = Math.max(2, Math.min(5, Math.floor(availableParallelism() / 2)));
  await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) await runOne(queue.shift()); }));
  const all = results.filter(Boolean), failed = all.reduce((n, g) => n + g.fails.length, 0);
  for (const g of all) { console.log(`${g.fails.length ? 'FAIL' : 'ok  '} ${g.name}: ${g.pass} passed in ${g.seconds ?? '?'} s${g.fails.length ? `, ${g.fails.length} failed` : ''}`); g.notes.forEach((n) => console.log('       ' + n)); g.fails.slice(0, 14).forEach((f) => console.log('     - ' + f)); }
  console.log(`Total: ${all.reduce((n, g) => n + g.pass, 0)} passed, ${failed} failed, in ${Math.round((Date.now() - began) / 1000)} s.`);
  if (!only) { mkdirSync('test/output', { recursive: true }); writeFileSync('test/output/results.json', JSON.stringify(all, null, 1)); }
  process.exitCode = failed ? 1 : 0;
}

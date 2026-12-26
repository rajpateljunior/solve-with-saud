const out = [], ok = (c, m) => { if (!c) out.push(m); }, wait = (t) => new Promise((k) => setTimeout(k, t));
await Promise.race([document.fonts.ready, wait(3000)]); await wait(120);
const W = document.documentElement.clientWidth;
ok(document.documentElement.scrollWidth <= W, 'scrolls sideways ' + document.documentElement.scrollWidth);
ok(document.fonts.check('900 20px Overlock'), 'fonts');
const b = document.querySelector('.top [data-book]').getBoundingClientRect(); ok(document.querySelector('.wordmark img').getBoundingClientRect().right <= b.left, 'header overlap');
const S = 'https://book.squareup.com/appointments/h3gwu561r6chbb/location/LV4Z4DVGNJDB7/services', sub = ['chemistry', 'biology', 'physics', 'science'].includes(page) ? S + '/KGHPFRTDSWJO7LXELK5K5564' : ['index', 'privacy'].includes(page) ? S : S + '/FJ2B6OEFNVZFHJMEDA7ST7KI';
document.querySelectorAll('[data-book]').forEach((a) => ok(a.href === (['header', 'footer'].includes(a.dataset.book) ? S : sub), 'booking ' + a.dataset.book));
document.querySelectorAll('.faq details').forEach((d) => { d.querySelector('summary').click(); ok(d.open && d.querySelector('p').getBoundingClientRect().height > 10, 'faq opens'); d.querySelector('summary').click(); ok(!d.open, 'faq closes'); });
if (W <= 1020) { const m = document.querySelector('.menu'), s = m.querySelector('summary'); s.click(); await wait(20); const n = m.querySelector('nav').getBoundingClientRect(); ok(m.open && n.left >= 0 && n.right <= W + 1, 'menu opens in view'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); ok(!m.open, 'Escape closes menu'); }
document.querySelectorAll('.fig:not(.stage), .stage').forEach((f) => { const r = f.getBoundingClientRect(); if (r.width) ok(r.right <= W + 1 && r.width > 240, 'drawing size ' + r.width); });
for (const id of ['about', 'courses', 'example', 'session', 'questions']) { const e = document.getElementById(id); if (!e) continue; location.hash = ''; document.documentElement.style.scrollBehavior = 'auto'; location.hash = id; await wait(40); const g = e.getBoundingClientRect().top - document.querySelector('.top').getBoundingClientRect().bottom; ok((g > 13 && g < 19) || innerHeight + scrollY >= document.documentElement.scrollHeight - 2, 'anchor ' + id + ' gap ' + g); }
if (page === 'index') {
  for (const id of ['math', 'science']) { document.querySelector(`[data-show=${id}]`).click(); const L = document.querySelector(`[data-lesson=${id}]`);
    ok(L.querySelector('.lesson-head p').getBoundingClientRect().height > 15, id + ' setup sentence');
    for (let n = 2; n <= 5; n++) { L.querySelector('[data-next]').click(); ok(L.querySelector('.count').textContent === `Step ${n} of 5` && L.querySelector('[data-say]').textContent.startsWith(`Step ${n}.`), id + ' step ' + n); }
    await wait(1000); const v = [...L.querySelectorAll('.step')].filter((e) => getComputedStyle(e).visibility === 'visible'); ok(v.length === 1 && v[0].classList.contains('step-try'), id + ' one step visible');
    if (id === 'math' && document.documentElement.classList.contains('staged')) ok(+L.querySelector('[data-p=ask]').getAttribute('opacity') === 1, 'drawing finished');
    L.querySelector('[data-reset]').click(); ok(L.querySelector('.count').textContent === 'Step 1 of 5', id + ' reset'); }
  const c = document.querySelector('#g-course'), g = document.querySelector('#g-goal'); c.value = 'physics'; c.dispatchEvent(new Event('change')); g.value = 'test'; g.dispatchEvent(new Event('change')); ok(document.querySelector('#g-out [data-book]').href.endsWith('KGHPFRTDSWJO7LXELK5K5564'), 'guide opens science'); c.value = 'geometry'; c.dispatchEvent(new Event('change')); ok(document.querySelector('#g-out [data-book]').href.endsWith('FJ2B6OEFNVZFHJMEDA7ST7KI'), 'guide opens math');
}
document.querySelectorAll('.c-try summary').forEach((s) => { s.click(); ok(s.parentNode.open, 'answer opens'); });
scrollTo(0, 0); await wait(60); return out.length ? [...new Set(out)].join('; ') : 'ok';

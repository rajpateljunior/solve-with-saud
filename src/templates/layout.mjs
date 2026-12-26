import { site } from '../data/site.mjs';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* The one place a booking link is made. The address is never altered. service is general, math or science. */
export const book = (placement, service = 'general', label = 'See available times', cls = 'btn') =>
  `<a class="${cls}" href="${site.booking[service]}" rel="external noopener noreferrer" referrerpolicy="no-referrer" data-book="${placement}">${label}</a>`;

export const credentials = () => `<dl class="creds">
<div><dt>Tutoring</dt><dd>${site.experience}</dd></div>
${site.degrees
  .map((d) => `<div><dt>${d.school}</dt><dd>${d.degree}${d.honors ? `, <em class="nb">${d.honors}</em>` : ''}</dd></div>`)
  .join('\n')}
</dl>`;

/* Keeps "Algebra I" and "Calculus I" from splitting across two lines. */
const together = (s) => s.replace(/(Algebra|Calculus) (I+)\b/g, '$1\u00a0$2');

export const faqList = (items) =>
  `<div class="faq">${items
    .map(([q, a]) => `<details><summary><h3>${together(q)}</h3></summary><p>${together(a)}</p></details>`)
    .join('\n')}</div>`;

/* Practical answers every page needs, because an ad or a search can land on any of them. */
export const basics = {
  online: ['How do online sessions work?', `We meet on ${site.platform} and work on a shared online whiteboard, so we can both write on the same problem. The student can also share their screen, or you can email me photos of the work beforehand.`],
  change: ['How do I cancel or change an appointment?', `${site.cancellation} Open the appointment details Square gives you when you book, and use the options there.`],
};

/* Saud's photo. Small beside the credentials, larger where the page introduces him. */
export const photo = (cls, size) =>
  `<img class="${cls}" src="assets/img/saud-400.webp" width="${size}" height="${size}" alt="Saud, smiling, in a white button-up shirt"${cls === 'face' ? '' : ' loading="lazy"'}>`;

export const trust = () => `<div class="trust">${photo('face', 64)}<p>${site.experience}. B.S. in Chemistry, <em>summa cum laude</em>.</p></div>`;

/* The free call is arranged by email. The address is always written out, for anyone without an email app set up. */
export const callLink = (placement, label = 'Email me to request a free call', cls = 'link') => `<a class="${cls}" href="mailto:${site.email}?subject=Free%2010-minute%20call" data-call="${placement}">${label}</a>`;
/* site.js shows the button, and swaps its two sheets for a tick once the address is copied. Without JavaScript the address still works. */
const copyIcon = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><g class="sheets"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5V4.5A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/></g><path class="tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const copyable = () => `<p class="copy">${callLink('price', site.email, 'address')}<button type="button" class="copy-btn" data-copy="${site.email}" aria-label="Copy email address" title="Copy email address" hidden>${copyIcon}</button><span class="sr" role="status"></span></p>`;
export const talkFirst = () => `<div class="talk"><p>Want to talk first? Email me and we’ll set a time for a free 10-minute call.</p>${copyable()}</div>`;

/* Shown only once there are real quotes in src/data/site.mjs. */
export const reviews = (list) => list.length ? `<section class="reviews${list.length === 1 ? ' one' : ''}" aria-labelledby="reviews-t">
<div class="wrap"><div class="voices">
<h2 id="reviews-t">What families say</h2>
<ul>${list.map((r) => `<li><figure><blockquote><p>“${esc(r.quote)}”</p></blockquote><figcaption>${esc(r.by)}</figcaption></figure></li>`).join('')}</ul>
</div></div>
</section>` : '';

/* The last thing on a page: one line and the booking button. */
export const lastWord = (art = '', service = 'general') => `<section class="closing" aria-labelledby="closing-t">
${art}
<div class="wrap">
${kinetic('closing-t', 'Bring the problem that isn’t making sense. We’ll start there.')}
<p class="actions">${book('closing', service)}</p>
</div>
</section>`;

export const equation = (s) => `<p class="eq">${esc(s).replace(/\n/g, '<br>')}</p>`;

/* A link stays on the page whenever the page has that section itself. "Courses" always means all ten. */
const nav = (p) => {
  const to = (id) => (p.home || (id !== 'courses' && p.body.includes(` id="${id}"`)) ? `#${id}` : `index.html#${id}`);
  return [
    [to('about'), 'About Saud'],
    [to('courses'), 'Courses'],
    [to('example'), 'How I teach'],
    [to('session'), 'Session and price'],
    [to('questions'), 'FAQ'],
  ]
    .map(([href, label]) => `<li><a href="${href}">${label}</a></li>`)
    .join('');
};

const wordmark = (home, base) =>
  `<a class="wordmark" href="${home ? '#top' : 'index.html'}" aria-label="${site.name}${home ? ', top of page' : ', home'}"><picture><source media="(max-width: 640px)" srcset="${base}assets/img/logo-stacked.svg" width="520" height="164"><img src="${base}assets/img/logo.svg" width="934" height="164" alt=""></picture></a>`;

export const mail = (label = site.email) => `<a class="mail" href="mailto:${site.email}">${label}</a>`;

/* Shown after a list of questions, for anything the list didn't answer. */
export const ask = () =>
  `<div class="ask"><h3>Have a question before you book?</h3><p>Email me the course and the topic, or ask for a free 10-minute call and we’ll set a time by email. ${site.replyTime}</p>${callLink('questions')}<p><strong class="address">${site.email}</strong></p></div>`;

/* A heading that assembles word by word once it arrives. Plain text without motion. */
export const kinetic = (id, words) => `<div class="kin"><h2 id="${id}" data-words>${words}</h2></div>`;

/* The same facts the page states, in the form search engines read. */
function facts(ctx, p) {
  const at = (f) => (ctx.siteUrl ? { url: ctx.siteUrl + f } : {});
  const saud = { '@type': 'Person', name: 'Saud', jobTitle: 'Math and science tutor', alumniOf: site.degrees.filter((d) => d.completed).map((d) => ({ '@type': 'CollegeOrUniversity', name: d.school })) };
  const business = { '@type': 'Organization', name: site.name, description: `${site.service}. One-on-one sessions for ${site.students}.`, email: site.email, founder: saud, ...at(''), ...(ctx.siteUrl ? { logo: `${ctx.siteUrl}apple-touch-icon.png`, image: `${ctx.siteUrl}assets/img/saud-800.webp` } : {}) };
  const list = [p.home ? { ...business, '@type': ['Organization', 'EducationalOrganization'] } : null];
  if (p.landing) {
    list.push({
      '@type': 'Service', name: p.service || site.service, serviceType: 'Online tutoring', description: p.description, provider: business, ...at(p.home ? '' : p.file),
      offers: { '@type': 'Offer', price: String(site.rate), priceCurrency: 'USD', description: `One ${site.minutes}-minute session` },
    });
  }
  if (!p.home) {
    const trail = [['Home', ''], [p.service || 'Privacy', p.file]];
    if (ctx.siteUrl) list.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, f], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ctx.siteUrl + f })) });
  }
  return { '@context': 'https://schema.org', '@graph': list.filter(Boolean) };
}

export function page(ctx, p) {
  const { siteUrl, version, ads } = ctx;
  const path = p.file === 'index.html' ? '' : p.file;
  /* With no public address set, addresses stay relative to the page. */
  const canonical = siteUrl ? siteUrl + path : `./${path}`;
  const image = `${siteUrl || ''}assets/og/${p.og || 'home'}.png`;
  const base = p.absolute ? new URL(siteUrl || 'http://localhost/').pathname : '';
  const hosts = ads.enabled ? ' ' + ads.allowedHosts.join(' ') : '';
  const count = ctx.counter ? ' ' + new URL(ctx.counter).origin : '';
  const csp = [
    "default-src 'none'",
    `script-src 'self'${hosts}`,
    "style-src 'self'",
    "font-src 'self'",
    `img-src 'self'${hosts}${count}`,
    (ads.enabled && ads.allowedHosts.length) || count ? `connect-src${hosts}${count}` : "connect-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#FAFBF8">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
${p.noindex ? '' : `<meta property="og:url" content="${canonical}">\n`}<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.ogAlt || site.service)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.ico" sizes="48x48">
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
${p.noindex ? '' : `<script type="application/ld+json">${JSON.stringify(facts(ctx, p)).replace(/</g, '\\u003c')}</script>`}
<link rel="preload" href="${base}assets/fonts/overlock-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/fonts/overlock-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/fonts/andika-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/css/site.css?v=${version}">
<script src="${base}assets/js/boot.js?v=${version}"></script>
${p.landing ? `<script src="${base}assets/js/scrollcraft.js?v=${version}" defer></script>\n` : ''}<script src="${base}assets/js/site.js?v=${version}" defer></script>
${ctx.counter ? `<script src="${base}assets/js/count.js?v=${version}" defer></script>\n` : ''}${ads.enabled && ads.adapterFile ? `<script src="${base}assets/js/adapter.js?v=${version}" defer></script>\n` : ''}</head>
<body data-page="${p.id}"${p.landing ? ' data-landing' : ''}>
<a class="skip" href="#main">Skip to the main content</a>
<header class="top" id="top">
<div class="wrap top-row">
${wordmark(p.home, base)}
<nav class="nav-wide" aria-label="Main"><ul>${nav(p)}</ul></nav>
${book('header', 'general', 'Book with Saud', 'btn btn-small')}
<details class="menu"><summary><span class="menu-label">Menu</span></summary><nav aria-label="Menu"><ul>${nav(p)}</ul></nav></details>
</div>
</header>
<main id="main" tabindex="-1">
${p.body}
</main>
<footer class="foot">
<div class="wrap">
<div class="foot-grid">
<div class="foot-about">
<p class="foot-name"><img src="${base}assets/img/logo-light.svg" width="934" height="164" alt="${site.name}" loading="lazy"></p>
<p>${site.service}. Private, <span class="nb">one-on-one</span> sessions for ${site.students}.</p>
</div>
<nav aria-label="Courses"><h2>Courses</h2><ul><li><a href="math.html">Math</a></li><li><a href="science.html">Science</a></li></ul></nav>
<div><h2>Get in touch</h2><ul><li>${book('footer', 'general', 'Book with Saud', 'foot-book')}</li><li>${mail()}</li></ul></div>
</div>
<div class="foot-privacy">
<h2><a href="privacy.html">Your privacy</a></h2>
<p>This site has no accounts, forms, cookies or advertising trackers. ${ctx.counter ? 'Visits are counted without cookies. ' : ''}Square handles booking and payment on its own site, under its own privacy policy.</p>
</div>
</div>
</footer>
</body>
</html>
`;
  return p.absolute ? html.replace(/href="([a-z0-9-]+\.html)/g, `href="${base}$1`) : html;
}

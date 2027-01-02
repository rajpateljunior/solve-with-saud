import { site } from '../data/site.mjs';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* The one place a booking link is made. The address is never altered. service is general, math or science. */
export const book = (placement, service = 'general', label = 'Book Now', cls = 'btn') =>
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
  online: ['How do online sessions work?', `We meet on ${site.platform} and write together on a shared online whiteboard. The student can also share their screen, and you’re welcome to email me photos of the work ahead of time.`],
  change: ['How do I cancel or change an appointment?', `${site.cancellation} Canceling by then gets you a full refund. To reschedule, use the link in your Square confirmation. To cancel, or for any change within 24 hours, email me.`],
};

/* Saud's photo, where the page introduces him. */
export const photo = (cls, size) =>
  `<img class="${cls}" src="assets/img/saud-400.webp" width="${size}" height="${size}" alt="Saud, smiling, in a white button-up shirt" loading="lazy">`;

/* Course pages offer the free call by email. The homepage points to its form instead. The address is written out once on every page, for anyone without an email app set up. */
export const callLink = (placement, label = 'Email me to request a free call', cls = 'link') => `<a class="${cls}" href="mailto:${site.email}?subject=Free%2010-minute%20call" data-call="${placement}">${label}</a>`;

/* Shown only once there are real quotes in src/data/site.mjs. */
export const reviews = (list) => list.length ? `<section class="reviews${list.length === 1 ? ' one' : ''}" aria-labelledby="reviews-t">
<div class="wrap"><div class="voices">
<h2 id="reviews-t">What parents and students say</h2>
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

/* The menu always opens the homepage’s sections, whichever page it is used on. */
const nav = (p) => {
  const to = (id) => `${p.home ? '' : 'index.html'}#${id}`;
  return [
    [to('about'), 'About me'],
    [to('courses'), 'Courses'],
    [to('example'), 'How I teach'],
    [to('session'), 'Session and price'],
    [to('questions'), 'FAQ'],
    [to('contact'), 'Contact'],
  ]
    .map(([href, label]) => `<li><a href="${href}">${label}</a></li>`)
    .join('');
};

const wordmark = (home, base) =>
  `<a class="wordmark" href="${home ? '#top' : 'index.html'}" aria-label="${site.name}${home ? ', top of page' : ', home'}"><picture><source media="(max-width: 640px)" srcset="${base}assets/img/logo-stacked.svg" width="520" height="164"><img src="${base}assets/img/logo.svg" width="934" height="164" alt=""></picture></a>`;

export const mail = (label = site.email) => `<a class="mail" href="mailto:${site.email}">${label}</a>`;

/* A plain form, so it works without JavaScript. The form service emails each message to Saud. */
export const contact = () => `<section class="contact" id="contact" aria-labelledby="contact-t">
<div class="wrap two-col">
<div>
<h2 id="contact-t">Send me a message</h2>
<p>Tell me the course and what you’d like help with, or ask for a free 10-minute call and we’ll set a time by email. ${site.replyTime}</p>
</div>
<form class="contact-form" action="${site.formAction}" method="POST">
<input type="hidden" name="access_key" value="${site.formKey}">
<input type="hidden" name="subject" value="New message from the website">
<input type="hidden" name="from_name" value="${site.name} website">
<p class="sr" aria-hidden="true"><label>Leave this unchecked <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></label></p>
<p><label for="c-name">Your name</label><input id="c-name" name="name" type="text" autocomplete="name" maxlength="100" required></p>
<p><label for="c-email">Your email</label><input id="c-email" name="email" type="email" autocomplete="email" maxlength="200" required></p>
<p><label for="c-message">Message</label><textarea id="c-message" name="message" rows="5" maxlength="3000" required></textarea></p>
<p class="actions"><button type="submit" class="btn">Send message</button></p>
</form>
</div>
</section>`;

/* Shown after a list of questions, for anything the list didn't answer. */
export const ask = () =>
  `<div class="ask"><h3>Have a question before you book?</h3><p>Email me the course and the topic, or ask for a free 10-minute call and we’ll set a time by email. ${site.replyTime}</p>${callLink('questions')}</div>`;

/* A heading that assembles word by word once it arrives. Plain text without motion. */
export const kinetic = (id, words) => `<div class="kin"><h2 id="${id}" data-words>${words}</h2></div>`;

/* The public address of a page, after the domain: '' for the homepage, 'math' for math.html. The host serves both forms. */
export const publicPath = (file) => (file === 'index.html' ? '' : file.replace(/\.html$/, ''));

/* The same facts the page states, in the form search engines read. */
function facts(ctx, p) {
  const at = (f) => (ctx.siteUrl ? { url: ctx.siteUrl + f } : {});
  const saud = { '@type': 'Person', name: 'Saud', jobTitle: 'Math and science tutor', alumniOf: site.degrees.filter((d) => d.completed).map((d) => ({ '@type': 'CollegeOrUniversity', name: d.school })) };
  const business = { '@type': 'Organization', name: site.name, description: `${site.service}. One-on-one sessions for ${site.students}.`, email: site.email, founder: saud, ...at(''), ...(ctx.siteUrl ? { logo: `${ctx.siteUrl}apple-touch-icon.png`, image: `${ctx.siteUrl}assets/img/saud-800.webp` } : {}) };
  const list = [p.home ? { ...business, '@type': ['Organization', 'EducationalOrganization'] } : null];
  if (p.landing) {
    list.push({
      '@type': 'Service', name: p.service || site.service, serviceType: 'Online tutoring', description: p.description, provider: business, ...at(publicPath(p.file)),
      offers: { '@type': 'Offer', price: String(site.rate), priceCurrency: 'USD', description: `One ${site.minutes}-minute session` },
    });
  }
  if (!p.home) {
    const trail = [['Home', ''], [p.service || 'Privacy', publicPath(p.file)]];
    if (ctx.siteUrl) list.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([name, f], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ctx.siteUrl + f })) });
  }
  return { '@context': 'https://schema.org', '@graph': list.filter(Boolean) };
}

export function page(ctx, p) {
  const { siteUrl, version, ads } = ctx;
  const path = p.file === 'index.html' ? '' : p.file;
  /* With no public address set, addresses stay relative to the page. */
  const canonical = siteUrl ? siteUrl + publicPath(p.file) : `./${path}`;
  const image = `${siteUrl || ''}assets/og/${p.og || 'home'}.png?v=2`; // Raise v when the pictures are redrawn, so messaging apps fetch them again.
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
    `form-action ${p.form ? `${new URL(site.formAction).origin} https://web3forms.com` : "'none'"}`,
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
<meta name="referrer" content="${p.form ? 'strict-origin-when-cross-origin' : 'no-referrer'}">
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
${book('header', 'general', 'Book a session', 'btn btn-small')}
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
<p>${site.service}.<br>Private, <span class="nb">one-on-one</span> sessions for ${site.students}.</p>
<h2><a href="privacy.html">Your privacy</a></h2>
</div>
<nav aria-label="Courses"><h2>Courses</h2><ul><li><a href="math.html">Math</a></li><li><a href="science.html">Science</a></li></ul></nav>
<div><h2>Get in touch</h2><ul><li>${book('footer', 'general', 'Book a session', 'foot-book')}</li><li>${mail()}</li></ul></div>
</div>
</div>
</footer>
</body>
</html>
`;
  return p.absolute ? html.replace(/href="([a-z0-9-]+\.html)/g, `href="${base}$1`) : html;
}

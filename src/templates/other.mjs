import { site, priceLine } from '../data/site.mjs';
import { courses } from '../data/courses.mjs';
import { book, mail, faqList, ask, basics, trust, lastWord } from './layout.mjs';
import { drift, priceSection } from './course.mjs';

const overview = (o) => {
  const list = courses.filter((c) => c.group === o.group);
  const body = `
<section class="c-hero" data-sc-act="flow">
${drift(o.symbols)}
<div class="wrap">
<p class="crumb"><a href="index.html#courses">All courses</a></p>
<h1>${o.h1}</h1>
<div class="c-hero-row">
<p class="lede">${o.lede}</p>
<div class="c-hero-act">
<p class="price"><strong>${priceLine}</strong><span>One-on-one and online</span></p>
<p class="actions">${book('hero', o.group)}<a class="link" href="#courses">Find the course</a></p>
${trust()}
</div>
</div>
</div>
</section>
<section class="courses" id="courses" aria-labelledby="courses-t">
<div class="wrap two-col">
<h2 id="courses-t">${o.listTitle}</h2>
<ol class="index">${list
    .map((c) => `<li><a href="${c.id}.html"><span class="index-name">${c.name}</span><span class="index-topics">${c.topics}</span></a></li>`)
    .join('')}</ol>
</div>
</section>
<section class="c-topics" aria-labelledby="pick-t">
<div class="wrap two-col"><h2 id="pick-t">${o.pickTitle}</h2><div class="prose">${o.pick.map((t) => `<p>${t}</p>`).join('')}</div></div>
</section>
${priceSection(o.group)}
<section class="questions" id="questions" aria-labelledby="questions-t">
<div class="wrap">
<h2 id="questions-t">${o.name} FAQ</h2>
<div class="faq-row">${faqList([...o.faq, basics.online, basics.change])}${ask()}</div>
<p class="cross">${o.cross}</p>
</div>
</section>
${lastWord('', o.group)}`;
  return { id: o.id, service: `Online ${o.name} Tutoring`, file: `${o.id}.html`, landing: true, og: o.id, ogAlt: `${o.h1}. ${priceLine}, one-on-one.`, title: o.title, description: o.description, body };
};

export const math = () => overview({
  id: 'math', name: 'Math', group: 'math', symbols: ['x²', 'π', '='],
  h1: 'Online Math Tutoring with Saud',
  title: `Online Math Tutoring with Saud | ${priceLine}`,
  description: `One-on-one online math tutoring with Saud in seven courses, from Pre-Algebra to Calculus I. ${priceLine} in every course. Find the right one and book through Square.`,
  lede: 'Each math course leans on the ones before it. I help you or your student find which piece is loose, whether it’s from this week or two years ago, and work on it inside what the class is doing now.',
  listTitle: 'Seven math courses',
  pickTitle: 'If you’re between two courses',
  pick: [
    'Choose the course you or your student is enrolled in now, even if you suspect the trouble is older. We can go back to an earlier idea during the session and return to the current work.',
    'If the class has a name that isn’t listed, look at the topics beside each course and pick the closest match. Bring the class outline or a recent assignment so I can see exactly what’s being taught.',
  ],
  faq: [
    ['What if my child is behind in math?', 'Bring what the class is doing now. When an older idea is in the way, we go back to it during the session, then return to the current work so your child doesn’t fall further behind.'],
    ['Do you follow the teacher’s method?', 'Yes. Bring the class notes and I’ll use the method your child is expected to show. I add another way of seeing it only when that makes the first one clearer.'],
  ],
  cross: 'Looking for Chemistry, Biology or Physics? See <a href="science.html">online science tutoring</a>.',
});

export const science = () => overview({
  id: 'science', name: 'Science', group: 'science', symbols: ['H₂O', 'DNA', 'F'],
  h1: 'Online Science Tutoring with Saud',
  title: `Online Science Tutoring with Saud | ${priceLine}`,
  description: `One-on-one online Chemistry, Biology and Physics tutoring with Saud, who holds a Bachelor of Science in Chemistry. ${priceLine}. Book through Square.`,
  lede: 'Science classes ask students to picture things they can’t see, then explain them with new words and numbers. I help you or your student build the picture first, so the vocabulary and the math have somewhere to go.',
  listTitle: 'Three science courses',
  pickTitle: 'Chemistry, Biology or Physics',
  pick: [
    'Choose Chemistry if the work involves formulas, equations, moles or bonding. Choose Biology for cells, genetics, food webs or anything about living things. Choose Physics for motion, forces and energy.',
    'They overlap. Enzymes and cell membranes, for example, make more sense with some chemistry behind them. Pick the class you or your student is taking and we can borrow from the others when it helps.',
  ],
  faq: [
    ['What if the math is what makes science hard?', 'That’s common, and we can work on it inside the science. Units, ratios and rearranging a formula are easier to practice when your child knows what each number stands for.'],
    ['Is Physics taught with calculus or without it?', 'Physics sessions use algebra-based physics. If the class uses calculus, email me a recent assignment before you book. I look at each one and tell you whether I can help.'],
  ],
  cross: 'Looking for a math course? See <a href="math.html">online math tutoring</a>.',
});

const outside = (href, label) => `<a href="${href}" rel="external noopener noreferrer" referrerpolicy="no-referrer">${label}</a>`;
const part = (title, inner) => `<section class="legal"><div class="wrap two-col"><h2>${title}</h2><div class="prose">
${inner}
</div></div></section>`;
/* A fact only Saud can confirm. Nothing shows until he has. */
const fact = (key) => (site.privacyFacts[key] ? `<p>${site.privacyFacts[key]}</p>` : '');

export const privacy = (ctx) => ({
  id: 'privacy', file: 'privacy.html', og: 'privacy', ogAlt: 'How privacy works here. What the Solve with Saud website does with information.',
  title: `Privacy | ${site.name}`,
  description: 'What Solve with Saud does with website visits, emails, bookings and homework, which services are involved, and how to ask for access or deletion.',
  body: `
<section class="c-hero plain"><div class="wrap"><h1>How privacy works here</h1><p class="lede">You can read everything on this site and get to the booking page without telling me anything about yourself or your child. This page also covers what happens when you email me, book, or share work for a session.</p><p class="small">Last updated ${site.privacyUpdated}</p></div></section>
${part('On this website', `<h3>What isn’t here</h3>
<p>There are no accounts, forms, cookies${ctx.counter ? ' or advertising tags' : ', advertising tags or outside analytics'}. Fonts and images come from the same place as the page. The pages are hosted by GitHub, which may keep standard server records, such as IP addresses. See ${outside('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHub’s privacy statement')}.</p>
<h3>The course and goal guide</h3>
<p>Your choices stay in the open page. They aren’t saved, counted or added to a web address. The booking button beside your suggestion opens the math or science service in Square, depending on the course. It doesn’t tell Square which course or goal you picked. Reloading the page clears your choices.</p>
<h3>Page views and button presses</h3>
${ctx.counter
  ? `<p>I count three things, so I know which pages are useful: that a page was opened, that a booking button was pressed, and that a link to email me about a free call was pressed. A press shows interest. It doesn’t tell me whether you booked or wrote. Opening this privacy page isn’t counted.</p>
<p>The counts are kept by GoatCounter, a service that works without cookies. It receives the page name, the button’s position, the site you came from and any <code>utm_</code> campaign code. As with any website, it also receives your IP address, browser type and language with the request, and uses them for totals such as visits by browser or country. See ${outside('https://www.goatcounter.com/help/privacy', 'GoatCounter’s privacy policy')}.</p>
<p>Your course and goal choices are never included. With a Global Privacy Control or Do Not Track signal, nothing is counted.</p>`
  : `<p>The page can announce three things to itself: that a page was opened, that a booking button was used, and that an email link for a free call was used. Each notice holds only the page name and the button’s position. Nothing listens to them at present, and they aren’t stored or sent anywhere.</p>`}
<h3>Links from ads</h3>
<p>If you arrive from an ad, the address may carry a campaign code. The site passes recognized codes along as you move between its own pages, so they stay in the address bar only. They are never added to a Square link.</p>
<p>If your browser sends a Global Privacy Control or Do Not Track signal, the site stops passing those codes along and doesn’t count the visit.</p>`)}
${ctx.ads.enabled ? `<section class="legal"><div class="wrap two-col"><h2>Your advertising choice</h2><div class="prose" data-consent><p>With your permission, this site measures page views and booking clicks from ads. It is off unless you turn it on, and you can turn it off here at any time.</p><p role="status" data-consent-status>Advertising measurement is off.</p><p class="actions"><button type="button" class="btn" data-consent-allow>Allow measurement</button><button type="button" class="btn btn-quiet" data-consent-withdraw>Keep it off</button></p></div></div></section>` : ''}
${part('If you email me', `<p>The address on this site, ${mail()}, opens your own email app. Your message goes through your email provider and Gmail. I use it to answer you, arrange a free call or plan a session. See ${outside('https://policies.google.com/privacy', 'Google’s privacy policy')}.</p>
<p>The course and the topic are enough. You don’t need to include a student’s full name, school or grades.</p>`)}
${part('When you book', `<p>Booking buttons open Square’s own site. Whatever you enter there, including contact and payment details, goes to Square. Square shares the booking and your contact details with me, so I can hold the time and send you what you need for the session. This website never sees your card details.</p>
<p>The button on a math or science page opens that service, so Square can tell which of the two you chose. This site asks your browser not to tell Square which page you came from. See ${outside('https://squareup.com/us/en/legal/general/privacy-no-account', 'Square’s privacy policy for people booking without a Square account')}.</p>`)}
${part('Homework and sessions', `<h3>Work you send me</h3>
<p>Sending homework, notes or photos is up to you. I use them to prepare for the session and to teach it. Before you send a page, please cover or crop out the student’s full name, school, teacher, ID number and grade.</p>
${fact('tools')}
<h3>During a session</h3>
<p>We meet on ${site.platform} and write on a shared online whiteboard in Figma. Each service handles what is said, shown or written there under its own policy: ${outside('https://policies.google.com/privacy', 'Google’s privacy policy')} and ${outside('https://www.figma.com/legal/privacy/', 'Figma’s privacy policy')}. I send meeting and whiteboard links to you directly. They aren’t on this website, so please don’t post them anywhere public.</p>
${fact('recording')}
${fact('whiteboard')}`)}
${part('Students under 18', `<p>A parent or guardian should book, email me and send any homework for anyone under 18. This website doesn’t ask children for information.</p>
<p>If the student is under 13, please send everything from your own email account and use your own details in Square. If you think a child has sent me information directly, tell me and ask me to delete it.</p>`)}
${part('See or delete your information', `${fact('retention')}
<p>Parents, guardians and adult students can email ${mail()} to ask what I have, get a copy, correct it or ask me to delete it. Please write from the address you booked or emailed with, so I know the request is yours.</p>
<p>Square, Google, Figma and GitHub keep their own records under their own policies, linked above.</p>
<p><a class="link" href="index.html">Back to the homepage</a></p>`)}`,
});

export const notFound = () => ({
  id: 'not-found', file: '404.html', og: 'home', noindex: true, absolute: true,
  title: `Page not found | ${site.name}`,
  description: 'This page could not be found.',
  body: `<section class="c-hero plain"><div class="wrap"><h1>That page isn’t here</h1><p class="lede">The address may have changed. The homepage has a link to all ten courses.</p><p class="actions"><a class="btn" href="index.html">Go to the homepage</a></p></div></section>`,
});

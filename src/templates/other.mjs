import { site, priceLine } from '../data/site.mjs';
import { courses } from '../data/courses.mjs';
import { closingMark } from '../figures.mjs';
import { book, mail, faqList, ask, basics, lastWord } from './layout.mjs';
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
<p class="actions">${book('hero', o.group, undefined, 'btn btn-big')}</p>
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
${lastWord(closingMark(), o.group)}`;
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
    ['Is Physics taught with calculus or without it?', 'Physics sessions cover algebra-based physics. If the class uses calculus, email me a recent assignment before you book, and I’ll tell you whether I can help.'],
  ],
  cross: 'Looking for a math course? See <a href="math.html">online math tutoring</a>.',
});

/* Wording approved by Saud on 26 December 2026. It describes kinds of services on purpose, and names none. */
export const privacy = (ctx) => ({
  id: 'privacy', file: 'privacy.html', og: 'privacy', ogAlt: 'How privacy works here. What the Solve with Saud website does with information.',
  title: `Privacy | ${site.name}`,
  description: 'What information Solve with Saud receives, how it is used, and how to ask to see, correct or delete it.',
  body: `
<section class="c-hero plain"><div class="wrap"><h1>Privacy</h1><p class="small">Last updated ${site.privacyUpdated}</p></div></section>
<section class="legal"><div class="wrap"><div class="prose">
<p>When you email me, send the contact form or book a session, I receive the information you give me, such as your name, contact details and schoolwork. This site also receives basic technical information, such as your IP address, browser type and the pages you view.</p>
<p>I use this information to reply, schedule, teach, improve the site and run my business. I share it with service providers that help me do those things, including website, email, scheduling, payment and tutoring tools.</p>
<p>A parent or guardian should book for anyone under 18, and contact me for any child under 13.</p>
<p>To see, correct or delete your information, email ${mail()}. I may need to keep some records.</p>
<p>If this page changes, I’ll post the new version here with a new date.</p>
<p><a class="link" href="index.html">Back to the homepage</a></p>
</div></div></section>
${ctx.ads.enabled ? `<section class="legal"><div class="wrap two-col"><h2>Your advertising choice</h2><div class="prose" data-consent><p>With your permission, this site measures page views and booking clicks from ads. It is off unless you turn it on, and you can turn it off here at any time.</p><p role="status" data-consent-status>Advertising measurement is off.</p><p class="actions"><button type="button" class="btn" data-consent-allow>Allow measurement</button><button type="button" class="btn btn-quiet" data-consent-withdraw>Keep it off</button></p></div></div></section>` : ''}`,
});

export const notFound = () => ({
  id: 'not-found', file: '404.html', og: 'home', noindex: true, absolute: true,
  title: `Page not found | ${site.name}`,
  description: 'This page could not be found.',
  body: `<section class="c-hero plain"><div class="wrap"><h1>That page isn’t here</h1><p class="lede">The address may have changed. The homepage has a link to all ten courses.</p><p class="actions"><a class="btn" href="index.html">Go to the homepage</a></p></div></section>`,
});

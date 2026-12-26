import { site, goals, priceLine } from '../data/site.mjs';
import { courses } from '../data/courses.mjs';
import { figures } from '../figures.mjs';
import { book, credentials, faqList, equation, ask, kinetic, basics, photo, trust, talkFirst, reviews } from './layout.mjs';

export const courseNav = (current) =>
  `<ol class="chips">${courses
    .map((c) => (c.id === current ? `<li><span aria-current="page">${c.name}</span></li>` : `<li><a href="${c.id}.html">${c.name}</a></li>`))
    .join('')}</ol>`;

/* Large symbols that drift behind the heading at different speeds. Decoration only. */
export const drift = (list) =>
  `<div class="drift" aria-hidden="true">${list.map((s, i) => `<span class="drift-${i + 1}" data-sc-parallax="${[-1.1, 0.9, -2][i]}">${s}</span>`).join('')}</div>`;
const symbols = {
  'pre-algebra': ['¾', '−3', '½'], 'algebra-1': ['x', 'y', '='], geometry: ['a²', '90°', 'c²'], 'algebra-2': ['x²', '√', '−4'],
  trigonometry: ['θ', 'sin', 'π'], precalculus: ['f(x)', 'g', '2x'], 'calculus-1': ['dx', 'Δ', 'dy'],
  chemistry: ['CO₂', 'H₂O', 'CH₄'], biology: ['Pp', 'DNA', 'ATP'], physics: ['F', 'm', 'a'],
};

/* Price, and who teaches. Shared by the course pages and the two overviews. */
export const priceSection = (service) => `<section class="c-price" id="session" aria-labelledby="price-t">
<div class="wrap c-price-grid">
<div>
${kinetic('price-t', 'One tutor, one student, one price')}
<p class="big-price"><strong>$${site.rate}</strong> <span>for ${site.minutes} minutes</span></p>
<p>${book('price', service)}</p>
<p class="hours">${site.hours} Square shows the exact openings.</p>
<p class="small">Square also handles payment. ${site.cancellation}</p>
${talkFirst()}
</div>
<div id="about"><div class="who">${photo('who-photo', 112)}<div><h3>Who you or your student will work with</h3><p>I’m Saud, and I teach every session myself. I work with ${site.students}, on ${site.platform}.</p></div></div>${credentials()}</div>
</div>
</section>`;

export function course(c) {
  const x = c.example;
  const an = /^[AEIOU]/.test(c.name) ? 'an' : 'a';
  const body = `
<section class="c-hero" data-sc-act="flow">
${drift(symbols[c.id])}
<div class="wrap">
<p class="crumb"><a href="index.html#courses">All courses</a></p>
<h1>Online ${c.name} Tutoring with Saud</h1>
<div class="c-hero-row">
<div class="hero-say"><p class="lede">${c.opening}</p>${c.own ? `\n<p class="own">${c.own}</p>` : ''}</div>
<div class="c-hero-act">
<p class="price"><strong>${priceLine}</strong><span>One-on-one and online</span></p>
<p class="actions">${book('hero', c.group)}<a class="link" href="#example">See an example</a></p>
${trust()}
</div>
</div>
</div>
</section>

<section class="c-example" id="example" aria-labelledby="example-t">
<div class="wrap"><div class="sheet">
<div class="lesson-head"><h2 id="example-t">${x.title}</h2><p>${x.problem}</p></div>
<div class="c-example-grid">
<figure class="c-fig fig-${c.figure}"><div class="fig-act"><div data-wipe>${figures[c.figure]()}</div></div><figcaption>${x.caption}</figcaption></figure>
<div>
<ol class="c-steps">${x.steps.map(([h, t, e]) => `<li><div data-rise><h3>${h}</h3><p>${t}</p>${equation(e)}</div></li>`).join('\n')}</ol>
<p class="why">${x.why}</p>
</div>
</div>
<div class="c-try"><div><h3>Your turn</h3><p>${x.tryIt}</p></div><details class="answer"><summary>Check the thinking</summary><p>${x.answer}</p></details></div>
</div>
<p class="actions after">${book('example', c.group)}<span>Bring a problem like this one, or something else from class.</span></p>
</div>
</section>

<section class="c-topics" aria-labelledby="topics-t">
<div class="wrap two-col">
<h2 id="topics-t">What we can work on in ${c.name}</h2>
<dl class="topics">${c.topicNotes.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('\n')}</dl>
</div>
</section>

<section class="c-goals" aria-labelledby="goals-t">
<div class="wrap">
${kinetic('goals-t', `Where ${an} ${c.name} session could begin`)}
<div class="goal-rows">${goals
    .map((g) => {
      const [f, d, b] = c.goals[g.id];
      return `<div class="goal-row"><h3>${g.label}</h3><div><p class="goal-focus">${f}</p><p>${d}</p></div><p class="goal-bring"><b>Bring</b> ${b}</p></div>`;
    })
    .join('\n')}</div>
<div class="bring"><h3>Not sure what to bring?</h3><p><strong>${c.bringTip.item}.</strong> ${c.bringTip.detail}</p></div>
</div>
</section>

${reviews(site.reviews.filter((r) => r.course === c.id))}
${priceSection(c.group)}

<section class="questions" id="questions" aria-labelledby="questions-t">
<div class="wrap">
<h2 id="questions-t">${c.name} FAQ</h2>
<div class="faq-row">${faqList([...c.faq, ...(c.coversOnline ? [] : [basics.online]), basics.change])}${ask()}</div>
</div>
</section>

<section class="other" aria-labelledby="other-t">
<div class="wrap"><h2 id="other-t">Looking for a different course?</h2>${courseNav(c.id)}</div>
</section>`;
  return {
    id: c.id, service: `Online ${c.name} Tutoring`, file: `${c.id}.html`, landing: true, og: c.id,
    title: `Online ${c.name} Tutoring with Saud | ${priceLine}`,
    description: c.description,
    ogAlt: `Online ${c.name} Tutoring with Saud. ${priceLine}, one-on-one.`,
    body,
  };
}

import { site, goals, priceLine } from '../data/site.mjs';
import { courses } from '../data/courses.mjs';
import { closingMark, stages, water, ink } from '../figures.mjs';
import { book, faqList, ask, kinetic, basics, callLink, talkFirst, reviews, lastWord } from './layout.mjs';
import { courseNav } from './course.mjs';

const bar = (label, parts) =>
  `<div class="bar" role="img" aria-label="${label}">${parts
    .map(([w, cls, t]) => `<span class="w${w} ${cls}">${t || ''}</span>`)
    .join('')}</div>`;

/* label describes the moving drawing at this step, for screen readers. */
const step = (n, h, label, fig, text, extra = '') =>
  `<li class="step" data-step="${n}" data-label="${label}"><h4>${h}</h4><div class="step-fig">${fig}</div><div class="step-text"><p>${text}</p>${extra}</div></li>`;

const tally = (rows) =>
  `<p class="tally">${rows.map(([n, el, name]) => `<span><b>${n}</b> ${name} (${el})</span>`).join('')}</p>`;

const lesson = (id, title, problem, steps, tryLabel, tryQ, tryA) => `<section class="lesson" id="lesson-${id}" data-lesson="${id}" aria-labelledby="lesson-${id}-t">
<div class="lesson-head"><h3 id="lesson-${id}-t">${title}</h3><p>${problem}</p></div>
${stages[id]}
<ol class="steps">${steps.join('\n')}
<li class="step step-try" data-step="${steps.length + 1}" data-label="${tryLabel}"><h4>Your turn</h4><div class="step-fig"><p class="try-q">${tryQ}</p></div><div class="step-text"><details class="answer"><summary>Check the thinking</summary><p>${tryA}</p></details></div></li>
</ol>
<div class="lesson-controls"><button type="button" class="btn" data-next>Show the next step</button><button type="button" class="btn btn-quiet" data-reset>Start over</button><p class="count" data-count></p><p class="sr" role="status" data-say></p></div>
</section>`;

const mathLesson = lesson(
  'math',
  'A price drops 20%, then rises 20%. Is it back where it started?',
  'A $100 item is discounted 20%. Later, the new price goes up 20%.',
  [
    step(1, 'Start with the whole price', 'A bar for $100, full length', bar('A bar for $100, full length', [[100, 'b-full', '$100']]), 'The full bar is $100. Every other bar is drawn to the same scale.'),
    step(2, 'Take 20% off', 'A bar for $80, with a $20 piece taken off its end', bar('A bar for $80, with $20 removed', [[80, 'b-full', '$80'], [20, 'b-gone', '−$20']]), '20% of $100 is $20. Taking it off leaves $80.'),
    step(3, 'Ask, “20% of what?”', 'The $80 bar cut into five equal parts of $16, one of them marked', bar('The $80 bar cut into five equal parts of $16, one of them marked', [[16, 'b-part b-hot', '$16'], [16, 'b-part', '$16'], [16, 'b-part', '$16'], [16, 'b-part', '$16'], [16, 'b-part', '$16']]), 'The price is $80 now, so this 20% is a fifth of $80. A fifth of $80 is only $16.'),
    step(4, 'Add the $16', 'The $80 bar with $16 added, ending at $96, which is $4 short of $100', bar('A bar for $96, made of $80 and $16, ending $4 short of $100', [[80, 'b-full', '$80'], [16, 'b-hot', '+$16'], [4, 'b-gap', '']]), '$80 + $16 = $96. The price ends <strong>$4 short</strong> of where it began, because the second 20% was taken from a smaller amount.'),
  ],
  'The $80 bar, with a question mark in the $20 gap before $100',
  'What percent increase would bring the price from $80 back to $100?',
  'It has to rise by $20. Compare that with $80, because $80 is where it starts. $20 is one quarter of $80, so the increase is 25%.',
);

const scienceLesson = lesson(
  'science',
  'Hydrogen and oxygen become water. Where do the atoms go?',
  'Two hydrogen molecules and one oxygen molecule become two water molecules.',
  [
    step(1, 'Count what you start with', 'Two hydrogen molecules, each with two H atoms, and one oxygen molecule with two O atoms', water.before, 'Each hydrogen molecule has 2 atoms. So does the oxygen molecule.', tally([[4, 'H', 'hydrogen'], [2, 'O', 'oxygen']])),
    step(2, 'Take the molecules apart on paper', 'The same six atoms drawn separately: four H atoms and two O atoms', water.apart, 'The old bonds break. This is a counting picture, since the real reaction happens in several smaller steps. No atom has left the page.', tally([[4, 'H', 'hydrogen'], [2, 'O', 'oxygen']])),
    step(3, 'Join the same atoms a new way', 'Two water molecules, each with one O atom joined to two H atoms', water.after, 'Each oxygen atom bonds with two hydrogen atoms. That makes exactly two water molecules, with nothing left over.', tally([[4, 'H', 'hydrogen'], [2, 'O', 'oxygen']])),
    step(4, 'Compare before and after', 'Two water molecules. Before: 4 H and 2 O. After: 4 H and 2 O', `<table class="atoms"><caption class="sr">Atoms before and after the reaction</caption><thead><tr><th scope="col">Atom</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody><tr><th scope="row">Hydrogen (H)</th><td>4</td><td>4</td></tr><tr><th scope="row">Oxygen (O)</th><td>2</td><td>2</td></tr></tbody></table>`, 'This is <strong>conservation of matter</strong>. The atoms are rearranged. None are made or destroyed, so the total mass stays the same.', '<p class="eq">2H₂ + O₂ → 2H₂O</p>'),
  ],
  'The two water molecules, with the count unchanged: 4 H and 2 O before and after',
  'Here is how ammonia is made: N₂ + 3H₂ → 2NH₃. How many atoms of each kind are on each side?',
  'Both sides have 2 nitrogen atoms and 6 hydrogen atoms. On the right, each of the 2 molecules has 1 nitrogen and 3 hydrogen.',
);

const homeFaq = [
  ['Who are the sessions for?', 'Middle school, high school and college students taking any of the ten courses on this page. I teach every session myself, one student at a time. College students are welcome to book for themselves. A parent or guardian should book for anyone under 18.'],
  basics.online,
  ['What should we bring to a session?', 'One question, assignment or topic is enough. Class notes, a review sheet or a problem that went wrong are all useful. If there’s work on the page already, leave it there, even if it’s crossed out.'],
  ['What if we don’t know where to start?', 'That’s a fine place to start. I would ask what the problem is about, what looks familiar and what doesn’t. We can go back one step at a time until we reach something you or your student can explain, then build from there.'],
  ['Can you help with homework?', 'Yes. We can work through the assignment together, and I’ll ask the student to explain the steps as we go. The aim is being able to do the next problem alone, so I won’t simply hand over answers.'],
  ['Can we use a session to prepare for a test?', 'Yes. Bring the review sheet or the list of topics. We can sort out what already feels solid, work on what doesn’t, and leave time to try problems without help.'],
  ['How does payment work?', `Each session is $${site.rate} for ${site.minutes} minutes, in every course. Square handles scheduling and payment on its own page. This website never sees your card details.`],
  basics.change,
];

export function home() {
  const guideData = {
    goals: goals.map(({ id, label }) => ({ id, label })),
    booking: { math: site.booking.math, science: site.booking.science },
    courses: courses.map((c) => ({ id: c.id, name: c.name, group: c.group, goals: c.goals })),
  };
  const body = `
<section class="hero">
<div class="wrap">
<h1>Help your child make sense of the <span class="nowrap">next step.${ink.underline}</span></h1>
<p class="hero-service">One-on-one online math and science tutoring</p>
<div class="hero-row">
<div class="hero-say"><p class="lede">I’m Saud. I have over 10 years of tutoring experience, and I teach ${site.students}.</p>
<p class="own">In college? You can book for yourself.</p></div>
<div class="hero-act">
<p class="price"><strong>${priceLine}</strong><span>The same price for every course</span></p>
<p class="actions">${book('hero')}${callLink('hero')}</p>
</div>
</div>
</div>
</section>

<section class="bio" id="about" aria-labelledby="bio-t">
<div class="wrap bio-grid">
<img class="bio-photo" src="assets/img/saud-800.webp" srcset="assets/img/saud-400.webp 400w, assets/img/saud-800.webp 800w" sizes="(max-width: 760px) 240px, 340px" width="800" height="800" alt="Saud, smiling, in a white button-up shirt">
<div class="bio-copy">
${kinetic('bio-t', 'Meet Saud')}
<p>Hi, I’m Saud, an independent math and science tutor with over 10 years of tutoring experience. I graduated summa cum laude with a degree in Chemistry from Virginia Commonwealth University.</p>
<p>When a problem goes wrong, there’s usually one step where it stopped making sense. I ask questions until we find it, and we work on that one idea. Then I hand the pencil back. The goal is a student who can do the next one without me.</p>
</div>
</div>
</section>

<section class="courses" id="courses" aria-labelledby="courses-t">
<div class="wrap">
<h2 id="courses-t">Courses</h2>
<ul class="subjects"><li><a href="math.html"><span class="index-name">Math tutoring</span> <span class="index-topics">Seven courses, Pre-Algebra to Calculus I</span></a></li><li><a href="science.html"><span class="index-name">Science tutoring</span> <span class="index-topics">Chemistry, Biology and Physics</span></a></li></ul>
${courseNav()}
<aside class="guide" aria-labelledby="guide-t">
<div class="guide-tool">
<div class="blanks">
<h3 id="guide-t">Not sure what to ask for?</h3>
<p class="guide-intro">Finish the sentence and I’ll suggest a place to begin.</p>
<label for="g-course">The student is taking</label>
<select id="g-course" autocomplete="off"><option value="">choose a course</option>${courses.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
<label for="g-goal">and wants to</label>
<select id="g-goal" autocomplete="off"><option value="">choose a goal</option>${goals.map((g) => `<option value="${g.id}">${g.phrase}</option>`).join('')}</select>
</div>
<div class="guide-out" id="g-out" role="status"><p class="guide-empty">For example, a student getting ready for an Algebra I test could begin by comparing two ways to solve the same system.</p><p class="guide-empty">Your choices aren’t saved. The booking button opens Square’s math or science page and passes nothing else along.</p></div>
</div>
<div class="guide-static">
<h3>Not sure what to ask for?</h3>
<p>Any of these is a good reason to book. Each course page suggests a starting point for all four.</p>
<ul>${goals.map((g) => `<li>${g.label}</li>`).join('')}</ul>
</div>
</aside>
</div>
</section>

<section class="teach" id="example" aria-labelledby="example-t">
<div class="wrap">
<div class="teach-head">${kinetic('example-t', 'How I’d explain it')}
<p>Pick a problem and take it one step at a time. There’s nothing to fill in and no score.</p>
<div class="switch" role="group" aria-label="Choose an example"><button type="button" aria-pressed="true" data-show="math">Math: a changing price</button><button type="button" aria-pressed="false" data-show="science">Science: making water</button></div>
</div>
<div class="sheet">
${mathLesson}
${scienceLesson}
</div>
</div>
</section>

<section class="about" aria-labelledby="about-t">
<div class="wrap about-grid">
<div class="about-copy">
${kinetic('about-t', 'I listen for the step that stopped making sense.')}
<p>In the price problem, the multiplication is rarely the hard part. The hard part is noticing that the second 20% belongs to a different number. A quick correction would miss that, so I ask questions first.</p>
</div>
<ol class="moves">
<li><h3>Talk me through it</h3><p>I might ask the student to explain a problem in their own words, including the parts that feel shaky.</p></li>
<li><h3>Find the step</h3><p>We go back to the line where it became confusing and look at that one idea, with a picture or smaller numbers if it helps.</p></li>
<li><h3>Try one alone</h3><p>Then the student works a similar question without me leading. That shows us both what has settled.</p></li>
</ol>
</div>
</section>

${reviews(site.reviews)}
<section class="session" id="session" aria-labelledby="session-t">
<div class="wrap session-grid">
<div class="session-price">
${kinetic('session-t', 'What a session is like, and what it costs')}
<p class="big-price"><strong>$${site.rate}</strong> <span>for ${site.minutes} minutes</span></p>
<p>One student, one tutor. The price is the same in all ten courses.</p>
<p>${book('session')}</p>
<p class="hours">${site.hours} Square shows the exact openings.</p>
<p class="small">The button opens Square, which also handles payment. ${site.cancellation}</p>
${talkFirst()}
</div>
<ol class="path">
<li><h3>Choose an opening in Square</h3><p>Square shows the current times and takes care of the booking and payment.</p></li>
<li><h3>Bring one thing to work on</h3><p>A question, an assignment or a topic from class. It doesn’t have to be organized. You can email me photos of the work beforehand.</p></li>
<li><h3>Work through it together</h3><p>We meet on ${site.platform} and both write on a shared whiteboard. The student talks, I ask questions, and we slow down where the reasoning gets unclear.</p></li>
<li><h3>Try another one independently</h3><p>A similar problem, with the student in the lead. We finish knowing what to practice next.</p></li>
</ol>
</div>
</section>

<section class="questions" id="questions" aria-labelledby="questions-t">
<div class="wrap">
<h2 id="questions-t">FAQ</h2>
<div class="faq-row">${faqList(homeFaq)}${ask()}</div>
</div>
</section>

${lastWord(closingMark())}
<script type="application/json" id="guide-data">${JSON.stringify(guideData).replace(/</g, '\\u003c')}</script>`;

  return {
    id: 'home', file: 'index.html', home: true, landing: true, og: 'home',
    title: `${site.service} | ${site.name}`,
    description: `Online math and science tutoring for ${site.students}, one-on-one with Saud. ${priceLine} in all ten courses.`,
    ogAlt: 'Two curves crossing on a graph, beside the words Online Math and Science Tutoring with Saud',
    body,
  };
}

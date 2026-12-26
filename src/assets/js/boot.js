/* Runs before the page draws, so enhanced sections don't jump into place. */
document.documentElement.classList.add('js');
/* The homepage example gets its moving drawing unless the visitor asks for less motion. */
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) document.documentElement.classList.add('staged');
/* Entrances and drifting symbols also need a screen tall enough for them. */
if (matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)').matches) document.documentElement.classList.add('motion');
addEventListener('load', function () {
  /* If the main script didn't run, show everything as plain content. */
  if (!window.SaudTutoring) document.documentElement.classList.remove('js', 'staged', 'motion');
});

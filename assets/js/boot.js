/* Runs before the page draws, so enhanced sections don't jump into place. */
document.documentElement.classList.add('js');
/* The page moves with the scroll only with room for it and no request for less motion. */
if (matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)').matches) {
  document.documentElement.classList.add('scrolly', 'motion');
}
addEventListener('load', function () {
  /* If the main script didn't run, show everything as plain content. */
  if (!window.SaudTutoring) document.documentElement.classList.remove('js', 'scrolly', 'motion');
});

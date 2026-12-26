/*
  Solve with Saud: small enhancements. The site reads and books without this file.
  The build fills in the config line below with values from src/data/site.mjs.
*/
(function () {
  'use strict';
  var config = {"pages":["index.html","pre-algebra.html","algebra-1.html","geometry.html","algebra-2.html","trigonometry.html","precalculus.html","calculus-1.html","chemistry.html","biology.html","physics.html","math.html","science.html","privacy.html"],"adsEnabled":false};
  var doc = document;
  var pageId = doc.body.getAttribute('data-page') || '';
  var all = function (sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); };
  var one = function (sel, root) { return (root || doc).querySelector(sel); };

  /* ---------- Privacy signals ---------- */

  function optedOut() {
    return navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes' || window.doNotTrack === '1';
  }

  /* ---------- Advertising consent: off unless the build enables it ---------- */

  var CONSENT_KEY = 'saud-ad-consent';
  var adapters = [];
  var running = false;

  function storedConsent() {
    try { return localStorage.getItem(CONSENT_KEY) === 'granted'; } catch (e) { return false; }
  }
  function consentState() {
    if (!config.adsEnabled) return 'unavailable';
    if (optedOut()) return 'blocked';
    return storedConsent() ? 'granted' : 'denied';
  }
  function startAdapters() {
    if (consentState() !== 'granted') return;
    running = true;
    adapters.forEach(function (a) {
      if (!a.started && a.start) a.start();
      a.started = true;
    });
  }
  function allow() {
    if (!config.adsEnabled || optedOut()) return consentState();
    try { localStorage.setItem(CONSENT_KEY, 'granted'); } catch (e) { return 'denied'; }
    startAdapters();
    showConsent();
    return consentState();
  }
  function withdraw() {
    var wasRunning = running;
    try { localStorage.removeItem(CONSENT_KEY); } catch (e) { /* nothing was stored */ }
    adapters.forEach(function (a) { if (a.started && a.stop) a.stop(); a.started = false; });
    running = false;
    showConsent();
    /* A vendor script can't be unloaded, so start the page again without it. */
    if (wasRunning) location.reload();
    return consentState();
  }
  function register(adapter) {
    if (!config.adsEnabled || !adapter) return false;
    adapters.push({ start: adapter.start, stop: adapter.stop, onEvent: adapter.onEvent, started: false });
    startAdapters();
    return true;
  }
  function showConsent() {
    var box = one('[data-consent]');
    if (!box) return;
    var state = consentState();
    one('[data-consent-status]', box).textContent =
      state === 'granted' ? 'Advertising measurement is on.' :
      state === 'blocked' ? 'Your browser asks sites not to track you, so advertising measurement stays off.' :
      'Advertising measurement is off.';
    one('[data-consent-allow]', box).hidden = state !== 'denied';
    one('[data-consent-withdraw]', box).hidden = state === 'blocked';
    one('[data-consent-withdraw]', box).textContent = state === 'granted' ? 'Turn it off' : 'Keep it off';
  }

  /* ---------- Local events: announced on this page, never stored or sent ---------- */

  function announce(name, detail) {
    if (optedOut()) return;
    doc.dispatchEvent(new CustomEvent(name, { detail: Object.freeze(detail) }));
    if (consentState() === 'granted') {
      adapters.forEach(function (a) {
        if (a.started && a.onEvent) a.onEvent(name, { page: detail.page, placement: detail.placement });
      });
    }
  }

  /* ---------- Campaign codes ---------- */

  var UTM = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/;
  var CLICK = /^[A-Za-z0-9_-]{10,255}$/;
  var RULES = {
    utm_source: UTM, utm_medium: UTM, utm_campaign: UTM, utm_id: UTM, utm_content: UTM, utm_term: UTM,
    gclid: CLICK, gbraid: CLICK, wbraid: CLICK, fbclid: CLICK
  };

  function campaignFrom(search) {
    var out = [];
    if (optedOut()) return out;
    var params = new URLSearchParams(search);
    Object.keys(RULES).forEach(function (key) {
      var values = params.getAll(key);
      /* A field sent twice is ambiguous, so neither value is kept. */
      if (values.length === 1 && RULES[key].test(values[0])) out.push([key, values[0]]);
    });
    return out;
  }
  var campaign = campaignFrom(location.search);

  function carry(link) {
    if (!campaign.length || link.hasAttribute('data-book')) return;
    var raw = link.getAttribute('href') || '';
    var m = /^([a-z0-9-]+\.html)(#[\w-]+)?$/.exec(raw);
    if (!m || config.pages.indexOf(m[1]) < 0) return;
    link.setAttribute('href', m[1] + '?' + new URLSearchParams(campaign).toString() + (m[2] || ''));
  }
  all('a[href]').forEach(carry);

  /* ---------- Booking and intro-call clicks: these show interest, not a booking or a sent email ---------- */

  function onBook(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var link = e.target.closest && e.target.closest('a[data-book]');
    if (link) announce('booking_click', { page: pageId, placement: link.getAttribute('data-book') });
    var call = e.target.closest && e.target.closest('a[data-call]');
    if (call) announce('intro_call_click', { page: pageId, placement: call.getAttribute('data-call') });
  }
  doc.addEventListener('click', onBook);
  doc.addEventListener('auxclick', onBook);

  /* ---------- Copy the email address ---------- */

  all('[data-copy]').forEach(function (b) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    var said = one('[role="status"]', b.parentNode), label = b.textContent, timer = 0;
    b.hidden = false;
    function tell(face, words) {
      b.textContent = face;
      said.textContent = words;
      clearTimeout(timer);
      timer = setTimeout(function () { b.textContent = label; said.textContent = ''; }, 4000);
    }
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.getAttribute('data-copy')).then(
        function () { tell('Copied', 'Email address copied.'); },
        function () {
          getSelection().selectAllChildren(one('.address', b.parentNode));
          tell('Selected', 'Copying was blocked. The address is selected.');
        });
    });
  });

  /* ---------- Header height, so links to a section never land underneath it ---------- */

  var header = one('.top');
  if (header && window.ResizeObserver) {
    new ResizeObserver(function () { doc.documentElement.style.setProperty('--header', header.offsetHeight + 'px'); }).observe(header);
  }

  /* ---------- Menu ---------- */

  var menu = one('.menu');
  if (menu) {
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; one('summary', menu).focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false;
    });
    menu.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
    });
  }

  /* ---------- Worked examples ---------- */

  var rootClass = doc.documentElement.classList;
  var lessons = {};
  /* With motion allowed, one step shows at a time beside a moving drawing. Otherwise the steps stack up.
     Only the buttons change the step. */
  function staged() { return rootClass.contains('staged'); }

  all('[data-lesson]').forEach(function (lesson) {
    var steps = all('.step', lesson), id = lesson.getAttribute('data-lesson');
    var next = one('[data-next]', lesson), reset = one('[data-reset]', lesson);
    var count = one('[data-count]', lesson), say = one('[data-say]', lesson), picture = one('.stage', lesson);
    var shown = 1;
    function draw(fresh) {
      steps.forEach(function (s, i) {
        s.classList.toggle('on', i < shown);
        s.classList.toggle('now', i === shown - 1);
        s.classList.toggle('fresh', fresh && i === shown - 1);
      });
      count.textContent = 'Step ' + shown + ' of ' + steps.length;
      picture.setAttribute('aria-label', steps[shown - 1].getAttribute('data-label'));
      next.hidden = shown === steps.length;
      reset.hidden = shown === 1;
      moveStage(id, shown - 1, !fresh);
    }
    lessons[id] = { redraw: function () { draw(false); } };
    next.addEventListener('click', function () {
      shown = Math.min(shown + 1, steps.length);
      draw(true);
      var s = steps[shown - 1];
      say.textContent = 'Step ' + shown + '. ' + one('h4', s).textContent + '. ' +
        (one('.try-q', s) || one('.step-text p', s)).textContent;
      if (next.hidden) reset.focus({ preventScroll: true });
      /* Keep the button, and so the new step above it, in view. */
      (next.hidden ? reset : next).scrollIntoView({ block: 'nearest' });
    });
    reset.addEventListener('click', function () {
      shown = 1;
      all('details', lesson).forEach(function (d) { d.open = false; });
      draw(true);
      say.textContent = 'Back to step 1. ' + one('h4', steps[0]).textContent + '.';
      next.focus({ preventScroll: true });
      if (lesson.getBoundingClientRect().top < 0) lesson.scrollIntoView({ block: 'start' });
    });
  });

  var showButtons = all('[data-show]');
  function showLesson(id) {
    all('[data-lesson]').forEach(function (l) { l.classList.toggle('current', l.getAttribute('data-lesson') === id); });
    showButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-show') === id)); });
  }
  showButtons.forEach(function (b) {
    b.addEventListener('click', function () { showLesson(b.getAttribute('data-show')); });
  });
  if (showButtons.length) showLesson('math');

  /* ---------- Session ideas on course pages ----------
     On a phone each idea folds under its heading, with the first one open. Wider screens show them all. */

  var phone = matchMedia('(max-width: 760px)');
  var ideas = all('.goal-row');
  function foldIdeas() {
    ideas.forEach(function (row, i) {
      var h = one('h3', row), b = one('button', h);
      if (phone.matches && !b) {
        b = doc.createElement('button');
        b.type = 'button';
        b.textContent = h.textContent;
        h.textContent = '';
        h.appendChild(b);
        var set = function (open) { row.classList.toggle('shut', !open); b.setAttribute('aria-expanded', String(open)); };
        b.addEventListener('click', function () { set(row.classList.contains('shut')); });
        set(i === 0);
      } else if (!phone.matches && b) {
        h.textContent = b.textContent;
        row.classList.remove('shut');
      }
    });
  }
  if (ideas.length) { foldIdeas(); phone.addEventListener('change', foldIdeas); }

  /* ---------- Reviews take turns ----------
     Each stays seven seconds. They hold while someone points at them or tabs into them, and while the
     section or the page is out of sight. Choosing one, by dot or swipe, stops the turns for good. */

  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  all('.reviews').forEach(function (box) {
    var list = one('ul', box), items = all('li', list), current = 0, timer = 0;
    var chosen = false, over = false, within = false, inView = !window.IntersectionObserver;
    if (items.length < 2) return;
    var bar = doc.createElement('div');
    bar.className = 'turns';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Choose a review');
    var dots = items.map(function (n, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Review ' + (i + 1) + ' of ' + items.length);
      b.appendChild(doc.createElement('span'));
      b.addEventListener('click', function () { choose(i); });
      bar.appendChild(b);
      return b;
    });
    function run() {
      clearTimeout(timer);
      /* Read a new review aloud only when the visitor chose it. */
      list.setAttribute('aria-live', chosen || over || within ? 'polite' : 'off');
      if (!calm.matches && !chosen && !over && !within && inView && !doc.hidden) timer = setTimeout(function () { show(current + 1); }, 7000);
    }
    function show(i) {
      current = (i + items.length) % items.length;
      var before = (current + items.length - 1) % items.length;
      items.forEach(function (n, k) { n.classList.toggle('now', k === current); n.classList.toggle('gone', k === before && items.length > 2); });
      dots.forEach(function (b, k) { b.setAttribute('aria-current', String(k === current)); });
      run();
    }
    function choose(i) { chosen = true; show(i); }
    /* Only a mouse can point without pressing. A tap must not leave the reviews held. */
    box.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; run(); });
    box.addEventListener('pointerleave', function () { over = false; run(); });
    box.addEventListener('focusin', function (e) { within = e.target.matches(':focus-visible'); run(); });
    box.addEventListener('focusout', function () { within = false; run(); });
    var startX = 0, startY = 0;
    list.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    list.addEventListener('touchend', function (e) {
      var x = e.changedTouches[0].clientX - startX, y = e.changedTouches[0].clientY - startY;
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) choose(current + (x < 0 ? 1 : -1));
    }, { passive: true });
    doc.addEventListener('visibilitychange', run);
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { inView = l[l.length - 1].isIntersecting; run(); }, { threshold: 0.3 }).observe(box);

    function mode() {
      box.classList.toggle('turning', !calm.matches);
      if (calm.matches) bar.remove(); else list.after(bar);
      show(current);
    }
    mode();
    calm.addEventListener('change', mode);
  });

  /* ---------- Entrances ----------
     Each plays once, by itself, when its element arrives. Nothing waits on further scrolling. */

  all('[data-words]').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    /* Read as one sentence. The separate words are only for the eye. */
    h.setAttribute('aria-label', words.join(' '));
    var line = doc.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    h.textContent = '';
    h.appendChild(line);
    words.forEach(function (w, i) {
      var s = doc.createElement('span');
      s.className = 'word';
      s.textContent = w;
      s.style.setProperty('--n', i);
      if (i) line.appendChild(doc.createTextNode(' '));
      line.appendChild(s);
    });
  });
  var arriving = all('[data-rise], [data-words], [data-wipe], .path li');
  if (window.IntersectionObserver) {
    var arrive = function (list, watching) {
      list.forEach(function (x) {
        if (!x.isIntersecting) return;
        watching.unobserve(x.target);
        arriving.forEach(function (n) { if (n === x.target || (n.hasAttribute('data-wipe') && n.parentNode === x.target)) n.classList.add('seen'); });
      });
    };
    var watcher = new IntersectionObserver(arrive, { rootMargin: '0px 0px -6% 0px' });
    /* The logo waits until most of it can be seen. */
    var patient = new IntersectionObserver(arrive, { threshold: 0.7 });
    /* A wiped element starts fully clipped, so its parent is watched instead. */
    arriving.forEach(function (n) { (n.closest('.closing-art') ? patient : watcher).observe(n.hasAttribute('data-wipe') ? n.parentNode : n); });
  } else arriving.forEach(function (n) { n.classList.add('seen'); });

  /* ---------- Drifting symbols ----------
     The scroll-craft engine drives everything marked data-sc-*. It starts only when the visitor
     hasn't asked for less motion and the screen is tall enough. */

  var roomy = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
  var engine = null;
  function setMotion() {
    var on = roomy.matches && !!window.ScrollCraft;
    rootClass.toggle('motion', on);
    if (on && !engine) engine = window.ScrollCraft.mount(doc);
    else if (on) engine.layout();
  }
  setMotion();
  roomy.addEventListener('change', setMotion);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(setMotion);
  if (window.ResizeObserver) {
    /* Opening an answer or switching the lesson moves everything below it. */
    var bodyWidth = innerWidth, waiting = 0;
    new ResizeObserver(function () {
      if (waiting) return;
      waiting = requestAnimationFrame(function () {
        waiting = 0;
        if (innerWidth !== bodyWidth) { bodyWidth = innerWidth; setMotion(); }
        else if (engine && rootClass.contains('motion')) engine.layout();
      });
    }).observe(doc.body);
  }
  /* ---------- The homepage example's moving drawings ----------
     A step button sets where the drawing should be, and it moves there by itself.
     "at" runs from 0 (step 1) to 4 (step 5). */

  /* 0 to 1 across the middle of the move from step a to the next one. */
  function move(t, a) {
    var x = Math.min(Math.max((t - a - 0.12) / 0.76, 0), 1);
    return x * x * (3 - 2 * x);
  }
  function between(x, a, b) { return Math.min(Math.max((x - a) / (b - a), 0), 1); }
  function parts(id) {
    var out = {};
    all('[data-stage="' + id + '"] [data-p]').forEach(function (n) {
      var k = n.getAttribute('data-p');
      (out[k] = out[k] || []).push(n);
    });
    return out;
  }
  function fade(nodes, v) { nodes.forEach(function (n) { n.setAttribute('opacity', v.toFixed(3)); }); }

  var stage = {
    math: function (t, p) {
      var cut = move(t, 0), split = move(t, 1), join = move(t, 2), ask = move(t, 3);
      p.base[0].setAttribute('width', cut > 0 ? 272 : 340);
      p.off[0].setAttribute('transform', 'translate(0 ' + (cut * -34).toFixed(2) + ')');
      p.off[0].setAttribute('opacity', (cut === 0 ? 0 : 1 - between(split, 0, 0.5)).toFixed(3));
      fade(p.offlabel, between(cut, 0.1, 0.6));
      fade(p.space, between(cut, 0.2, 0.9));
      fade(p.l100, 1 - between(cut, 0.1, 0.5));
      fade(p.axis80, between(cut, 0.5, 0.9));
      fade(p.l80, Math.max(between(cut, 0.5, 0.9) * (1 - between(split, 0, 0.4)), between(join, 0.6, 1)));
      p.cut.forEach(function (n, i) { n.setAttribute('opacity', (between(split, 0.1 + i * 0.12, 0.4 + i * 0.12) * (1 - between(join, 0.4, 0.8))).toFixed(3)); });
      p.fifth.forEach(function (n, i) { n.setAttribute('opacity', (between(split, 0.2 + i * 0.12, 0.5 + i * 0.12) * (1 - between(join, 0.2, 0.6))).toFixed(3)); });
      fade(p.add, between(split, 0.65, 1) * (1 - between(ask, 0, 0.6)));
      /* The $16 lifts over the bar and lands on its end. */
      p.add[0].setAttribute('transform', 'translate(' + (join * 272).toFixed(2) + ' ' + (-Math.sin(join * Math.PI) * 38).toFixed(2) + ')');
      fade(p.short, between(join, 0.8, 1) * (1 - between(ask, 0, 0.4)));
      fade(p.ask, between(ask, 0.5, 1));
    },
    science: function (t, p) {
      var H = 30.84, V = 23.88;
      var A = [[29, 66], [67, 66], [137, 66], [175, 66], [246, 66], [298, 66]];
      var B = [[34, 38], [84, 92], [140, 36], [190, 94], [250, 42], [316, 88]];
      var C = [[90 - H, 50 + V], [90 + H, 50 + V], [254 - H, 50 + V], [254 + H, 50 + V], [90, 50], [254, 50]];
      var apart = move(t, 0), join = move(t, 1);
      var at = A.map(function (a, i) {
        return [0, 1].map(function (k) { var m = a[k] + (B[i][k] - a[k]) * apart; return m + (C[i][k] - m) * join; });
      });
      p.atom.forEach(function (n, i) { n.setAttribute('transform', 'translate(' + at[i][0].toFixed(2) + ' ' + at[i][1].toFixed(2) + ')'); });
      /* Old bonds: H-H twice, O=O drawn as two lines. New bonds: four O-H. */
      [[0, 1, 0], [2, 3, 0], [4, 5, -3.5], [4, 5, 3.5], [4, 0, 0], [4, 1, 0], [5, 2, 0], [5, 3, 0]].forEach(function (b, i) {
        var n = p.bond[i], u = at[b[0]], v = at[b[1]];
        n.setAttribute('x1', u[0]); n.setAttribute('y1', u[1] + b[2]); n.setAttribute('x2', v[0]); n.setAttribute('y2', v[1] + b[2]);
        n.setAttribute('opacity', (i < 4 ? 1 - between(apart, 0, 0.35) : between(join, 0.75, 1)).toFixed(3));
      });
      fade(p.plus, 1 - between(apart, 0, 0.3));
      fade(p.plus2, between(join, 0.7, 1));
      fade(p.count, between(move(t, 2), 0.3, 1));
    }
  };
  var TAKES = 600, places = {};
  Object.keys(lessons).forEach(function (id) { places[id] = { at: 0, goal: 0, pace: 1, last: 0, frame: 0, parts: parts(id) }; });
  function moveStage(id, goal, now) {
    var p = places[id];
    if (!p) return;
    p.goal = goal;
    if (now || !staged()) { p.at = goal; stage[id](p.at, p.parts); return; }
    /* However far the goal is, the drawing takes the same time to reach it. */
    p.pace = Math.max(1, Math.abs(goal - p.at)) / TAKES;
    p.last = performance.now();
    if (!p.frame) p.frame = requestAnimationFrame(function () { tick(id); });
  }
  function tick(id) {
    var p = places[id], time = performance.now(), far = Math.min(time - p.last, 50) * p.pace, left = p.goal - p.at;
    p.frame = 0;
    p.last = time;
    p.at = !staged() || Math.abs(left) <= far ? p.goal : p.at + (left > 0 ? far : -far);
    stage[id](p.at, p.parts);
    if (p.at !== p.goal) p.frame = requestAnimationFrame(function () { tick(id); });
  }
  if (showButtons.length) {
    var setStaged = function () {
      rootClass.toggle('staged', !calm.matches);
      Object.keys(lessons).forEach(function (id) { lessons[id].redraw(); });
    };
    setStaged();
    calm.addEventListener('change', setStaged);
  }

  /* ---------- Course and goal guide: choices live in these two menus only ---------- */

  var dataNode = one('#guide-data');
  if (dataNode) {
    var data = JSON.parse(dataNode.textContent);
    var c = one('#g-course'), g = one('#g-goal'), out = one('#g-out');
    var empty = out.innerHTML;
    var el = function (tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    };
    c.value = ''; g.value = '';
    var update = function () {
      var course = data.courses.filter(function (x) { return x.id === c.value; })[0];
      if (!course || !g.value) { out.innerHTML = empty; return; }
      var pick = course.goals[g.value];
      out.textContent = '';
      out.appendChild(el('p', 'guide-focus', pick[0]));
      out.appendChild(el('p', '', pick[1]));
      var bring = el('p', 'guide-bring');
      bring.appendChild(el('b', '', 'Bring'));
      bring.appendChild(doc.createTextNode(' ' + pick[2]));
      out.appendChild(bring);
      var actions = el('p', 'actions');
      var bookLink = one('a[data-book="hero"]').cloneNode(true);
      bookLink.setAttribute('data-book', 'guide');
      /* Only the subject decides the address. The course and goal are never part of it. */
      bookLink.setAttribute('href', data.booking[course.group]);
      var more = el('a', 'link', 'More about ' + course.name);
      more.setAttribute('href', course.id + '.html');
      carry(more);
      actions.appendChild(bookLink);
      actions.appendChild(more);
      out.appendChild(actions);
    };
    c.addEventListener('change', update);
    g.addEventListener('change', update);
  }

  /* ---------- Public surface for a future, consented advertising adapter ---------- */

  window.SaudTutoring = Object.freeze({
    registerAdapter: register,
    consent: Object.freeze({ state: consentState, allow: allow, withdraw: withdraw })
  });
  var allowButton = one('[data-consent-allow]');
  if (allowButton) {
    allowButton.addEventListener('click', allow);
    one('[data-consent-withdraw]').addEventListener('click', withdraw);
    showConsent();
  }

  /* Waits for the other scripts, so a consented adapter is ready to hear it. */
  doc.addEventListener('DOMContentLoaded', function () {
    if (doc.body.hasAttribute('data-landing')) announce('landing_page_view', { page: pageId });
  });
})();

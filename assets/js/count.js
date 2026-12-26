/*
  Visitor counting with GoatCounter. The build ships this file only when a code is set in src/data/site.mjs.
  It hears the three notices site.js makes on the page and passes on the page name, the button's position,
  the site the visitor came from and utm_ codes. No cookies, no storage, no ad click IDs.
  site.js makes no notices when the browser asks not to be tracked, so nothing is counted then either.
*/
(function () {
  'use strict';
  var to = 'https://saudshaikh.goatcounter.com/count';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !window.__countHere) return;

  function campaign() {
    var out = new URLSearchParams();
    new URLSearchParams(location.search).forEach(function (v, k) {
      if (/^utm_(source|medium|campaign|id|content|term)$/.test(k) && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(v)) out.set(k, v);
    });
    return out.toString();
  }
  function cameFrom() {
    try {
      var u = new URL(document.referrer);
      return u.host === location.host ? '' : u.origin;
    } catch (e) { return ''; }
  }
  function send(path, title, event) {
    var q = new URLSearchParams({ p: path, t: title, rnd: Math.random().toString(36).slice(2, 7) });
    if (event) q.set('e', 'true');
    else {
      if (cameFrom()) q.set('r', cameFrom());
      if (campaign()) q.set('q', '?' + campaign());
    }
    if (navigator.webdriver) q.set('b', '153');
    var url = to + '?' + q;
    /* A beacon survives the page closing, which matters when a booking button is pressed. */
    if (!navigator.sendBeacon || !navigator.sendBeacon(url)) new Image().src = url;
  }
  document.addEventListener('landing_page_view', function (e) { send('/' + (e.detail.page === 'home' ? '' : e.detail.page), document.title, false); });
  document.addEventListener('booking_click', function (e) { send('booking-' + e.detail.page + '-' + e.detail.placement, 'Booking button pressed (not a booking): ' + e.detail.page + ', ' + e.detail.placement, true); });
  document.addEventListener('intro_call_click', function (e) { send('intro-call-' + e.detail.page + '-' + e.detail.placement, 'Free call email link pressed (not a call): ' + e.detail.page + ', ' + e.detail.placement, true); });
})();

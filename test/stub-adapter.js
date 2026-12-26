/* Test double for a future advertising adapter. Used only by test/browser.mjs. */
window.__adapter = { started: 0, stopped: 0, events: [] };
window.SaudTutoring.registerAdapter({
  start: function () { window.__adapter.started++; },
  stop: function () { window.__adapter.stopped++; },
  onEvent: function (name, detail) { window.__adapter.events.push([name, detail]); }
});

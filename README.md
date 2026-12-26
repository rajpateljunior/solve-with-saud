# Solve with Saud website

A static website for Online Math & Science Tutoring with Saud. Plain HTML, CSS and JavaScript, with a small build script and no paid services.

The site was first published on 25 December 2026. Changing files here does not change the public site until they are merged into `main`.

## See it privately

You need [Node](https://nodejs.org) 18 or newer. In this folder, run:

```bash
node build.mjs
```

```bash
node scripts/serve.mjs
```

Then open http://localhost:4540. Only your computer can see it.

## Change the words

| To change | Edit |
| --- | --- |
| Name, email, price, session length, hours, credentials, Square addresses (general, math, science), cancellation terms, reply time | `src/data/site.mjs` |
| Reviews | `reviews` in `src/data/site.mjs`. The section is hidden until there is one. Use real quotes, with permission. Never put a quote here without it: this repository is public. |
| Privacy facts only Saud can confirm, and the page's date | `privacyFacts` and `privacyUpdated` in `src/data/site.mjs`. A fact stays off the page while it is empty. |
| Visitor counting | `goatcounter` in `src/data/site.mjs`. See `docs/CAMPAIGNS.md` on Saud's Mac. |
| How online sessions work, the closing line, the photo and credentials line | `src/templates/layout.mjs` |
| Anything about a course: opening, example, topics, FAQ, the four suggestions | `src/data/courses.mjs` |
| Homepage words | `src/templates/home.mjs` |
| Math and science overviews, privacy page, 404 page | `src/templates/other.mjs` |
| Colors, type and spacing | `src/assets/css/site.css` (the names at the top) |
| Diagrams | `src/figures.mjs` |
| Logo | `src/data/logo-paths.json`, then `node scripts/make-logo.mjs`, `node scripts/make-og.mjs` and `node scripts/make-icons.mjs`. The original picture is `logos/approved-original.webp`. |

Change the source, never `dist/`. The build replaces `dist/` each time. Course order comes from the order in `courses.mjs`.

If the price changes, also run `npm install` and `npm run og` to redraw the social images, because the price appears in them. `test/static.mjs` checks for $75, 60 minutes and the current Square address, so update those lines too. `node scripts/make-og.mjs math privacy` redraws only the images you name.

After a change to a worked example, update the matching line under "The arithmetic" in `test/static.mjs`.

## Publishing

- Public address: https://solvewithsaud.com
- Repository: https://github.com/rajpateljunior/solve-with-saud. **It is public** and holds this source. `docs/`, `BRIEF.md`, `logos/` and `deliver/` stay on Saud's Mac.
- Hosting: GitHub Pages, published by `.github/workflows/publish.yml`. The domain is set in the repository's Pages settings.
- Domain settings (DNS): Porkbun

**To publish a change:** open a pull request. GitHub checks the content. Merging it into `main`, with Saud's OK, publishes the site in a minute or two. If a check fails, nothing is published.

**To undo a change:** open the merged pull request, press **Revert**, and merge the new one.

## Check it

```bash
npm install
```

```bash
npm test
```

This checks the content and arithmetic, then drives every page in Chrome. Outside addresses are blocked during the test, so Square is never reached. `npm run webkit` does a shorter check in Safari's engine. `docs/QA-CHECKLIST.md` (on Saud's Mac) lists what to check by hand.

## More

- Campaign addresses, measurement and what counts as a paid booking: `docs/CAMPAIGNS.md` (on Saud's Mac)
- Test report and what is still unverified: `docs/TEST-REPORT.md` (on Saud's Mac)
- Creative brief decisions: `BRIEF.md` (on Saud's Mac)

Headlines use Overlock. Text and equations use Andika, with a small renamed subset for math symbols. All are under the SIL Open Font License (`src/assets/fonts/OFL.txt`).

Only the buttons change the step in the homepage lesson. The drawing then moves to match. With less motion asked for, the steps stack up without the moving drawing. Headings, course steps and drawings appear once, by themselves, when they are reached ("Entrances" in `site.js`). The drifting symbols use the scroll-craft engine by Nate Herk (MIT license), copied unedited to `src/assets/js/scrollcraft.js`. To switch all of that off for everyone, change `roomy.matches` to `false` in `setMotion` in `src/assets/js/site.js`, and delete the matching line in `boot.js`. The lesson's moving drawings are `stages` in `src/figures.mjs`. `node test/film.mjs 390 844` saves a contact sheet of the lesson. `node test/walk.mjs physics 1440 900` does the same for a whole page.

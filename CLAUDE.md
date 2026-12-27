# solvewithsaud.com

The source of Saud's tutoring website. `README.md` says which file holds what.

- **This repository is public.** Never add private notes, student or family details, unapproved reviews, keys, or whiteboard and meeting links.
- Change the source in `src/`, never `dist/`. Facts such as price and booking links live only in `src/data/site.mjs`.
- After a change, run `node test/static.mjs` and `node build.mjs`. If Chrome is available, also run `npm install` and `CHROME=/path/to/chrome npm test`.
- **Never push to `main` or merge without Saud's clear OK for that change:** anything on `main` goes live. Work on a branch and open a pull request that says in plain words what changes on the site.
- Keep the logo, colors, fonts and plain static setup. No cookies, trackers, accounts or paid services. The one form is the homepage contact form, which FormSubmit emails to Saud (Saud asked for it on 26 December 2026).
- Use only real reviews with permission. Don't promise grades or invent facts, credentials or policies. Ask Saud.
- If the privacy page changes, update `privacyUpdated`.
- Use "Saud" as the name.

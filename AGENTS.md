# For agents

The live site is `site/`: plain HTML, CSS and JavaScript, no build step. What you commit there is what visitors get.
Live at https://saitec.github.io/4lunches-website/

## Commands

| Do | Run |
| --- | --- |
| Set up once | `npm install && npx playwright install chromium` |
| See it | `npm start`, then open http://localhost:8080 |
| Check it (about a minute) | `npm run check` |
| Retake the screenshots | `npm run screens`, or one part: `npm run screens -- home`, `parts` or `pages` |
| Remake the two moving pictures and the share picture (needs ffmpeg) | `npm run moving` |
| Is the live site the same as `site/`? | `npm run verify` |

A push to `main` checks the site and puts it live. You don't deploy by hand.

## Where things are

| Change | Open |
| --- | --- |
| Words on the home page | `site/index.html` |
| Words on an inner page, or a new page | `site/pages.js`: one entry in `PAGES`, one line in `GROUPS` |
| The seven steps | `site/how.js` |
| Slides, flip cards, menu, the lid | `site/site.js` |
| Ink strokes and paintings | `site/ink.js`, made by `render/ink.py` |
| The 3D box | `site/box3d.js` and `site/box.json` |
| The look | `site/style.css` |

More detail in [docs/site.md](docs/site.md). `film-site/` is the old version: leave it alone.

## Done means

1. `npm run check` says "All good".
2. You looked at the change yourself, at desktop and phone size. Passing checks don't tell you it looks right.
3. Screenshots retaken if the look changed, and the README still true.
4. Pushed, the "Check and go live" run is green, and you opened the live page.

If you couldn't do one of these, say which.

## Rules for words

- Plain and spoken. Short sentences. No small labels above headings, no em dashes, no walls of text: 45 words a paragraph at most.
- Never invent a client, a quote or a number. Samples are allowed, and are labelled as made up.
- 29.3% and 0.6% are the owner's figures. Don't change them.
- This repo is public. No prices, contracts, prospects, customer names, keys or private notes, in files or in commit messages.
- Ask the owner before changing what the site promises about consent, recording or deleting (`consent` in `site/pages.js`).

## Things that will catch you out

- Page addresses are plain hashes like `#method`. An id used in `PAGES` must not also be an id on the home page.
- The footer background is 99% opaque on purpose. Make it solid and the browser cuts off the 3D box above it.
- The stroke paths in `site/ink.js` and `render/ink.json` are the same list. Change both, or strokes reveal wrongly.
- A new page object needs two pictures: `site/kit/name.webp` and `site/ink/name.webp`. Run `render/ink.py` for the second.
- `?still=2` on the address shows everything finished, with no waiting. Use it for pictures, never for testing motion.
- Keep the long script at the end of `index.html`. It keeps form text when the page reloads inside Claude.
- `gh-pages` is written by the deploy. Never edit it by hand.

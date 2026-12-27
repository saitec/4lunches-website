# For people

You don't need to be a programmer to fix a sentence here.

## Fix some words

1. On GitHub, open `site/index.html` (home page) or `site/pages.js` (everything else).
2. Click the pencil, change the words, and choose "Create a new branch and start a pull request".
3. The checks run by themselves. Green tick: it merges itself if you can push to this repo, and a few minutes later it's live. Not ready? Open it as a draft.

In `pages.js`, change only what's between the quote marks. If you need an apostrophe, use the curly one (’).

## Change how it looks

1. Run `npm install`, then `npx playwright install chromium`, then `npm start`.
2. Make the change and look at it on a wide window and a narrow one.
3. Run `npm run check`.
4. Run `npm run screens` and commit the new pictures with your change.

## What gets a yes

- It makes something clearer, shorter or faster.
- It works on a small phone, with a keyboard, and with animations turned off.
- Every fact has a link to where it came from. Every sample says it's made up.

## What gets a no

- A new framework or build step. The site is plain files so that anyone can open them.
- Made-up customers, quotes or results.
- Anything private: the repo is public, and so is its history.

## Something broke

Open an issue and say what you did, what you saw, and which phone or browser. A screenshot helps most.

If the live site is broken right now, undo first and ask questions later: open the last commit, click "Revert", merge. The old site is back in a few minutes.

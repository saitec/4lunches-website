<div align="center">

# 🍱 4Lunches

**So, why did they stop buying?**

4Lunches phones a brand's customers with an AI and keeps asking why. A person checks the answer. This is the website, a Japanese lunchbox that opens as you scroll.

**Hosted version:** https://saitec.github.io/4lunches-website/

[![Check and go live](https://github.com/saitec/4lunches-website/actions/workflows/live.yml/badge.svg)](https://github.com/saitec/4lunches-website/actions/workflows/live.yml)

<img src="docs/box.webp" width="800" alt="The lunchbox opens into four trays as the page scrolls">

</div>

**In a hurry?** [Run it](#run-it-in-a-minute) · [Change something](#i-want-to-change-something) · [How it goes live](#how-it-goes-live) · [Keep it going](#keeping-it-going) · [Every screen](docs/screens.md) · [For agents](AGENTS.md) · [For people](CONTRIBUTING.md)

## What it is

A home page and 59 inner pages, in plain HTML, CSS and JavaScript. There's no framework, no build step, no database and no login. The files in `site/` are the website.

The box on the home page is real 3D, drawn in your browser. Each tray stands for one way of listening to a customer.

| | |
| --- | --- |
| <img src="docs/screens/home-words-desktop.jpg" alt="Words tray"> **Words.** What they say. | <img src="docs/screens/home-voice-desktop.jpg" alt="Voice tray"> **Voice.** How they say it. |
| <img src="docs/screens/home-pictures-desktop.jpg" alt="Pictures tray"> **Pictures.** What they show us. | <img src="docs/screens/home-orders-desktop.jpg" alt="Orders tray"> **Orders.** What they really did. |

## The good bits

### You run a study yourself

"So how does it work?" isn't a diagram. You guess why customers stopped buying, pick who to call, answer the phone, ask the questions, listen to the call, bin the bad ones, and open the answer. Six hundred gold beads play the customers. The study is made up, and the page says so.

| Pick who to call | Ask a question | Listen in | Open the answer |
| --- | --- | --- | --- |
| <img src="docs/screens/step-2-draw-desktop.jpg" alt="Draw step"> | <img src="docs/screens/step-4-ask-desktop.jpg" alt="Ask step"> | <img src="docs/screens/step-5-listen-desktop.jpg" alt="Listen step"> | <img src="docs/screens/step-7-open-desktop.jpg" alt="Open step"> |

### Everything is painted before it's real

Every object starts as an ink painting. A brush goes round the back, then the colour soaks through. The stroke, the object and the drops each move at their own speed.

<img src="docs/ink.webp" width="800" alt="A rice ball painted in ink turns into a 3D object">

### The menu is the underside of the lid

Scroll to the bottom and the lid swings down with all 59 pages lying in it.

<img src="docs/screens/lid-2-desktop.jpg" width="800" alt="The lid, turned over, with small objects in it">

### It fits a phone

| Opening | How it works | Use cases | A page | The lid |
| --- | --- | --- | --- | --- |
| <img src="docs/screens/home-top-phone.jpg" alt="Opening on a phone"> | <img src="docs/screens/step-3-ring-phone.jpg" alt="Ring step on a phone"> | <img src="docs/screens/home-uses-phone.jpg" alt="Use cases on a phone"> | <img src="docs/screens/page-method-phone.jpg" alt="The method on a phone"> | <img src="docs/screens/lid-1-phone.jpg" alt="The lid on a phone"> |

There are 178 screenshots, every page on desktop and phone, in [docs/screens.md](docs/screens.md).

## Run it in a minute

You need [Node](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/saitec/4lunches-website.git
```

```bash
cd 4lunches-website && npm install
```

```bash
npm start
```

Open http://localhost:8080. Change a file in `site/`, refresh, and you'll see it.

Before the first check, get the test browser:

```bash
npx playwright install chromium
```

Then this opens every page at seven screen sizes and clicks around like a visitor. It takes about a minute.

```bash
npm run check
```

## I want to change something

| What | Where |
| --- | --- |
| Words on the home page | [`site/index.html`](site/index.html) |
| Words on any other page | [`site/pages.js`](site/pages.js) |
| Add a page | One entry in `PAGES` and one line in `GROUPS`, both in `site/pages.js`. It turns up in the lid by itself. It also needs an object, below |
| The phone and WhatsApp number | Search `site/` for `99006` and change every match, then the same in `tests/check.mjs` |
| Colours, sizes, spacing | [`site/style.css`](site/style.css) |
| The seven steps | [`site/how.js`](site/how.js) |
| Customer logos | `render/logos.py` makes them, and they sit on the tray pictures `site/tray-*.webp` |
| An object for a page | Render a 640×640 picture into `site/kit/`, then run `render/ink.py` for its ink painting |
| The 3D box | [`site/box3d.js`](site/box3d.js) draws it, `render/` makes the shapes |

Only want to fix a sentence? You can do it on GitHub without installing anything. [CONTRIBUTING.md](CONTRIBUTING.md) shows how.

## What's in the repo

Everything lives in this one repo: the site, what makes its pictures, the tests and the guides.

| Folder | What it's for | Do visitors get it? |
| --- | --- | --- |
| [`site/`](site) | The website | Yes, all of it |
| [`render/`](render) | Blender and Python scripts behind the box, objects and ink | No |
| [`tests/`](tests) | The check, the local server, the screenshot maker | No |
| [`docs/`](docs) | How the site is built, and every screen | No |
| [`film-site/`](film-site) | The first version, a film that plays as you scroll. Kept for reference | No |
| [`.claude/skills/ship-live/`](.claude/skills/ship-live/SKILL.md) | How we take any repo live. Copy it to your next one | No |

"No" means it isn't on the website. It's still public here on GitHub.

## How it goes live

You push to `main`. The rest happens by itself:

1. **Check.** GitHub opens every page and uses the site. If something is broken, it stops here and the old site stays up.
2. **Copy.** `site/` goes onto the `gh-pages` branch, which GitHub Pages serves.
3. **Prove.** Every live file is compared with the one in the repo.

It takes a few minutes. Watch it under [Actions](https://github.com/saitec/4lunches-website/actions).

**To undo a bad change,** open the commit on GitHub, click Revert and merge. The old site comes back the same way.

## Keeping it going

There's no server to pay for or patch. Little can go wrong on its own, but a few things go stale.

**Every month, ten minutes**

- Open the site on your own phone. Press "Ask away" and see that WhatsApp opens on the right number.
- Look at [Actions](https://github.com/saitec/4lunches-website/actions). Is the last run green?
- Read the home page out loud. Is it all still true?

**Every three months**

- Click the outside links on the inner pages. Studies move and laws change, and the pages on consent and calling rules matter most.
- Check the brand logos. Is every one still fine to show?
- If you changed the look, retake the screenshots with `npm run screens`.

**Once a year**

- Update the versions in `.github/workflows/live.yml` and `package.json`, then see that the check still passes.
- three.js is saved inside the repo, so it won't break by itself. Update it only if you need something new.

**When you get your own domain**

- In GitHub, open Settings, Pages, Custom domain. Then add the DNS records it asks for.
- Search the repo for `saitec.github.io` and change the address. In `site/404.html`, change the home link to `/`.
- GitHub saves the domain as a file called `CNAME` on `gh-pages`. Put the same file in `site/`, or the next deploy removes it.

## Things to keep in mind

- **This repo is public, and so is its history.** Deleting a file later doesn't take it back. No prices, contracts, client lists or keys.
- **The samples are made up and say so.** Keep the label. 29.3% and 0.6% are 4Lunches' own numbers.
- **The site makes promises** about asking permission, recording and deleting. If the way you work changes, change the page the same day.
- **Not everyone wants motion.** With animations turned off on their device, visitors get a still page. Without 3D, they get a picture. Keep both working.
- **Weight matters.** The home page is about 3.4 MB. Before adding a big picture, ask what it replaces.

## Who reads what

| You are | Start with |
| --- | --- |
| Someone who wants to fix or add something | [CONTRIBUTING.md](CONTRIBUTING.md) |
| A coding agent (Claude Code, Codex, Cursor and so on) | [AGENTS.md](AGENTS.md). Claude Code reads it through `CLAUDE.md` |
| Curious how the 3D and ink work | [docs/site.md](docs/site.md) |
| Taking a different repo live | [the ship-live skill](.claude/skills/ship-live/SKILL.md) |

## Credits and licences

- 4Lunches is a ShopOS studio in Bengaluru.
- 3D runs on [three.js](https://threejs.org), MIT licence.
- The heading font is our own cut of Shojumaru, SIL Open Font License.
- Fabric Grotesk and JUST Serif come from befonts.com, which lists them as free for commercial use. Confirm with the makers.
- Room light in the renders: "Interior" by Greg Zaal, Poly Haven, CC0.
- Brand names and logos belong to their owners.

There's no open licence on the code, words or pictures. You're welcome to read and learn from them. Ask before you reuse them.

**Guides:** [Whose work we use](THIRD-PARTY.md)

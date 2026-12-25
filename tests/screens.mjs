// Takes every picture in docs/screens and writes docs/screens.md. Run: npm run screens   (or: npm run screens -- home pages)
import { chromium } from 'playwright'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { serve } from './serve.mjs'

const OUT = fileURLToPath(new URL('../docs/screens/', import.meta.url)), DOC = fileURLToPath(new URL('../docs/screens.md', import.meta.url))
const SHAPES = { desktop: { viewport: { width: 1440, height: 810 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true } }
const HOME = [['top', 'The opening'], ['box', 'The box opens'], ['words', 'Words'], ['voice', 'Voice'], ['pictures', 'Pictures'], ['orders', 'Orders'], ['brands', 'Brands'], ['how', 'How it works'], ['answer', 'A sample answer'], ['checks', 'Who checks the AI'], ['back', 'Good questions'], ['finish', 'Who finishes the call'], ['uses', 'Use cases'], ['size', 'Company sizes'], ['lid', 'Under the lid'], ['faq', 'Questions'], ['ask', 'Ask away']]
const STEPS = ['Guess', 'Draw', 'Ring', 'Ask', 'Listen', 'Check', 'Open']
const want = process.argv.slice(2), wants = (k) => !want.length || want.includes(k)

const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
await mkdir(OUT, { recursive: true })

/** Wait until the page has stopped scrolling, its pictures are in and its fades are over. */
async function settle(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    for (let last = -1, same = 0; same < 4; last = scrollY) { same = scrollY === last ? same + 1 : 0; await wait(80) }
    const seen = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width && r.bottom > -200 && r.top < innerHeight + 200 })
    await Promise.all(seen.map((i) => { i.loading = 'eager'; return Promise.race([i.decode().catch(() => {}), wait(8000)]) }))
    for (const a of document.getAnimations()) if (a.timeline === document.timeline && a.effect.getComputedTiming().endTime < 1e5) a.finish()
    await wait(200)
  })
}
const shoot = async (page, name) => { await settle(page); await page.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 74 }) }

/** still=2 asks the site for finished pictures: no waiting for words or ink to arrive. flat leaves the 3D box out, which is much quicker. */
async function open(shape, flat) {
  const page = await (await browser.newContext(SHAPES[shape])).newPage()
  if (flat) await page.route('**/box3d.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'export const lunchbox = async () => { throw 0 }' }))
  await page.goto(server.url + '?still=2'); await page.waitForFunction(() => document.documentElement.classList.contains('ready'), null, { timeout: 90000 })
  return page
}

async function home(shape) {
  const page = await open(shape)
  for (const [id] of HOME) {
    await page.evaluate((id) => { const e = document.getElementById(id), tall = e.classList.contains('scene') && id !== 'top'; scrollTo(0, e.getBoundingClientRect().top + scrollY + (tall ? innerHeight * (id === 'ask' ? .75 : .5) : -60)) }, id)
    await page.waitForTimeout(1800); await shoot(page, `home-${id}-${shape}`)
  }
}
async function parts(shape) {
  const page = await open(shape, true)
  await page.evaluate(() => scrollTo(0, document.querySelector('.run').getBoundingClientRect().top + scrollY)); await page.waitForTimeout(500)
  for (const [i, name] of STEPS.entries()) { await page.evaluate((i) => document.querySelectorAll('.rail button')[i].click(), i); await page.waitForTimeout(name === 'Listen' ? 9000 : 2200); await shoot(page, `step-${i + 1}-${name.toLowerCase()}-${shape}`) }
  await page.evaluate(() => document.querySelector('footer').scrollIntoView())
  for (let i = 0; i < 6; i++) { await page.evaluate((i) => document.querySelectorAll('.names button')[i].click(), i); await page.waitForTimeout(1300); await shoot(page, `lid-${i + 1}-${shape}`) }
}
async function pages(shape, ids) {
  const page = await open(shape, true)
  for (const id of ids) {
    await page.evaluate((id) => { location.hash = id }, id)
    await page.evaluate(() => Promise.all([...document.querySelectorAll('#page .hero img')].map((i) => i.decode().catch(() => {})))); await page.waitForTimeout(250); await shoot(page, `page-${id}-${shape}`)
  }
}

const list = await open('desktop', true), groups = await list.evaluate(async () => (await import('./pages.js')).GROUPS.map(([g, l]) => [g, l.map(([id, , name]) => [id, name])]))
const ids = groups.flatMap(([, l]) => l.map(([id]) => id))
await Promise.all(Object.keys(SHAPES).map(async (s) => { if (wants('home')) await home(s); if (wants('parts')) await parts(s); if (wants('pages')) await pages(s, ids) }))
await browser.close(); server.close()

const row = (rows) => `| | Desktop | Phone |\n| --- | --- | --- |\n${rows.map(([key, name]) => `| ${name} | <img src="screens/${key}-desktop.jpg" width="560" alt="${name}, desktop"> | <img src="screens/${key}-phone.jpg" width="170" alt="${name}, phone"> |`).join('\n')}\n`
await writeFile(DOC, `# Every screen

Made by \`npm run screens\`. Don't edit this file by hand.

## The home page, top to bottom

${row(HOME.map(([id, name]) => [`home-${id}`, name]))}
## "So how does it work?", step by step

${row(STEPS.map((name, i) => [`step-${i + 1}-${name.toLowerCase()}`, name]))}
## The lid at the bottom

${row(groups.map(([g], i) => [`lid-${i + 1}`, g]))}
${groups.map(([g, l]) => `## ${g}\n\n${row(l.map(([id, name]) => [`page-${id}`, name]))}`).join('\n')}`)
console.log((await readdir(OUT)).length, 'pictures in docs/screens')

// Opens every page and uses the site the way a visitor would. Exits 1 if anything is wrong. Run: npm run check
import { chromium } from 'playwright'
import { readFile, readdir } from 'node:fs/promises'
import { ROOT, serve } from './serve.mjs'

const SIZES = [[320, 568], [390, 844], [768, 1024], [844, 390], [1280, 640], [1440, 810], [1920, 1080]]
const server = await serve(), browser = await chromium.launch()
let failed = 0
const say = (name, problem) => { if (problem) failed++; console.log(problem ? `FAIL  ${name}: ${JSON.stringify(problem)}` : `ok    ${name}`) }

/** A page with the 3D box switched off, so the checks run fast on any machine. */
async function open(width, height, options = {}) {
  const page = await (await browser.newContext({ viewport: { width, height }, ...options })).newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  page.on('response', (r) => { if (r.status() > 399) page.errors.push(`${r.status()} ${r.url()}`) })
  await page.route('**/box3d.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'export const lunchbox = async () => { throw 0 }' }))
  await page.goto(server.url); await page.waitForFunction(() => document.documentElement.classList.contains('ready'))
  return page
}
const go = async (page, id) => { await page.evaluate((id) => { location.hash = id }, id); await page.waitForTimeout(50) }

async function everyPage(ids) {
  const page = await open(1440, 810), bad = []
  for (const id of ids) {
    await go(page, id)
    const r = await page.evaluate(async () => {
      const pics = [...document.querySelectorAll('#page img')]
      await Promise.all(pics.map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}) }))
      return { h1: document.querySelectorAll('#page h1').length, missing: pics.filter((i) => !i.naturalWidth).map((i) => i.src) }
    })
    if (r.h1 !== 1 || r.missing.length) bad.push([id, r])
  }
  say(`all ${ids.length} pages open with every picture`, bad.length && bad)
  say('no errors on any page', page.errors.length && page.errors.slice(0, 5))
}

async function fits(ids, [w, h]) {
  const page = await open(w, h), bad = []
  for (const id of ['top', ...ids]) {
    await go(page, id)
    const out = await page.evaluate(() => {
      const w = document.documentElement.clientWidth, inner = document.documentElement.classList.contains('page')
      if (document.documentElement.scrollWidth > w) return `page is ${document.documentElement.scrollWidth}px wide`
      const text = document.querySelectorAll(`${inner ? '#page' : 'main'} :is(h1,h2,h3,p,li,td,button,a),footer :is(a,button,p)`)
      return [...text].filter((e) => !e.closest('.slides,.st,#page[hidden]')).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.right > w + 2 || r.left < -2)).map(([e]) => e.textContent.trim().slice(0, 30))[0]
    })
    if (out) bad.push([id, out])
  }
  say(`nothing runs off the screen at ${w}x${h}`, bad.length && bad.slice(0, 5))
}

async function visitor() {
  const page = await open(1440, 810), count = (s) => page.locator(s).count(), text = (s) => page.textContent(s)
  const dead = await page.evaluate(async () => { const { PAGES } = await import('./pages.js'); return [...document.querySelectorAll('a[href^="#"]')].map((a) => a.hash.slice(1)).filter((id) => !PAGES.has(id) && !document.getElementById(id)) })
  say('no dead links', dead.length && dead)

  const seen = []
  await page.evaluate(() => scrollTo(0, document.querySelector('.run').getBoundingClientRect().top + scrollY - 300)); await page.mouse.move(700, 500)
  for (let i = 0; i < 62; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(60); const now = await text('.rail [aria-current]'); if (seen.at(-1) !== now) seen.push(now) }
  say('scrolling walks through all seven steps', seen.join() !== 'Guess,Draw,Ring,Ask,Listen,Check,Open' && seen)

  await page.locator('.turn button').nth(1).click(); await page.waitForTimeout(900)
  say('the use cases turn', await text('.turn output') !== '2 of 12' && await text('.turn output'))
  await page.locator('.names button').nth(3).click()
  say('the lid opens another group', await count('.bits nav:not([hidden]) a') !== 12 && 'expected 12 objects')

  await page.locator('.slides .here .line').click(); await page.waitForTimeout(400)
  say('an inner page takes the keyboard to its heading', await page.evaluate(() => document.activeElement.tagName) !== 'H1' && 'focus is elsewhere')
  await page.goBack(); await page.waitForTimeout(400)
  say('Back returns to the home page', await page.evaluate(() => document.documentElement.classList.contains('page') || scrollY < 1000) && 'lost the place')

  await go(page, 'ask'); await page.waitForTimeout(1200)
  await page.fill('#q', 'Why did they stop?')
  const href = await page.evaluate(() => { const a = document.querySelector('#send'); a.addEventListener('click', (e) => e.preventDefault()); a.click(); return a.href })
  say('Ask away opens WhatsApp with the question', !/^https:\/\/wa\.me\/919900664100\?text=.*stop/.test(href) && href)
  say('no errors while using it', page.errors.length && page.errors)
}

async function calm() {
  const page = await open(1440, 810, { reducedMotion: 'reduce' })
  const moving = new Set(), height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(80)
    for (const m of await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getTiming().duration > 1).map((a) => `${a.effect.target.tagName}.${a.effect.target.className} ${a.transitionProperty ?? a.animationName}`))) moving.add(m)
  }
  say('nothing moves when the visitor asks for less motion', moving.size && [...moving])
}

async function words() {
  const files = (await readdir(ROOT)).filter((f) => /\.(html|js)$/.test(f) && f !== 'box3d.js'), bad = []
  for (const f of files) if ((await readFile(`${ROOT}/${f}`, 'utf8')).includes('\u2014')) bad.push(f)
  say('no em dashes in the words', bad.length && bad)
}

const first = await open(1440, 810), ids = await first.evaluate(async () => [...(await import('./pages.js')).PAGES.keys()])
await Promise.all([everyPage(ids), visitor(), calm(), words(), ...SIZES.map((s) => fits(ids, s))])
await browser.close(); server.close()
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exit(failed ? 1 : 0)

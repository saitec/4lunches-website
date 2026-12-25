// The two moving pictures in the README, and the picture shown when someone shares the link. Needs ffmpeg. Run: node tests/moving.mjs
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serve } from './serve.mjs'

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
async function open(width, height) { const page = await browser.newPage({ viewport: { width, height } }); await page.goto(server.url + '?still=2'); await page.waitForFunction(() => document.documentElement.classList.contains('ready'), null, { timeout: 90000 }); await page.waitForTimeout(7000); return page }
const film = (dir, out, fps) => execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', fps, '-i', join(dir, '%03d.jpg'), '-vf', 'scale=800:-1:flags=lanczos', '-c:v', 'libwebp', '-loop', '0', '-q:v', '62', '-compression_level', '5', out])

async function box() {
  const dir = await mkdtemp(join(tmpdir(), 'box-')), page = await open(960, 540), n = 64
  const end = await page.evaluate(() => { const e = document.getElementById('orders'); return e.getBoundingClientRect().top + scrollY + innerHeight * .5 })
  for (let i = 0; i < n; i++) { await page.evaluate((y) => scrollTo(0, y), end * i / (n - 1)); await page.waitForTimeout(260); await page.screenshot({ path: join(dir, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 88 }) }
  film(dir, at('../docs/box.webp'), '10'); await rm(dir, { recursive: true })
}
async function ink() {
  const dir = await mkdtemp(join(tmpdir(), 'ink-')), page = await open(960, 540)
  await page.evaluate(() => { document.querySelector('.slides').scrollIntoView({ block: 'center' }); const t = document.querySelector('.slides .thing'); t.classList.remove('dry'); window.inks = () => document.getAnimations().filter((a) => a.timeline === document.timeline && t.contains(a.effect.target)) })
  await page.waitForTimeout(300)
  for (let i = 0; i < 46; i++) { await page.evaluate((t) => { for (const a of window.inks()) { a.pause(); a.currentTime = t } }, Math.min(i * 80, 2700)); await page.screenshot({ path: join(dir, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 90 }) }
  film(dir, at('../docs/ink.webp'), '12'); await rm(dir, { recursive: true })
}
async function share() { const page = await open(1200, 630); await page.waitForTimeout(1500); await page.screenshot({ path: at('../site/pic/share.jpg'), type: 'jpeg', quality: 84 }) }
await share(); await Promise.all([box(), ink()]); await browser.close(); server.close(); console.log('done')

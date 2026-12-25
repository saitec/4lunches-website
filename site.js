import { lens } from './lens.js'
// One film, and the page's scroll is its time. A loader draws the box in gold; the drawing becomes the film's first picture.
const $ = (s) => document.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const out = (t) => 1 - (1 - t) ** 4, root = document.documentElement
const COUNT = 299, LENGTH = 260
/** Where the film is after so many screens of scrolling. Slow parts are where the words are. */
const TIME = [[0, 0], [.45, 5], [2.1, 5], [2.6, 18], [3.8, 57], [4.75, 73], [5.85, 102], [6.85, 113], [7.7, 126], [8.7, 137], [9.8, 163], [10.2, 166], [11, 180], [12.8, 192], [14, 219], [15.1, 223], [15.9, 233], [16.6, 236.5], [18.2, 257], [18.5, 260]]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, HOLDS = [0, 30, 65, 108, 132, 190, 221, 235, 260]
const IN = .36, OUT = .3
const touch = matchMedia('(pointer: coarse)').matches, eye = lens($('#film'), { calm, touch }), canvas = $('#film'), g = eye ? null : canvas.getContext('2d', { alpha: false }), plate = $('.plate'), dots = $$('nav a'), tray = $('.tray')
let H = 1, tall = null, blobs = [], maps = new Map(), y = scrollY, shown = null, generation = 0, open = 0, opened = 0, aim = [0, 0], tilt = [0, 0], heading = 1, scene = null, soft = 0, dim = 1, lit = 0, said = ''

const film = (s) => { s = Math.max(0, s); const i = TIME.findIndex((t) => t[0] > s); if (i < 0) return LENGTH; const [a, f] = TIME[i - 1], [b, e] = TIME[i]; return f + (e - f) * (s - a) / (b - a) }

if (!eye) canvas.classList.add('flat')      // the lens crops 1.5% so that depth can move; the drawings over it do the same

// ---- the loader: what is drawn is what has arrived
const loader = { real: 0, seen: 0, last: 0, paths: [], began: 0, done: false }
function drawing({ w, h, tiers, boxes }) {
  for (const id of ['#lines', '#spots']) $(id).setAttribute('viewBox', `0 0 ${w} ${h}`)
  $('#spots').innerHTML = boxes.map((b) => `<path class="dim" fill-rule="evenodd" d="M-99,-99H${w + 99}V${h + 99}H-99Z${b}"/><path class="rim" d="${b}"/>`).join('')
  if (loader.done) return
  $('#lines').innerHTML = tiers.map((t) => `<path class="edge" pathLength="1" d="${t.a}"/>${t.b ? `<path class="wave" pathLength="1" d="${t.b}"/>` : ''}`).join('')
  loader.paths = $$('#lines path').map((p) => [p, 0, 0]); const each = 1 / tiers.length; let k = 0
  tiers.forEach((t, i) => { const a = i * each * .9; loader.paths[k][1] = a; loader.paths[k++][2] = a + each * .9; if (t.b) { loader.paths[k][1] = a + each * .25; loader.paths[k++][2] = a + each * 1.4 } })
}
function load0(now) {
  if (loader.done) return
  const age = now - loader.began; if (age > 9000) loader.real = 1
  loader.seen = Math.min(loader.real, loader.seen + (calm ? 1 : Math.min(now - loader.last, 200) / 2400)); loader.last = now; const p = loader.seen
  for (const [e, a, b] of loader.paths) e.style.strokeDashoffset = 1 - clamp((p - a) / (b - a))
  $('#pct').textContent = Math.round(p * 100)
  if (p < 1) return requestAnimationFrame(load0)
  loader.done = true; setTimeout(() => { root.classList.replace('loading', 'ready'); opened = performance.now(); wake(); setTimeout(() => { $('#lines').innerHTML = ''; $('#load').remove(); $('#dark').remove() }, 2400) }, calm ? 0 : 260)
}
requestAnimationFrame(load0)

// ---- pictures, each with how near everything in it is
const unpack = (t) => { const s = atob(t), b = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) b[j] = s.charCodeAt(j); return new Blob([b], { type: 'image/webp' }) }, shut = (m) => { m?.picture.close(); m?.near.close() }
async function load() {
  const kind = tall ? 'tall' : 'wide', mine = ++generation; blobs = []; for (const m of maps.values()) shut(m); maps = new Map(); shown = null
  const info = await fetch(`film/line-${kind}.json`).then((r) => r.json()).catch(() => null); if (mine !== generation) return; if (!info) { loader.real = 1; return }
  drawing(info); const first = Math.min(6, info.packs); let got = 0
  const bring = async (n) => {
    const { k, d, z, m } = await (await fetch(`film/${kind}-${String(n).padStart(2, '0')}.json`)).json(); if (mine !== generation) return
    k.forEach((f, i) => { blobs[f] = { picture: unpack(d[i]), near: unpack(z[i]), mean: m[i] } })
    got++; loader.real = Math.max(loader.real, Math.min(1, got / first)); wake()
  }
  const queue = [...Array(info.packs).keys()], hand = async () => { while (queue.length && mine === generation) { const n = queue.shift(); await bring(n).catch(() => bring(n)).catch(() => {}) } }
  for (let i = 0; i < 3; i++) hand()
}
const seek = (f, step) => { for (; f >= 0 && f < COUNT; f += step) if (blobs[f]) return f; return -1 }
function decode(f) {
  if (!blobs[f] || maps.has(f)) return
  const mine = generation; maps.set(f, null)
  const how = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }; Promise.all([createImageBitmap(blobs[f].picture, how), createImageBitmap(blobs[f].near, how)]).then(([picture, near]) => { const m = { picture, near, mean: blobs[f]?.mean }; if (mine !== generation) return shut(m); maps.set(f, m); wake() }, () => maps.delete(f))
}
function paint(f) {
  const lo = seek(Math.floor(f), -1), hi = seek(Math.floor(f) + 1, 1); if (lo < 0) return
  decode(lo); if (hi > 0) decode(hi)
  for (let d = 1; d <= 14; d++) decode(Math.round(f) + d * heading); for (let d = 1; d <= 4; d++) decode(Math.round(f) - d * heading)
  if (maps.size > 36) for (const k of [...maps.keys()].sort((a, b) => Math.abs(b - f) - Math.abs(a - f)).slice(0, maps.size - 36)) if (maps.get(k)) { shut(maps.get(k)); maps.delete(k) }
  let a = maps.get(lo), at = lo; if (!a) { let best = 99; for (const [k, m] of maps) if (m && Math.abs(k - f) < best) { best = Math.abs(k - f); a = m; at = k } } if (!a) return
  const b = at === lo && hi > 0 && hi - lo <= 2 ? maps.get(hi) : null, part = b ? (f - lo) / (hi - lo) : 0
  if (eye) { scene = [[`${generation}/${at}`, a], b && [`${generation}/${hi}`, b], part]; return }
  canvas.classList.add('on')
  const key = `${at}+${part.toFixed(2)}`; if (key === shown) return; shown = key
  if (canvas.width !== a.picture.width || canvas.height !== a.picture.height) { canvas.width = a.picture.width; canvas.height = a.picture.height }
  g.globalAlpha = 1; g.drawImage(a.picture, 0, 0); if (part) { g.globalAlpha = part; g.drawImage(b.picture, 0, 0) }
}

// ---- words: they come up out of the page, one after another, as far as you have scrolled
function split(h) {
  const walk = (n) => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const w of c.data.split(/(\s+)/)) if (w.trim()) { const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = w; o.append(i); f.append(o) } else if (w) f.append(' '); c.replaceWith(f) } else if (c.nodeType === 1 && !c.classList.contains('num')) walk(c) }
  walk(h); return $$('.w > span, .num', h)
}
const scenes = $$('section[data-from]').map((e) => { const items = []; for (const c of $('.copy', e).children) if (/^H/.test(c.tagName)) items.push(...split(c).map((w) => [w, true])); else if (/^[UO]L$/.test(c.tagName)) items.push(...[...c.children].map((l) => [l, false])); else items.push([c, false]); return { e, id: e.id, from: +e.dataset.from, to: +e.dataset.to, copy: $('.copy', e), items, was: '' } })
const count = $('#count'), uses = $$('.uses li'), whys = $$('.whys li')
function words(s) {
  let now = null
  for (const c of scenes) {      // on a phone the first words leave sooner, so the brands never cross them
    const p = c.id === 'box' ? open : clamp((s - c.from + IN) / IN), q = tall && c.id === 'box' ? clamp((s - .15) / .25) : clamp((s - c.to) / OUT), on = p > .02 && q < 1; if (on) now = c.id
    const key = on ? `${p.toFixed(3)} ${q.toFixed(3)}` : 'off'; if (key === c.was) continue; c.was = key; c.e.classList.toggle('in', on); if (!on) continue
    c.copy.style.opacity = 1 - q; c.copy.style.transform = q && !calm ? `translateY(${-q * q * 90}px)` : ''
    const n = c.items.length; c.items.forEach(([el, word], i) => { const t = calm ? 1 : out(clamp(p * 1.7 - .7 * i / n)); if (word) el.style.transform = t < 1 ? `translateY(${(1 - t) * 115}%)` : ''; else { el.style.transform = t < 1 ? `translateY(${(1 - t) * 34}px)` : ''; el.style.opacity = t < 1 ? t : '' } })
    if (c.id === 'finish') count.textContent = (29.3 * (calm ? 1 : out(p))).toFixed(1) + '%'
  }
  const by = s > .4 && s < 2.25; if (by) now = 'brands'
  $('#shade').className = now ? (/finish|lunch-3|ask/.test(now) ? 'deep' : 'on') : ''
  root.classList.toggle('tray-in', by || now === 'made'); root.classList.toggle('tray-by', s > 1.32 && s < 2.4)
  if (by) { const k = clamp((s - .3) / .85), t = calm ? 1 : out(k); tray.style.transform = `perspective(1500px) rotateX(${(1 - t) * 38}deg) translateY(${(1 - t) * 60}px)`; tray.style.setProperty('--k', s - 1.22) }
  if (now === 'made') { const t = calm ? 1 : out(clamp((s - 23.2) / .7)); plate.style.transform = `perspective(1500px) rotateX(${(1 - t) * 46 - tilt[1] * 2}deg) rotateY(${tilt[0] * 2.5}deg) translateY(${(1 - t) * 70}px)`; plate.style.setProperty('--k', (s - 23.8) * .5 + tilt[0] * .3) }
  const lunch = s < 16.95 ? [3.3, 5.3, 9.7, 13.4].filter((t) => s >= t).length : 0; dots.forEach((d, i) => { d.classList.toggle('now', i === lunch - 1); if (i === lunch - 1) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current') })
  const why = scenes.find((c) => c.id === 'lunch-3'), n = Math.floor(clamp((s - why.from) / (why.to - why.from) * 3, 0, 2.99)); whys.forEach((l, i) => { l.classList.toggle('on', i <= n); l.classList.toggle('now', i === n) })
  const use = scenes.find((c) => c.id === 'uses'), u = now === 'uses' ? Math.floor(clamp((s - use.from) / (use.to - use.from) * 4, 0, 3.99)) : -1; uses.forEach((l, i) => l.classList.toggle('now', i === Math.max(0, u)))
  $$('#spots path').forEach((p, i) => p.classList.toggle('on', i >> 1 === u))
}

// ---- time: the film follows the scroll softly and stops when it has caught up
let last = 0, was = 0, beat = false, running = false
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame) } }
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, .1); last = now; const to = scrollY, far = to - y; if (far) heading = Math.sign(far)
  y = calm || Math.abs(far) < .5 ? to : y + far * (1 - Math.exp(-dt * 8)); if (Math.abs(to - y) > 5 * H) y = to - Math.sign(far) * 5 * H
  open = opened ? (calm ? 1 : clamp((now - opened - 500) / 1300)) : 0
  let still = y === to && (!opened || open === 1)
  if (!calm) { tilt = tilt.map((t, i) => { const d = aim[i] - t; if (Math.abs(d) > .004) { still = false; return t + d * (1 - Math.exp(-dt * 4)) } return t }); if (!eye) $('#world').style.transform = `translate3d(${(-tilt[0] * 11).toFixed(2)}px,${(-tilt[1] * 8).toFixed(2)}px,0)` }
  let f = film(y / H); if (calm) f = HOLDS.reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a)
  f *= (COUNT - 1) / LENGTH; if (y === to) { const r = Math.round(f); f = blobs[r] ? r : Math.max(0, seek(r, -1)) } paint(f)
  const now_ = `${y / H} ${open} ${tilt}`; if (now_ !== said) { said = now_; words(y / H) }
  if (eye && scene && loader.done) {
    const away = root.classList.contains('tray-in'), go = calm ? 1 : 1 - Math.exp(-dt * 6), step = (v, t) => Math.abs(t - v) < .002 ? t : v + (t - v) * go
    soft = step(soft, away ? 1 : 0); dim = step(dim, away ? .5 : 1); lit = step(lit, open ? 1 : 0); if (soft % 1 || dim % 1 && dim !== .5 || lit % 1) still = false
    // At rest the dust still drifts, at half the pace of the screen. With reduced motion nothing moves by itself.
    if (!still || calm || (beat = !beat)) canvas.classList.add('on'), eye.draw(scene[0], scene[1], { part: scene[2], time: calm ? 0 : now / 1000 % 1e4, aim: tilt, blur: soft, dim, air: lit, scroll: y / H, glint: lit * clamp((28 - f) / 12) })
    if (!still && open === 1) eye.pace(now - was); was = now; still = still && (calm || document.hidden)
  }
  if (!still) requestAnimationFrame(frame); else running = false
}
function measure() { H = $('.pin').offsetHeight || innerHeight; const t = innerWidth <= innerHeight; if (t !== tall) { tall = t; load() } shown = null; said = ''; for (const c of scenes) c.was = ''; wake() }
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', measure); addEventListener('visibilitychange', wake); measure()
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { aim = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; wake() }, { passive: true })

// The question opens in WhatsApp, addressed to 4Lunches.
$('#send').onclick = (e) => {
  const q = $('#q').value.trim(); if (!q) { e.preventDefault(); $('#q').focus(); return }
  e.currentTarget.href = `https://wa.me/919900664100?text=${encodeURIComponent(q)}`
}

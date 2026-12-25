import { GROUPS, PAGES } from './pages.js'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches, still = +new URLSearchParams(location.search).get('still')

/* ---------- where everything is, scene by scene ---------- */
const H = .62, stack = [4, 3, 2, 1, 0].map((n) => [0, 0, n * H]), off = (z, i) => [7.5, 2.2, z + 1.1 + i * .05]
const laid = [null, [-1.09, 1.09, 0], [1.09, 1.09, 0], [-1.09, -1.09, 0], [1.09, -1.09, 0]]
// boxes (lid, 1, 2, 3, 4), then the camera: target height, distance, turn, tilt, sideways, up, lens. w: wide windows, t: tall ones
const SCENES = {
  top: { at: stack, w: [1.5, 13.2, -30, 9, .2, -.055, .006], t: [1.7, 21.5, -30, 9, .03, .10, .006] },
  box: { at: [[0, 0, 5.75], [0, 0, 4.0], [0, 0, 2.62], [0, 0, 1.3], [0, 0, 0]], w: [2.92, 19.4, -12, 15, .17, -.02, .003], t: [2.9, 27.5, 26, 15, -.2, -.05, .003] },
  words: { at: [off(4 * H, 0), ...stack.slice(1)], w: [2.2, 7.1, 4, 50, .215, 0, .008], t: [2.35, 15.5, 4, 50, 0, .24, .008] },
  voice: { at: [off(4 * H, 0), off(3 * H, 1), ...stack.slice(2)], w: [1.58, 6.9, -5, 54, .215, 0, .008], t: [1.72, 15.2, -5, 54, 0, .24, .008] },
  pictures: { at: [off(4 * H, 0), off(3 * H, 1), off(2 * H, 2), ...stack.slice(3)], w: [.98, 6.8, 9, 54, .215, 0, .01], t: [1.1, 15.2, 9, 54, 0, .24, .01] },
  orders: { at: [off(4 * H, 0), off(3 * H, 1), off(2 * H, 2), off(H, 3), stack[4]], w: [.35, 6.7, -7, 52, .215, 0, .01], t: [.4, 15, -7, 52, 0, .24, .01] },
  ask: { at: laid, w: [.3, 15.4, 0, 66, .2, 0, .002], t: [.3, 31, 0, 66, 0, .22, .002] },
}
const KEYS = ['lid', 't1', 't2', 't3', 't4'], ids = Object.keys(SCENES), show = ids.slice(0, 6)
const tall = () => innerWidth <= innerHeight
const cam = (a) => ({ t: [0, 0, a[0]], d: a[1], az: a[2], el: a[3], x: a[4], y: a[5], f: a[6] })
/** Everything between scene a and scene b. Boxes lift first, then slide away. */
function pose(a, b, t) {
  const A = SCENES[a], B = SCENES[b], w = tall() ? 't' : 'w', p = { view: cam(A[w].map((x, i) => mix(x, B[w][i], ease(t)))) }
  KEYS.forEach((k, i) => { const u = A.at[i], v = B.at[i]; if (!u || !v) return; const far = Math.abs(u[0] - v[0]) > 1, up = far ? ease(clamp(t / .45)) : ease(t), go = far ? ease(clamp((t - .12) / .88)) ** 1.5 : ease(t); const q = [mix(u[0], v[0], go), mix(u[1], v[1], go), mix(u[2], v[2], up), 0, 0, far ? -.25 * go : 0]; if (q[0] < 7.2) p[k] = q })
  return p
}

/* ---------- the loader: the same box, in gold line, seen by the same camera ---------- */
function outline() {
  const W = innerWidth, h = $('#stage').clientHeight, v = cam(SCENES.top[tall() ? 't' : 'w']), az = v.az * Math.PI / 180, el = v.el * Math.PI / 180, f = 1 / Math.tan(22.9 * Math.PI / 360)
  const Z = [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)], X = [Math.cos(az), Math.sin(az), 0], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]]
  const at = (p) => { const q = [p[0], p[1], p[2] - v.t[2]], d = (B) => q[0] * B[0] + q[1] * B[1] + q[2] * B[2], w = v.d - d(Z); return [((d(X) * f / (W / h) / w + 2 * v.x) * .5 + .5) * W, (.5 - (d(Y) * f / w + 2 * v.y) * .5) * h] }
  const ring = [], S = 1, r = .17; for (let c = 0; c < 4; c++) for (let i = 0; i <= 8; i++) { const a = c * Math.PI / 2 + i / 8 * Math.PI / 2; ring.push([[1, -1, -1, 1][c] * (S - r) + r * Math.cos(a), [1, 1, -1, -1][c] * (S - r) + r * Math.sin(a), Math.cos(a), Math.sin(a)]) }
  const facing = (q) => q[2] * Z[0] + q[3] * Z[1] > 0, start = ring.findIndex((q, i) => facing(q) && !facing(ring[(i + 35) % 36])), front = []; for (let i = 0; i < 36 && facing(ring[(start + i) % 36]); i++) front.push(ring[(start + i) % 36])
  const d = (l, z, shut) => 'M' + l.map((q) => at([q[0], q[1], z]).map((n) => n.toFixed(1)).join(' ')).join('L') + (shut ? 'Z' : ''), out = []
  const top = 4 * H + .15; for (let i = 0; i < 5; i++) out.push(d(front, i * H)); for (const q of [front[0], front[front.length - 1]]) out.push('M' + at([q[0], q[1], 0]) + 'L' + at([q[0], q[1], top])); out.push(d(ring, top, true))
  $('#lines').setAttribute('viewBox', `0 0 ${W} ${h}`); $('#lines').innerHTML = out.map((p) => `<path pathLength="1" d="${p}"/>`).join('')
}
let shown = 0, real = 0
const draw = () => { const n = $$('#lines path').length; $$('#lines path').forEach((p, i) => { p.style.strokeDashoffset = 1 - clamp(shown * (n + 1.5) - i * 1.05) }); $('#pct').textContent = Math.round(shown * 100) }

/* ---------- start ---------- */
outline()
let L = null, sm = null, drag = 0, spinV = 0, spin = 0, sig = '', last = 0, awake = true
const opened = new Promise((ok) => { const t0 = performance.now(); const go = (now) => { const cap = clamp((now - t0) / 1100); shown += (Math.min(real, cap) - shown) * .16; if (real >= 1 && shown > .985) { shown = 1; draw(); return ok() } draw(); requestAnimationFrame(go) }; if (calm || still) { const w = () => real >= 1 ? (shown = 1, draw(), ok()) : setTimeout(w, 50); w() } else requestAnimationFrame(go) })
const direct = PAGES.has(location.hash.slice(1)); if (direct) root.className = 'js ready page'
const engine = (direct ? new Promise((r) => setTimeout(r, 900)) : Promise.resolve()).then(() => import('./box3d.js')).then((m) => { real = .12; return m.lunchbox($('#box3d'), { touch, calm, onprogress: (p) => { real = .12 + .87 * p } }) }).catch((e) => { console.error(e); return null })
const boxes = () => { const y = scrollY, vh = innerHeight; return ids.map((id) => { const e = document.getElementById(id); return { id, a: e.offsetTop + (id === 'ask' ? 0 : e.parentNode.offsetTop), h: e.offsetHeight, e } }) }
let B = boxes(), paged = ''
/** Which two scenes we are between, and how far. */
function where(y) {
  const vh = innerHeight, ask = B[6], solidTop = $('#solid').offsetTop
  if (paged || y > (solidTop + ask.a) / 2) return ['ask', 'ask', 0]
  for (let i = show.length - 1; i > 0; i--) { const a = B[i].a - vh * .62, b = B[i].a + vh * .3; if (y >= b) return [show[i], show[i], 0]; if (y > a) return [show[i - 1], show[i], (y - a) / (b - a)] }
  return ['top', 'top', 0]
}
function words(y) { const vh = innerHeight; for (const s of paged ? [B[6]] : B) { const a = s.a, end = s.a + s.h - vh, p = s.id === 'ask' ? clamp((y - a + vh * .7) / (vh * .5)) : s.id === 'top' ? 1 : clamp((y - a + vh * .25) / (vh * .35)), q = s.id === 'ask' ? 0 : clamp((y - end + vh * .02) / (vh * (s.id === 'orders' ? .9 : .32))), o = Math.min(p, 1 - q), k = o.toFixed(2); if (s.was !== k) { s.was = k; const c = $('.copy', s.e); c.style.opacity = k; if (!calm) c.style.transform = `translateY(${((1 - p) * 34 - q * 34).toFixed(1)}px)`; s.e.classList.toggle('gone', o < .01) } } }
/** Which tray the lamp is on, from how far you have scrolled through the scene. -1: all of them. */
const tray = (y) => { const vh = innerHeight, a = B[1].a + vh * .1, b = B[2].a - vh * .8; return clamp(Math.floor((y - a) / (b - a) * 4.5 - .5), -1, 3) }
const tags = $$('.tags li'); let on = -2, litW = 0, litAt = [0, 0, 4.3]
/** The lamp glides from tray to tray. Names on tall windows sit beside their tray. */
function lamp(o, y, dt, p) {
  const k = pick > 0 ? pick - 1 : o > .8 ? tray(y) : -1; if (k !== on) { on = k; tags.forEach((li, i) => li.classList.toggle('up', i === k)); tags[0].parentNode.classList.toggle('lit', k >= 0) }
  const q = k >= 0 && p['t' + (k + 1)], e = calm || still ? 1 : 1 - Math.exp(-dt / 150); if (q) { const c = Math.cos(spin), s = Math.sin(spin), to = [q[0] * c - q[1] * s, q[0] * s + q[1] * c, q[2] + H / 2]; litAt = litAt.map((v, i) => litW < .02 ? to[i] : v + (to[i] - v) * e) }
  const w = q ? clamp((o - .8) / .2) : 0; litW += (w - litW) * e; const go = Math.abs(w - litW) > .004 || q && Math.abs(q[2] + H / 2 - litAt[2]) > .004; if (!go) litW = w; L.lit(litAt, litW)
  if (tall() && o > .3) { const h = $('#stage').clientHeight; tags.forEach((li, i) => { li.style.top = (L.find('t' + (i + 1), 0, 0, .3)[1] * h).toFixed(1) + 'px' }) } else if (tags[0].style.top) tags.forEach((li) => { li.style.top = '' }); return go
}
const head = $('header'); let lastY = 0, handW = 0, handTo = 0, handAt = [0, 0, 9]
/* point at a tray and it slides out, once, and stays: no bounce */
const out = [0, 0, 0, 0, 0]; let pick = -1
const slide = (dt) => { let go = false; out.forEach((v, i) => { const to = (pick > 0 ? pick : on + 1) === i && i > 0 ? 1 : 0; if (v === to) return; go = true; out[i] = Math.abs(to - v) < .003 ? to : v + (to - v) * (1 - Math.exp(-dt / 110)) }); return go }
const bend = (p) => KEYS.forEach((k, i) => { const q = p[k]; if (!q || !out[i]) return; const c = Math.cos(spin), s = Math.sin(spin), x = (tall() ? .14 : -.50) * out[i], y = -.34 * out[i]; q[0] += x * c + y * s; q[1] += -x * s + y * c })
function frame(now) {
  awake = false; const dt = Math.min(60, now - (last || now - 16)), y = Math.max(0, scrollY); last = now
  if (sm === null || calm || still || Math.abs(sm - y) > innerHeight * 3) sm = y; sm += (y - sm) * (1 - Math.exp(-dt / 95)); if (Math.abs(sm - y) < .4) sm = y
  words(y); const floor = paged ? 0 : $('#solid').offsetTop, over = (paged ? y > 20 : y > floor + innerHeight * .3) && y < B[6].a - 60; head.classList.toggle('solid', over); if (Math.abs(y - lastY) > 6) { head.classList.toggle('off', over && y > lastY && y > 200 || y > B[6].a + B[6].h - innerHeight + 40); lastY = y } $('#shade').classList.toggle('deep', y > B[6].a + B[6].h - innerHeight * .98)
  if (!L) return
  const seen = !paged && y < floor + innerHeight * .5 || y > B[6].a - innerHeight * 1.5; if (!seen || document.hidden) { sig = ''; last = 0; return }
  const [a, b, t] = where(sm)
  if (!drag) { spinV *= Math.exp(-dt / 260); const free = a === 'top' || a === 'box'; spin += spinV * dt; const near = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; if (!free || b !== a && b !== 'box') spin += (near - spin) * (1 - Math.exp(-dt / 160)); if (Math.abs(spin - near) < .0004 && !free) spin = near; if (Math.abs(spinV) < 2e-5) spinV = 0 }
  if (b !== 'box') pick = -1; const sliding = slide(dt); handW += (handTo - handW) * (1 - Math.exp(-dt / 110)); if (Math.abs(handW - handTo) < .002) handW = handTo; L.hand(handAt, handW); L.tick(dt)
  const o = b === 'box' ? (a === 'box' ? 1 : t) : a === 'box' ? 1 - t : 0, shine = lamp(o, sm, dt, SCENES.box.at.reduce((r, q, i) => (r[KEYS[i]] = q, r), {})), k = [a, b, t.toFixed(4), spin.toFixed(4), innerWidth, innerHeight].join(), resized = L.size()
  if (k !== sig || resized || sliding || shine) { sig = k; const p = pose(a, b, t); bend(p); L.turn(spin); L.set(p); L.spin = spin; if (still || calm) L.rest(still || 8); else L.move(now, dt); $('#shade').classList.toggle('light', o > .6); wake() }
  else if (still) { /* a picture for checking */ } else if (L.busy) { L.move(now, dt); wake() } else if (sm !== y || spinV || L.rest(2)) wake(); else last = 0
}
const wake = () => { if (!awake) { awake = true; requestAnimationFrame(frame) } }
engine.then(async (e) => {
  if (e) { L = e; window.lunch = e; e.size(); const [a, b, t] = where(scrollY); e.set(pose(a, b, t)); e.move(0, 16) }
  real = 1; await opened; root.className = 'js ready' + (e ? '' : ' flat') + (paged ? ' page' : ''); B = boxes(); sig = ''; awake = false; wake()
  if (!paged && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
addEventListener('scroll', wake, { passive: true }); addEventListener('visibilitychange', () => { last = 0; sig = ''; wake() }); addEventListener('resize', () => { if (root.classList.contains('loading')) outline(); B = boxes(); sig = ''; for (const s of B) s.was = null; wake() }); { const o = new ResizeObserver(() => { B = boxes(); wake() }); o.observe($('#solid')); o.observe($('#page')) } document.fonts?.ready.then(() => { B = boxes(); wake() })
/* ---------- touching things ---------- */
{
  const c = $('#stage'), hover = matchMedia('(hover: hover)').matches, scene = () => where(sm ?? scrollY)[1], h = () => c.clientHeight; let x = 0, y = 0, id = null, went = 0, turning = false
  const food = (q) => q?.what === 'tier' && q.top && !['top', 'box'].includes(scene())
  const look = (e) => {
    if (!L || calm) return null; const q = L.hit(e.clientX / innerWidth, e.clientY / h()), what = q?.what
    if (food(q)) { handAt = q.at; handTo = .16 } else handTo = 0
    pick = scene() === 'box' && what === 'tier' ? KEYS.indexOf(q.id) : -1
    c.style.cursor = drag ? 'grabbing' : pick > 0 ? 'pointer' : what === 'tier' || what === 'lid' ? (scene() === 'top' ? 'grab' : 'pointer') : ''; return q
  }
  if (hover && !calm && !still) addEventListener('pointermove', (e) => { if (e.target.closest?.('#stage,main') && !e.target.closest('#solid,a,button,textarea')) look(e); else handTo = 0; if (L) wake() }, { passive: true })
  // it turns only when you clearly pull sideways, so scrolling with a thumb never nudges it
  c.addEventListener('pointerdown', (e) => { id = e.pointerId; x = e.clientX; y = e.clientY; went = 0; turning = false; drag = 0; spinV = 0 })
  c.addEventListener('pointermove', (e) => { if (e.pointerId !== id || scrollY > B[1].a + innerHeight) return; const dx = e.clientX - x, dy = Math.abs(e.clientY - y); if (!turning) { if (Math.abs(dx) < 10 && dy < 10) return; if (Math.abs(dx) < dy * 1.5) { id = null; return } turning = true; drag = 1; went = 1; x = e.clientX; c.setPointerCapture(id); c.style.cursor = 'grabbing'; return } x = e.clientX; const d = dx * .0065; spin += d; spinV = clamp(d / 16, -.004, .004); wake() })
  const up = (e) => { if (id === null) return; id = null; drag = 0; wake(); if (e.type === 'pointercancel' || went || calm || !L) return
    const q = L.hit(e.clientX / innerWidth, e.clientY / h()); if (!q) return
    if (food(q)) L.tap(q.at); else if (scene() === 'box' && q.what === 'tier') document.getElementById(ids[KEYS.indexOf(q.id) + 1]).scrollIntoView({ behavior: 'smooth' }); else if (scene() === 'top') $('#box').scrollIntoView({ behavior: 'smooth' }) }
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.style.touchAction = 'pan-y'
  tags.forEach((li, i) => { li.onpointerenter = () => { pick = i + 1; wake() }; li.onpointerleave = () => { pick = -1; wake() } })
}

/* ---------- headings arrive like a cut ---------- */
let cut = () => {}
if (!calm) {
  const io = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .3 })
  const split = (n, k) => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach((w) => { if (!w.trim()) return f.append(w); const e = document.createElement('span'); e.className = 'w'; e.style.setProperty('--i', k.n++); e.textContent = w; f.append(e) }); c.replaceWith(f) } else split(c, k) }
  cut = (r) => $$('h1,h2', r).forEach((e) => { split(e, { n: 0 }); e.classList.add('cutin'); io.observe(e) }); const go = () => cut(document); if (still) { /* pictures for checking show the plain heading */ } else { engine.then(() => opened).then(go) }
}
/* one lamp for the whole page: every surface was rendered twice, lit from the left and from the right, and your hand moves between the two */
if (matchMedia('(hover: hover)').matches && !calm) {
  let near = null, ev = null, due = false
  const lamp = () => { due = false; const el = ev.target.closest?.('.lean,a.slab,.how .slab,.proof,.slides .slab'); root.style.setProperty('--lx', (ev.clientX / innerWidth).toFixed(3)); if (el !== near) { near?.style.setProperty('--rx', '0deg'); near?.style.setProperty('--ry', '0deg'); near?.classList.remove('near'); near = el; el?.classList.add('near') } if (!el) return; const r = el.getBoundingClientRect(), x = clamp((ev.clientX - r.left) / r.width), y = clamp((ev.clientY - r.top) / r.height), k = Math.min(1, 420 / r.width); el.style.setProperty('--ry', ((x - .5) * 18 * k).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * 14 * k).toFixed(2) + 'deg'); el.style.setProperty('--px', (x * 100).toFixed(1) + '%'); el.style.setProperty('--py', (y * 100).toFixed(1) + '%') }
  $('main').addEventListener('pointermove', (e) => { ev = e; if (!due) { due = true; requestAnimationFrame(lamp) } }, { passive: true })
}

/* ---------- the sample call ---------- */
{
  const END = 96, shelf = `<svg viewBox="0 0 170 112" role="img" aria-label="Drawing of a shop shelf with one empty space"><rect width="170" height="112" fill="#f3dcb8"/>${[0, 1].map((r) => `<rect y="${50 + r * 52}" width="170" height="7" fill="#7a3a1c"/>` + [0, 1, 2, 3, 4, 5].map((i) => r === 0 && (i === 2 || i === 3) ? '' : `<rect x="${9 + i * 26}" y="${14 + r * 52}" width="21" height="36" rx="3" fill="${['#b81c0b', '#e08a1e', '#2f6b34'][(i + r) % 3]}"/><rect x="${12 + i * 26}" y="${24 + r * 52}" width="15" height="9" fill="#fff7ec"/>`).join('')).join('')}<rect x="61" y="13" width="47" height="36" fill="none" stroke="#b81c0b" stroke-width="2.5" stroke-dasharray="5 4"/></svg>`
  const M = [
    [0, 'What did you use in July?', 'The first question. Easy to answer, on purpose.', 1], [7, '“The other one. Yours got expensive.”', 'Quick and polite. First answers usually are.'], [18, 'Compared to what?', 'So it asks again.', 1],
    [25, '…', 'Now, a long pause. Our AI waits. A person will listen to this bit again.'], [31, '“The other one was ₹15 more.”', 'So it wasn’t the price.'], [44, 'Then why the other one?', 'And again.', 1],
    [51, '“Yours was finished.”', 'There it is.'], [62, 'Could you send me a photo?', 'We don’t take anyone’s word for it.', 1], [70, 'Look at the empty spot.', 'Her photo says the same thing.'], [82, 'Last order: June.', 'So do her orders. Every month, then nothing.'], [91, 'She never left. The shop ran out.', 'That’s the answer. It took four ways of listening to be sure.'],
  ]
  const lane = (k) => $(`.${k} .lane`), pos = (t) => (t / END * 100).toFixed(2) + '%'
  for (const [t, s] of [[7, 'Yours got expensive.'], [30.8, 'The other one was ₹15 more.'], [51, 'Yours was finished.']]) lane('t-words').insertAdjacentHTML('beforeend', `<span class="bit them" data-t="${t}" style="left:${pos(t === 51 ? 54 : t)}">${s}</span>`)
  lane('t-pics').insertAdjacentHTML('beforeend', `<span class="bit" data-t="70" style="left:${pos(66)}">${shelf}</span>`)
  ;['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].forEach((m, i) => lane('t-orders').insertAdjacentHTML('beforeend', `<span class="month${i > 5 ? ' no' : ''}" style="left:${7 + i * 12.2}%">${m}</span>`))
  const cv = $('#wave'), talk = [[0, 5, .5], [7, 14, 1], [18, 23, .5], [31, 41, .8], [44, 49, .5], [51, 58, 1], [62, 67, .5], [72, 80, .7], [82, 88, .4]]
  let t = 0, on = false, prev = 0, id = 0
  function paint() {
    const d = Math.min(2, devicePixelRatio), W = cv.clientWidth, h = cv.clientHeight, g = cv.getContext('2d'); if (cv.width !== (W * d | 0) || cv.height !== (h * d | 0)) { cv.width = W * d; cv.height = h * d } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, h)
    const n = Math.floor(W / 5); for (let i = 0; i < n; i++) { const s = i / n * END, v = talk.find((q) => s >= q[0] && s < q[1]), us = v && [0, 18, 44, 62, 82].includes(v[0]), a = v ? (.25 + .75 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .61 + 1) + .3 * Math.sin(i * 3.1))) * v[2] : .03; g.globalAlpha = s <= t ? 1 : .22; g.fillStyle = us ? '#b9853f' : '#fff7ec'; const k = Math.max(2, a * h * .74); g.fillRect(i * 5, (h - k) / 2, 2.5, k) }
    const p = [23.6 / END * W, 30.4 / END * W]; g.globalAlpha = t > 24 ? 1 : .2; g.strokeStyle = '#ffcf8a'; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.strokeRect(p[0], h * .2, p[1] - p[0], h * .6)
  }
  let m = -1
  function put() {
    const L_ = lane('t-voice'), x = L_.offsetLeft + L_.clientWidth * t / END; $('#head').style.transform = `translateX(${x}px)`; $('#seek').value = t; $('#clock').textContent = `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`
    $$('.bit').forEach((b) => b.classList.toggle('on', t >= +b.dataset.t)); const cu = $$('.bit.them.on').pop(); $$('.bit.them').forEach((b) => b.classList.toggle('cur', b === cu)); $('.t-orders').classList.toggle('on', t >= 82); let i = 0; while (M[i + 1] && t >= M[i + 1][0]) i++
    if (i !== m) { m = i; $('#said').textContent = M[i][1]; $('#said').style.color = M[i][3] ? 'var(--gold)' : ''; $('#note').textContent = M[i][2] } paint()
  }
  const step = (now) => { if (!on) return; t = Math.min(END, t + Math.min(100, now - prev) / 1000 * 3.2); prev = now; put(); if (t >= END) return play(false); id = requestAnimationFrame(step) }
  function play(v) { on = v; $('#deck').classList.toggle('playing', v); $('#play').setAttribute('aria-label', v ? 'Pause the sample call' : 'Play the sample call'); cancelAnimationFrame(id); if (v) { if (t >= END) t = 0; prev = performance.now(); id = requestAnimationFrame(step) } }
  let auto = true; $('#play').onclick = () => { auto = false; play(!on) }; $('#seek').oninput = (e) => { auto = false; play(false); t = +e.target.value; put() }
  new IntersectionObserver(([e]) => { if (e.isIntersecting && auto) { auto = false; if (calm || still) { t = 92; put() } else play(true) } else if (!e.isIntersecting && on) play(false) }, { threshold: .55 }).observe($('#tracks'))
  new ResizeObserver(put).observe(cv); document.fonts?.ready.then(put); put()
}

/* ---------- the sample answer ---------- */
const tabs = (bs, panel, html) => {
  const pick = (i) => { bs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1 }); panel.setAttribute('aria-labelledby', bs[i].id); panel.innerHTML = html(i) }
  bs.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + bs.length) % bs.length; pick(n); bs[n].focus() } } }); pick(0)
}
{
  const R = [
    ['The shop ran out', 21, [['Yours was finished. He gave me the one next to it.', 'Call 07, at 1:51'], ['Went twice. Third time I stopped looking.', 'Call 22, at 2:14'], ['He said it’ll come Monday. Which Monday?', 'Call 31, at 0:58']], 'Fix this first. Nobody here wanted to leave.'],
    ['Didn’t recognise the new pack', 9, [['I thought it was a copy.', 'Call 12, at 1:20'], ['My mother sends me to get the blue one. There’s no blue one now.', 'Call 18, at 3:02']], 'They’re still looking for the old one.'],
    ['Found something cheaper', 6, [['Same thing, ten rupees less. You’d do it too.', 'Call 04, at 1:09'], ['There was an offer on the app.', 'Call 27, at 0:47']], 'Real, but small. Everyone in the room thought it was this.'],
    ['Something else', 4, [['We moved. The new place has a different shop.', 'Call 35, at 2:40'], ['My daughter doesn’t like it any more.', 'Call 16, at 1:33']], 'No pattern here. We left it that way.'],
  ]
  const box = $('.reasons'); box.innerHTML = R.map((r, i) => `<button class="slab pap" type="button" role="tab" id="r${i}" aria-controls="proof" style="--k:${r[1] / 40}"><i></i><span>${r[0]}</span><b>${r[1]} of 40</b></button>`).join(''); const bs = $$('button', box)
  tabs(bs, $('#proof'), (i) => R[i][2].map(([q, s]) => `<div><q>${q}</q><small>${s}</small></div>`).join('') + `<p>${R[i][3]}</p>`)
}

/* ---------- what they say, what we ask back ---------- */
{
  const bs = $$('.asks button'), turn = (b, v) => { b.classList.toggle('on', v); const { say, ask } = b.dataset; b.setAttribute('aria-label', v ? `${say} We ask: ${ask}` : `${say} Turn over to see what we ask`) }; bs.forEach((b) => { turn(b, false); b.onclick = () => { b.used = 1; turn(b, !b.classList.contains('on')) } })
  // the first one turns by itself, so you know they can
  if (!still) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!bs[1].used) turn(bs[1], true) }, 900) } }, { threshold: .6 }).observe(bs[1])
}

/* ---------- a thousand grains ---------- */
// they fall in when you get there, and get out of the way of your finger
$$('.grains canvas').forEach((c) => {
  const N = +c.dataset.n, n = 1000, X = new Float32Array(n), Y = new Float32Array(n), HX = new Float32Array(n), HY = new Float32Array(n), VX = new Float32Array(n), VY = new Float32Array(n), A = new Float32Array(n), G = new Uint8Array(n), D = new Float32Array(n)
  let W = 0, h = 0, w = 0, fell = calm || !!still, on = false, seen = false, t0 = 0, last = 0, mx = -1e4, my = -1e4; const g = c.getContext('2d')
  { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; Array.from({ length: n }, (_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, N).forEach((q) => { G[q[1]] = 1 }); for (let i = 0; i < n; i++) { HX[i] = .035 + ((i % 40 + .5) / 40 + (r() - .5) * .010) * .93; HY[i] = .05 + (((i / 40 | 0) + .5) / 25 + (r() - .5) * .016) * .90; A[i] = r() * Math.PI; D[i] = r() * .5 + (1 - (i / 40 | 0) / 25) * .5 } }
  const paint = () => { const d = Math.min(2, devicePixelRatio); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, h); g.lineCap = 'round'; g.lineWidth = w * .4; for (const k of [0, 1]) { g.strokeStyle = k ? '#ffc65c' : 'rgb(255 247 236/.32)'; g.beginPath(); for (let i = 0; i < n; i++) if (G[i] === k) { const a = A[i] + VX[i] * .02, x = Math.cos(a) * w * .28, y = Math.sin(a) * w * .28; g.moveTo(X[i] - x, Y[i] - y); g.lineTo(X[i] + x, Y[i] + y) } g.stroke() } }
  const step = (now) => { const dt = Math.min(.034, (now - last) / 1000); last = now; let go = false; const R = w * 4.2, t = (now - t0) / 1000
    for (let i = 0; i < n; i++) { if (t < D[i]) { go = true; continue } const dx = X[i] - mx, dy = Y[i] - my, q = Math.hypot(dx, dy); if (q < R) { const f = (1 - q / R) * 5200 / (q + 1); VX[i] += dx * f * dt; VY[i] += dy * f * dt } VX[i] += ((HX[i] * W - X[i]) * 90 - VX[i] * 11) * dt; VY[i] += ((HY[i] * h - Y[i]) * 90 - VY[i] * 11) * dt; X[i] += VX[i] * dt; Y[i] += VY[i] * dt; if (Math.abs(VX[i]) + Math.abs(VY[i]) > 1.5) go = true }
    paint(); on = go && seen; if (on) requestAnimationFrame(step) }
  const start = () => { if (on || calm || still) return; on = true; last = performance.now(); requestAnimationFrame(step) }
  new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio); W = c.clientWidth; h = c.clientHeight; if (!W) return; w = W * .93 / 40; c.width = W * d; c.height = h * d; for (let i = 0; i < n; i++) { X[i] = HX[i] * W; Y[i] = fell ? HY[i] * h : -20 } paint() }).observe(c)
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !fell) { fell = true; t0 = performance.now(); start() } }, { threshold: .35 }).observe(c)
  const at = (e) => { mx = e.offsetX; my = e.offsetY; start() }, gone = () => { mx = my = -1e4; start() }; c.addEventListener('pointermove', at); c.addEventListener('pointerdown', at); for (const k of ['pointerleave', 'pointerup', 'pointercancel']) c.addEventListener(k, gone)
})

/* ---------- the uses, as slides ---------- */
const chat = (l) => `<div class="chat">${l.map(([w, t]) => `<p class="${w}"><span class="vh">${w === 'ai' ? 'We ask:' : 'They say:'} </span>${t}</p>`).join('')}</div>`
const pic = (k, lazy = 1) => `<img class="thing" src="kit/${k}.webp" width="640" height="640" alt=""${lazy ? ' loading="lazy" decoding="async"' : ''}>`
{
  const uses = GROUPS.find(([g]) => g === 'Use it to')[1].map(([id]) => PAGES.get(id)), s = $('.slides'), [prev, next] = $$('.turn button'), n = uses.length; let at = 0
  s.innerHTML = uses.map((p) => `<li><div class="slab lac">${pic(p.pic)}<div><h3>${p.name}</h3><p>${p.lead}</p>${chat(p.blocks.find((b) => b.k === 'talk').l.slice(0, 2))}<a class="line" href="#${p.id}">How we’d do it</a></div></div></li>`).join('')
  const go = (i) => { at = clamp(i, 0, n - 1); s.scrollTo({ left: s.children[at].offsetLeft - s.children[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' }); mark() }
  const mark = () => { $('.turn output').textContent = `${at + 1} of ${n}`; prev.disabled = !at; next.disabled = at === n - 1; [...s.children].forEach((c, i) => c.classList.toggle('here', i === at)) }
  prev.onclick = () => go(at - 1); next.onclick = () => go(at + 1); s.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(at + d) } }
  let t = 0; s.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const w = s.children[1].offsetLeft - s.children[0].offsetLeft; at = clamp(Math.round(s.scrollLeft / w), 0, n - 1); mark() }, 90) }, { passive: true }); mark()
}

/* ---------- the index at the bottom, and every inner page ---------- */
$('.index').innerHTML = GROUPS.map(([g, l]) => `<nav aria-label="${g}"><h3>${g}</h3><ul>${l.map(([id, , name]) => `<li><a href="#${id}">${name}</a></li>`).join('')}</ul></nav>`).join('')
const rec = (l) => `<dl class="rec">${l.map(([h, t]) => `<div><dt>${h}</dt><dd>${t}</dd></div>`).join('')}</dl>`
const block = {
  text: (b) => b.p.map((t) => `<p>${t}</p>`).join(''),
  list: (b) => `<ul class="dots">${b.l.map((t) => `<li>${t}</li>`).join('')}</ul>`,
  steps: (b) => `<ol class="steps">${b.l.map(([h, t]) => `<li><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol>`,
  pair: (b) => `<table${/^They (say|ask)/.test(b.heads[0]) ? ' class="gloss"' : ''}><thead><tr>${b.heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${b.l.map((r) => `<tr>${r.map((t) => `<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
  beads: (b) => `<div class="beads">${b.l.map(([h, t, eg, rule], i) => `<details name="bead"${i ? '' : ' open'}><summary>${h}</summary><div><p>${t}</p><q>${eg}</q><p>${rule}</p></div></details>`).join('')}</div>`,
  chain: (b) => `<ol class="chain">${b.l.map(([h, t, go]) => `<li><h3>${h}</h3><p>${t}</p>${go ? `<i>${go}</i>` : ''}</li>`).join('')}</ol>`,
  bars: (b) => `<ul class="bars">${b.l.map(([h, n]) => `<li style="--v:${n / (b.of || Math.max(...b.l.map((x) => x[1])))}"><span>${h}</span><b>${n}</b><i></i></li>`).join('')}</ul><small>${b.note}</small>`,
  card: (b) => `${rec(b.l)}<small>${b.note}</small>`,
  sizes: (b) => `<div class="pick" role="tablist" aria-label="${b.h}">${b.l[0][2].map(([q], i) => `<button type="button" role="tab" id="z${i}" aria-controls="zp">${q}</button>`).join('')}</div><div id="zp" role="tabpanel" aria-live="polite"></div>`,
  odds: (b) => `<p>${b.p[0]}</p><div class="odds"><label for="share">Customers who have the reason<output></output><input id="share" type="range" min="2" max="50" value="10"></label><label for="calls">Calls<output></output><input id="calls" type="range" min="5" max="60" value="15"></label><p class="odd" aria-live="polite"><b></b><span></span></p></div><p>${b.p[1]}</p>`,
  more: (b) => `<ul class="more">${b.l.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul>`,
}
function read(p) {
  const next = p.id === 'sizes' ? ['size-startup', 'size-small', 'size-mid', 'size-enterprise'] : [p.next, PAGES.get(p.next).next], end = (q) => `<a class="slab lac" href="#${q.id}">${pic(q.pic)}<h3>${q.name}</h3><p>${q.title}</p></a>`
  $('#page').innerHTML = `<div class="hero"><div><h1 tabindex="-1">${p.title}</h1><p class="lead">${p.lead}</p><div class="row"><a class="btn" href="#ask" data-q="${p.q}">Ask away</a></div></div>${pic(p.pic, 0)}</div>
  <div class="sheet">${p.blocks.map((b) => b.k === 'talk' ? `<section class="call"><h2>A made-up call</h2><div>${chat(b.l)}</div></section>` : `<section class="b-${b.k}"><h2>${b.h}</h2><div>${block[b.k](b)}</div></section>`).join('')}</div>
  <nav class="next" aria-label="Read next">${next.map((id) => end(PAGES.get(id))).join('')}</nav>`
  const size = p.blocks.find((b) => b.k === 'sizes'); if (size) tabs($$('.pick button'), $('#zp'), (i) => size.l.map(([n, id, a]) => `<a href="#${id}"><b>${n}</b><span>${a[i][1]}</span></a>`).join(''))
  if ($('.odds')) {
    const [a, n] = $$('.odds input'), [oa, on] = $$('.odds output'), go = () => {
      const hit = 100 * (1 - (1 - a.value / 100) ** n.value)
      oa.textContent = `${a.value} in 100`; on.textContent = n.value; $('.odd b').textContent = hit > 99.4 ? 'over 99%' : `${Math.round(hit)}%`
      $('.odd span').textContent = hit < 60 ? 'A coin toss, or worse. Call more people.' : hit < 90 ? 'Decent. You might still miss it.' : 'You’d almost surely hear it at least once.'
      for (const i of [a, n]) i.style.setProperty('--at', (i.value - i.min) / (i.max - i.min))
    }
    a.oninput = n.oninput = go; go()
  }
}
/* one address per page. Back puts you where you were. */
const kept = new Map(), name = document.title, ghost = $('#q').placeholder; let here = location.hash, clicked = false
function route(first) {
  const id = location.hash.slice(1), p = PAGES.get(id), go = clicked, was = here; clicked = false; here = location.hash; if (!p && !paged) return
  kept.set(was, scrollY); paged = p ? id : ''; root.classList.toggle('page', !!p); $('#page').hidden = !p; if (p) read(p); document.title = p ? `${p.name}: 4Lunches` : name; $('#q').placeholder = p ? p.q : ghost
  for (const s of B) s.was = null; B = boxes(); const spot = p ? 0 : id ? B.find((s) => s.id === id)?.a ?? $('#' + id)?.getBoundingClientRect().top + scrollY : 0, to = go || first === true ? spot : kept.get(here) ?? spot
  sm = null; sig = ''; lastY = 1e9; if (first !== true || to) scrollTo({ top: to || 0, behavior: 'instant' }); if (p && go) $('#page h1').focus({ preventScroll: true }); if (p && !still) cut($('.hero')); wake()
}
try { history.scrollRestoration = 'manual' } catch {}
addEventListener('hashchange', route); if (direct) route(true)
addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || a.dataset.q || e.metaKey || e.ctrlKey) return; if (a.hash === '#index' || a.hash === '#ask' && paged) { e.preventDefault(); $(a.hash).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) } else if (a.hash === location.hash) { if (paged) { e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }) } } else clicked = true })

/* ---------- anything that carries a question puts it in the box ---------- */
addEventListener('click', (e) => { const a = e.target.closest('[data-q]'); if (!a) return; e.preventDefault(); $('#q').value = a.dataset.q; $('#ask').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) })
$('#send').onclick = (e) => { const q = $('#q').value.trim(); if (!q) { e.preventDefault(); $('#q').focus(); return } e.currentTarget.href = `https://wa.me/919900664100?text=${encodeURIComponent(q)}` }

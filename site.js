const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches, still = +new URLSearchParams(location.search).get('still')

/* ---------- where everything is, scene by scene ---------- */
const H = .62, stack = [4, 3, 2, 1, 0].map((n) => [0, 0, n * H]), off = (z, i) => [7.5, 2.2, z + 1.1 + i * .05]
const laid = [null, [-.34, .74, 0], [1.84, .74, 0], [-.34, -1.44, 0], [1.84, -1.44, 0]]
// boxes (lid, 1, 2, 3, 4), then the camera: target height, distance, turn, tilt, sideways, up, lens. w: wide windows, t: tall ones
const SCENES = {
  top: { at: stack, w: [1.5, 13.2, -30, 9, .2, -.055, .006], t: [1.7, 21.5, -30, 9, .03, .10, .006] },
  box: { at: [[0, 0, 5.75], [0, 0, 4.0], [0, 0, 2.62], [0, 0, 1.3], [0, 0, 0]], w: [2.92, 18.6, -12, 15, .17, .01, .003], t: [2.9, 27.5, 26, 15, -.2, -.05, .003] },
  words: { at: [off(4 * H, 0), ...stack.slice(1)], w: [2.2, 7.1, 4, 50, .215, 0, .008], t: [2.35, 15.5, 4, 50, 0, .24, .008] },
  voice: { at: [off(4 * H, 0), off(3 * H, 1), ...stack.slice(2)], w: [1.58, 6.9, -5, 54, .215, 0, .008], t: [1.72, 15.2, -5, 54, 0, .24, .008] },
  pictures: { at: [off(4 * H, 0), off(3 * H, 1), off(2 * H, 2), ...stack.slice(3)], w: [.98, 6.8, 9, 54, .215, 0, .01], t: [1.1, 15.2, 9, 54, 0, .24, .01] },
  orders: { at: [off(4 * H, 0), off(3 * H, 1), off(2 * H, 2), off(H, 3), stack[4]], w: [.35, 6.7, -7, 52, .215, 0, .01], t: [.4, 15, -7, 52, 0, .24, .01] },
  ask: { at: laid, c: [.75, -.35, 1.8], w: [.3, 15.4, 0, 66, .2, 0, .002], t: [.3, 31, 0, 66, 0, .22, .002] },
}
const KEYS = ['lid', 't1', 't2', 't3', 't4'], ids = Object.keys(SCENES), show = ids.slice(0, 6)
const tall = () => innerWidth <= innerHeight
const cam = (a) => ({ t: [0, 0, a[0]], d: a[1], az: a[2], el: a[3], x: a[4], y: a[5], f: a[6] })
/** Everything between scene a and scene b. Boxes lift first, then slide away. */
function pose(a, b, t) {
  const A = SCENES[a], B = SCENES[b], w = tall() ? 't' : 'w', C = (A.c ?? [0, 0, 1]).map((x, i) => mix(x, (B.c ?? [0, 0, 1])[i], ease(t))), p = { view: cam(A[w].map((x, i) => mix(x, B[w][i], ease(t)))), board: C }; p.view.t = [C[0], C[1], p.view.t[2]]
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
let L = null, sm = null, drag = 0, spinV = 0, spin = 0, aim = [0, 0], aimS = [0, 0], sig = '', last = 0, awake = true
const opened = new Promise((ok) => { const t0 = performance.now(); const go = (now) => { const cap = clamp((now - t0) / 1100); shown += (Math.min(real, cap) - shown) * .16; if (real >= 1 && shown > .985) { shown = 1; draw(); return ok() } draw(); requestAnimationFrame(go) }; if (calm || still) { const w = () => real >= 1 ? (shown = 1, draw(), ok()) : setTimeout(w, 50); w() } else requestAnimationFrame(go) })
const engine = import('./box3d.js').then((m) => { real = .12; return m.lunchbox($('#box3d'), { touch, calm, onprogress: (p) => { real = .12 + .87 * p } }) }).catch((e) => { console.error(e); return null })
const boxes = () => { const y = scrollY, vh = innerHeight; return ids.map((id) => { const e = document.getElementById(id); return { id, a: e.offsetTop + (id === 'ask' ? 0 : e.parentNode.offsetTop), h: e.offsetHeight, e } }) }
let B = boxes()
/** Which two scenes we are between, and how far. */
function where(y) {
  const vh = innerHeight, ask = B[6], solidTop = $('#solid').offsetTop
  if (y > (solidTop + ask.a) / 2) return ['ask', 'ask', 0]
  for (let i = show.length - 1; i > 0; i--) { const a = B[i].a - vh * .62, b = B[i].a + vh * .3; if (y >= b) return [show[i], show[i], 0]; if (y > a) return [show[i - 1], show[i], (y - a) / (b - a)] }
  return ['top', 'top', 0]
}
function words(y) { const vh = innerHeight; for (const s of B) { const a = s.a, end = s.a + s.h - vh, p = s.id === 'ask' ? clamp((y - a + vh * .7) / (vh * .5)) : s.id === 'top' ? 1 : clamp((y - a + vh * .25) / (vh * .35)), q = s.id === 'ask' ? 0 : clamp((y - end + vh * .02) / (vh * (s.id === 'orders' ? .9 : .32))), o = Math.min(p, 1 - q), k = o.toFixed(2); if (s.was !== k) { s.was = k; const c = $('.copy', s.e); c.style.opacity = k; if (!calm) c.style.transform = `translateY(${((1 - p) * 34 - q * 34).toFixed(1)}px)`; s.e.classList.toggle('gone', o < .01) } } }
/** Lines from each box to its name. */
function leads(o) {
  const g = $('#leads'); g.style.opacity = clamp((o - .88) / .12).toFixed(2); if (o < .88) return
  const W = innerWidth, h = $('#stage').clientHeight, T = tall(), out = []; g.setAttribute('viewBox', `0 0 ${W} ${h}`)
  $$('.tags li').forEach((li, i) => {
    const side = T ? 1 : -1, c = Math.cos(L.spin ?? 0), pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => L.find('t' + (i + 1), x * .97, y * .97, .3)), p = pts.reduce((a, b) => (b[0] - a[0]) * side > 0 ? b : a), x = p[0] * W, y = p[1] * h
    if (T) { li.style.top = (y - 0).toFixed(1) + 'px'; const r = li.getBoundingClientRect(); out.push(`<path d="M${r.left - 10} ${y}L${x + 4} ${y}"/><circle cx="${x + 4}" cy="${y}" r="3.5"/>`) }
    else { const r = $('b', li).getBoundingClientRect(), Y = r.top + r.height / 2, X = Math.max(r.right, $('span', li).getBoundingClientRect().right) + 18, k = Math.min(x - 40, mix(X, x, .55)); out.push(`<path d="M${X} ${Y}L${k} ${Y}L${x} ${y}"/><circle cx="${x}" cy="${y}" r="4"/>`) }
  }); g.innerHTML = out.join('')
}
const head = $('header'); let lastY = 0, T = 3, handW = 0, handTo = 0, handAt = [0, 0, 9], push = 0, late = 0, frozen = false, quiet = 0
/* the box is on springs: tap it and the trays hop, point at a tray and it slides out */
const hz = [0, 0, 0, 0, 0], hv = [0, 0, 0, 0, 0], out = [0, 0, 0, 0, 0], outV = [0, 0, 0, 0, 0]; let pick = -1
const hop = (k = 1) => { [4.6, 3.1, 2.1, 1.1, 0].forEach((v, i) => { hv[i] = v * k }); wake() }
function springs(dt) {
  let go = false; const d = Math.min(.034, dt / 1000)
  for (let i = 4; i >= 0; i--) { if (hz[i] > 0 || hv[i] > 0) { hv[i] -= 17 * d; hz[i] += hv[i] * d; const low = i < 4 ? hz[i + 1] : 0; if (hz[i] < low) { hz[i] = low; hv[i] = Math.abs(hv[i]) > .9 ? -hv[i] * .32 : 0 } if (hz[i] > 0 || hv[i] > 0) go = true } outV[i] += ((pick === i ? 1 : 0) - out[i]) * 150 * d - outV[i] * 17 * d; out[i] += outV[i] * d; if (Math.abs(outV[i]) + Math.abs((pick === i ? 1 : 0) - out[i]) > .002) go = true }
  return go
}
function bend(p, a, b) {
  KEYS.forEach((k, i) => { const q = p[k]; if (!q) return; if (hz[i] > 0) { q[2] += hz[i]; q[3] += Math.sin(hz[i] * 5) * .05 * (i ? .5 : 1); q[4] += Math.sin(hz[i] * 4 + i) * .05 } if (out[i] > .001) { const c = Math.cos(spin), s = Math.sin(spin), x = -.50 * out[i], y = -.34 * out[i]; q[0] += x * c + y * s; q[1] += -x * s + y * c } })
}
function frame(now) {
  awake = false; const dt = Math.min(120, now - (last || now - 16)); const y = scrollY
  // nothing touched for a while: the water needs only 30 pictures a second
  const idle = now - quiet > 700; if (idle && last && now - last < 30) return wake(); last = now
  if (sm === null || calm || still || Math.abs(sm - y) > innerHeight * 3) sm = y; const was = sm; sm += (y - sm) * (1 - Math.exp(-dt / 95)); if (Math.abs(sm - y) < .4) sm = y; else quiet = now
  push += (clamp((sm - was) / dt * .9, -3.5, 3.5) - push) * .2
  words(y); const over = y > $('#solid').offsetTop - 90 && y < B[6].a - 60; head.classList.toggle('solid', over); if (Math.abs(y - lastY) > 6) { head.classList.toggle('off', over && y > lastY || y > B[6].a + B[6].h - innerHeight + 40); lastY = y }
  if (!L) return
  const seen = y < $('#solid').offsetTop && y >= 0 || y > B[6].a - innerHeight; if (!seen || document.hidden) { sig = ''; return }
  const [a, b, t] = where(sm)
  if (!drag) { spinV *= Math.exp(-dt / 260); const free = a === 'top' || a === 'box'; spin += spinV * dt; const near = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; if (!free || b !== a && b !== 'box') spin += (near - spin) * (1 - Math.exp(-dt / 160)); if (Math.abs(spin - near) < .0004 && !free) spin = near; if (Math.abs(spinV) < 2e-5) spinV = 0 }
  aimS = aimS.map((v, i) => { const n = v + (aim[i] - v) * (1 - Math.exp(-dt / 170)); return Math.abs(n - aim[i]) < .002 ? aim[i] : n })
  if (b !== 'box') pick = -1; const springing = springs(dt); handW += (handTo - handW) * (1 - Math.exp(-dt / 110)); if (Math.abs(handW - handTo) < .002) handW = handTo; L.hand(handAt, handW)
  if (!calm && !still) T += dt / 1000; L.tick(T, calm || still ? 0 : dt, push)
  const k = [a, b, t.toFixed(4), spin.toFixed(4), aimS.map((v) => v.toFixed(3)), hz.map((v) => v.toFixed(3)), out.map((v) => v.toFixed(3)), innerWidth, innerHeight].join(), resized = L.size()
  if (k !== sig || resized || springing) { sig = k; quiet = now; const p = pose(a, b, t); p.view.az += aimS[0] * 2.4; p.view.el -= aimS[1] * 1.5; bend(p); L.turn(spin); L.set(p); L.spin = spin; if (still || calm) L.rest(still || 8); else L.move(now, dt); const o = b === 'box' ? (a === 'box' ? 1 : t) : a === 'box' ? 1 - t : 0; leads(o); $('#shade').classList.toggle('light', o > .6); wake() }
  else if (still) { /* a picture for checking */ } else if (calm || frozen) { if (L.rest(2)) wake() }
  else { L.live(L.busy || handW > .01); if (L.busy) quiet = now; late += ((dt > 58 ? 1 : 0) - late) * .08; if (late > .7) { late = 0; if (!L.lighter()) frozen = true } wake() }
}
const wake = () => { if (!awake) { awake = true; requestAnimationFrame(frame) } }
engine.then(async (e) => {
  if (e) { L = e; window.lunch = e; e.size(); const [a, b, t] = where(scrollY); e.set(pose(a, b, t)); e.move(0, 16) }
  real = 1; await opened; root.className = 'js ready' + (e ? '' : ' flat'); B = boxes(); sig = ''; awake = false; wake(); if (e && !calm && !still && scrollY < innerHeight * .3) setTimeout(() => { hop(.8); spinV = -.0022 }, 700)
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); document.title += ''
})
addEventListener('scroll', wake, { passive: true }); addEventListener('visibilitychange', () => { last = 0; sig = ''; wake() }); addEventListener('resize', () => { if (root.classList.contains('loading')) outline(); B = boxes(); sig = ''; for (const s of B) s.was = null; wake() }); new ResizeObserver(() => { B = boxes(); wake() }).observe($('#solid')); document.fonts?.ready.then(() => { B = boxes(); wake() })
/* ---------- touching things ---------- */
{
  const c = $('#stage'), hover = matchMedia('(hover: hover)').matches, scene = () => where(sm ?? scrollY)[1], h = () => c.clientHeight; let x = 0, id = null, went = 0, wet = [99, 99], lamp = -1
  const food = (q) => q?.what === 'tier' && q.top && !['top', 'box'].includes(scene())
  const look = (e) => {
    if (!L || calm) return null; const q = L.hit(e.clientX / innerWidth, e.clientY / h()), what = q?.what
    if (what === 'water' && Math.hypot(q.at[0] - wet[0], q.at[1] - wet[1]) > .42) { wet = q.at; L.drop(q.at[0], q.at[1]) }
    if (food(q)) { handAt = q.at; handTo = .16 } else handTo = 0
    if (what === 'lantern' && lamp !== q.id) L.lantern(q.id, [clamp(e.movementX / 14, -1.6, 1.6) || .8, .5]); lamp = what === 'lantern' ? q.id : -1
    pick = scene() === 'box' && what === 'tier' ? KEYS.indexOf(q.id) : -1; $$('.tags li').forEach((li, i) => li.classList.toggle('up', pick === i + 1))
    c.style.cursor = drag ? 'grabbing' : what === 'lantern' || what === 'neon' || pick > 0 ? 'pointer' : what === 'tier' || what === 'lid' ? (scene() === 'top' ? 'grab' : 'pointer') : ''; return q
  }
  if (hover && !calm && !still) addEventListener('pointermove', (e) => { quiet = performance.now(); if (!drag) aim = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; if (e.target.closest?.('#stage,main') && !e.target.closest('#solid,a,button,textarea')) look(e); else handTo = 0; if (L) wake() }, { passive: true })
  c.addEventListener('pointerdown', (e) => { id = e.pointerId; x = e.clientX; went = 0; if (scrollY <= B[1].a + innerHeight) { drag = 1; c.setPointerCapture(id); c.style.cursor = 'grabbing' } })
  c.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const d = (e.clientX - x) * .0065; x = e.clientX; went += Math.abs(d); if (!drag || went < .03) return; spin += d; spinV = clamp(d / 16, -.005, .005); wake() })
  const up = (e) => { if (id === null) return; id = null; drag = 0; quiet = performance.now(); wake(); if (e.type === 'pointercancel' || went > .03 || calm || !L) return
    const q = L.hit(e.clientX / innerWidth, e.clientY / h()); if (!q) return
    if (q.what === 'neon') L.neon(); else if (q.what === 'lantern') L.lantern(q.id, [e.clientX > innerWidth / 2 ? 3 : -3, 1.5]); else if (q.what === 'water') { L.drop(q.at[0], q.at[1]); setTimeout(() => L.drop(q.at[0], q.at[1]), 130) }
    else if (food(q)) L.tap(q.at); else if (scene() === 'box' && q.what === 'tier') document.getElementById(ids[KEYS.indexOf(q.id) + 1]).scrollIntoView({ behavior: 'smooth' }); else if (q.what === 'tier' || q.what === 'lid') hop() }
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.style.touchAction = 'pan-y'
  $$('.tags li').forEach((li, i) => { li.onpointerenter = () => { pick = i + 1; quiet = performance.now(); wake() }; li.onpointerleave = () => { pick = -1; wake() } })
}

/* ---------- headings arrive like a cut ---------- */
if (!calm) {
  const io = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .3 })
  const split = (n, k) => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach((w) => { if (!w.trim()) return f.append(w); const e = document.createElement('span'); e.className = 'w'; e.style.setProperty('--i', k.n++); e.textContent = w; f.append(e) }); c.replaceWith(f) } else split(c, k) }
  const go = () => $$('h1,h2').forEach((e) => { split(e, { n: 0 }); e.classList.add('cutin'); io.observe(e) }); if (still) { /* pictures for checking show the plain heading */ } else { engine.then(() => opened).then(go) }
}
/* cards lean towards you */
if (matchMedia('(hover: hover)').matches && !calm) $('#solid').addEventListener('pointermove', (e) => { const el = e.target.closest('.cards button,.nutri,.proof'); if (el !== tilted) { tilted?.style.setProperty('--rx', '0deg'); tilted?.style.setProperty('--ry', '0deg'); tilted = el } if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 11 + 'deg'); el.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 9 + 'deg') }, { passive: true }); var tilted

/* ---------- the sample call ---------- */
{
  const END = 96, shelf = `<svg viewBox="0 0 170 112" role="img" aria-label="Drawing of a shop shelf with one empty space"><rect width="170" height="112" fill="#f3dcb8"/>${[0, 1].map((r) => `<rect y="${50 + r * 52}" width="170" height="7" fill="#7a3a1c"/>` + [0, 1, 2, 3, 4, 5].map((i) => r === 0 && (i === 2 || i === 3) ? '' : `<rect x="${9 + i * 26}" y="${14 + r * 52}" width="21" height="36" rx="3" fill="${['#b81c0b', '#e08a1e', '#2f6b34'][(i + r) % 3]}"/><rect x="${12 + i * 26}" y="${24 + r * 52}" width="15" height="9" fill="#fff7ec"/>`).join('')).join('')}<rect x="61" y="13" width="47" height="36" fill="none" stroke="#b81c0b" stroke-width="2.5" stroke-dasharray="5 4"/></svg>`
  const M = [
    [0, 'Why did you stop?', 'The first question. Short on purpose.', 1], [7, '“It got expensive.”', 'Quick and polite. First answers usually are.'], [18, 'Compared to what?', 'So it asks again.', 1],
    [25, '…', 'Now, a long pause. Our AI waits. A person will listen to this bit again.'], [31, '“The other one was ₹15 more.”', 'So it wasn’t the price.'], [44, 'Then why the other one?', 'And again.', 1],
    [51, '“Yours wasn’t there.”', 'There it is.'], [62, 'Could you send me a photo?', 'We don’t take anyone’s word for it.', 1], [70, 'Look at the empty spot.', 'Her photo says the same thing.'], [82, 'Last order: June.', 'So do her orders. Every month, then nothing.'], [91, 'She never left. The shop ran out.', 'That’s the answer. It took four ways of listening to be sure.'],
  ]
  const lane = (k) => $(`.${k} .lane`), pos = (t) => (t / END * 100).toFixed(2) + '%'
  for (const [t, s] of [[7, 'It got expensive.'], [30.8, 'The other one was ₹15 more.'], [51, 'Yours wasn’t there.']]) lane('t-words').insertAdjacentHTML('beforeend', `<span class="bit them" data-t="${t}" style="left:${pos(t === 51 ? 54 : t)}">${s}</span>`)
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
{
  const R = [
    ['The shop ran out', 21, [['Yours wasn’t there, so I took the one next to it.', 'Call 07, at 1:51'], ['Went twice. Third time I stopped looking.', 'Call 22, at 2:14'], ['He said it’ll come Monday. Which Monday?', 'Call 31, at 0:58']], 'Fix this first. Nobody here wanted to leave.'],
    ['Didn’t recognise the new pack', 9, [['I thought it was a copy.', 'Call 12, at 1:20'], ['My mother sends me to get the blue one. There’s no blue one now.', 'Call 18, at 3:02']], 'They’re still looking for the old one.'],
    ['Found something cheaper', 6, [['Same thing, ten rupees less. You’d do it too.', 'Call 04, at 1:09'], ['There was an offer on the app.', 'Call 27, at 0:47']], 'Real, but small. Everyone in the room thought it was this.'],
    ['Something else', 4, [['We moved. The new place has a different shop.', 'Call 35, at 2:40'], ['My daughter doesn’t like it any more.', 'Call 16, at 1:33']], 'No pattern here. We left it that way.'],
  ]
  const box = $('.reasons'); box.innerHTML = R.map((r, i) => `<button type="button" role="tab" id="r${i}" aria-controls="proof" style="--k:${r[1] / 21}"><span>${r[0]}</span><b>${r[1]} of 40</b></button>`).join(''); const bs = $$('button', box)
  const pick = (i) => { bs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1 }); $('#proof').setAttribute('aria-labelledby', 'r' + i); $('#proof').innerHTML = R[i][2].map(([q, s]) => `<div><q>${q}</q><small>${s}</small></div>`).join('') + `<p>${R[i][3]}</p>` }
  bs.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + 4) % 4; pick(n); bs[n].focus() } } }); pick(0)
}

/* ---------- what they say, what we ask back ---------- */
{
  const bs = $$('.asks button'), turn = (b, v) => { b.classList.toggle('on', v); const [say, ask] = $$('q', b).map((q) => q.textContent); b.setAttribute('aria-label', v ? `${say} We ask: ${ask}` : `${say} Turn over to see what we ask`) }; bs.forEach((b) => { turn(b, false); b.onclick = () => { b.used = 1; turn(b, !b.classList.contains('on')) } })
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

/* ---------- questions to bring ---------- */
{
  const Q = [
    ['shop', 'Why did they stop buying?', 'People who bought, then went quiet', 'The reasons, biggest first'], ['brand', 'Who did we lose them to?', 'People who switched', 'What tipped it, and when'], ['product', 'Why did they send it back?', 'Recent returns', 'What the return form didn’t ask'],
    ['brand', 'What do they call us at home?', 'Regular buyers', 'Their words, for your next ad'], ['product', 'Will the new idea land?', 'The people it’s meant for', 'Where they get confused'], ['shop', 'What does the shopkeeper see?', 'Shops that sell you', 'What people ask for and don’t find'],
    ['product', 'Why once, and never again?', 'One-time buyers', 'What happened after the box opened'], ['brand', 'Did they get the ad?', 'People who saw it', 'What they thought it said'], ['shop', 'Why is this city slower?', 'Buyers and shops in that city', 'What’s different there'],
  ]
  const ul = $('.cards'), fill = (k) => { ul.innerHTML = Q.filter((q) => !k || q[0] === k).map((q) => `<li><button type="button" data-q="${q[1]}"><b>${q[1]}</b><span><em>We call</em> ${q[2][0].toLowerCase() + q[2].slice(1)}</span><span><em>You get</em> ${q[3][0].toLowerCase() + q[3].slice(1)}</span></button></li>`).join('') }; fill('')
  $('.chips').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.className === 'luck') { const l = $$('button', ul); return l[Math.random() * l.length | 0].click() } $$('.chips button:not(.luck)').forEach((x) => x.setAttribute('aria-pressed', x === b)); fill(b.dataset.k) }
  ul.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $('#q').value = b.dataset.q; $('#ask').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }
}
$('#send').onclick = (e) => { const q = $('#q').value.trim(); if (!q) { e.preventDefault(); $('#q').focus(); return } e.currentTarget.href = `https://wa.me/919900664100?text=${encodeURIComponent(q)}` }

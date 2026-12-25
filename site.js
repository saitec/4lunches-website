const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches, still = +new URLSearchParams(location.search).get('still')

/* ---------- where everything is, scene by scene ---------- */
const H = .62, stack = [4, 3, 2, 1, 0].map((n) => [0, 0, n * H]), off = (z, i) => [7.5, 2.2, z + 1.1 + i * .05]
const laid = [null, [-1.09, 1.09, 0], [1.09, 1.09, 0], [-1.09, -1.09, 0], [1.09, -1.09, 0]]
// boxes (lid, 1, 2, 3, 4), then the camera: target height, distance, turn, tilt, sideways, up, lens. w: wide windows, t: tall ones
const SCENES = {
  top: { at: stack, w: [1.27, 11.6, -30, 19, .2, 0, .007], t: [1.27, 18.4, -30, 19, 0, .17, .007] },
  box: { at: [[0, 0, 5.75], [0, 0, 4.0], [0, 0, 2.62], [0, 0, 1.3], [0, 0, 0]], w: [2.92, 18.6, -27, 24, .19, .01, .003], t: [2.9, 27, -27, 24, -.2, -.05, .003] },
  words: { at: [off(4 * H, 0), ...stack.slice(1)], w: [2.2, 7.1, 4, 52, .215, 0, .008], t: [2.35, 15.5, 4, 52, 0, .24, .008] },
  voice: { at: [off(4 * H, 0), off(3 * H, 1), ...stack.slice(2)], w: [1.58, 6.9, -5, 56, .215, 0, .008], t: [1.72, 15.2, -5, 56, 0, .24, .008] },
  pictures: { at: [off(4 * H, 0), off(3 * H, 1), off(2 * H, 2), ...stack.slice(3)], w: [.98, 6.8, 9, 56, .215, 0, .01], t: [1.1, 15.2, 9, 56, 0, .24, .01] },
  orders: { at: [off(4 * H, 0), off(3 * H, 1), off(2 * H, 2), off(H, 3), stack[4]], w: [.35, 6.7, -7, 54, .215, 0, .01], t: [.4, 15, -7, 54, 0, .24, .01] },
  ask: { at: laid, w: [.3, 15.4, 0, 74, .2, 0, .002], t: [.3, 31, 0, 74, 0, .22, .002] },
}
const KEYS = ['lid', 't1', 't2', 't3', 't4'], ids = Object.keys(SCENES), show = ids.slice(0, 6)
const tall = () => innerWidth <= innerHeight
const cam = (a) => ({ t: [0, 0, a[0]], d: a[1], az: a[2], el: a[3], x: a[4], y: a[5], f: a[6] })
/** Everything between scene a and scene b. Boxes lift first, then slide away. */
function pose(a, b, t) {
  const A = SCENES[a], B = SCENES[b], w = tall() ? 't' : 'w', p = { view: cam(A[w].map((x, i) => mix(x, B[w][i], ease(t)))) }
  KEYS.forEach((k, i) => { const u = A.at[i], v = B.at[i]; if (!u || !v) return; const far = Math.abs(u[0] - v[0]) > 1, up = far ? ease(clamp(t / .45)) : ease(t), go = far ? ease(clamp((t - .12) / .88)) ** 1.5 : ease(t); const q = [mix(u[0], v[0], go), mix(u[1], v[1], go), mix(u[2], v[2], up), 0, 0, far ? -.25 * go : 0]; if (q[0] < 7.2) p[k] = q })
  if (p.t4) { p.piece = p.t4.slice(); p.piece[0] += .364 - .546; p.piece[1] -= .4625 + .52; p.piece[2] += .29; delete p.piece }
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
const head = $('header'); let lastY = 0
function frame(now) {
  awake = false; const dt = Math.min(120, now - (last || now - 16)); last = now; const y = scrollY
  if (sm === null || calm || still || Math.abs(sm - y) > innerHeight * 3) sm = y; sm += (y - sm) * (1 - Math.exp(-dt / 95)); if (Math.abs(sm - y) < .4) sm = y
  words(y); const over = y > $('#solid').offsetTop - 90 && y < B[6].a - 60; head.classList.toggle('solid', over); if (Math.abs(y - lastY) > 6) { head.classList.toggle('off', over && y > lastY || y > B[6].a + B[6].h - innerHeight + 40); lastY = y }
  if (!L) return
  const seen = y < $('#solid').offsetTop && y >= 0 || y > B[6].a - innerHeight; if (!seen) { sig = ''; return }
  if (!drag) { spinV *= Math.exp(-dt / 260); const [a, b, t] = where(sm), free = a === 'top' || a === 'box'; spin += spinV * dt; const near = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; if (!free || b !== a && b !== 'box') spin += (near - spin) * (1 - Math.exp(-dt / 160)); if (Math.abs(spin - near) < .0004 && !free) spin = near; if (Math.abs(spinV) < 2e-5) spinV = 0 }
  aimS = aimS.map((v, i) => { const n = v + (aim[i] - v) * (1 - Math.exp(-dt / 170)); return Math.abs(n - aim[i]) < .002 ? aim[i] : n })
  const [a, b, t] = where(sm), k = [a, b, t.toFixed(4), spin.toFixed(4), aimS.map((v) => v.toFixed(3)), innerWidth, innerHeight].join(), resized = L.size()
  if (k !== sig || resized) { sig = k; const p = pose(a, b, t); p.view.az += aimS[0] * 2.2; p.view.el -= aimS[1] * 1.3; L.turn(spin); L.set(p); L.spin = spin; if (still || calm) L.rest(still || 8); else L.move(now, dt); const o = b === 'box' ? (a === 'box' ? 1 : t) : a === 'box' ? 1 - t : 0; leads(o); $('#shade').classList.toggle('light', o > .6); wake() }
  else if (!still && L.rest(2)) wake()
}
const wake = () => { if (!awake) { awake = true; requestAnimationFrame(frame) } }
engine.then(async (e) => {
  if (e) { L = e; window.lunch = e; e.size(); const [a, b, t] = where(scrollY); e.set(pose(a, b, t)); e.move(0, 16) }
  real = 1; await opened; root.className = 'js ready' + (e ? '' : ' flat'); B = boxes(); sig = ''; awake = false; wake()
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); document.title += ''
})
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { if (root.classList.contains('loading')) outline(); B = boxes(); sig = ''; for (const s of B) s.was = null; wake() }); new ResizeObserver(() => { B = boxes(); wake() }).observe($('#solid')); document.fonts?.ready.then(() => { B = boxes(); wake() })
if (matchMedia('(hover: hover)').matches && !calm && !still) addEventListener('pointermove', (e) => { if (drag) return; aim = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; if (L) wake() }, { passive: true })
{ const c = $('#stage'); let x = 0, id = null; c.addEventListener('pointerdown', (e) => { if (scrollY > B[1].a + innerHeight) return; drag = 1; id = e.pointerId; x = e.clientX; c.setPointerCapture(id); c.style.cursor = 'grabbing' }); c.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== id) return; const d = (e.clientX - x) * .0065; x = e.clientX; spin += d; spinV = clamp(d / 16, -.005, .005); wake() }); const up = () => { drag = 0; c.style.cursor = ''; wake() }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.style.touchAction = 'pan-y' }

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

/* ---------- a thousand grains ---------- */
$$('.grains canvas').forEach((c) => {
  const N = +c.dataset.n, paint = () => {
    const d = Math.min(2, devicePixelRatio), W = c.clientWidth, h = c.clientHeight; if (!W) return; c.width = W * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647
    const cols = 40, rows = 25, p = W * .035, w = (W - 2 * p) / cols, k = (h - 2 * p) / rows, order = Array.from({ length: 1000 }, (_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), gold = new Set(order.slice(0, N))
    for (const pass of [0, 1]) for (let i = 0; i < 1000; i++) { const x = p + (i % cols + .5) * w + (r() - .5) * w * .4, y = p + ((i / cols | 0) + .5) * k + (r() - .5) * k * .4, a = r() * Math.PI; if (gold.has(i) !== !!pass) continue; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = pass ? '#ffc65c' : '#fff7ec'; g.globalAlpha = pass ? 1 : .3; g.beginPath(); g.ellipse(0, 0, w * .47, w * .2, 0, 0, 7); g.fill(); g.restore() }
  }; new ResizeObserver(paint).observe(c)
})

/* ---------- questions to bring ---------- */
{
  const Q = [
    ['shop', 'Why did they stop buying?', 'People who bought, then went quiet', 'The reasons, biggest first'], ['brand', 'Who did we lose them to?', 'People who switched', 'What tipped it, and when'], ['product', 'Why did they send it back?', 'Recent returns', 'What the return form didn’t ask'],
    ['brand', 'What do they call us at home?', 'Regular buyers', 'Their words, for your next ad'], ['product', 'Will the new idea land?', 'The people it’s meant for', 'Where they get confused'], ['shop', 'What does the shopkeeper see?', 'Shops that sell you', 'What people ask for and don’t find'],
    ['product', 'Why once, and never again?', 'One-time buyers', 'What happened after the box opened'], ['brand', 'Did they get the ad?', 'People who saw it', 'What they thought it said'], ['shop', 'Why is this city slower?', 'Buyers and shops in that city', 'What’s different there'],
  ]
  const ul = $('.cards'), fill = (k) => { ul.innerHTML = Q.filter((q) => !k || q[0] === k).map((q) => `<li><button type="button" data-q="${q[1]}"><b>${q[1]}</b><span><em>We call</em> ${q[2][0].toLowerCase() + q[2].slice(1)}</span><span><em>You get</em> ${q[3][0].toLowerCase() + q[3].slice(1)}</span></button></li>`).join('') }; fill('')
  $('.chips').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $$('.chips button').forEach((x) => x.setAttribute('aria-pressed', x === b)); fill(b.dataset.k) }
  ul.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $('#q').value = b.dataset.q; $('#ask').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }
}
$('#send').onclick = (e) => { const q = $('#q').value.trim(); if (!q) { e.preventDefault(); $('#q').focus(); return } e.currentTarget.href = `https://wa.me/919900664100?text=${encodeURIComponent(q)}` }

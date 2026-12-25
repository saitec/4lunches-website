/* "So how does it work?": seven steps in one frame, with the same 600 beads all the way through.
   One bead is one customer. Scroll moves you along; everything can also be tapped. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const SHELF = `<svg viewBox="0 0 170 112" role="img" aria-label="Drawing of a shop shelf with one empty space"><rect width="170" height="112" fill="#f3dcb8"/>${[0, 1].map((r) => `<rect y="${50 + r * 52}" width="170" height="7" fill="#7a3a1c"/>` + [0, 1, 2, 3, 4, 5].map((i) => r === 0 && (i === 2 || i === 3) ? '' : `<rect x="${9 + i * 26}" y="${14 + r * 52}" width="21" height="36" rx="3" fill="${['#b81c0b', '#e08a1e', '#2f6b34'][(i + r) % 3]}"/><rect x="${12 + i * 26}" y="${24 + r * 52}" width="15" height="9" fill="#fff7ec"/>`).join('')).join('')}<rect x="61" y="13" width="47" height="36" fill="none" stroke="#b81c0b" stroke-width="2.5" stroke-dasharray="5 4"/></svg>`

export function how({ calm, still }) {
  const root = $('#how'), run = $('.run', root), rig = $('.rig', root), deck = $('#deck'), tabs = $$('.rail button', root), rail = $('.rail', root), st = $$('.st', root)
  const link = (id, t) => ` <a href="#${id}">${t}</a>`
  const tell = (a, b, gold) => { const s = $('#said'); s.textContent = a; s.style.color = gold ? 'var(--gold)' : ''; $('#note').innerHTML = b }
  let k = -1, guess = -1, timers = []
  const later = (f, ms) => timers.push(setTimeout(f, calm || still ? 0 : ms))

  /* ---------- the beads ---------- */
  const N = 600, cv = $('#beads'), g = cv.getContext('2d'), F = () => new Float32Array(N)
  const X = F(), Y = F(), R = F(), A = F(), tx = F(), ty = F(), tr = F(), ta = F(), K = F(), D = F(), Z = F(), happy = new Uint8Array(N)
  let W = 0, H = 0, t0 = 0, last = 0, busy = false, seen = false, mx = -1e4, my = -1e4, placed = false
  { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { K[i] = 4.5 + r() * 4; D[i] = r() * .32; Z[i] = r() } [...Array(N).keys()].sort((a, b) => Z[a] - Z[b]).slice(0, 150).forEach((i) => { happy[i] = 1 }) }
  const ball = (a, b, c) => { const o = document.createElement('canvas'); o.width = o.height = 48; const q = o.getContext('2d'), f = q.createRadialGradient(17, 14, 1, 24, 24, 23); f.addColorStop(0, a); f.addColorStop(.36, b); f.addColorStop(1, c); q.fillStyle = f; q.beginPath(); q.arc(24, 24, 23, 0, 7); q.fill(); return o }
  const GOLD = ball('#fff0cf', '#ffb84d', '#9a4f0c'), CREAM = ball('#ffffff', '#fff1dc', '#b98f6a')
  const shuffle = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]] } return l }
  let drawn = shuffle([...Array(N).keys()]).slice(0, 200), chosen = false, live = 200, ringing = true, amp = .5, ampTo = .5, binned = 0, hop = false, q = []
  const zone = (e) => { const a = deck.getBoundingClientRect(), b = e.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height } }
  const art = () => zone($('.art', st[k]))
  const mark = () => { // a question mark, in beads
    const z = art(), s = 260, o = document.createElement('canvas'); o.width = o.height = s; const c = o.getContext('2d', { willReadFrequently: true }); c.font = `${s * .98}px "Lunch Cut",Impact,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', s / 2, s * .54)
    const d = c.getImageData(0, 0, s, s).data, at = (gap) => { const l = []; for (let y = 0, r = 0; y < s; y += gap * .87, r++) for (let x = r % 2 * gap / 2; x < s; x += gap) if (d[((y | 0) * s + (x | 0)) * 4 + 3] > 120) l.push([x, y]); return l }
    let gap = 12, l = at(gap); while (l.length < N && gap > 3) l = at(gap -= .25); const m = Math.min(z.w, z.h) / s * 1.08; return { l, m, z, s, r: gap * m * .47 }
  }
  let shape = null
  function lay(time) {
    if (k === 0) {
      if (guess >= 0) { const z = art(); for (let i = 0; i < N; i++) { tx[i] = z.x + z.w / 2 + (Z[i] - .5) * 40; ty[i] = z.y + z.h * .55; ta[i] = 0; tr[i] = 3 } return }
      shape ??= mark(); const { l, m, z, s, r } = shape; for (let i = 0; i < N; i++) { const p = l[i * l.length / N | 0] ?? [s / 2, s / 2]; tx[i] = z.x + z.w / 2 + (p[0] - s / 2) * m; ty[i] = z.y + z.h / 2 + (p[1] - s / 2) * m + Math.sin(time * 1.4 + p[0] * .03) * 1.6; ta[i] = 1; tr[i] = r }
    } else if (k === 1) {
      const z = art(), c = Math.max(8, Math.round(Math.sqrt(N * z.w / z.h))), rows = Math.ceil(N / c), gx = z.w / c, gy = z.h / rows, s = Math.min(gx, gy); for (let i = 0; i < N; i++) { tx[i] = z.x + (i % c + .5) * gx; ty[i] = z.y + ((i / c | 0) + .5) * gy; tr[i] = s * .3; ta[i] = chosen ? .16 : .8 } if (chosen) for (const i of drawn) { ta[i] = 1; tr[i] = s * .44 }
    } else if (k === 2) {
      hide(); const z = art(), m = Math.min(z.w, z.h) / 2, cx = z.x + z.w / 2, cy = z.y + z.h / 2; let n = 0, ring = 0, left = 0, rad = 0; for (const i of drawn) { if (!left) { rad = m * (.66 + ring * .115); left = [58, 66, 76][ring]; ring++; n = 0; drawn.c = left } const a = n / drawn.c * 6.2832 + time * (ring % 2 ? .1 : -.08), w = ringing ? Math.sin(time * 9 - ring * 1.3) * Math.max(0, Math.sin(time * 1.7)) * m * .035 : 0; tx[i] = cx + Math.cos(a) * (rad + w); ty[i] = cy + Math.sin(a) * (rad + w); tr[i] = m * .026; n++; left-- }
      if (live < 200) drawn.forEach((i, j) => { if (j * 71 % 200 >= live) { ta[i] = .13 } else ta[i] = 1 }); else for (const i of drawn) ta[i] = 1
    } else if (k === 3) {
      hide(); const z = art(), C = 40; amp += (ampTo - amp) * .04; drawn.forEach((i, j) => { const c = j % C, r = (j / C | 0) - 2, e = .16 + .84 * Math.abs(Math.sin(c * 1.7 + time * 1.1) * Math.sin(c * .61 + time * 2.3)); tx[i] = z.x + (c + .5) * z.w / C; ty[i] = z.y + z.h / 2 + r / 2 * e * amp * z.h * .46; tr[i] = Math.min(z.w / C * .4, 7); ta[i] = 1 })
    } else if (k === 4) {
      hide(); const z = zone($('.t-voice .lane')); drawn.forEach((i, j) => { tx[i] = z.x + (j + .5) / 200 * z.w; ty[i] = z.y + z.h / 2; tr[i] = 1.5; ta[i] = 0 })
    } else if (k === 5) {
      hide(); const z = art(), C = 8, s = Math.min(z.w / C, z.h / 8); for (let j = 0; j < 46; j++) { const i = drawn[j], b = 45 - j < binned, n = 45 - j; tr[i] = s * .36; if (b) { tx[i] = z.x + z.w / 2 + (n - 2.5) * s; ty[i] = z.y + z.h - s * .6; ta[i] = .32 } else { tx[i] = z.x + z.w / 2 + (j % C - 3.5) * s; ty[i] = z.y + ((j / C | 0) + .5) * s; ta[i] = 1 } }
    } else if (k === 6) {
      hide(); let j = 0; $$('.pile', st[6]).forEach((e, n) => { const z = zone(e), c = [21, 9, 6, 4][n], s = Math.min((z.w - Math.max(34, z.w * .07)) / 21.6, z.h * .62); for (let m = 0; m < c; m++, j++) { const i = drawn[j]; tx[i] = z.x + (m + .6) * s; ty[i] = z.y + z.h / 2 - (hop && n === 0 ? Math.max(0, Math.sin(time * 3 - m * .32)) * z.h * .2 : 0); tr[i] = s * .43; ta[i] = 1 } })
    }
  }
  const hide = () => { for (let i = 0; i < N; i++) ta[i] = 0 }
  const moving = () => [0, 2, 3].includes(k) || k === 6 && hop
  function paint(now) {
    busy = false; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const time = now / 1000, el = (now - t0) / 1000, snap = calm || still || !placed; lay(still ? 1 : time); placed = true
    let go = false; g.clearRect(0, 0, W, H)
    for (let i = 0; i < N; i++) {
      if (snap) { X[i] = tx[i]; Y[i] = ty[i]; R[i] = tr[i]; A[i] = ta[i] } else if (el > D[i]) {
        let gx = tx[i], gy = ty[i]; const dx = gx - mx, dy = gy - my, d = Math.hypot(dx, dy); if (d < 70 && ta[i] > 0) { const f = (1 - d / 70) * 34 / (d + 1); gx += dx * f; gy += dy * f }
        const e = 1 - Math.exp(-dt * K[i]); X[i] += (gx - X[i]) * e; Y[i] += (gy - Y[i]) * e; R[i] += (tr[i] - R[i]) * e; A[i] += (ta[i] - A[i]) * (ta[i] ? e : e * .8); if (Math.abs(gx - X[i]) + Math.abs(gy - Y[i]) + Math.abs(ta[i] - A[i]) * 9 > .4) go = true
      } else go = true
      if (A[i] < .02) continue; g.globalAlpha = A[i]; const r = R[i]; g.drawImage(happy[i] && k === 1 ? CREAM : GOLD, X[i] - r, Y[i] - r, r * 2, r * 2)
    }
    if (seen && !calm && !still && (go || moving())) wake()
  }
  const wake = () => { if (!busy) { busy = true; requestAnimationFrame(paint) } }
  const move = () => { t0 = last = performance.now(); wake() }
  const size = () => { const d = Math.min(2, devicePixelRatio); W = deck.clientWidth; H = deck.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); shape = null; placed = false; wake() }
  new ResizeObserver(size).observe(deck); document.fonts?.ready.then(() => { shape = null; wake() })
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else play(false) }).observe(deck)
  deck.addEventListener('pointermove', (e) => { const b = deck.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; wake() }, { passive: true }); deck.addEventListener('pointerleave', () => { mx = my = -1e4; wake() })
  const press = (l, i) => l.forEach((b, j) => b.setAttribute('aria-pressed', i === j))

  /* ---------- 1. guess ---------- */
  const G = ['the price', 'the new pack', 'the shop', 'something else'], gb = $$('.picks button', st[0])
  const s0 = () => guess < 0 ? tell('You bring one question.', 'Like this one. They bought it every month, and in June they stopped. Why? Take a guess.' + link('method', 'All ten steps')) : tell('Sealed.', `You said ${G[guess]}. We’ll open it at the end. If the answer won’t change what you do, we’ll say so and you can keep your money.`)
  gb.forEach((b, i) => { b.onclick = () => { guess = i; press(gb, i); st[0].classList.add('sealed'); $('.slip', st[0]).textContent = b.textContent; s0(); nudge(); move() } })

  /* ---------- 2. draw ---------- */
  const db = $$('.picks button', st[1])
  function pick(team) {
    const all = [...Array(N).keys()]; drawn = team ? shuffle([...all.filter((i) => happy[i]), ...shuffle(all.filter((i) => !happy[i])).slice(0, 50)]) : shuffle(all).slice(0, 200); chosen = true; press(db, team ? 1 : 0)
    const n = drawn.filter((i) => happy[i]).length; $('.count b', st[1]).textContent = n; $('.count', st[1]).classList.add('on')
    if (team) tell('Lovely calls. No use.', 'They picked the ones who already like you. You’d hear how great you are, 200 times.'); else tell('By chance.', `200 names out of 600. A quarter of the list already likes you, so about 50 should turn up here. You got ${n}. Draw again.` + link('people', 'Who we call')); move()
  }
  db.forEach((b, i) => { b.onclick = () => { timers.forEach(clearTimeout); pick(i === 1); nudge() } })
  const s1 = () => { if (chosen) return pick(false); tell('We pick who to call.', 'Every bead is a customer who stopped. The pale ones still like you. Who should we ring?'); later(() => { if (k === 1 && !chosen) pick(false) }, 2600) }

  /* ---------- 3. ring: you are the customer ---------- */
  const HI = 'Hi, I’m an AI, calling for the shampoo you buy. I’m not selling anything. This is recorded, and a person checks it. Is now okay?'
  const C = [
    ['Are you a robot?', 'Yes, I’m an AI. A person checks the call later. Is now okay?', 'Ask it any time.', 'It says yes every time. It never plays human.'],
    ['Not now', 'No problem. When’s better?', 'It rings when you said.', 'And if you say Sunday at four, it’s Sunday at four.'],
    ['No.', 'Okay. We won’t call again. Bye.', 'It hangs up.', 'No is no. Nobody rings you again.'],
    ['Fine, go on', 'Thank you. What did you use in July?', 'That’s a yes.', 'In this made-up study we rang 200. 118 picked up, 71 said yes, and 46 stayed to the end.' + link('the-call', 'What they hear')],
  ]
  const chat = (e, l) => { $('.chat', e).innerHTML = l.map(([me, t]) => `<p class="${me ? 'them' : ''}">${t}</p>`).join('') }
  const cb = $$('.picks button', st[2]); let said2 = -1
  const s2 = () => { const c = C[said2]; ringing = said2 < 0; live = said2 === 3 ? 71 : said2 === 2 ? 199 : 200; st[2].classList.toggle('ringing', ringing); st[2].classList.toggle('down', said2 === 2); press(cb, said2); if (c) { chat(st[2], [[1, c[0]], [0, c[1]]]); tell(c[2], c[3]) } else { chat(st[2], [[0, HI]]); tell('Our AI rings them.', 'It’s ringing you. It says it’s an AI and asks if now is okay. What do you say?') } }
  cb.forEach((b, i) => { b.onclick = () => { said2 = i; s2(); nudge(i === 3); move() } })

  /* ---------- 4. ask: you are the AI ---------- */
  const Q = [
    ['So it’s the price?', 'Yes.', 'Dead end.', 'You handed her the answer and she was polite about it. That one goes in the bin.', .05],
    ['Would 10% off bring you back?', 'Sure, why not.', 'Well, obviously.', 'You offered her money. You still don’t know why she left.', .2],
    ['Compared to what?', 'Hmm. Wait.', 'Now she’s thinking.', 'Short question, and none of your own words in it. Keep going and hear what she says next.' + link('probe', 'How the next “why” gets picked'), 1],
  ]
  const qb = $$('.picks button', st[3]); let said3 = -1
  const s3 = () => { const c = Q[said3], base = [[0, 'What did you use in July?'], [1, 'The other one. Yours got expensive.']]; press(qb, said3); if (c) { chat(st[3], [base[1], [0, c[0]], [1, c[1]]]); tell(c[2], c[3]) } else { chat(st[3], base); tell('Now you ask her.', 'First answers are quick and polite. The beads are her voice. Which question keeps her talking?') } }
  qb.forEach((b, i) => { b.onclick = () => { said3 = i; ampTo = i === 2 ? .04 : Q[i][4]; s3(); if (i === 2) later(() => { ampTo = 1 }, 1300); nudge(i === 2); move() } })

  /* ---------- 5. listen: the call itself ---------- */
  const END = 96, M = [
    [0, 'What did you use in July?', 'Listen in on one. A made-up customer, a minute and a half. Watch her reason change.', 1], [7, '“The other one. Yours got expensive.”', 'Quick and polite. First answers usually are.'], [18, 'Compared to what?', 'So it asks again.', 1],
    [25, '…', 'Now, a long pause. Our AI waits. A person will listen to this bit again.'], [31, '“The other one was ₹15 more.”', 'So it wasn’t the price.'], [44, 'Then why the other one?', 'And again.', 1],
    [51, '“Yours was finished.”', 'There it is.'], [62, 'Could you send me a photo?', 'We don’t take anyone’s word for it.', 1], [70, 'Look at the empty spot.', 'Her photo says the same thing.'], [82, 'Last order: June.', 'So do her orders. Every month, then nothing.'], [91, 'She never left. The shop ran out.', 'That’s the answer. It took four ways of listening to be sure.'],
  ]
  const lane = (n) => $(`.${n} .lane`), pos = (t) => (t / END * 100).toFixed(2) + '%'
  for (const [t, s] of [[7, 'Yours got expensive.'], [30.8, 'The other one was ₹15 more.'], [51, 'Yours was finished.']]) lane('t-words').insertAdjacentHTML('beforeend', `<span class="bit them" data-t="${t}" style="left:${pos(t === 51 ? 54 : t)}">${s}</span>`)
  lane('t-pics').insertAdjacentHTML('beforeend', `<span class="bit" data-t="70" style="left:${pos(66)}">${SHELF}</span>`)
  ;['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].forEach((m, i) => lane('t-orders').insertAdjacentHTML('beforeend', `<span class="month${i > 5 ? ' no' : ''}" style="left:${7 + i * 12.2}%">${m}</span>`))
  const wv = $('#wave'), talk = [[0, 5, .5], [7, 14, 1], [18, 23, .5], [31, 41, .8], [44, 49, .5], [51, 58, 1], [62, 67, .5], [72, 80, .7], [82, 88, .4]]
  let t = 0, on = false, prev = 0, id = 0, m = -1, auto = true
  function wave() {
    const d = Math.min(2, devicePixelRatio), W = wv.clientWidth, h = wv.clientHeight, g = wv.getContext('2d'); if (wv.width !== (W * d | 0) || wv.height !== (h * d | 0)) { wv.width = W * d; wv.height = h * d } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, h)
    const n = Math.floor(W / 5); for (let i = 0; i < n; i++) { const s = i / n * END, v = talk.find((q) => s >= q[0] && s < q[1]), us = v && [0, 18, 44, 62, 82].includes(v[0]), a = v ? (.25 + .75 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .61 + 1) + .3 * Math.sin(i * 3.1))) * v[2] : .03; g.globalAlpha = s <= t ? 1 : .22; g.fillStyle = us ? '#b9853f' : '#fff7ec'; const k = Math.max(2, a * h * .74); g.fillRect(i * 5, (h - k) / 2, 2.5, k) }
    const p = [23.6 / END * W, 30.4 / END * W]; g.globalAlpha = t > 24 ? 1 : .2; g.strokeStyle = '#ffcf8a'; g.setLineDash([4, 4]); g.lineWidth = 1.5; g.strokeRect(p[0], h * .2, p[1] - p[0], h * .6)
  }
  function put() {
    const l = lane('t-voice'); $('#head').style.transform = `translateX(${l.offsetLeft + l.clientWidth * t / END}px)`; $('#seek').value = t; $('#clock').textContent = `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`
    $$('.bit', deck).forEach((b) => b.classList.toggle('on', t >= +b.dataset.t)); const cu = $$('.bit.them.on', deck).pop(); $$('.bit.them', deck).forEach((b) => b.classList.toggle('cur', b === cu)); $('.t-orders').classList.toggle('on', t >= 82)
    let i = 0; while (M[i + 1] && t >= M[i + 1][0]) i++; if (i !== m && k === 4) { m = i; tell(M[i][1], M[i][2], M[i][3]) } wave()
  }
  const step = (now) => { if (!on) return; t = Math.min(END, t + Math.min(100, now - prev) / 1000 * 3.2); prev = now; put(); if (t >= END) { nudge(); return play(false) } id = requestAnimationFrame(step) }
  function play(v) { on = v; deck.classList.toggle('playing', v); $('#play').setAttribute('aria-label', v ? 'Pause the sample call' : 'Play the sample call'); cancelAnimationFrame(id); if (v) { if (t >= END) t = 0; prev = performance.now(); id = requestAnimationFrame(step) } }
  $('#play').onclick = () => { auto = false; play(!on) }; $('#seek').oninput = (e) => { auto = false; play(false); t = +e.target.value; put() }
  const s4 = () => { m = -1; if (calm || still) { if (auto) t = 92; put() } else { put(); if (auto) later(() => { if (k === 4 && !on) play(true) }, 700) } }
  new ResizeObserver(put).observe(wv); document.fonts?.ready.then(put)

  /* ---------- 6. check: you are the person ---------- */
  const J = [
    ['“I’ve never used it. It’s my wife’s.”', ['Call 09', 'Her husband picked up'], 0, 'Wrong person.', 'Nice chat, but he’s never opened the bottle. It happened three times.', 3],
    ['“Yes.”', ['Call 14', 'We’d asked: “Was it too expensive?”'], 0, 'We leaned on her.', 'We put the word in her mouth. Our mistake, so it goes.', 4],
    ['“Yours was finished. He gave me the one next to it.”', ['Call 07', 'Her photo: an empty spot', 'Last order: June'], 1, 'That one stays.', 'Right person, her own words, and the photo and the orders agree. 40 calls kept, six in the bin.' + link('who-checks', 'Who that person is'), 6],
  ]
  let ji = 0, done = false; const card = $('.clip', st[5]), jb = $$('.picks button', st[5])
  const s5 = () => { const c = J[ji]; card.className = 'clip' + (done ? (c[2] ? ' kept' : ' out') : ''); card.innerHTML = `<q>${c[0]}</q><small>${c[1].join('<br>')}</small><i>${c[2] ? 'Keep' : 'Bin'}</i>`; jb[0].hidden = jb[1].hidden = done; jb[2].hidden = !done || ji === 2; if (!done) tell('A person checks it.', 'Today that’s you. ' + ['Three calls. Do you keep this one, or bin it?', 'Two to go. Keep it or bin it?', 'Last one. Keep it or bin it?'][ji]) }
  const judge = (v) => { const c = J[ji]; done = true; binned = c[5]; s5(); tell(v === c[2] ? c[3] : 'Look again. ' + c[3], c[4]); nudge(ji === 2); jb[2].focus({ preventScroll: true }); move() }
  jb[0].onclick = () => judge(1); jb[1].onclick = () => judge(0); jb[2].onclick = () => { ji++; done = false; s5(); jb[0].focus({ preventScroll: true }) }

  /* ---------- 7. open ---------- */
  const fix = $('.picks button', st[6])
  const s6 = () => {
    hop = false; fix.setAttribute('aria-pressed', false); const row = [2, 1, 0, 3].indexOf(guess); $$('.track', st[6]).forEach((e, i) => e.classList.toggle('mine', guess >= 0 && i === row))
    const [a, b] = [['You said the price.', 'So did six of the 40. Twenty-one said the shop had run out.'], ['You said the pack.', 'So did nine of the 40. Twenty-one said the shop had run out.'], ['You got it. It was the shop.', 'Twenty-one of the 40 said it had run out. Nobody at the brand had guessed that.'], ['You said something else.', 'So did four of the 40. Twenty-one said the shop had run out.']][guess] ?? ['The shop ran out.', 'Twenty-one of the 40 said so. You never sealed a guess. Go back, we won’t look.']
    tell(a, b + link('study', 'Read the whole study'))
  }
  fix.onclick = () => { hop = true; fix.setAttribute('aria-pressed', true); tell('You fix it. We call again.', 'Fill the shops in two areas, wait six weeks, ask the same thing. If they’re buying again, it was the shop. If they aren’t, better to know now.' + link('map', 'What a finding is made of')); move() }

  /* ---------- moving between the seven ---------- */
  const enter = [s0, s1, s2, s3, s4, s5, s6], AT = [0, .75, 1.5, 2.25, 3, 4.4, 5.3], LONG = 6.1
  const next = $('.on-next', root), nudge = (v = true) => next.classList.toggle('go', v)
  function go(i) {
    if (i === k) return; timers.forEach(clearTimeout); timers = []; if (k === 4) play(false); k = i; nudge(false)
    st.forEach((e, j) => { e.classList.toggle('here', j === i); e.inert = j !== i }); tabs.forEach((b, j) => { b.classList.toggle('past', j < i); j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current') }); next.disabled = i === 6; enter[i](); move()
  }
  const fits = matchMedia('(min-height:690px),(max-width:820px) and (min-height:600px)'); let pinned = false, runY = 0, vh = 1
  const knob = (f) => { const a = tabs[Math.floor(f)], b = tabs[Math.min(6, Math.floor(f) + 1)], c = (e) => e.offsetLeft + e.offsetWidth / 2; rail.style.setProperty('--at', (c(a) + (c(b) - c(a)) * (f % 1)).toFixed(1) + 'px') }
  function measure() { if (!root.offsetHeight) return; pinned = fits.matches && !calm; root.classList.toggle('pinned', pinned); vh = innerHeight; run.style.height = pinned ? `${rig.offsetHeight + LONG * vh}px` : ''; runY = run.getBoundingClientRect().top + scrollY; $('#call').style.top = pinned ? AT[4] * vh + 20 + 'px' : 0; scroll(true) }
  function scroll() {
    if (!pinned) { knob(Math.max(0, k)); return } const y = (scrollY - runY) / vh; let i = 6; while (i && y < AT[i]) i--; if (y > -1.2 && y < LONG + 1.2) { go(i); const f = clamp((y - AT[i]) / ((AT[i + 1] ?? LONG) - AT[i])); knob(i + (i < 6 ? clamp((f - .55) / .45) : 0)) }
  }
  const to = (i) => { if (i > 6) return; if (pinned) scrollTo({ top: runY + (AT[i] + .12) * vh, behavior: Math.abs(i - k) > 1 ? 'auto' : 'smooth' }); else { go(i); knob(i) } }
  tabs.forEach((b, i) => { b.onclick = () => to(i) }); next.onclick = () => to(k + 1)
  addEventListener('scroll', scroll, { passive: true }); new ResizeObserver(measure).observe($('#solid')); addEventListener('resize', measure); go(0); measure(); document.fonts?.ready.then(measure)
}

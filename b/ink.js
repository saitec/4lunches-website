/* Every object is painted before it is real: a brush goes round the back, the thing turns up in ink on paper, then the colour soaks through.
   The strokes, the splashes and the ink paintings are made by render/ink.py; the paths here are the same ones it paints along. */
const P = [['M190,150C330,40 560,130 565,320C570,500 420,590 290,570C130,545 60,400 85,290C100,215 140,170 215,140', 44], ['M85,400C190,270 370,215 525,228', 120], ['M470,95C300,60 90,170 85,330C80,480 210,575 340,565C500,550 580,420 555,290C540,215 500,160 430,125', 40], ['M100,235C230,120 330,190 330,300C330,410 430,470 520,395', 98], ['M165,85C130,240 180,430 330,470C450,500 530,440 560,360', 100], ['M85,500C165,420 210,190 300,160C370,140 395,400 520,455', 88], ['M560,130C420,150 230,240 90,520', 112], ['M455,175C340,85 145,150 130,325C118,480 300,550 405,445C475,370 425,285 340,305', 68]]
// red things on a red stroke disappear, so these get a pale one
const RED = new Set('abacus balance basket beads blocks bubble burst capsules car cassette daruma dice handset jar lots many medal megaphone one two three padlock pencil specs spool suitcase whistle'.split(' '))
let n = 0
const inner = (k, lazy, i = n++ % P.length) => `<svg class="ink${RED.has(k) ? ' pale' : ''}" viewBox="0 0 640 640" aria-hidden="true" style="--s:url(ink/s${i}.webp)"><path pathLength="1" d="${P[i][0]}" stroke-width="${Math.round(P[i][1] * 2.7)}"/></svg><span class="body"><img class="sumi" src="ink/${k}.webp" width="448" height="448" alt=""${lazy}><img class="real" src="kit/${k}.webp" width="640" height="640" alt=""${lazy}></span><i class="spat" style="--s:url(ink/d${i % 3}.webp)"></i>`
const LAZY = ' loading="lazy" decoding="async"'
export const pic = (k, lazy = true) => `<span class="thing">${inner(k, lazy ? LAZY : '')}</span>`

/** Fill the ones written in the page, and paint each one the first time it is properly in view. */
export function paint(root, now) {
  for (const e of root.querySelectorAll('[data-pic]')) { e.innerHTML = inner(e.dataset.pic, LAZY); e.removeAttribute('data-pic') }
  for (const e of root.querySelectorAll('.thing:not(.wet)')) now ? e.classList.add('wet', 'dry') : io.observe(e)
}
const io = new IntersectionObserver((l) => l.forEach((e) => {
  if (!e.isIntersecting) return
  io.unobserve(e.target); const a = [...e.target.querySelectorAll('img')]; for (const i of a) i.loading = 'eager'
  Promise.race([Promise.allSettled(a.map((i) => i.decode())), new Promise((r) => setTimeout(r, 2500))]).then(() => e.target.classList.add('wet'))
}), { threshold: .35 })

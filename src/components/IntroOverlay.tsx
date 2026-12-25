import { useEffect, useRef, useState } from 'react'
import { profile } from '@/data/profile'

/**
 * IntroOverlay - "probe, map, build, automate".
 *
 * One graph, refined four times. The same five spots hold a dot, then a
 * flowchart box, then an n8n node, then a node that has run:
 *
 *   Probe     0.00-0.43  a sweep crosses the viewport. Where it passes a spot
 *                        that will hold a step, a ping is detected (a dot, or a
 *                        diamond for the decision)
 *   Map       0.42-0.99  each detection becomes a flowchart shape; connectors
 *                        draw between them
 *   Build     0.99-1.55  the shapes become n8n-style nodes, connectors curve
 *   Automate  1.55-2.58  a green run goes node to node; the branch that was
 *                        not taken dims. Then a half-second hold, all lit
 *   Handoff   2.58-3.58  the graph dissolves, the headline rises word by word,
 *                        then FLIES onto the real `.home__title` rect at
 *                        scale 1, and the page assembles around it
 *
 * Plays once per visit (sessionStorage), never for reduced motion, never off
 * the home route. There is deliberately no skip control: at ~3.5s nobody would
 * find it in time.
 *
 * The overlay paints no backdrop apart from the probe's dot grid. `html.is-intro`
 * (set at module load, before React's first paint) hides the page instead, so
 * the theme's own ground stays underneath: cream by default, dark if the visitor
 * opted in. Every colour is a site token (see boot.css).
 *
 * Phones and narrow windows get a top-down flow, wide screens a left-to-right
 * one; the SVG's viewBox is fitted to the real extents, so it is centred by
 * construction in both.
 *
 * Everything is a pure function of elapsed time, driven by one rAF loop, and
 * only transform / opacity / stroke-dashoffset change.
 */

const T = {
  sweep: 434, //     the sweep crosses the viewport
  map: 420, //       flowchart shapes begin
  build: 990, //     shapes become nodes
  auto: 1550, //     the green run
  words: 2580, //    0.5s after the run starts finishing, with every node lit: the headline rises
  flyStart: 3030,
  flyEnd: 3580,
  pageStart: 3330, // the rest of the page is handed back here
}

// Stagger tables, in ms from the start of their beat. Index = node (or edge).
const FC_IN = [0, 112, 223, 347, 347] //       map: shape appears
const FC_OUT = [0, 25, 50, 74, 74] //          build: shape steps aside for the node
const FC_EDGE = [62, 174, 285, 285] //         map: connector draws
const ND_IN = [12, 43, 74, 105, 105] //        build: node appears
const ND_EDGE = [155, 205, 254, 254] //        build: curved connector draws
const RUN_NODE = [0, 112, 223, 353, 279] //    automate: node runs
const RUN_EDGE = [37, 149, 260] //             automate: green connector
const RUN_DUR = [74, 74, 93]

const SEEN_KEY = 'intro-seen'

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const easeOutBack = (x: number) => {
  const c = 1.70158
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
}
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const lerp = (a: number, b: number, x: number) => a + (b - a) * x

// CSS-style cubic-bezier, solved by bisection. The sweep uses one so that the
// pings can be timed to the exact moment its leading edge crosses each node.
const cubicBezier = (x1: number, y1: number, x2: number, y2: number) => {
  const at = (s: number, p1: number, p2: number) =>
    3 * (1 - s) * (1 - s) * s * p1 + 3 * (1 - s) * s * s * p2 + s * s * s
  return (x: number) => {
    let lo = 0
    let hi = 1
    for (let n = 0; n < 32; n++) {
      const m = (lo + hi) / 2
      if (at(m, x1, x2) < x) lo = m
      else hi = m
    }
    return at((lo + hi) / 2, y1, y2)
  }
}
const sweepEase = cubicBezier(0.45, 0, 0.25, 1)
// Inverse: the time fraction at which the sweep has covered fraction p of the width.
const sweepTimeAt = (p: number) => {
  let lo = 0
  let hi = 1
  for (let n = 0; n < 32; n++) {
    const m = (lo + hi) / 2
    if (sweepEase(m) < p) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

const NS = 'http://www.w3.org/2000/svg'
const svgEl = <K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
) => {
  const n = document.createElementNS(NS, name)
  for (const k in attrs) n.setAttribute(k, String(attrs[k]))
  parent?.appendChild(n)
  return n
}

// Rounded rectangle with a radius per corner (top-left, top-right, bottom-right, bottom-left).
const rr = (x: number, y: number, w: number, h: number, tl: number, tr: number, br: number, bl: number) =>
  `M${x + tl},${y}H${x + w - tr}A${tr},${tr} 0 0 1 ${x + w},${y + tr}V${y + h - br}A${br},${br} 0 0 1 ${x + w - br},${y + h}H${x + bl}A${bl},${bl} 0 0 1 ${x},${y + h - bl}V${y + tl}A${tl},${tl} 0 0 1 ${x + tl},${y}Z`

const IA = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
const ICONS = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
  db: `<g ${IA}><ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V5.5M4 12v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V12"/></g>`,
  if: `<g ${IA}><circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 7.5v9M18 11.5c0 3.5-3 4.5-6 4.5H8.5"/></g>`,
  send: `<g ${IA}><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></g>`,
  file: `<g ${IA}><path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7"/></g>`,
} as const

type Def = {
  label: string
  fc: string
  shape: 'stad' | 'rect' | 'dia'
  icon: keyof typeof ICONS
  trigger?: boolean
  skip?: boolean
}
const DEFS: Def[] = [
  { label: 'Schedule', fc: 'Start', shape: 'stad', icon: 'bolt', trigger: true },
  { label: 'Get data', fc: 'Get data', shape: 'rect', icon: 'db' },
  { label: 'Check', fc: 'OK?', shape: 'dia', icon: 'if' },
  { label: 'Send report', fc: 'Send', shape: 'rect', icon: 'send' },
  { label: 'Log issue', fc: 'Log', shape: 'rect', icon: 'file', skip: true },
]
const EDGES: [number, number, ('t' | 'f')?][] = [[0, 1], [1, 2], [2, 3, 't'], [2, 4, 'f']]
const PHASES = ['Probe', 'Map', 'Build', 'Automate'] as const

// Phones and narrow windows: a top-down staircase with bigger nodes.
// Everything else: one wide row.
const layout = () => {
  const portrait = window.innerWidth < 760 || window.innerHeight > window.innerWidth * 0.95
  return portrait
    ? {
        portrait,
        u: 68,
        fwK: 0.72,
        nodes: [{ x: 180, y: 50 }, { x: 180, y: 170 }, { x: 180, y: 290 }, { x: 90, y: 430 }, { x: 270, y: 430 }],
      }
    : {
        portrait,
        u: 64,
        fwK: 0.72,
        nodes: [{ x: 100, y: 200 }, { x: 270, y: 200 }, { x: 440, y: 200 }, { x: 650, y: 110 }, { x: 650, y: 290 }],
      }
}

const WORDS = `${profile.displayName.line1} ${profile.displayName.line2}`.split(' ')

const seenAlready = () => {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

const shouldRun =
  typeof window !== 'undefined' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  window.location.pathname === '/' &&
  !seenAlready()

// Two classes, because the page and the headline are handed back at different
// moments: `is-intro` holds the whole page, `is-intro-head` holds only the real
// headline, which must stay hidden until the flying clone has landed on it.
if (shouldRun) {
  document.documentElement.classList.add('is-intro', 'is-intro-head')
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* private mode: the intro just plays again next load */
  }
}

// `shouldRun` is decided once, when the page loads. The overlay itself can
// mount more than once in a visit (the Quick view sits outside the shell, so
// going Home, then Quick view, then back into the shell remounts it), and
// without this it would replay every time. Set once the intro has finished.
let played = false

const release = () => document.documentElement.classList.remove('is-intro')
const releaseHead = () => document.documentElement.classList.remove('is-intro-head')

export default function IntroOverlay() {
  const [gone, setGone] = useState(!shouldRun || played)
  const stageRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const sweepRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const stepsRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!shouldRun || played) {
      release()
      releaseHead()
      return
    }

    // Re-assert here, not just at module load: StrictMode mounts, unmounts and
    // remounts in dev, and the first unmount's cleanup releases the class.
    document.documentElement.classList.add('is-intro', 'is-intro-head')

    const stage = stageRef.current
    const grid = gridRef.current
    const sweep = sweepRef.current
    const svg = svgRef.current
    const stepsWrap = stepsRef.current
    const title = titleRef.current
    if (!stage || !grid || !sweep || !svg || !stepsWrap || !title) {
      release()
      releaseHead()
      setGone(true)
      return
    }

    let cancelled = false
    let raf = 0

    const run = async () => {
      if (document.fonts?.ready) await document.fonts.ready
      if (cancelled) return

      /* ---------------- headline: same machinery as before ---------------- */
      const target = document.querySelector<HTMLElement>('.home__title')
      const tr = target?.getBoundingClientRect()
      const width = tr?.width ?? Math.min(760, window.innerWidth * 0.86)
      title.style.width = `${width}px`
      title.style.transform = 'none'
      const wordEls = Array.from(title.querySelectorAll<HTMLElement>('.boot__word'))
      const wordIn = wordEls.map((w) => w.querySelector<HTMLElement>('.boot__word-in'))

      // Flex swallows the literal spaces, so the column gap is one measured
      // space and the row is allowed to wrap (see boot.css).
      const probe = document.createElement('span')
      probe.className = 'boot__word'
      probe.textContent = ' '
      title.append(probe)
      const space = probe.getBoundingClientRect().width
      probe.remove()
      const inked = wordEls.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0)
      const fits = inked + (wordEls.length - 1) * space <= width + 0.5
      title.style.columnGap = `${fits ? Math.max(0, (width - inked) / (wordEls.length - 1)) : space}px`

      const height = tr?.height ?? title.offsetHeight
      const s0 = Math.min(1.3, (window.innerWidth * 0.88) / width)
      const sx = (window.innerWidth - width * s0) / 2
      const sy = (window.innerHeight - height * s0) / 2 - 10
      title.style.opacity = '1'

      /* ---------------- the graph ---------------- */
      const L = layout()
      const { u, nodes, portrait, fwK } = L
      const V = portrait // top-down flow: ports top and bottom
      const fw = u * fwK
      const fh = u * 0.36
      const dh = u * 0.56
      const h = u / 2
      const rad = u * 0.19
      const labelDy = h + (portrait ? 15 : 20)
      const hh = (i: number) => (i === 2 ? dh : fh)

      // Fit the viewBox to the real extents so the graph is centred whatever the layout.
      let x0 = 1e9
      let x1 = -1e9
      let y0 = 1e9
      let y1 = -1e9
      nodes.forEach((P, i) => {
        x0 = Math.min(x0, P.x - fw)
        x1 = Math.max(x1, P.x + fw)
        if (V && i < 3) x1 = Math.max(x1, P.x + h + 10 + 56) // label sits to the right of the node
        y0 = Math.min(y0, P.y - Math.max(h, hh(i)))
        y1 = Math.max(y1, !V || i > 2 ? P.y + labelDy + 5 : P.y + Math.max(h, hh(i)))
      })
      const pad = portrait ? 16 : 28
      svg.replaceChildren()
      svg.setAttribute('viewBox', `${x0 - pad} ${y0 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}`)

      const gE = svgEl('g', {}, svg)
      const gN = svgEl('g', {}, svg)
      const gP = svgEl('g', {}, svg)
      const ups: ((t: number) => void)[] = []
      const tri = (x: number, y: number) =>
        V ? `${x},${y} ${x - 4.5},${y - 7} ${x + 4.5},${y - 7}` : `${x},${y} ${x - 7},${y - 4.5} ${x - 7},${y + 4.5}`
      const drawn = { 'stroke-dasharray': '1 2', pathLength: 1 }

      EDGES.forEach(([a, b, br], j) => {
        const A = nodes[a]
        const B = nodes[b]
        let dFc: string
        let tipF: [number, number]
        let dNd: string
        let tipN: [number, number]
        if (V) {
          const yb = A.y + hh(a)
          const yt = B.y - hh(b) - 1
          const mid = (yb + yt) / 2
          dFc = A.x === B.x ? `M${A.x} ${yb}V${yt}` : `M${A.x} ${yb}V${mid}H${B.x}V${yt}`
          tipF = [B.x, yt]
          const ax = A.x + (a === 2 ? (br === 't' ? -u * 0.2 : u * 0.2) : 0)
          const ay = A.y + h
          const bx = B.x
          const by = B.y - h - 7
          const dy = Math.max(16, (by - ay) * 0.5)
          dNd = `M${ax} ${ay}C${ax} ${ay + dy} ${bx} ${by - dy} ${bx} ${by}`
          tipN = [bx, by]
        } else {
          const ex1 = A.x + fw
          const ex2 = B.x - fw - 1
          const mid = (ex1 + ex2) / 2
          dFc = A.y === B.y ? `M${ex1} ${A.y}H${ex2}` : `M${ex1} ${A.y}H${mid}V${B.y}H${ex2}`
          tipF = [ex2, B.y]
          const oy = a === 2 ? (br === 't' ? -u * 0.16 : u * 0.16) : 0
          const ax = A.x + h
          const ay = A.y + oy
          const bx = B.x - h - 7
          const by = B.y
          const dx = Math.max(16, (bx - ax) * 0.5)
          dNd = `M${ax} ${ay}C${ax + dx} ${ay} ${bx - dx} ${by} ${bx} ${by}`
          tipN = [bx, by]
        }
        const efc = svgEl('path', { class: 'bg-efc', d: dFc, ...drawn }, gE)
        const afc = svgEl('polygon', { class: 'bg-afc', points: tri(...tipF) }, gE)
        const end = svgEl('path', { class: 'bg-end', d: dNd, ...drawn }, gE)
        const and = svgEl('polygon', { class: 'bg-and', points: tri(...tipN) }, gE)
        const erun = j < 3 ? svgEl('path', { class: 'bg-erun', d: dNd, ...drawn }, gE) : null

        ups.push((t) => {
          // map: the flowchart connector draws, then steps aside for the curved one
          const s = T.map + FC_EDGE[j]
          efc.style.strokeDashoffset = String(1 - seg(t, s, s + 174))
          efc.style.opacity = String(1 - seg(t, T.build, T.build + 124))
          afc.style.opacity = String(seg(t, s + 161, s + 235) * (1 - seg(t, T.build, T.build + 74)))
          // build: the n8n connector draws in
          const d = T.build + ND_EDGE[j]
          end.style.strokeDashoffset = String(1 - easeOut(seg(t, d, d + 186)))
          and.style.opacity = String(seg(t, d + 174, d + 248))
          // automate: the green run
          if (erun) {
            const r = T.auto + RUN_EDGE[j]
            erun.style.strokeDashoffset = String(1 - seg(t, r, r + RUN_DUR[j]))
          }
        })
      })

      const PING = 5.5
      const pingPos: { x: number; i: number; start: number }[] = []
      nodes.forEach((P, i) => {
        const D = DEFS[i]
        const dia = D.shape === 'dia'

        /* probe: a ping where the sweep will cross */
        const pg = svgEl('g', { transform: `translate(${P.x} ${P.y})` }, gP)
        const mk = (cls: string, s: number) =>
          dia
            ? svgEl('polygon', { class: cls, points: `0,${-s} ${s},0 0,${s} ${-s},0` }, pg)
            : svgEl('circle', { class: cls, r: s }, pg)
        const ring = mk('bg-pring', PING * 1.5)
        const dot = mk('bg-pdot', PING)
        const hit = { x: 0, i, start: 0 }
        pingPos.push(hit)
        ups.push((t) => {
          const ps = hit.start
          const qi = easeOut(seg(t, ps, ps + 136))
          const qo = easeOut(seg(t, T.map + FC_IN[i], T.map + FC_IN[i] + 124))
          dot.style.opacity = String(qi * (1 - qo))
          dot.style.transform = `scale(${lerp(0.3, 1, qi) * lerp(1, 0.6, qo)})`
          const qr = easeOut(seg(t, ps, ps + 310))
          ring.style.opacity = String(t < ps ? 0 : 0.75 * (1 - qr))
          ring.style.transform = `scale(${lerp(0.7, 3.4, qr)})`
        })

        /* map: flowchart shape */
        const g = svgEl('g', { transform: `translate(${P.x} ${P.y})` }, gN)
        const fc = svgEl('g', { class: 'bg-fc' }, g)
        if (dia) svgEl('polygon', { points: `0,${-dh} ${fw},0 0,${dh} ${-fw},0` }, fc)
        else svgEl('rect', { x: -fw, y: -fh, width: fw * 2, height: fh * 2, rx: D.shape === 'stad' ? fh : 4 }, fc)
        const ft = svgEl('text', { class: 'bg-fct', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': portrait ? 10.5 : 11.5 }, fc)
        ft.textContent = D.fc
        ups.push((t) => {
          const a = T.map + FC_IN[i]
          const sc = lerp(0.88, 1, easeOut(seg(t, a, a + 186)))
          const o = easeOut(seg(t, T.build + FC_OUT[i], T.build + FC_OUT[i] + 136))
          fc.style.opacity = String(easeOut(seg(t, a, a + 155)) * (1 - o))
          fc.style.transform = `scale(${lerp(sc, 0.9, o)})`
        })

        /* build: n8n node */
        const nd = svgEl('g', {}, g)
        const path = rr(-h, -h, u, u, D.trigger ? h : rad, D.trigger && V ? h : rad, rad, D.trigger && !V ? h : rad)
        const halo = D.skip ? null : svgEl('path', { class: 'bg-halo', d: path }, nd)
        svgEl('path', { class: 'bg-body', d: path }, nd)
        const ic = svgEl('g', { class: 'bg-ic', transform: `scale(${(u * 0.42) / 24}) translate(-12 -12)` }, nd)
        ic.innerHTML = ICONS[D.icon]
        const nring = D.skip ? null : svgEl('path', { class: 'bg-ring', d: path }, nd)
        if (!D.trigger) svgEl('circle', { class: 'bg-port', cx: V ? 0 : -h, cy: V ? -h : 0, r: 4 }, nd)
        if (i === 2) {
          const o = V ? u * 0.2 : u * 0.16
          ;[-o, o].forEach((s) => svgEl('circle', { class: 'bg-port', cx: V ? s : h, cy: V ? h : s, r: 3.5 }, nd))
        } else {
          svgEl('circle', { class: 'bg-port', cx: V ? 0 : h, cy: V ? h : 0, r: 4 }, nd)
        }
        const side = V && i < 3 // phone: the first three labels sit beside the node
        const nt = svgEl(
          'text',
          side
            ? { class: 'bg-ndt', 'text-anchor': 'start', 'dominant-baseline': 'central', x: h + 10, y: 0, 'font-size': 12 }
            : { class: 'bg-ndt', 'text-anchor': 'middle', y: labelDy, 'font-size': portrait ? 12 : 12.5 },
          nd,
        )
        nt.textContent = D.label
        const chk = D.skip ? null : svgEl('g', { class: 'bg-chk' }, svgEl('g', { transform: `translate(${h - 3} ${-h + 3})` }, nd))
        if (chk) {
          svgEl('circle', { class: 'bg-chkc', r: portrait ? 7 : 8.5 }, chk)
          svgEl('path', { class: 'bg-chkp', d: 'M-3.4 .2-1 2.7 3.6-2.5' }, chk)
        }
        ups.push((t) => {
          const a = T.build + ND_IN[i]
          const run = T.auto + RUN_NODE[i]
          let op = easeOut(seg(t, a, a + 174))
          if (D.skip) op *= lerp(1, 0.45, seg(t, run, run + 186)) // the branch not taken dims
          nd.style.opacity = String(op)
          nd.style.transform = `scale(${lerp(0.85, 1, easeOut(seg(t, a, a + 198)))})`
          if (nring && halo && chk) {
            nring.style.opacity = String(seg(t, run, run + 87))
            const q = easeOut(seg(t, run, run + 310))
            halo.style.opacity = String(t < run ? 0 : 0.4 * (1 - q))
            halo.style.transform = `scale(${lerp(1, 1.35, q)})`
            chk.style.opacity = String(seg(t, run + 37, run + 124))
            chk.style.transform = `scale(${lerp(0.4, 1, easeOutBack(seg(t, run + 37, run + 173)))})`
          }
        })
      })

      // Time each ping to the moment the sweep's leading edge crosses its node.
      const ctm = svg.getScreenCTM()
      const W = window.innerWidth
      nodes.forEach((P, i) => {
        const px = ctm ? ctm.a * P.x + ctm.e : W / 2
        pingPos[i].x = px
        pingPos[i].start = Math.max(0, sweepTimeAt(clamp(px / W)) * T.sweep - 12)
      })

      const stepEls = Array.from(stepsWrap.querySelectorAll<HTMLElement>('.boot__step'))

      /* ---------------- render(t): a pure function of time ---------------- */
      const render = (t: number) => {
        // probe: the sweep reveals the grid as it goes
        const p = sweepEase(seg(t, 0, T.sweep))
        grid.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`
        grid.style.opacity = String(
          lerp(lerp(0.55, 0.3, seg(t, T.map, T.map + 310)), 0.16, seg(t, T.words, T.words + 310)),
        )
        sweep.style.transform = `translateX(${p * W}px)`
        sweep.style.opacity = String(1 - seg(t, T.map, T.map + 112))

        // the graph: every node, edge and ping
        for (const f of ups) f(t)

        // the graph dissolves as the headline arrives
        svg.style.opacity = String(1 - easeOut(seg(t, T.words, T.words + 217)))
        svg.style.transform = `scale(${lerp(1, 0.97, easeOut(seg(t, T.words, T.words + 310)))})`

        // the rest of the stage (grid, step labels) leaves as the headline flies
        stage.style.opacity = String(1 - seg(t, T.flyStart, T.flyStart + 300))

        // labels
        const active = t < T.map ? 0 : t < T.build ? 1 : t < T.auto ? 2 : 3
        const finished = t >= T.words
        stepEls.forEach((s, i) => {
          s.classList.toggle('on', !finished && i === active)
          s.classList.toggle('done', finished || i < active)
        })

        // headline: rises from the centre, then flies home
        wordIn.forEach((w, i) => {
          if (!w) return
          const q = easeOut(seg(t, T.words + i * 40, T.words + i * 40 + 330))
          w.style.transform = `translateY(${lerp(132, 0, q)}%)`
        })
        if (tr) {
          const f = easeInOut(seg(t, T.flyStart, T.flyEnd))
          title.style.transform = `translate(${lerp(sx, tr.left, f)}px, ${lerp(sy, tr.top, f)}px) scale(${lerp(s0, 1, f)})`
        } else {
          title.style.transform = `translate(${sx}px, ${sy}px) scale(${s0})`
          title.style.opacity = String(1 - seg(t, T.flyStart, T.flyStart + 420))
        }
      }

      render(0)
      let pageReleased = false
      const start = performance.now()
      const frame = (now: number) => {
        if (cancelled) return
        const t = now - start
        render(Math.min(t, T.flyEnd))
        if (!pageReleased && t >= T.pageStart) {
          pageReleased = true
          release()
        }
        if (t < T.flyEnd) {
          raf = requestAnimationFrame(frame)
        } else {
          played = true
          release()
          releaseHead()
          setGone(true)
        }
      }
      raf = requestAnimationFrame(frame)
    }

    void run()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      release()
      releaseHead()
    }
  }, [])

  if (gone) return null

  return (
    <div className="boot" aria-hidden="true" role="presentation">
      <div className="boot__stage" ref={stageRef}>
        <div className="boot__grid" ref={gridRef} />
        <div className="boot__sweep" ref={sweepRef} />
        <svg className="boot__graph" ref={svgRef} />
        <div className="boot__steps" ref={stepsRef}>
          {PHASES.map((p, i) => (
            <span className="boot__step" data-s={i + 1} key={p}>
              <i>{`0${i + 1}`}</i>
              {p}
            </span>
          ))}
        </div>
      </div>

      <div className="boot__title" ref={titleRef}>
        {WORDS.map((word, i) => (
          <span className="boot__word" key={`${word}-${i}`}>
            <span className="boot__word-in">{word}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

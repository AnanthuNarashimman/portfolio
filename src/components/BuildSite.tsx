import { useEffect, useRef } from 'react'

/*
 * Pixel-art construction site: a tracked excavator digs code out of a pile and raises the next
 * level's number, one row per load, then celebrates and starts over. Drawn on a low-res canvas
 * and scaled up with image-rendering: pixelated. Runs only while on screen; reduced motion gets
 * a single still.
 */

const ROWS = 56
const SKY = 10 // headroom above y = 0 for the raised arm
const GROUND = 39 // first ground row
const SITE = 98 // columns the whole scene needs
const FPS = 14

const YELLOW = '#ffcd11'
const SHADE = '#d99a06'
const BLACK = '#17120f'
const STEEL = '#8d8782'
const LIGHT = '#ffe679'
const DARK = '#3a302b'
const CYAN = '#6fe3f5'
const CREAM = '#fffbe6'

// What it digs up: 3×5 code glyphs, one 3-bit number per row
const CODE = [
  [3, 2, 6, 2, 3], // {
  [6, 2, 3, 2, 6], // }
  [1, 2, 4, 2, 1], // <
  [4, 2, 1, 2, 4], // >
  [1, 1, 2, 4, 4], // /
  [7, 5, 5, 5, 7], // 0
  [2, 6, 2, 2, 7], // 1
]

const LOAD = 2.8 // seconds per scoop
const DIGITS = ['###.#.#', '#.#.#.#', '#.#.###', '#.#...#', '###...#'] // "04"
const CELL = 4
const BUILD = LOAD * DIGITS.length
const PARTY = 3.4
const CLEAR = 1
const LOOP = BUILD + PARTY + CLEAR
const STILL = LOAD * 3 + LOAD * 0.5 // frame shown for reduced motion

type Pt = [number, number]
type Pose = { t: number; at: Pt; curl: number }

const PIVOT: Pt = [27, 24]
const BOOM = 30
const STICK = 22
const PILE_X = 46
const DIGITS_X = 61

// One scoop: bucket pin position and curl (radians) over the load, 0..1
const POSES: Pose[] = [
  { t: 0, at: [49, 22], curl: -0.5 },
  { t: 0.16, at: [50, 31], curl: -0.4 },
  { t: 0.3, at: [44, 31], curl: 0.9 },
  { t: 0.55, at: [70, 9], curl: 0.35 },
  { t: 0.62, at: [74, 9], curl: 0.3 },
  { t: 0.72, at: [74, 8], curl: -0.9 },
  { t: 0.8, at: [73, 8], curl: -0.9 },
  { t: 0.91, at: [54, 9], curl: -0.6 }, // clear of the blocks before coming down
  { t: 1, at: [49, 22], curl: -0.5 },
]
const DUMP = 0.68
const LANDED = 0.82
const ROLL = 4 // the machine creeps this far forward to dump, then backs up
const REST: Pt = [POSES[0].at[0], POSES[0].at[1]]

const ease = (k: number) => k * k * (3 - 2 * k)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const rand = (i: number, k: number) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1

function pose(k: number) {
  const i = Math.max(1, POSES.findIndex((p) => p.t >= k))
  const [a, b] = [POSES[i - 1], POSES[i]]
  const e = ease((k - a.t) / (b.t - a.t))
  return { x: mix(a.at[0], b.at[0], e), y: mix(a.at[1], b.at[1], e), curl: mix(a.curl, b.curl, e) }
}

function draw(ctx: CanvasRenderingContext2D, cols: number, time: number) {
  const ox = Math.max(1, Math.floor((cols - SITE) / 2))
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x) + ox, Math.round(y), w, h)
  }
  const glyph = (n: number, x: number, y: number, c: string) =>
    CODE[n % CODE.length].forEach((bits, r) => {
      for (let b = 0; b < 3; b++) if (bits & (4 >> b)) rect(Math.round(x) + b, Math.round(y) + r, 1, 1, c)
    })
  // Hard-edged thick line: stamps squares, so nothing is anti-aliased
  const line = ([x0, y0]: Pt, [x1, y1]: Pt, w: number, c: string) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5)
    for (let i = 0; i <= n; i++) rect(mix(x0, x1, i / n) - w / 2, mix(y0, y1, i / n) - w / 2, w, w, c)
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, cols, ROWS)
  ctx.translate(0, SKY)

  const building = time < BUILD
  const load = Math.floor(time / LOAD)
  const k = building ? (time % LOAD) / LOAD : 0
  const party = !building && time < BUILD + PARTY
  const clearing = Math.max(0, (time - BUILD - PARTY) / CLEAR)
  const tick = Math.floor(time * 6)

  // Ground
  rect(-ox, GROUND, cols, ROWS - SKY - GROUND, '#4a2415')
  rect(-ox, GROUND, cols, 1, '#7a4122')
  for (let i = 0; i < cols / 3; i++) rect(rand(i, 1) * cols - ox, GROUND + 2 + rand(i, 2) * 4, rand(i, 3) > 0.6 ? 2 : 1, 1, i % 3 ? '#35170d' : '#6b3820')

  // Traffic cones at both ends of the site
  for (const cx of [-9, SITE + 2]) {
    rect(cx + 2, GROUND - 6, 1, 1, '#e8541f')
    rect(cx + 1, GROUND - 5, 3, 2, '#e8541f')
    rect(cx + 1, GROUND - 4, 3, 1, '#fff7ef')
    rect(cx, GROUND - 2, 5, 1, '#e8541f')
    rect(cx - 1, GROUND - 1, 7, 1, BLACK)
  }

  // Dirt pile with gold in it; a little lower after every load
  const used = building ? load + (k > 0.3 ? 1 : 0) : DIGITS.length * (1 - clearing)
  const tall = 10 - used
  for (let y = 0; y < tall; y++) {
    const half = Math.round((1 - y / tall) * 8) + 1
    for (let x = -half; x < half; x++) {
      const r = rand(x + 40, y + 3)
      rect(PILE_X + x, GROUND - 1 - y, 1, 1, r > 0.8 ? YELLOW : r > 0.4 ? '#8a4c26' : '#6b3820')
    }
  }

  if (tall > 5) {
    glyph(load, PILE_X - 5, GROUND - 6, CREAM)
    glyph(load + 3, PILE_X + 1, GROUND - 7, CYAN)
  }

  // The number, bottom row first: a dark outline pass, then the gold blocks
  for (const outline of [true, false]) DIGITS.forEach((row, r) => {
    const fromBottom = DIGITS.length - 1 - r
    const done = !building || fromBottom < load || (fromBottom === load && k >= LANDED)
    if (!done) return
    const flash = building && fromBottom === load && k < LANDED + 0.06
    ;[...row].forEach((ch, c) => {
      if (ch !== '#' || rand(c + 7, r + 5) < clearing) return
      const x = DIGITS_X + c * CELL
      const y = GROUND - (fromBottom + 1) * CELL
      const shine = party && (c + r + tick) % 9 === 0
      if (outline) {
        rect(x - 1, y - 1, CELL + 2, Math.min(CELL + 2, GROUND - y + 1), BLACK)
        return
      }
      rect(x, y, CELL, CELL, SHADE)
      rect(x, y, CELL - 1, CELL - 1, flash || shine ? '#fffbe6' : YELLOW)
    })
  })

  // Code falling out of the bucket onto the current row
  if (building && k > DUMP && k < LANDED) {
    const f = (k - DUMP) / (LANDED - DUMP)
    const floor = GROUND - (load + 1) * CELL - 3
    for (let i = 0; i < 8; i++) {
      const y = mix(13, floor, Math.min(1, f * f + rand(i, 8) * 0.3))
      glyph(i + load, 73 + (i - 3.5) * 3.8 * Math.min(1, f * 1.4), y, [YELLOW, CREAM, CYAN][i % 3])
    }
  }

  // --- Excavator ---
  const bob = tick % 2 // engine idle: the house shakes by a pixel
  const after = time - BUILD
  const raise = ease(Math.min(1, after / 0.6)) * (1 - ease(clearing)) // up for the wave, down before the loop restarts
  const wave = Math.sin(time * 7) * raise
  const arm = building ? pose(k) : { x: mix(REST[0], 71, raise), y: mix(REST[1], 7, Math.min(1, raise * 2.5)) + wave * 2, curl: mix(-0.5, 0.2, raise) + wave * 0.5 }
  const forward = building ? ease(Math.max(0, Math.min(1, (k - 0.3) / 0.25))) * (1 - ease(Math.max(0, (k - 0.8) / 0.2))) : raise
  const m = Math.round(forward * ROLL) // machine offset
  const part = (x: number, y: number, w: number, h: number, c: string) => rect(x + m, y, w, h, c)

  // Exhaust
  for (let i = 0; i < 3; i++) {
    const a = (time * 0.9 + i / 3) % 1
    part(7 - a * 6, 10 - a * 11, a > 0.5 ? 3 : 2, a > 0.5 ? 3 : 2, `rgba(120,105,98,${(1 - a) * 0.7})`)
  }

  // Tracks: sloped ends, big sprockets, treads that move with the machine
  part(2, GROUND - 9, 30, 9, BLACK)
  part(0, GROUND - 7, 34, 5, BLACK)
  part(1, GROUND - 8, 32, 7, BLACK)
  part(8, GROUND - 7, 18, 5, DARK)
  part(9, GROUND - 7, 16, 1, SHADE)
  for (const x of [2, 26]) {
    part(x + 1, GROUND - 8, 4, 6, STEEL)
    part(x, GROUND - 7, 6, 4, STEEL)
    part(x + 1, GROUND - 7, 4, 4, DARK)
    part(x + 2, GROUND - 6, 2, 2, YELLOW)
  }
  for (let i = 0; i < 4; i++) part(10 + i * 4, GROUND - 4, 2, 2, STEEL)
  for (let x = 2; x < 32; x++) {
    if ((((x - m) % 4) + 4) % 4 < 2) part(x, GROUND - 1, 1, 1, STEEL)
    if ((((x + m) % 4) + 4) % 4 < 2) part(x, GROUND - 9, 1, 1, STEEL)
  }
  part(10, GROUND - 11, 14, 2, DARK)
  part(12, GROUND - 11, 10, 1, STEEL)

  // House: striped counterweight, sloped engine cover, light strip
  const h = 15 + bob
  part(6, h - 4, 3, 6, BLACK)
  part(7, h - 4, 1, 4, STEEL)
  part(-2, h + 3, 6, 10, BLACK)
  part(-1, h + 2, 5, 12, BLACK)
  for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) if ((x + y) % 4 < 2) part(x - 1, h + 4 + y, 1, 1, YELLOW)
  part(3, h, 26, 14, BLACK)
  part(4, h + 1, 24, 12, YELLOW)
  part(3, h, 3, 1, BLACK)
  part(4, h + 1, 13, 1, LIGHT)
  part(4, h + 11, 24, 2, SHADE)
  for (let i = 0; i < 4; i++) part(6 + i * 2, h + 3, 1, 4, BLACK)
  part(4, h + 8, 14, 2, BLACK)
  for (let i = 0; i < 6; i++) part(5 + i * 2, h + 8 + (i % 2), 1, 1, i === tick % 6 ? CREAM : CYAN)

  // Cab: wraparound glass with a slanted front
  for (let y = 0; y < 21; y++) {
    const front = 26 + Math.min(4, Math.floor(y / 3))
    part(15, h - 9 + y, front - 15, 1, BLACK)
    if (y > 1 && y < 20) part(16, h - 9 + y, front - 17, 1, y < 13 ? '#1f4152' : YELLOW)
  }
  part(16, h + 10, 11, 1, SHADE)
  part(17, h + 5, 3, 1, BLACK)
  for (let i = 0; i < 4; i++) part(25 - i, h - 7 + i, 1, 2, '#a9e6f2') // glint

  // Roof: light bar and beacon
  part(14, h - 11, 14, 2, BLACK)
  part(15, h - 11, 9, 1, YELLOW)
  part(25, h - 11, 3, 2, CREAM)
  part(17, h - 13, 3, 2, tick % 4 < 2 ? '#ff7a1a' : '#8a3a0c')
  if (tick % 4 < 2) {
    part(15, h - 13, 1, 1, '#ff7a1a')
    part(21, h - 13, 1, 1, '#ff7a1a')
    part(18, h - 15, 1, 1, '#ff7a1a')
  }

  // Arm: two-link reach to the bucket pin, elbow up
  const [px, py] = [PIVOT[0] + m, PIVOT[1] + bob]
  const dx = arm.x - px
  const dy = arm.y - py
  const d = Math.min(BOOM + STICK - 0.5, Math.hypot(dx, dy))
  const lift = Math.atan2(dy, dx) - Math.acos((BOOM * BOOM + d * d - STICK * STICK) / (2 * BOOM * d))
  const elbow: Pt = [px + Math.cos(lift) * BOOM, py + Math.sin(lift) * BOOM]
  // Gooseneck bend in the middle of the boom
  const bend: Pt = [px + Math.cos(lift) * 15 + Math.sin(lift) * 5, py + Math.sin(lift) * 15 - Math.cos(lift) * 5]
  const pin: Pt = [arm.x, arm.y]
  const along = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)]

  // Bucket: a toothed scoop hanging from the pin, rotated by its curl, open side toward the machine
  const cos = Math.cos(arm.curl)
  const sin = Math.sin(arm.curl)
  const full = building && k > 0.28 && k < DUMP
  for (let y = -12; y <= 12; y++) {
    for (let x = -12; x <= 12; x++) {
      const u = x * cos + y * sin // across the bucket
      const v = -x * sin + y * cos // down from the pin
      const tooth = u < -5 && u > -8.5 && v > 6 && v < 8.5
      const inside = v >= 0 && v <= 9 && u <= 4 && u >= -6.5 && Math.hypot(u + 1, v - 2.5) <= 7
      if (tooth) rect(pin[0] + x, pin[1] + y, 1, 1, STEEL)
      if (!inside) continue
      const shell = u > 2 || v > 7 || v < 1.2
      const inner = full ? (rand(x + 20, y + 20) > 0.6 ? CYAN : rand(x + 9, y + 31) > 0.4 ? YELLOW : CREAM) : DARK
      rect(pin[0] + x, pin[1] + y, 1, 1, shell ? (u > 1 && u < 2.8 ? STEEL : BLACK) : inner)
    }
  }

  // Boom cylinder, then boom and stick: outline, body, lit top edge
  line([px + 2, py + 4], [bend[0] + 1, bend[1] + 3], 3, BLACK)
  line([px + 2, py + 4], [bend[0] + 1, bend[1] + 3], 1, STEEL)
  for (const [w, c] of [[7, BLACK], [5, YELLOW]] as const) {
    line(elbow, pin, w - 2, c)
    line([px, py], bend, w, c)
    line(bend, elbow, w - 1, c)
  }
  line(along([px, py], bend, 0.35), [bend[0], bend[1] - 1.5], 1, LIGHT)
  line([bend[0], bend[1] - 1.5], [elbow[0] - 2, elbow[1] - 1], 1, LIGHT)
  // Stick cylinder: black barrel, polished rod
  line([bend[0] + 3, bend[1] - 3], along([bend[0] + 3, bend[1] - 3], [elbow[0], elbow[1] - 3], 0.6), 2, BLACK)
  line(along([bend[0] + 3, bend[1] - 3], [elbow[0], elbow[1] - 3], 0.6), [elbow[0], elbow[1] - 3], 1, CREAM)
  for (const [x, y] of [elbow, pin, [px, py]] as Pt[]) {
    rect(x - 1.5, y - 1.5, 3, 3, BLACK)
    rect(x - 0.5, y - 0.5, 1, 1, STEEL)
  }

  // Code drifting up once the number is finished
  if (party) {
    for (let i = 0; i < 6; i++) {
      const a = (time * 0.6 + rand(i, 4)) % 1
      glyph(i + 2, DIGITS_X - 2 + i * 5.5, GROUND - 26 - a * 18, [YELLOW, CREAM, CYAN][i % 3])
    }
  }
}

export default function BuildSite({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let time = reduced ? STILL : 0
    let timer = 0

    const paint = () => draw(ctx, canvas.width, time)
    // Whole canvas pixels stay square: columns follow the element's shape
    const resize = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = canvas
      if (!clientHeight) return
      canvas.height = ROWS
      canvas.width = Math.round((clientWidth / clientHeight) * ROWS)
      paint()
    })
    resize.observe(canvas)

    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer)
      if (!e.isIntersecting || reduced) return
      timer = window.setInterval(() => {
        time = (time + 1 / FPS) % LOOP
        paint()
      }, 1000 / FPS)
    })
    io.observe(canvas)

    return () => {
      clearInterval(timer)
      resize.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Pixel-art yellow excavator scooping up code and building the number 04 with it"
      className={`block w-full [image-rendering:pixelated] ${className}`}
    />
  )
}

/*
 * The heatmap's "no laptop" easter egg: hovering the dashed, empty weeks reveals a
 * dead pixel laptop over them and a card with a tiny scene of me typing on a laptop that isn't there.
 * The day the new one arrived gets a gold cell and a much happier card.
 */

type Px = [x: number, y: number, w: number, h: number]
const rects = (list: Px[]) => list.map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />)
const pixels = (rows: string[]) => rows.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))

const DEAD_LAPTOP = [
  '.###########.',
  '.#.........#.',
  '.#.#.#.#.#.#.',
  '.#..#...#..#.',
  '.#.#.#.#.#.#.',
  '.#.........#.',
  '.#...###...#.',
  '.#..#...#..#.',
  '.###########.',
  '#############',
]
const SPRITE_W = DEAD_LAPTOP[0].length
const SPRITE_H = DEAD_LAPTOP.length

/** Drawn inside the heatmap's own SVG, centred on (cx, cy) */
export function DeadLaptop({ cx, cy }: { cx: number; cy: number }) {
  const s = 4
  return (
    <g transform={`translate(${Math.round(cx - (SPRITE_W * s) / 2)} ${Math.round(cy - (SPRITE_H * s) / 2)}) scale(${s})`} className="pointer-events-none">
      <rect x={1} y={0} width={SPRITE_W - 2} height={SPRITE_H - 1} className="fill-[#fffaf5] dark:fill-[#241412]" />
      <g className="now-glitch fill-accent-600 dark:fill-accent-300">{pixels(DEAD_LAPTOP)}</g>
    </g>
  )
}

const TUMBLEWEED = ['..###..', '.#.#.#.', '#.#.#.#', '##.#.##', '#.#.#.#', '.#.#.#.', '..###..']

function Scene() {
  return (
    <svg viewBox="0 0 60 32" shapeRendering="crispEdges" aria-hidden="true" className="block w-full" fill="currentColor">
      {/* Floor */}
      <rect x={0} y={31} width={60} height={1} opacity={0.35} />
      {/* Chair */}
      <g opacity={0.45}>{rects([[9, 14, 1, 10], [9, 23, 9, 1], [13, 24, 1, 6], [10, 30, 7, 1]])}</g>
      {/* Me */}
      <g>{rects([[12, 5, 6, 6], [13, 12, 5, 11], [18, 21, 5, 2], [21, 23, 2, 7], [21, 30, 4, 1]])}</g>
      <rect x={11} y={4} width={7} height={2} className="fill-accent-600" />
      <rect x={16} y={7} width={1} height={2} className="fill-ink dark:fill-accent-50" />
      {/* Arms, hammering away at nothing */}
      <g className="fill-accent-400 dark:fill-accent-600">
        <g className="now-type">{rects([[17, 14, 8, 1], [25, 15, 2, 1]])}</g>
        <g className="now-type now-type-alt">{rects([[17, 16, 9, 1], [26, 15, 2, 1]])}</g>
      </g>
      {/* Desk */}
      {rects([[24, 19, 24, 1], [26, 20, 1, 11], [45, 20, 1, 11]])}
      {/* The laptop that should be here */}
      <g className="now-ghost fill-accent-300 dark:fill-accent-700">
        {rects([[28, 17, 2, 1], [31, 17, 2, 1], [34, 17, 2, 1], [37, 17, 2, 1], [39, 14, 1, 2], [40, 11, 1, 2], [41, 8, 1, 2], [42, 5, 1, 2]])}
      </g>
      {/* ? */}
      <g className="now-ghost now-ghost-alt">{rects([[22, 2, 3, 1], [25, 3, 1, 2], [23, 5, 2, 1], [23, 6, 1, 1], [23, 8, 1, 1]])}</g>
      {/* Tumbleweed */}
      <g className="now-tumble fill-accent-400 dark:fill-accent-600">
        <g transform="translate(0 24)">
          <g className="now-roll">{pixels(TUMBLEWEED)}</g>
        </g>
      </g>
    </svg>
  )
}

export function NoLaptopCard({ range, days }: { range: string; days: number }) {
  return (
    <div className="relative w-56">
      <div aria-hidden="true" className="pixel-corners absolute inset-0 translate-x-1 translate-y-1 bg-accent-600" />
      <div className="pixel-corners relative bg-ink px-3.5 py-2.5 text-accent-50 dark:bg-accent-50 dark:text-ink">
        <Scene />
        <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-accent-300 uppercase dark:text-accent-700">{range}</p>
        <p className="mt-0.5 font-display text-base leading-tight font-semibold">404: laptop not found</p>
        <p className="mt-1 text-[12px] leading-snug text-accent-300 dark:text-accent-700">{days} days of typing on an imaginary keyboard. None of it compiled.</p>
      </div>
    </div>
  )
}

const HAPPY_LAPTOP = [
  '.###########.',
  '.#.........#.',
  '.#..#...#..#.',
  '.#..#...#..#.',
  '.#.........#.',
  '.#..#...#..#.',
  '.#...###...#.',
  '.#.........#.',
  '.###########.',
  '#############',
]
const HEART = ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...']

/** The gold heatmap cell; purely visual, the heatmap's own rect underneath takes the hover */
export function NewLaptopMark({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g className="pointer-events-none">
      <rect x={x - 1} y={y - 1} width={size + 2} height={size + 2} className="now-gold fill-[#ffc93c]" />
      <rect x={x} y={y} width={size} height={size} className="fill-[#ffc93c]" />
      <g transform={`translate(${x + 1} ${y + 2})`} className="fill-accent-700">
        {pixels(HEART)}
      </g>
    </g>
  )
}

// x, y, colour, delay
const CONFETTI: [number, number, string, number][] = [
  [4, 3, 'fill-accent-300', 0],
  [9, 12, 'fill-[#ffc93c]', -0.9],
  [13, 6, 'fill-accent-600', -0.4],
  [17, 1, 'fill-[#ffc93c]', -1.3],
  [22, 3, 'fill-accent-400', -0.7],
  [31, 1, 'fill-accent-300', -1.1],
  [38, 2, 'fill-[#ffc93c]', -0.2],
  [44, 5, 'fill-accent-600', -1.4],
  [48, 11, 'fill-accent-400', -0.6],
  [54, 4, 'fill-[#ffc93c]', -1],
]

export function NewLaptopCard({ date, note }: { date: string; note?: string }) {
  return (
    <div className="relative w-56">
      <div aria-hidden="true" className="pixel-corners absolute inset-0 translate-x-1 translate-y-1 bg-[#ffc93c]" />
      <div className="pixel-corners relative bg-ink px-3.5 py-2.5 text-accent-50 dark:bg-accent-50 dark:text-ink">
        <svg viewBox="0 0 60 26" shapeRendering="crispEdges" aria-hidden="true" className="block w-full" fill="currentColor">
          <rect x={0} y={25} width={60} height={1} opacity={0.35} />
          {CONFETTI.map(([x, y, fill, delay]) => (
            <rect key={x} x={x} y={y} width={1} height={1} className={`now-confetti ${fill}`} style={{ animationDelay: `${delay}s` }} />
          ))}
          <g transform="translate(17 5) scale(2)">
            <g className="now-hop">{pixels(HAPPY_LAPTOP)}</g>
          </g>
        </svg>
        <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-accent-300 uppercase dark:text-accent-700">{date}</p>
        <p className="mt-0.5 font-display text-base leading-tight font-semibold">200: laptop found!</p>
        <p className="mt-1 text-[12px] leading-snug text-accent-300 dark:text-accent-700">New laptop day. The imaginary keyboard has been retired.{note && ` ${note}.`}</p>
      </div>
    </div>
  )
}

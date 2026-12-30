import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import flash from '../assets/fighter/flash.webp'
import valley from '../assets/fighter/valley.webp'
import volt from '../assets/fighter/volt.webp'
import './fighter-banner.css'

const px = (n: number) => ({ '--px': `${n}px` }) as CSSProperties

/*
 * What I'm building right now: a wide banner under the featured projects with a button to play Valley Fighter.
 * Uses the game's own stage and sprites; every few seconds Flash runs in and kicks Volt.
 */
export default function FighterBanner() {
  return (
    <div data-reveal className="relative mx-auto mt-16 max-w-6xl">
      <span aria-hidden="true" className="pixel-corners absolute inset-0 translate-x-2 translate-y-2 bg-accent-900/25 dark:bg-black/60" style={px(6)} />
      <div className="pixel-corners relative bg-[#f3e6cf] p-[3px]" style={px(6)}>
        <div className="vf-stage pixel-corners relative flex h-[164px] overflow-hidden bg-[#0b1526] sm:h-[232px]" style={px(6)}>
          <img src={valley} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-bottom" />
          <div className="vf-shade absolute inset-0" />

          <div className="relative z-10 flex w-[41%] shrink-0 flex-col items-start justify-center pl-5 text-white sm:pl-8">
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-[#ffd23c] uppercase sm:text-xs sm:tracking-[0.2em]">Now building</p>
            <h3 className="vf-name mt-1.5 text-[23px] leading-none uppercase sm:text-[42px]">
              Valley
              <br />
              Fighter
            </h3>
            <p className="mt-2.5 hidden text-[15px] leading-snug text-white/85 md:block">A 2D fighting game for the browser, still in the works.</p>
            <a
              href="https://vfighter.vercel.app/"
              target="_blank"
              rel="noreferrer"
              aria-label="Play it: Valley Fighter (opens in a new tab)"
              className="pixel-corners group mt-3 inline-flex items-center gap-1 bg-[#ffd23c] px-3 py-1.5 text-xs font-bold text-[#0b1526] transition-colors hover:bg-white focus-visible:bg-white focus-visible:outline-none sm:text-sm"
              style={px(3)}
            >
              Play it
              <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          <div aria-hidden="true" className="vf-ring relative min-w-0 flex-1">
            <span className="vf-vs">VS</span>
            <span className="vf-volt" style={{ '--sheet': `url(${volt})` } as CSSProperties} />
            <span className="vf-flash" style={{ '--sheet': `url(${flash})` } as CSSProperties} />
            <span className="vf-spark" />
          </div>
        </div>
      </div>
    </div>
  )
}

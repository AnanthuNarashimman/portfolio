import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import flash from '../assets/fighter/flash.webp'
import valley from '../assets/fighter/valley.webp'
import volt from '../assets/fighter/volt.webp'
import './fighter-banner.css'

/*
 * What I'm building right now: a tiny, live-looking round of Valley Fighter that links to the game.
 * Uses the game's own stage and sprites; every few seconds Flash runs in and kicks Volt.
 */
export default function FighterBanner({ className = '' }: { className?: string }) {
  return (
    <a
      href="https://vfighter.vercel.app/"
      target="_blank"
      rel="noreferrer"
      aria-label="Now building: Valley Fighter, a browser fighting game. Play it (opens in a new tab)"
      className={`group relative block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-300 ${className}`}
    >
      <span aria-hidden="true" className="pixel-corners absolute inset-0 translate-x-1 translate-y-1 bg-accent-900/60" />
      <span
        aria-hidden="true"
        className="pixel-corners relative block bg-[#f3e6cf] p-[2px] transition-[translate] duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-active:translate-x-1 group-active:translate-y-1"
      >
        <span className="vf-stage pixel-corners relative flex h-[76px] overflow-hidden" style={{ backgroundImage: `url(${valley})` }}>
          <span className="vf-title relative z-10 flex w-[118px] shrink-0 flex-col justify-center pl-3.5 text-white">
            <span className="font-mono text-[9px] font-bold tracking-[0.12em] whitespace-nowrap text-[#ffd23c] uppercase">Now building</span>
            <span className="vf-name mt-0.5 text-[15px] leading-[1.05] uppercase">
              Valley
              <br />
              Fighter
            </span>
            <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] leading-none font-bold group-hover:text-[#ffd23c]">
              Play it
              <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </span>

          <span className="vf-ring relative min-w-0 flex-1">
            <span className="vf-vs">VS</span>
            <span className="vf-volt" style={{ '--sheet': `url(${volt})` } as CSSProperties} />
            <span className="vf-flash" style={{ '--sheet': `url(${flash})` } as CSSProperties} />
            <span className="vf-spark" />
          </span>
        </span>
      </span>
    </a>
  )
}

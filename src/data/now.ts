// The "Now" section's hand-written month log. Update this once a month; everything else on the
// section (heatmap, month stats, most-pushed repo) comes live from GitHub.
export type NowKind = 'shipping' | 'work' | 'contributing' | 'building' | 'learning' | 'next' | 'joy' | 'catchup'

export type NowEntry = {
  kind: NowKind
  title: string
  text: string
  href?: string
}

export const now: { month: string; updated: string; entries: NowEntry[] } = {
  month: 'December 2026',
  updated: '2026-12-23',
  entries: [
    {
      kind: 'joy',
      title: 'Got a new laptop!',
      text: 'New machine, fresh setup, and a very happy me.',
    },
    {
      kind: 'next',
      title: 'Preparing for a corporate onboarding',
      text: 'Getting everything ready for the next chapter.',
    },
    {
      kind: 'catchup',
      title: 'Catching up with work',
      text: 'Working through the backlog, one thing at a time.',
    },
    {
      kind: 'building',
      title: 'This portfolio',
      text: 'Still improving it, pixel by pixel.',
    },
  ],
}

// The stretch without a laptop. Days in here with no contributions get the "404: laptop not found"
// easter egg on the heatmap; it scrolls off by itself once the dates are over a year old.
export const noLaptop = { from: '2026-11-03', to: '2026-12-21' }

// The day the new one arrived: a gold cell with its own card
export const newLaptop = '2026-12-22'

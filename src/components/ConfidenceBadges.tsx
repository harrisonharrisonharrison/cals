import type { Confidence, FoodItem } from '../lib/schema'

const COLOR: Record<Confidence, string> = { high: 'var(--fiber)', medium: 'var(--carbs)', low: 'var(--over)' }

interface Props {
  item: Pick<FoodItem, 'portion_confidence' | 'nutrition_confidence' | 'confidence'>
  /** Tiny dot-only version for list rows. */
  compact?: boolean
}

/** Gemini's portion and nutrition confidence, side by side. Falls back to the v1 single rating. */
export function ConfidenceBadges({ item, compact }: Props) {
  const ratings: [string, Confidence][] = []
  if (item.portion_confidence) ratings.push(['Portion', item.portion_confidence])
  if (item.nutrition_confidence) ratings.push(['Nutrition', item.nutrition_confidence])
  if (!ratings.length && item.confidence) ratings.push(['Confidence', item.confidence])
  if (!ratings.length) return null

  if (compact) {
    return (
      <span className="inline-flex shrink-0 items-center gap-2" aria-label={ratings.map(([k, v]) => `${k} confidence ${v}`).join(', ')}>
        {ratings.map(([k, v]) => (
          <span key={k} className="inline-flex items-center gap-1" title={`${k} confidence: ${v}`}>
            <span className="size-1.5 rounded-full" style={{ background: COLOR[v], boxShadow: `0 0 4px ${COLOR[v]}` }} />
            {k === 'Confidence' ? v : `${k.slice(0, 4).toLowerCase()}. ${v}`}
          </span>
        ))}
      </span>
    )
  }

  return (
    <>
      {ratings.map(([k, v]) => (
        <span key={k} className="well inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5">
          <span className="size-1.5 rounded-full" style={{ background: COLOR[v], boxShadow: `0 0 4px ${COLOR[v]}` }} />
          <span className="text-ink-3">{k}</span>
          <span className="font-semibold text-ink">{v}</span>
        </span>
      ))}
    </>
  )
}

/** One-line nudge when Gemini flagged either rating as low. */
export function confidenceHint(item: Props['item']): string | null {
  const p = item.portion_confidence === 'low'
  const n = item.nutrition_confidence === 'low'
  if (p && n) return 'Gemini was unsure of both the amount and the nutrition. Double-check the portion and numbers.'
  if (p) return "Gemini wasn't sure how much this was. Check the portion."
  if (n) return 'Nutrition values are a rough guess. Adjust the numbers if you know better.'
  return null
}

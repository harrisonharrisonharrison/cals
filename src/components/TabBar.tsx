import { AnimatePresence, motion } from 'motion/react'
import { BarChart3, Plus, Settings, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTodayCalories } from '../hooks/useTodayCalories'
import { hurtState } from '../lib/hurt'
import { press, spring } from '../styles/motion'
import { FaceHud } from './FaceHud'

export type TabId = 'today' | 'history' | 'settings'

/** Portrait geometry: 92px chrome ring, 5px bezel → 41px disc radius. */
const DISC_R = 41
const FACE_SIZE = 112
const FACE_LAYER_W = 124
const FACE_LAYER_H = 2 * DISC_R + 36 // room for the head to rise above the frame
// Union of: the disc circle, and everything above the disc's center line.
const FACE_MASK = `radial-gradient(circle ${DISC_R}px at 50% ${FACE_LAYER_H - DISC_R}px, #000 ${DISC_R - 0.5}px, transparent ${DISC_R}px), linear-gradient(#000, #000)`

const LEFT = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'history', label: 'History', icon: BarChart3 },
] as const
const RIGHT = [{ id: 'settings', label: 'Settings', icon: Settings }] as const

interface Props {
  tab: TabId
  onTab(t: TabId): void
  onLog(): void
}

/** Console-style dock: tabs, the face portrait raised in the middle, and the gel + button. */
export function TabBar({ tab, onTab, onLog }: Props) {
  const { calories, goal, ready } = useTodayCalories()
  const pct = goal ? calories / goal : 0
  const [tip, setTip] = useState(false)

  useEffect(() => {
    if (!tip) return
    const t = setTimeout(() => setTip(false), 2600)
    return () => clearTimeout(t)
  }, [tip])

  const status = hurtState(pct)
  const diff = goal - calories
  const detail = diff >= 0 ? `${diff.toLocaleString()} kcal to go` : `${(-diff).toLocaleString()} kcal over`

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 pb-safe">
      <div className="relative mx-auto mb-3 max-w-lg px-3">
        <div className="flex items-center">
          <div className="relative flex-1">
            {/* Face portrait, sitting on top of the dock */}
            <div className="absolute -top-[58px] left-1/2 z-10 -translate-x-1/2">
              <AnimatePresence>
                {tip && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }}
                    transition={spring.ui}
                    className="gel gel-ink absolute bottom-full left-1/2 mb-11 -translate-x-1/2 rounded-xl px-3.5 py-2 text-center whitespace-nowrap"
                  >
                    <div className="label-caps text-xs text-[var(--accent-top)]">{status.label}</div>
                    <div className="tnum text-xs opacity-85">{detail}</div>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.button
                {...press}
                onClick={() => setTip((t) => !t)}
                aria-label={`Status: ${status.label}, ${detail}`}
                className="relative grid size-[92px] place-items-center rounded-full p-[5px]"
                style={{
                  background: 'linear-gradient(160deg, #ffffff 0%, #b9c0cc 35%, #5d6574 60%, #e6e9ef 100%)',
                  boxShadow: '0 6px 16px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.9)',
                }}
              >
                {/* red gel disc */}
                <span
                  className="relative size-full overflow-hidden rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 50% 30%, #ff7480 0%, #e8283e 45%, #b8152a 100%)',
                    boxShadow: 'inset 0 2px 6px rgb(120 0 15 / 0.55)',
                  }}
                >
                  {/* glass dome highlight */}
                  <span className="pointer-events-none absolute inset-x-2 top-1 h-[42%] rounded-full bg-gradient-to-b from-white/45 to-white/0" />
                </span>

                {/* Face pops out of the top: visible above the disc's midline, clipped to the disc below it. */}
                <span
                  className="pointer-events-none absolute bottom-[5px] left-1/2 -translate-x-1/2"
                  style={{
                    width: FACE_LAYER_W,
                    height: FACE_LAYER_H,
                    WebkitMaskImage: FACE_MASK,
                    maskImage: FACE_MASK,
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskSize: `100% 100%, 100% ${FACE_LAYER_H - DISC_R}px`,
                    maskSize: `100% 100%, 100% ${FACE_LAYER_H - DISC_R}px`,
                  }}
                >
                  {ready && (
                    // +1.5px: the cutout's chin sits slightly left of the image center.
                    <span className="absolute bottom-[-2px] left-[calc(50%+1.5px)] -translate-x-1/2">
                      <FaceHud pct={pct} size={FACE_SIZE} />
                    </span>
                  )}
                </span>
              </motion.button>
            </div>

            <div className="panel flex items-center rounded-full p-1.5">
              {LEFT.map((t) => (
                <TabBtn key={t.id} {...t} active={tab === t.id} onTab={onTab} />
              ))}
              <div className="w-[96px] shrink-0" aria-hidden />
              {RIGHT.map((t) => (
                <TabBtn key={t.id} {...t} active={tab === t.id} onTab={onTab} />
              ))}
              <div className="flex flex-1 justify-center">
                <motion.button
                  {...press}
                  whileTap={{ scale: 0.9, rotate: 90 }}
                  onClick={onLog}
                  aria-label="Log food"
                  className="gel gel-accent grid size-[50px] place-items-center rounded-full"
                >
                  <Plus size={26} strokeWidth={2.75} />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

function TabBtn({ id, label, icon: Icon, active, onTab }: { id: TabId; label: string; icon: typeof Sun; active: boolean; onTab(t: TabId): void }) {
  return (
    <button
      onClick={() => onTab(id)}
      className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-2 text-[10px] font-semibold transition-colors ${active ? 'text-ink' : 'text-ink-3'}`}
    >
      {active && <motion.span layoutId="tab-pill" className="gel gel-neutral absolute inset-0.5 rounded-full" transition={spring.ui} />}
      <Icon size={18} className="relative" />
      <span className="relative">{label}</span>
    </button>
  )
}

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { hurtState, type HurtState } from '../lib/hurt'

const FACE = '/face-hud.png'

/*
 * Landmarks in the 0–100 viewBox of face-hud.png (trimmed, contain-fit square).
 * Face skin spans roughly x 22–78, y 42–100; hair above.
 */
const EYE_L = { x: 37, y: 57 }
const EYE_R = { x: 63, y: 57 }
const CHEEK_L = { x: 33, y: 75 }
const CHEEK_R = { x: 67, y: 75 }

interface Props {
  /** calories eaten / goal */
  pct: number
  size?: number
}

/** Image filter per state — the base layer of the effect. */
function faceFilter({ kind, level }: HurtState): string {
  if (kind === 'fueled') return 'saturate(1.12) brightness(1.04) contrast(1.02)'
  if (kind === 'hungry') {
    return [
      `saturate(${1 - level * 0.16})`,
      `brightness(${1 - level * 0.055})`,
      `contrast(${1 + level * 0.03})`,
      level >= 4 ? 'sepia(0.2)' : '',
    ].join(' ')
  }
  // stuffed: flushed, then queasy green
  return [
    `saturate(${1 + level * 0.12})`,
    level >= 2 ? `hue-rotate(${(level - 1) * 8}deg)` : '',
    `brightness(${1 - level * 0.02})`,
  ].join(' ')
}

/** Idle motion per state: breathing when healthy, droop when starving, sway when stuffed. */
function idle({ kind, level }: HurtState, reduce: boolean | null) {
  if (reduce) return { rotate: 0, y: 0, scaleX: 1, scaleY: 1 }
  if (kind === 'fueled') return { y: [0, -2, 0], scaleY: [1, 1.015, 1], rotate: 0, scaleX: 1 }
  if (kind === 'hungry') {
    const tilt = level >= 3 ? -4 - level : 0
    return { rotate: [tilt, tilt - 1.5, tilt], y: level * 0.8, scaleX: 1, scaleY: 1 - level * 0.01 }
  }
  const puff = 1 + level * 0.035
  return { rotate: level >= 3 ? [-3, 3, -3] : [0, 0.8, 0], scaleX: puff, y: 0, scaleY: 1 }
}

export function FaceHud({ pct, size = 84 }: Props) {
  const state = hurtState(pct)
  const reduce = useReducedMotion()
  const hit = useAnimationControls()
  const flash = useAnimationControls()
  const prev = useRef(state)

  // Shake + flash when the state changes. Red flash = got worse, gold = recovered.
  useEffect(() => {
    const before = prev.current
    prev.current = state
    if (before.kind === state.kind && before.level === state.level) return
    const worse = state.level > before.level || (before.kind === 'fueled' && state.kind !== 'fueled')
    void flash.start({
      opacity: [0, 0.7, 0],
      backgroundColor: worse ? '#ff1a2e' : '#ffd23f',
      transition: { duration: 0.55 },
    })
    if (!reduce && worse) void hit.start({ x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.4 } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.kind, state.level])

  const L = state.level
  const hungry = state.kind === 'hungry'
  const stuffed = state.kind === 'stuffed'
  const mask = { WebkitMaskImage: `url(${FACE})`, maskImage: `url(${FACE})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }

  return (
    <motion.div animate={hit} className="relative" style={{ width: size, height: size }}>
      <motion.div
        className="relative size-full"
        animate={idle(state, reduce)}
        transition={{ duration: state.kind === 'fueled' ? 3 : 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          transformOrigin: '50% 90%',
          filter:
            state.kind === 'fueled'
              ? 'drop-shadow(0 0 6px rgb(255 200 80 / 0.75)) drop-shadow(0 2px 3px rgb(0 0 0 / 0.5))'
              : 'drop-shadow(0 2px 3px rgb(0 0 0 / 0.55))',
        }}
      >
        <img
          src={FACE}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full select-none"
          style={{ filter: faceFilter(state), transition: 'filter 600ms ease' }}
        />

        {/* Everything below is clipped to the face silhouette. */}
        <div className="pointer-events-none absolute inset-0" style={mask}>
          {/* tone wash */}
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              background: `linear-gradient(180deg, transparent 0%, transparent 38%, ${hungry ? '#3a3f5c' : stuffed && L >= 2 ? '#7fbf3f' : '#ff3048'} 52%)`,
              mixBlendMode: hungry ? 'multiply' : 'color',
              opacity: hungry ? L * 0.07 : stuffed ? (L >= 2 ? 0.12 + L * 0.05 : 0.12) : 0,
            }}
          />
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
            <defs>
              <radialGradient id="bruise">
                <stop offset="0" stopColor="#2e1650" stopOpacity="0.9" />
                <stop offset="0.45" stopColor="#4b2a6e" stopOpacity="0.6" />
                <stop offset="0.8" stopColor="#6b5a2a" stopOpacity="0.2" />
                <stop offset="1" stopColor="#6b5a2a" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="flush">
                <stop offset="0" stopColor="#ff2a3c" stopOpacity="0.7" />
                <stop offset="1" stopColor="#ff2a3c" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="shadow">
                <stop offset="0" stopColor="#1a1020" stopOpacity="0.8" />
                <stop offset="1" stopColor="#1a1020" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* HUNGRY: tired eye shadows → bruises → cracks → blood */}
            <Layer show={hungry && L >= 1}>
              <ellipse cx={EYE_L.x} cy={EYE_L.y + 3} rx={7} ry={3.2} fill="url(#shadow)" opacity={0.25 + L * 0.15} style={{ mixBlendMode: 'multiply' }} />
              <ellipse cx={EYE_R.x} cy={EYE_R.y + 3} rx={7} ry={3.2} fill="url(#shadow)" opacity={0.25 + L * 0.15} style={{ mixBlendMode: 'multiply' }} />
            </Layer>
            <Layer show={hungry && L >= 2}>
              <ellipse cx={CHEEK_R.x + 1} cy={CHEEK_R.y - 3} rx={12} ry={9} fill="url(#bruise)" style={{ mixBlendMode: 'multiply' }} />
            </Layer>
            <Layer show={hungry && L >= 3}>
              <ellipse cx={EYE_L.x - 1} cy={EYE_L.y + 1} rx={12} ry={9} fill="url(#bruise)" style={{ mixBlendMode: 'multiply' }} />
              <g stroke="#2a0d12" strokeWidth={0.7} fill="none" strokeLinecap="round" opacity={0.85}>
                <path d="M58 44 l3 4 l-2 3 l4 4" />
                <path d="M61 48 l4 -1" />
                <path d="M26 66 l4 2 l1 4" />
              </g>
            </Layer>
            <Layer show={hungry && L >= 4}>
              <ellipse cx={CHEEK_L.x} cy={CHEEK_L.y + 4} rx={11} ry={8} fill="url(#bruise)" style={{ mixBlendMode: 'multiply' }} />
              <path d="M71 43 q1.5 4 0.5 7 q-1 3 0.8 6" stroke="#9d0a17" strokeWidth={1.7} fill="none" strokeLinecap="round" />
              <motion.circle cx={72.3} r={1.3} fill="#9d0a17" initial={{ cy: 56, opacity: 0 }} animate={{ cy: [56, 66], opacity: [1, 0] }} transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2 }} />
              <path d="M66 82 l5 -3 m-2 6 l4 -2" stroke="#2a0d12" strokeWidth={0.6} opacity={0.8} />
            </Layer>

            {/* STUFFED: flushed cheeks → sweat sheen */}
            <Layer show={stuffed}>
              <ellipse cx={CHEEK_L.x} cy={CHEEK_L.y} rx={8 + L} ry={5 + L * 0.6} fill="url(#flush)" opacity={0.4 + L * 0.12} />
              <ellipse cx={CHEEK_R.x} cy={CHEEK_R.y} rx={8 + L} ry={5 + L * 0.6} fill="url(#flush)" opacity={0.4 + L * 0.12} />
            </Layer>
          </svg>

          {/* change flash */}
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={flash} style={{ mixBlendMode: 'screen' }} />
        </div>

        {/* Not clipped: sweat drops and dizzy stars sit at the silhouette edge. */}
        <AnimatePresence>
          {((hungry && L >= 3) || (stuffed && L >= 2)) && (
            <motion.svg key="sweat" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {[
                { x: 78, y: 48, d: 0 },
                { x: 22, y: 56, d: 0.9 },
              ].map((s) => (
                <motion.path
                  key={s.x}
                  d={`M${s.x} ${s.y} q-2.4 4 0 5.4 q2.4 -1.4 0 -5.4z`}
                  fill="#bfe6ff"
                  stroke="#5aa0d8"
                  strokeWidth={0.5}
                  animate={reduce ? {} : { y: [0, 10], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, delay: s.d, ease: 'easeIn' }}
                />
              ))}
            </motion.svg>
          )}
          {stuffed && L >= 4 && (
            <motion.svg key="stars" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {[0, 120, 240].map((phase) => (
                <OrbitStar key={phase} phase={phase} still={!!reduce} />
              ))}
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

function Layer({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <motion.g initial={false} animate={{ opacity: show ? 1 : 0 }} transition={{ duration: 0.6 }}>
      {children}
    </motion.g>
  )
}

/** A star circling the forehead on a flat ellipse, like a cartoon daze. */
function OrbitStar({ phase, still }: { phase: number; still: boolean }) {
  const steps = 24
  const pts = Array.from({ length: steps + 1 }, (_, i) => ((phase + (360 * i) / steps) * Math.PI) / 180)
  const xs = pts.map((a) => 50 + 26 * Math.cos(a))
  const ys = pts.map((a) => 34 + 6 * Math.sin(a))
  // Behind the head (top of ellipse) → smaller and fainter.
  const ss = pts.map((a) => 0.75 + 0.35 * Math.sin(a))
  if (still) return <Star x={xs[0]} y={ys[0]} />
  return (
    <motion.g animate={{ x: xs.map((x) => x - 50), y: ys.map((y) => y - 34), scale: ss }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}>
      <Star x={50} y={34} />
    </motion.g>
  )
}

function Star({ x, y }: { x: number; y: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 2.2 : 5
    const a = (Math.PI / 5) * i - Math.PI / 2
    return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`
  }).join(' ')
  return <polygon points={pts} fill="#ffd23f" stroke="#a86a00" strokeWidth={0.6} />
}

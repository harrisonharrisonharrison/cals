import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { Trash2 } from 'lucide-react'
import { useRef, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  onDelete(): void
  onTap?(): void
}

const THRESHOLD = -96

/** Swipe left to delete. Tap to open. */
export function SwipeRow({ children, onDelete, onTap }: Props) {
  const x = useMotionValue(0)
  // A drag release must never count as a tap.
  const dragged = useRef(false)
  const iconOpacity = useTransform(x, [-20, THRESHOLD], [0, 1])
  const iconScale = useTransform(x, [-20, THRESHOLD], [0.6, 1])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < THRESHOLD || info.velocity.x < -800) {
      animate(x, -window.innerWidth, { duration: 0.2 }).then(onDelete)
    } else {
      animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
    }
  }

  return (
    <div className="relative overflow-hidden rounded-control border border-[var(--chrome-edge)] shadow-card">
      <div className="absolute inset-0 flex items-center justify-end bg-danger pr-5 text-white">
        <motion.div style={{ opacity: iconOpacity, scale: iconScale }}>
          <Trash2 size={20} />
        </motion.div>
      </div>
      <motion.div
        className="relative"
        style={{ x, touchAction: 'pan-y', background: 'var(--panel-bg)', boxShadow: 'var(--bevel)' }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.9, right: 0 }}
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={onDragEnd}
        onTap={() => !dragged.current && Math.abs(x.get()) < 4 && onTap?.()}
      >
        {children}
      </motion.div>
    </div>
  )
}

import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { spring } from '../../styles/motion'

interface Props {
  open: boolean
  onClose(): void
  title?: ReactNode
  children: ReactNode
  /** Sticky footer (e.g. primary action). */
  footer?: ReactNode
}

/** Drag-to-dismiss sheet. Drag starts only from the handle/header so inner content can scroll. */
export function BottomSheet({ open, onClose, title, children, footer }: Props) {
  const controls = useDragControls()

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose()
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal
            className="panel absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] max-w-lg flex-col rounded-t-[26px] rounded-b-none border-b-0 shadow-float"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={spring.ui}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            <div className="cursor-grab touch-none px-5 pt-2.5 pb-2" onPointerDown={(e) => controls.start(e)}>
              <div className="gel gel-neutral mx-auto h-2 w-12 rounded-full" />
              {title && <div className="title mt-3 text-xl">{title}</div>}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
            {footer && (
              <div className="border-t border-line px-5 pt-3" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 12px)' }}>
                {footer}
              </div>
            )}
            {!footer && <div className="pb-safe" />}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

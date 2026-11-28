import { motion } from 'motion/react'
import { useId } from 'react'
import { spring } from '../../styles/motion'

interface Props<T extends string> {
  options: readonly { value: T; label: string }[]
  value: NoInfer<T>
  onChange(v: NoInfer<T>): void
  size?: 'sm' | 'md'
}

/** Pill selector with a sliding highlight. */
export function Segmented<const T extends string>({ options, value, onChange, size = 'md' }: Props<T>) {
  const id = useId()
  return (
    <div className="flex rounded-full bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`relative flex-1 rounded-full font-medium transition-colors ${size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2'} ${value === o.value ? 'text-ink' : 'text-ink-2'}`}
        >
          {value === o.value && (
            <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-surface shadow-card" transition={spring.ui} />
          )}
          <span className="relative capitalize">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

import { motion } from 'motion/react'
import { useId } from 'react'
import { spring } from '../../styles/motion'

interface Props<T extends string> {
  options: readonly { value: T; label: string }[]
  value: NoInfer<T>
  onChange(v: NoInfer<T>): void
  size?: 'sm' | 'md'
}

/** Recessed track with a sliding gel highlight. */
export function Segmented<const T extends string>({ options, value, onChange, size = 'md' }: Props<T>) {
  const id = useId()
  return (
    <div className="well flex rounded-full p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`relative flex-1 rounded-full font-semibold transition-colors ${size === 'sm' ? 'px-2 py-1.5 text-sm' : 'px-4 py-2'} ${value === o.value ? 'text-ink' : 'text-ink-3'}`}
        >
          {value === o.value && (
            <motion.span layoutId={`seg-${id}`} className="gel gel-neutral absolute inset-0 rounded-full" transition={spring.ui} />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

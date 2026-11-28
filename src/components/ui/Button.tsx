import { motion, type HTMLMotionProps } from 'motion/react'
import { press } from '../../styles/motion'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const styles: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink',
  secondary: 'bg-surface-2 text-ink',
  ghost: 'text-ink-2',
  danger: 'bg-danger/10 text-danger',
}

interface Props extends HTMLMotionProps<'button'> {
  variant?: Variant
  block?: boolean
}

export function Button({ variant = 'primary', block, className, disabled, ...rest }: Props) {
  return (
    <motion.button
      type="button"
      {...(disabled ? {} : press)}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 py-2.5 font-semibold transition-opacity disabled:opacity-40 ${styles[variant]} ${block ? 'w-full' : ''} ${className ?? ''}`}
      {...rest}
    />
  )
}

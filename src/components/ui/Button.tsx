import { motion, type HTMLMotionProps } from 'motion/react'
import { press } from '../../styles/motion'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const styles: Record<Variant, string> = {
  primary: 'gel gel-accent',
  secondary: 'gel gel-neutral',
  ghost: 'text-ink-2',
  danger: 'gel gel-ink text-danger',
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
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold tracking-wide transition-opacity disabled:opacity-40 ${styles[variant]} ${block ? 'w-full' : ''} ${className ?? ''}`}
      {...rest}
    />
  )
}

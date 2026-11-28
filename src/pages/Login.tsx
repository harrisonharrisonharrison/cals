import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { useAuthForm } from '../hooks/useAuthForm'
import { fadeUp, spring } from '../styles/motion'

export function Login() {
  const form = useAuthForm()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <div className="mx-auto flex min-h-full max-w-sm flex-col justify-center px-6 pt-safe pb-safe">
      <motion.div {...fadeUp} transition={spring.ui} className="flex flex-col items-center text-center">
        <img src="/face-hud.png" alt="" className="size-28 drop-shadow-[0_4px_8px_rgb(0_0_0/0.5)]" />
        <h1 className="title shine-text mt-5 text-5xl">cals</h1>
        <p className="mt-1 text-ink-2">Snap it, ask Gemini, paste it.</p>
      </motion.div>

      <form
        className="mt-10 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          void form.submit(email, password)
        }}
      >
        <input
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="well rounded-full px-5 py-3.5 outline-none focus:ring-2 focus:ring-accent"
          required
        />
        <input
          type="password"
          autoComplete={form.mode === 'signin' ? 'current-password' : 'new-password'}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="well rounded-full px-5 py-3.5 outline-none focus:ring-2 focus:ring-accent"
          required
          minLength={6}
        />
        <AnimatePresence>
          {(form.error || form.notice) && (
            <motion.p {...fadeUp} className={`text-sm ${form.error ? 'text-danger' : 'text-accent'}`}>
              {form.error ?? form.notice}
            </motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" block disabled={form.busy} className="mt-1 h-12 text-base">
          {form.busy ? '…' : form.mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </form>

      <div className="mt-5 flex justify-between text-sm">
        <button onClick={form.toggleMode} className="font-medium text-accent">
          {form.mode === 'signin' ? 'Create an account' : 'I have an account'}
        </button>
        {form.mode === 'signin' && (
          <button onClick={() => email && form.resetPassword(email)} className="text-ink-2" disabled={!email}>
            Forgot password?
          </button>
        )}
      </div>
    </div>
  )
}

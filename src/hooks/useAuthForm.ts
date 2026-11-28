import { FirebaseError } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { useState } from 'react'
import { auth } from '../data/firebase'

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'That email address looks off.',
  'auth/email-already-in-use': 'An account with that email already exists — sign in instead.',
  'auth/weak-password': 'Use at least 6 characters.',
  'auth/network-request-failed': "You're offline. Connect once to sign in.",
  'auth/too-many-requests': 'Too many attempts. Try again in a minute.',
}

export function useAuthForm() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function run(fn: () => Promise<unknown>) {
    if (!auth) return
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await fn()
    } catch (e) {
      const code = e instanceof FirebaseError ? e.code : ''
      setError(MESSAGES[code] ?? 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return {
    mode,
    busy,
    error,
    notice,
    toggleMode: () => {
      setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
      setError(null)
    },
    submit: (email: string, password: string) =>
      run(() =>
        mode === 'signin'
          ? signInWithEmailAndPassword(auth!, email.trim(), password)
          : createUserWithEmailAndPassword(auth!, email.trim(), password),
      ),
    resetPassword: (email: string) =>
      run(async () => {
        await sendPasswordResetEmail(auth!, email.trim())
        setNotice('Password reset email sent.')
      }),
  }
}

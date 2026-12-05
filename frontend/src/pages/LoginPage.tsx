import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { Eye, EyeOff } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BotanicalDecoration } from '@/components/brand/BotanicalDecoration.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { auth, firebaseReady } from '@/lib/firebase.ts'
import { maskEmail } from '@/lib/maskEmail.ts'

export function LoginPage() {
  useDocumentTitle('Sign in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [signedInEmail, setSignedInEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [emailFocused, setEmailFocused] = useState(false)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => {
      setSignedInEmail(user?.email ?? '')
    })
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await run(false)
  }

  async function run(create: boolean) {
    if (!auth) {
      setMessage('Firebase keys are missing from frontend/.env.local.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      if (create) await createUserWithEmailAndPassword(auth, email, password)
      else await signInWithEmailAndPassword(auth, email, password)
      setPassword('')
      setMessage(create ? 'Account created and signed in.' : 'Signed in.')
    } catch (error) {
      setPassword('')
      setMessage(authMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function leave() {
    if (!auth) return
    await signOut(auth)
    setMessage('Signed out.')
  }

  async function resetPassword() {
    if (!auth) {
      setMessage('Firebase keys are missing from frontend/.env.local.')
      return
    }
    if (!email.trim()) {
      setMessage('Enter your email first, then click Forgot password.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setMessage(`Password reset email sent to ${maskEmail(email)}. Open that inbox, set a new password, then use Sign in.`)
    } catch (error) {
      setMessage(authMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl items-center gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="relative hidden min-h-56 md:block">
        <BotanicalDecoration variant="branch" className="absolute -top-2 left-0" />
        <BotanicalDecoration variant="barista" className="absolute top-10 left-6" />
      </div>
      <div className="max-w-md space-y-5">
      <PageHeader title="Sign in" description="Email and password are checked by Firebase. The password is not stored in CaféIQ." />
      {signedInEmail ? <p className="text-sm">Signed in as {maskEmail(signedInEmail)}.</p> : null}
      <form className="space-y-3 rounded-xl border border-line bg-cream p-4" onSubmit={(event) => void submit(event)}>
        <label className="block text-xs text-muted">Email
          <Input
            className="mt-1"
            type="email"
            autoComplete="username"
            value={emailFocused || !email.includes('@') ? email : maskEmail(email)}
            onFocus={() => setEmailFocused(true)}
            onBlur={() => setEmailFocused(false)}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-xs text-muted">Password
          <span className="relative mt-1 block">
            <Input className="pr-10" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required />
            <button
              type="button"
              className="absolute top-1/2 right-2 -translate-y-1/2 text-muted"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((open) => !open)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" disabled={busy || !firebaseReady}>Sign in</Button>
          <Button type="button" variant="secondary" disabled={busy || !firebaseReady} onClick={() => void run(true)}>Create account</Button>
          <Button type="button" variant="ghost" disabled={busy || !firebaseReady} onClick={() => void resetPassword()}>Forgot password</Button>
          {signedInEmail ? <Button type="button" variant="ghost" disabled={busy} onClick={() => void leave()}>Sign out</Button> : null}
        </div>
        <p className="text-xs text-muted">Create account is only for a new email. If that email already exists, use Sign in or Forgot password.</p>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>
      <p className="text-sm"><Link className="underline decoration-line underline-offset-2" to="/">Back to the floor data</Link></p>
      </div>
    </div>
  )
}

function authMessage(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
  const detail = typeof error === 'object' && error && 'message' in error ? String(error.message) : ''
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'That email and password do not match an account.'
  if (code === 'auth/email-already-in-use') return 'That email already has an account. Use Sign in.'
  if (code === 'auth/weak-password') return 'Use a password of at least 6 characters.'
  if (code === 'auth/invalid-email') return 'Enter a valid email address.'
  if (code === 'auth/operation-not-allowed') return 'Email/Password is turned off in the Firebase console. Open Authentication → Sign-in method and turn Email/Password on.'
  if (code === 'auth/unauthorized-domain') return 'This website address is not allowed. In Firebase Authentication → Settings → Authorized domains, add localhost.'
  if (code === 'auth/network-request-failed') return 'The browser could not reach Firebase. Check the internet connection and try again.'
  if (code === 'auth/api-key-not-valid' || code === 'auth/invalid-api-key') return 'The Firebase API key in frontend/.env.local does not match the web app. Copy the key again from Project settings.'
  if (code === 'auth/configuration-not-found') return 'Authentication is not fully set up for this project. In Firebase, open Authentication → Get started, then enable Email/Password.'
  if (!code && detail) return detail
  return code ? `Firebase error: ${code}` : 'Firebase could not complete that request.'
}

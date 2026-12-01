import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BotanicalDecoration } from '@/components/brand/BotanicalDecoration.tsx'
import { PageHeader } from '@/components/layout/PageHeader.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'

export function LoginPage() {
  useDocumentTitle('Sign in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  return (
    <div className="mx-auto grid max-w-4xl items-center gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="relative hidden min-h-56 md:block">
        <BotanicalDecoration variant="branch" className="absolute -top-2 left-0" />
        <BotanicalDecoration variant="barista" className="absolute top-10 left-6" />
      </div>
      <div className="max-w-md space-y-5">
      <PageHeader title="Sign in" description="Owner access is meant to run through Firebase Authentication." />
      <form
        className="space-y-3 rounded-xl border border-line bg-cream p-4"
        onSubmit={(event) => {
          event.preventDefault()
          setPassword('')
          setMessage('This build has no Firebase project. The password was not checked and is not stored in the app.')
        }}
      >
        <label className="block text-xs text-muted">Email
          <Input className="mt-1" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="block text-xs text-muted">Password
          <Input className="mt-1" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <Button type="submit" variant="primary">Sign in</Button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>
      <p className="text-sm"><Link className="underline decoration-line underline-offset-2" to="/">Back to the floor data</Link></p>
      </div>
    </div>
  )
}

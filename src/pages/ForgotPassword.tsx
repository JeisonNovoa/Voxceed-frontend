import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, MailCheck, Mic } from 'lucide-react'

import { authService } from '../services/authService'
import { Button, Card, Input, FadeIn } from '../components/ui'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || loading) return
    setLoading(true)
    try {
      await authService.forgotPassword(email.trim())
    } catch {
      // El backend responde 200 incluso si el email no existe — no debería fallar
    } finally {
      setLoading(false)
      setSent(true)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <FadeIn className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500">
              <Mic className="h-5 w-5 text-white" />
            </span>
            <span className="text-2xl font-bold tracking-tight">Voxceed</span>
          </Link>
        </div>

        <Card className="p-8">
          {sent ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success-500/10 text-success-400">
                <MailCheck className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-semibold">Check your inbox</h2>
              <p className="text-sm text-gray-400">
                If <strong className="text-gray-200">{email}</strong> is registered, we just sent you a link to reset
                your password. It expires in 1 hour.
              </p>
              <p className="text-xs text-gray-500">Don't see it? Check your spam folder.</p>
              <Link to="/login" className="inline-flex items-center gap-1 text-sm text-primary-400 hover:underline">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold">Forgot password?</h2>
                <p className="mt-1 text-sm text-gray-400">Enter your email and we'll send you a reset link.</p>
              </div>

              <Input
                label="Email"
                type="email"
                required
                icon={<Mail className="h-4 w-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />

              <Button type="submit" fullWidth loading={loading}>
                {loading ? 'Sending…' : 'Send reset link'}
              </Button>

              <p className="text-center text-sm text-gray-400">
                Remembered it?{' '}
                <Link to="/login" className="text-primary-400 hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </Card>
      </FadeIn>
    </div>
  )
}

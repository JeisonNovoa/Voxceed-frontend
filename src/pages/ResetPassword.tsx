import { useState, type FormEvent } from 'react'
import { AxiosError } from 'axios'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Link2Off, Lock, Mic } from 'lucide-react'

import { authService } from '../services/authService'
import { Alert, Button, Card, Input, FadeIn } from '../components/ui'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await authService.resetPassword(token, password)
      setSuccess(true)
    } catch (err) {
      if (err instanceof AxiosError) {
        const detail = err.response?.data?.detail
        setError(typeof detail === 'string' ? detail : 'Could not reset password.')
      } else {
        setError('Could not reset password.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <FadeIn className="w-full max-w-md">
          <Card className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-500/10 text-danger-400">
              <Link2Off className="h-7 w-7" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Invalid reset link</h2>
            <p className="mb-5 text-sm text-gray-400">
              This link is missing the reset token. Please request a new one.
            </p>
            <Link to="/forgot-password">
              <Button>Request new link</Button>
            </Link>
          </Card>
        </FadeIn>
      </div>
    )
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
          {success ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success-500/10 text-success-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-semibold">Password updated!</h2>
              <p className="text-sm text-gray-400">You can now sign in with your new password.</p>
              <Button onClick={() => navigate('/login')}>Go to sign in</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold">Set a new password</h2>
                <p className="mt-1 text-sm text-gray-400">Choose something secure (at least 8 characters).</p>
              </div>

              {error && <Alert tone="error">{error}</Alert>}

              <Input
                label="New password"
                type="password"
                required
                minLength={8}
                icon={<Lock className="h-4 w-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />

              <Input
                label="Confirm new password"
                type="password"
                required
                minLength={8}
                icon={<Lock className="h-4 w-4" />}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <Button type="submit" fullWidth loading={loading}>
                {loading ? 'Updating…' : 'Update password'}
              </Button>
            </form>
          )}
        </Card>
      </FadeIn>
    </div>
  )
}

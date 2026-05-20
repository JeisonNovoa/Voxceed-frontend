import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AxiosError } from 'axios'
import { Lock, Mail, Mic, User } from 'lucide-react'

import GoogleSignInButton from '../components/GoogleSignInButton'
import { authService } from '../services/authService'
import { useAuthStore } from '../store/authStore'
import { Alert, Button, Card, Input, FadeIn } from '../components/ui'

export default function Register() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ email: '', name: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authService.register(form)
      setAuth(res.user, res.access_token)
      navigate('/dashboard')
    } catch (err) {
      // Mostrar el error REAL del backend para poder diagnosticar
      if (err instanceof AxiosError) {
        const detail = err.response?.data?.detail
        if (typeof detail === 'string') {
          setError(detail)
        } else if (Array.isArray(detail)) {
          setError(detail.map((d) => `${d.loc?.join('.')}: ${d.msg}`).join(' • '))
        } else {
          setError(err.message || 'Could not create account')
        }
      } else {
        setError('Unexpected error')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <FadeIn className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500">
              <Mic className="h-5 w-5 text-white" />
            </span>
            <span className="text-2xl font-bold tracking-tight">Voxceed</span>
          </Link>
          <p className="mt-2 text-sm text-gray-400">Start speaking English like a pro</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="text-xl font-semibold">Create account</h2>

            {error && <Alert tone="error">{error}</Alert>}

            <Input
              label="Full name"
              type="text"
              required
              icon={<User className="h-4 w-4" />}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="John Doe"
            />

            <Input
              label="Email"
              type="email"
              required
              icon={<Mail className="h-4 w-4" />}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@company.com"
            />

            <Input
              label="Password"
              type="password"
              required
              minLength={8}
              icon={<Lock className="h-4 w-4" />}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 8 characters"
            />

            <Button type="submit" fullWidth loading={loading}>
              {loading ? 'Creating account…' : 'Create free account'}
            </Button>

            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="h-px flex-1 bg-white/10" />
              <span>OR</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <GoogleSignInButton label="Sign up with Google" />

            <p className="text-center text-sm text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-400 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </Card>
      </FadeIn>
    </div>
  )
}

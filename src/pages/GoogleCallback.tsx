/**
 * Página a la que Google redirige después del consent screen.
 *
 * Lee el `code` del query string, lo manda al backend para intercambiarlo
 * por nuestro JWT, y navega al dashboard (o al onboarding si es nuevo).
 */
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Loader2, ShieldCheck } from 'lucide-react'

import { authService } from '../services/authService'
import { useAuthStore } from '../store/authStore'
import { Button, Card, FadeIn } from '../components/ui'

export default function GoogleCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setAuth } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  // Guard contra StrictMode (montaje doble en dev). Sin esto, intentaríamos
  // intercambiar el code dos veces y la segunda fallaría (code ya consumido).
  const exchangedRef = useRef(false)

  useEffect(() => {
    if (exchangedRef.current) return
    exchangedRef.current = true

    const code = searchParams.get('code')
    const errorParam = searchParams.get('error')

    if (errorParam) {
      setError('Google sign-in was cancelled.')
      return
    }
    if (!code) {
      setError('Missing authorization code from Google.')
      return
    }

    authService
      .exchangeGoogleCode(code)
      .then((res) => {
        setAuth(res.user, res.access_token)
        navigate(res.user.onboarding_completed ? '/dashboard' : '/onboarding', { replace: true })
      })
      .catch(() => {
        setError('Could not sign in with Google. Please try again.')
      })
  }, [searchParams, navigate, setAuth])

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <FadeIn className="w-full max-w-md">
        <Card className="p-8 text-center">
          {error ? (
            <>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-500/10 text-danger-400">
                <AlertTriangle className="h-7 w-7" />
              </div>
              <h2 className="mb-2 text-xl font-semibold">Sign-in failed</h2>
              <p className="mb-5 text-sm text-gray-400">{error}</p>
              <Button onClick={() => navigate('/login')}>Back to login</Button>
            </>
          ) : (
            <>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-400">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h2 className="mb-2 flex items-center justify-center gap-2 text-xl font-semibold">
                <Loader2 className="h-4 w-4 animate-spin" /> Signing you in…
              </h2>
              <p className="text-sm text-gray-400">Just a moment.</p>
            </>
          )}
        </Card>
      </FadeIn>
    </div>
  )
}

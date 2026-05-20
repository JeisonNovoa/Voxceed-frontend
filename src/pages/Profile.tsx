import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, LogOut, Star } from 'lucide-react'

import AppLayout from '../components/AppLayout'
import { Button, Card, Input, PageHeader, FullPageSpinner } from '../components/ui'
import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import type { CEFRLevel, UserProgress, Vertical } from '../types'
import { VERTICAL_DESCRIPTIONS, VERTICAL_LABELS, VERTICAL_ORDER } from '../utils/verticals'

const CEFR_OPTIONS: { value: CEFRLevel; label: string }[] = [
  { value: 'A1', label: 'A1 — Beginner' },
  { value: 'A2', label: 'A2 — Elementary' },
  { value: 'B1', label: 'B1 — Intermediate' },
  { value: 'B2', label: 'B2 — Upper Intermediate' },
  { value: 'C1', label: 'C1 — Advanced' },
]

const SELECT_CLASS =
  'w-full rounded-xl bg-surface-900/80 border border-white/10 px-4 py-2.5 text-white transition-colors focus:border-primary-500/70 focus:bg-surface-900 focus:outline-none'

export default function Profile() {
  const navigate = useNavigate()
  const { user, token, setAuth, logout } = useAuthStore()

  const [name, setName] = useState(user?.name ?? '')
  const [cefrLevel, setCefrLevel] = useState<CEFRLevel | ''>('')
  const [vertical, setVertical] = useState<Vertical | ''>(user?.primary_vertical ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api
      .get<UserProgress>('/users/me/progress')
      .then((res) => setCefrLevel(res.data.cefr_level))
      .catch(() => undefined)
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving || !user || !token) return
    setSaving(true)
    setSaved(false)
    try {
      const payload: { name?: string; cefr_level?: CEFRLevel; primary_vertical?: Vertical } = {}
      if (name.trim() && name.trim() !== user.name) payload.name = name.trim()
      if (cefrLevel) payload.cefr_level = cefrLevel
      if (vertical && vertical !== user.primary_vertical) payload.primary_vertical = vertical
      const res = await api.patch<typeof user>('/users/me', payload)
      setAuth({ ...user, ...res.data }, token)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  if (!user) return <FullPageSpinner label="Loading profile…" />

  return (
    <AppLayout maxWidth="md">
      <PageHeader title="Profile & settings" />

      <form onSubmit={handleSubmit}>
        <Card className="space-y-5 p-6">
          <Input label="Email" type="email" value={user.email} disabled hint="Email cannot be changed." />

          <Input label="Display name" type="text" value={name} onChange={(e) => setName(e.target.value)} />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-300">English level (CEFR)</label>
            <select value={cefrLevel} onChange={(e) => setCefrLevel(e.target.value as CEFRLevel)} className={SELECT_CLASS}>
              {CEFR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500">Update this if your level changes. The AI will adapt the conversations.</p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-300">Professional vertical</label>
            <select
              value={vertical}
              onChange={(e) => setVertical(e.target.value as Vertical)}
              required
              className={SELECT_CLASS}
            >
              {!vertical && (
                <option value="" disabled>
                  Select your area
                </option>
              )}
              {VERTICAL_ORDER.map((v) => (
                <option key={v} value={v}>
                  {VERTICAL_LABELS[v]} — {VERTICAL_DESCRIPTIONS[v]}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500">The scenarios you see and the AI's examples adapt to your area.</p>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
            {saved && (
              <span className="flex items-center gap-1 text-sm text-success-400">
                <Check className="h-4 w-4" /> Saved
              </span>
            )}
          </div>
        </Card>
      </form>

      {/* Plan */}
      <Card className="mt-4 p-6">
        <h2 className="mb-3 font-semibold">Plan</h2>
        <div className="flex items-center gap-2 text-sm">
          Current plan:
          <span className="inline-flex items-center gap-1 font-medium">
            {user.plan === 'pro' ? (
              <>
                <Star className="h-4 w-4 text-warning-400" /> Pro
              </>
            ) : (
              'Free'
            )}
          </span>
        </div>
        <p className="mt-1 text-xs text-gray-500">Pro is coming soon. For now, all features are available.</p>
      </Card>

      {/* Sign out */}
      <Card className="mt-4 flex items-center justify-between p-6">
        <div>
          <h2 className="font-semibold">Sign out</h2>
          <p className="mt-1 text-xs text-gray-500">You'll need to sign in again.</p>
        </div>
        <Button variant="danger" onClick={handleLogout}>
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </Card>
    </AppLayout>
  )
}

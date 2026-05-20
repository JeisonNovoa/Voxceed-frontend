/**
 * Pantalla de "briefing" del escenario antes de iniciar la conversación.
 */
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bot, BookOpen, Clapperboard, Lightbulb, Mic, SearchX, User } from 'lucide-react'

import api from '../services/api'
import type { Difficulty, Scenario } from '../types'
import { Alert, Badge, Button, Card, FullPageSpinner, FadeIn } from '../components/ui'

const DIFFICULTY_TONE: Record<Difficulty, 'success' | 'warning' | 'danger'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'danger',
}

export default function ScenarioBriefing() {
  const navigate = useNavigate()
  const { scenarioId } = useParams()
  const [scenario, setScenario] = useState<Scenario | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!scenarioId) {
      navigate('/practice')
      return
    }
    api
      .get<Scenario>(`/scenarios/${scenarioId}`)
      .then((res) => setScenario(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [scenarioId, navigate])

  if (loading) return <FullPageSpinner label="Loading scenario…" />

  if (notFound || !scenario) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-700 text-gray-400">
            <SearchX className="h-7 w-7" />
          </div>
          <h2 className="mb-4 text-xl font-semibold">Scenario not found</h2>
          <Button onClick={() => navigate('/practice')}>Back to scenarios</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <FadeIn className="mx-auto max-w-3xl space-y-5">
        <button
          onClick={() => navigate('/practice')}
          className="inline-flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to scenarios
        </button>

        <Card className="space-y-3 p-6">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold">{scenario.title}</h1>
            <Badge tone={DIFFICULTY_TONE[scenario.difficulty]}>{scenario.difficulty}</Badge>
          </div>
          <p className="text-sm text-gray-300">{scenario.description}</p>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <RoleCard icon={<Bot className="h-5 w-5" />} label="AI plays" text={scenario.ai_role} tone="accent" />
          <RoleCard icon={<User className="h-5 w-5" />} label="You play" text={scenario.user_role} tone="primary" />
        </div>

        <Card className="space-y-2 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
            <Clapperboard className="h-4 w-4 text-gray-400" /> Scene context
          </div>
          <p className="text-sm leading-relaxed text-gray-400">{scenario.context}</p>
        </Card>

        {scenario.key_vocabulary && scenario.key_vocabulary.length > 0 && (
          <Card className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                <BookOpen className="h-4 w-4 text-gray-400" /> Key vocabulary
              </div>
              <span className="text-xs text-gray-500">Useful words for this scenario</span>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {scenario.key_vocabulary.map((v, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-surface-900/50 px-3 py-2">
                  <span className="text-sm font-medium text-primary-300">{v.word}</span>
                  <span className="text-sm text-gray-400">{v.translation}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Alert tone="info">
          <span className="flex items-center gap-1.5 font-medium">
            <Lightbulb className="h-4 w-4" /> Relax
          </span>
          <span className="mt-0.5 block">
            Don't worry about being perfect. The AI corrects mistakes naturally and you'll get a full feedback report at
            the end.
          </span>
        </Alert>

        <Button onClick={() => navigate(`/conversation/${scenario.id}`)} fullWidth size="lg">
          <Mic className="h-5 w-5" /> Start conversation
        </Button>
      </FadeIn>
    </div>
  )
}

function RoleCard({
  icon,
  label,
  text,
  tone,
}: {
  icon: React.ReactNode
  label: string
  text: string
  tone: 'primary' | 'accent'
}) {
  return (
    <Card className="space-y-2 p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-300">
        <span
          className={
            tone === 'accent'
              ? 'flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 text-accent-400'
              : 'flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500/15 text-primary-400'
          }
        >
          {icon}
        </span>
        {label}
      </div>
      <p className="text-sm leading-relaxed text-gray-400">{text}</p>
    </Card>
  )
}

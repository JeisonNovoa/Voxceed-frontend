/**
 * Onboarding con test diagnóstico hablado.
 *
 * Flujo:
 *   1. Pantalla de bienvenida con explicación
 *   2. El usuario inicia la conversación → entra a /conversation/free?diagnostic=1
 *      con un AI role específico de "examiner". La IA hace 3-4 preguntas para
 *      evaluar el nivel CEFR del usuario.
 *   3. Termina la conversación → vuelve a /onboarding. Esta vez detectamos que
 *      ya hay una conversación reciente, saltamos al paso "level" y sugerimos
 *      un nivel basado en los scores promedio.
 *   4. El usuario confirma/ajusta su nivel. Backend guarda nivel + marca
 *      onboarding como completado.
 */
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Lightbulb, Mic } from 'lucide-react'

import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import type { Conversation, Vertical } from '../types'
import { VERTICAL_DESCRIPTIONS, VERTICAL_ICONS, VERTICAL_LABELS, VERTICAL_ORDER } from '../utils/verticals'
import { Alert, Button, Card, FullPageSpinner, FadeIn } from '../components/ui'
import { cn } from '../lib/cn'

const CEFR_LEVELS = [
  { value: 'A1', label: 'A1 — Beginner', description: "I can say a few words and very basic phrases" },
  { value: 'A2', label: 'A2 — Elementary', description: 'I can have simple conversations about familiar topics' },
  { value: 'B1', label: 'B1 — Intermediate', description: 'I can describe experiences, give opinions, talk about my work' },
  { value: 'B2', label: 'B2 — Upper Intermediate', description: 'I can have detailed discussions on technical topics' },
  { value: 'C1', label: 'C1 — Advanced', description: 'I express myself fluently and use complex language' },
]

const EXAMINER_AI_ROLE = `You are a friendly English level examiner for a developer. Your goal is to assess the student's English level in 3-4 short questions.

QUESTIONS (ask one at a time, wait for answer, then move on):
1. Start: "Hi! I'm here to quickly check your English level. Could you introduce yourself in 2-3 sentences? Tell me your name and what you do."
2. Then: "Tell me about a recent project you worked on or a technical challenge you faced."
3. Then: "If you had to explain to a junior developer why writing tests is important, what would you say?"
4. Finally: "Great! Last one — what part of speaking English at work feels most difficult for you?"

After the 4 questions, say "Thanks! You can end the session now by clicking 'End conversation' and I'll suggest your level."

Do NOT correct mistakes during the test — just listen and evaluate. Keep your responses to 1 sentence max.`

const EXAMINER_USER_ROLE = `You are a software developer taking an English level test. Answer naturally — don't try to sound smarter than you are.`

const EXAMINER_CONTEXT = `This is a short English level assessment. The student is going to be evaluated based on their answers.`

/**
 * Sugiere un nivel CEFR basado en el score promedio del feedback.
 * Es una heurística simple — el usuario siempre puede ajustar.
 */
function suggestLevel(grammar: number | null, fluency: number | null, vocab: number | null): string {
  const scores = [grammar, fluency, vocab].filter((s): s is number => s !== null)
  if (scores.length === 0) return ''
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length
  if (avg < 35) return 'A1'
  if (avg < 55) return 'A2'
  if (avg < 75) return 'B1'
  if (avg < 90) return 'B2'
  return 'C1'
}

export default function Onboarding() {
  const navigate = useNavigate()
  const { user, setAuth, token } = useAuthStore()
  const [step, setStep] = useState<'loading' | 'welcome' | 'level' | 'vertical'>('loading')
  const [selectedLevel, setSelectedLevel] = useState<string>('')
  const [suggestedLevel, setSuggestedLevel] = useState<string>('')
  const [selectedVertical, setSelectedVertical] = useState<Vertical | ''>('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .get<Conversation[]>('/conversations/?limit=5')
      .then((res) => {
        if (cancelled) return
        const lastFinished = res.data.find(
          (c) => c.is_free_roleplay && c.ended_at && c.grammar_score !== null,
        )
        if (lastFinished) {
          const suggested = suggestLevel(
            lastFinished.grammar_score,
            lastFinished.fluency_score,
            lastFinished.vocabulary_score,
          )
          setSuggestedLevel(suggested)
          setSelectedLevel(suggested)
          setStep('level')
        } else {
          setStep('welcome')
        }
      })
      .catch(() => !cancelled && setStep('welcome'))
    return () => {
      cancelled = true
    }
  }, [])

  const startDiagnostic = () => {
    const params = new URLSearchParams({
      ai: EXAMINER_AI_ROLE,
      user: EXAMINER_USER_ROLE,
      context: EXAMINER_CONTEXT,
    })
    navigate(`/conversation/free?${params.toString()}`)
  }

  const handleLevelSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!selectedLevel) return
    setStep('vertical')
  }

  const handleVerticalSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!selectedLevel || !selectedVertical || submitting) return
    setSubmitting(true)
    try {
      await api.post('/users/me/onboarding/complete', {
        cefr_level: selectedLevel,
        primary_vertical: selectedVertical,
      })
      if (user && token) {
        setAuth(
          { ...user, onboarding_completed: true, primary_vertical: selectedVertical as Vertical },
          token,
        )
      }
      navigate('/dashboard')
    } catch {
      setSubmitting(false)
    }
  }

  if (step === 'loading') return <FullPageSpinner />

  // ─── Bienvenida ───
  if (step === 'welcome') {
    return (
      <Shell>
        <Card className="space-y-6 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 text-white">
            <Mic className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Welcome to Voxceed, {user?.name?.split(' ')[0]}!</h1>
            <p className="mt-3 text-sm leading-relaxed text-gray-300">
              To personalize your experience, we'll do a quick English level check. It's a{' '}
              <span className="font-medium text-primary-300">2-minute spoken conversation</span> with our AI. Just answer
              naturally — you'll set your level at the end.
            </p>
          </div>

          <Alert tone="info" className="text-left">
            <span className="flex items-center gap-1.5 font-medium">
              <Lightbulb className="h-4 w-4" /> Tip
            </span>
            <span className="mt-0.5 block">Don't try to sound smarter than you are. We're calibrating for YOU.</span>
          </Alert>

          <div className="space-y-2 pt-1">
            <Button onClick={startDiagnostic} fullWidth size="lg">
              <Mic className="h-4 w-4" /> Start the diagnostic
            </Button>
            <Button onClick={() => setStep('level')} variant="ghost" fullWidth>
              Skip — I'll choose my level manually
            </Button>
          </div>
        </Card>
      </Shell>
    )
  }

  // ─── Nivel ───
  if (step === 'level') {
    return (
      <Shell>
        <form onSubmit={handleLevelSubmit}>
          <Card className="space-y-6 p-8">
            <div className="text-center">
              <StepDots active={0} />
              <h1 className="mt-3 text-2xl font-bold">What's your English level?</h1>
              {suggestedLevel ? (
                <p className="mt-2 text-sm text-gray-400">
                  Based on your test, we suggest{' '}
                  <span className="font-semibold text-primary-400">{suggestedLevel}</span>. Adjust if you disagree.
                </p>
              ) : (
                <p className="mt-2 text-sm text-gray-400">Pick the one that best describes you. You can change it later.</p>
              )}
            </div>

            <div className="space-y-2">
              {CEFR_LEVELS.map((lvl) => (
                <SelectableRow
                  key={lvl.value}
                  selected={selectedLevel === lvl.value}
                  onSelect={() => setSelectedLevel(lvl.value)}
                  title={lvl.label}
                  description={lvl.description}
                  badge={suggestedLevel === lvl.value ? 'Suggested' : undefined}
                />
              ))}
            </div>

            <Button type="submit" fullWidth size="lg" disabled={!selectedLevel}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
            <button
              type="button"
              onClick={startDiagnostic}
              className="w-full py-1 text-sm text-gray-400 transition-colors hover:text-white"
            >
              {suggestedLevel ? 'Retake the test instead' : 'Take a quick spoken test instead'}
            </button>
          </Card>
        </form>
      </Shell>
    )
  }

  // ─── Vertical ───
  return (
    <Shell>
      <form onSubmit={handleVerticalSubmit}>
        <Card className="space-y-6 p-8">
          <div className="text-center">
            <StepDots active={1} />
            <h1 className="mt-3 text-2xl font-bold">What's your role in tech?</h1>
            <p className="mt-2 text-sm text-gray-400">
              We'll prioritize scenarios for your area and use examples relevant to you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {VERTICAL_ORDER.map((v) => {
              const Icon = VERTICAL_ICONS[v]
              return (
                <SelectableRow
                  key={v}
                  selected={selectedVertical === v}
                  onSelect={() => setSelectedVertical(v)}
                  icon={<Icon className="h-5 w-5" />}
                  title={VERTICAL_LABELS[v]}
                  description={VERTICAL_DESCRIPTIONS[v]}
                />
              )
            })}
          </div>

          <p className="text-center text-xs text-gray-500">You can change this anytime in Profile.</p>

          <Button type="submit" fullWidth size="lg" loading={submitting} disabled={!selectedVertical}>
            {submitting ? 'Saving…' : 'Finish setup'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </Button>
        </Card>
      </form>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <FadeIn className="w-full max-w-xl">{children}</FadeIn>
    </div>
  )
}

function StepDots({ active }: { active: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      <span className="text-xs uppercase tracking-wider text-gray-500">Step {active + 1} of 2</span>
      <div className="flex gap-1">
        {[0, 1].map((i) => (
          <span
            key={i}
            className={cn('h-1.5 w-6 rounded-full transition-colors', i <= active ? 'bg-primary-500' : 'bg-white/10')}
          />
        ))}
      </div>
    </div>
  )
}

function SelectableRow({
  selected,
  onSelect,
  title,
  description,
  icon,
  badge,
}: {
  selected: boolean
  onSelect: () => void
  title: string
  description: string
  icon?: React.ReactNode
  badge?: string
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition-all',
        selected
          ? 'border-primary-500 bg-primary-500/10'
          : 'border-white/5 bg-surface-900/60 hover:border-white/15',
      )}
    >
      {icon && (
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors',
            selected ? 'bg-primary-500/20 text-primary-300' : 'bg-white/5 text-gray-400',
          )}
        >
          {icon}
        </span>
      )}
      <div className="flex-1">
        <div className="font-semibold">{title}</div>
        <div className="mt-0.5 text-xs text-gray-400">{description}</div>
      </div>
      {badge && (
        <span className="rounded-full bg-primary-500/20 px-2 py-1 text-[10px] uppercase tracking-wider text-primary-300">
          {badge}
        </span>
      )}
    </button>
  )
}

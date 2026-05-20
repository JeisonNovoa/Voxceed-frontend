/**
 * Sesión de repaso de vocabulario con tarjetas tipo Anki.
 */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { PartyPopper, Sparkles, X } from 'lucide-react'

import api from '../services/api'
import { Button, Card, FullPageSpinner, FadeIn } from '../components/ui'
import { cn } from '../lib/cn'

interface VocabWord {
  id: number
  word: string
  translation: string
  context_sentence: string | null
}

interface VocabResponse {
  total: number
  words: VocabWord[]
}

type Quality = 0 | 3 | 4 | 5

const QUALITY_OPTIONS: { label: string; quality: Quality; classes: string; hint: string }[] = [
  { label: 'Forgot', quality: 0, classes: 'bg-danger-500 hover:bg-danger-600', hint: "Didn't remember" },
  { label: 'Hard', quality: 3, classes: 'bg-warning-500 hover:bg-warning-600', hint: 'Took effort' },
  { label: 'Good', quality: 4, classes: 'bg-success-500 hover:bg-success-600', hint: 'Remembered it' },
  { label: 'Easy', quality: 5, classes: 'bg-primary-500 hover:bg-primary-600', hint: 'Very easy' },
]

export default function VocabularyReview() {
  const navigate = useNavigate()
  const [words, setWords] = useState<VocabWord[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [reviewed, setReviewed] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api
      .get<VocabResponse>('/vocabulary/due')
      .then((res) => setWords(res.data.words))
      .finally(() => setLoading(false))
  }, [])

  const handleAnswer = async (quality: Quality) => {
    const word = words[currentIdx]
    if (!word || submitting) return
    setSubmitting(true)
    try {
      await api.post(`/vocabulary/${word.id}/review`, { quality })
    } catch {
      // Si falla, igual avanzamos para no bloquear al usuario.
    } finally {
      setSubmitting(false)
      setReviewed((n) => n + 1)
      setShowAnswer(false)
      setCurrentIdx((idx) => idx + 1)
    }
  }

  if (loading) return <FullPageSpinner label="Loading words…" />

  if (words.length === 0) {
    return (
      <FinishScreen
        icon={<PartyPopper className="h-8 w-8" />}
        title="All caught up!"
        description="You have no words to review right now. Come back tomorrow or keep practicing to add new vocabulary."
        actions={
          <>
            <Button onClick={() => navigate('/practice')}>Practice</Button>
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
          </>
        }
      />
    )
  }

  if (currentIdx >= words.length) {
    return (
      <FinishScreen
        icon={<Sparkles className="h-8 w-8" />}
        title="Review complete!"
        description={`You reviewed ${reviewed} word${reviewed === 1 ? '' : 's'}. Great work — see you tomorrow!`}
        actions={<Button onClick={() => navigate('/dashboard')}>Back to dashboard</Button>}
      />
    )
  }

  const word = words[currentIdx]
  const progress = ((currentIdx + 1) / words.length) * 100

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header sticky: salida clara + progreso */}
      <header className="sticky top-0 z-10 border-b border-white/5 bg-surface-900/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-6 py-3">
          <span className="text-sm font-semibold tracking-tight text-gray-300">Vocabulary review</span>
          <span className="text-sm text-gray-400">
            {currentIdx + 1} / {words.length}
          </span>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-gray-300 transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" /> Exit
          </button>
        </div>
        <div className="h-1 w-full bg-surface-800">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-500 to-accent-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={word.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-2xl"
          >
            <Card className="space-y-6 p-8 text-center md:p-12">
              <p className="text-xs uppercase tracking-wider text-gray-500">English</p>
              <h2 className="text-4xl font-bold md:text-5xl">{word.word}</h2>

              {word.context_sentence && <p className="text-sm italic text-gray-400">"{word.context_sentence}"</p>}

              {showAnswer ? (
                <>
                  <div className="space-y-2 border-t border-white/10 pt-6">
                    <p className="text-xs uppercase tracking-wider text-gray-500">Spanish</p>
                    <p className="text-3xl font-semibold text-primary-300">{word.translation}</p>
                  </div>

                  <div>
                    <p className="mb-3 text-xs text-gray-500">How well did you remember?</p>
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                      {QUALITY_OPTIONS.map((opt) => (
                        <button
                          key={opt.quality}
                          onClick={() => handleAnswer(opt.quality)}
                          disabled={submitting}
                          className={cn(
                            'flex flex-col items-center rounded-xl py-3 font-semibold text-white transition-all active:scale-[0.97] disabled:opacity-50',
                            opt.classes,
                          )}
                        >
                          <span>{opt.label}</span>
                          <span className="text-[10px] font-normal opacity-80">{opt.hint}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <Button size="lg" onClick={() => setShowAnswer(true)}>
                  Show answer
                </Button>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function FinishScreen({
  icon,
  title,
  description,
  actions,
}: {
  icon: React.ReactNode
  title: string
  description: string
  actions: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <FadeIn className="w-full max-w-md">
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-400">
            {icon}
          </div>
          <h2 className="mb-2 text-xl font-semibold">{title}</h2>
          <p className="mb-6 text-sm text-gray-400">{description}</p>
          <div className="flex justify-center gap-2">{actions}</div>
        </Card>
      </FadeIn>
    </div>
  )
}

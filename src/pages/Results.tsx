import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Inbox, Lightbulb, PartyPopper } from 'lucide-react'

import api from '../services/api'
import { useConversationStore } from '../store/conversationStore'
import type { ConversationFeedback } from '../types'
import { Button, Card, FullPageSpinner, FadeIn } from '../components/ui'
import { cn } from '../lib/cn'

export default function Results() {
  const navigate = useNavigate()
  const { conversationId } = useParams()
  const { feedback: storeFeedback } = useConversationStore()
  const [feedback, setFeedback] = useState<ConversationFeedback | null>(storeFeedback)
  const [loading, setLoading] = useState<boolean>(!storeFeedback)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (storeFeedback) {
      setFeedback(storeFeedback)
      setLoading(false)
      return
    }
    if (!conversationId) {
      navigate('/practice')
      return
    }
    setLoading(true)
    api
      .get<{ feedback: ConversationFeedback | null }>(`/conversations/${conversationId}`)
      .then((res) => {
        if (res.data.feedback) setFeedback(res.data.feedback)
        else setError('Feedback is not ready yet for this conversation.')
      })
      .catch(() => setError('Could not load this conversation.'))
      .finally(() => setLoading(false))
  }, [conversationId, storeFeedback, navigate])

  if (loading) return <FullPageSpinner label="Loading your feedback…" />

  if (error || !feedback) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <FadeIn className="w-full max-w-md">
          <Card className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-700 text-gray-400">
              <Inbox className="h-7 w-7" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">No feedback available</h2>
            <p className="mb-6 text-sm text-gray-400">
              {error ?? 'This conversation does not have feedback yet. It may have been too short.'}
            </p>
            <Button onClick={() => navigate('/dashboard')}>Back to dashboard</Button>
          </Card>
        </FadeIn>
      </div>
    )
  }

  const scores = [
    { label: 'Grammar', value: feedback.grammar_score },
    { label: 'Fluency', value: feedback.fluency_score },
    { label: 'Vocabulary', value: feedback.vocabulary_score },
  ]
  const avgScore = Math.round(scores.reduce((a, s) => a + s.value, 0) / scores.length)

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <FadeIn className="text-center">
          <div
            className={cn(
              'mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl',
              avgScore >= 75 ? 'bg-success-500/15 text-success-400' : avgScore >= 50 ? 'bg-warning-500/15 text-warning-400' : 'bg-primary-500/15 text-primary-400',
            )}
          >
            {avgScore >= 50 ? <PartyPopper className="h-8 w-8" /> : <BookOpen className="h-8 w-8" />}
          </div>
          <h1 className="text-2xl font-bold">Conversation complete!</h1>
          <p className="mt-1 text-sm text-gray-400">Here's how you did</p>
        </FadeIn>

        {/* Score rings */}
        <div className="grid grid-cols-3 gap-4">
          {scores.map((s, i) => (
            <ScoreRing key={s.label} label={s.label} value={s.value} delay={i * 0.1} />
          ))}
        </div>

        {feedback.top_errors.length > 0 && (
          <Card className="space-y-3 p-5">
            <h3 className="text-sm font-semibold text-gray-300">Top corrections</h3>
            <ul className="space-y-2">
              {feedback.top_errors.map((err, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-400">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger-400" />
                  {err}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {feedback.new_words.length > 0 && (
          <Card className="space-y-3 p-5">
            <h3 className="text-sm font-semibold text-gray-300">New vocabulary</h3>
            <div className="space-y-1.5">
              {feedback.new_words.map((w, i) => (
                <div key={i} className="flex justify-between rounded-lg bg-surface-900/50 px-3 py-2 text-sm">
                  <span className="font-medium text-primary-300">{w.word}</span>
                  <span className="text-gray-400">{w.translation}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {feedback.tips.length > 0 && (
          <Card className="space-y-3 p-5">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-gray-300">
              <Lightbulb className="h-4 w-4 text-warning-400" /> Tips for next time
            </h3>
            <ul className="space-y-2">
              {feedback.tips.map((tip, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-400">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary-400" />
                  {tip}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <div className="flex gap-3">
          <Button onClick={() => navigate('/practice')} fullWidth size="lg">
            Practice again
          </Button>
          <Button onClick={() => navigate('/dashboard')} variant="secondary" fullWidth size="lg">
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  )
}

function ScoreRing({ label, value, delay }: { label: string; value: number; delay: number }) {
  const color = value >= 75 ? '#34d399' : value >= 50 ? '#fbbf24' : '#f87171'
  const radius = 30
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <Card className="flex flex-col items-center p-4">
      <div className="relative h-20 w-20">
        <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
          <motion.circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, delay, ease: 'easeOut' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold" style={{ color }}>
          {value}
        </span>
      </div>
      <p className="mt-2 text-xs text-gray-400">{label}</p>
    </Card>
  )
}

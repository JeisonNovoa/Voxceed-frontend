import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Clock, Flame, Mic, Sparkles, TrendingUp, type LucideIcon } from 'lucide-react'

import api from '../services/api'
import AppLayout from '../components/AppLayout'
import { Button, Card, PageHeader } from '../components/ui'
import type { UserProgress } from '../types'
import { cn } from '../lib/cn'

interface TimelineItem {
  id: number
  date: string | null
  minutes: number
  grammar_score: number | null
  fluency_score: number | null
  vocabulary_score: number | null
  xp_earned: number | null
}

interface StatsSummary {
  days: number
  total_conversations: number
  total_minutes: number
  total_xp_earned: number
  new_words_learned: number
  avg_grammar: number | null
  avg_fluency: number | null
  avg_vocabulary: number | null
  timeline: TimelineItem[]
}

interface VocabWord {
  id: number
  word: string
  translation: string
}

interface VocabResponse {
  total: number
  words: VocabWord[]
}

export default function ProgressPage() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [stats, setStats] = useState<StatsSummary | null>(null)
  const [vocab, setVocab] = useState<VocabWord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.get<UserProgress>('/users/me/progress'),
      api.get<StatsSummary>('/conversations/stats/summary?days=30'),
      api.get<VocabResponse>('/vocabulary/?limit=30'),
    ])
      .then(([pRes, sRes, vRes]) => {
        if (cancelled) return
        setProgress(pRes.data)
        setStats(sRes.data)
        setVocab(vRes.data.words)
      })
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <AppLayout>
      <PageHeader title="Your progress" subtitle="Last 30 days" />

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-24" />
            ))}
          </div>
          <div className="skeleton h-40" />
        </div>
      ) : (
        <div className="space-y-8">
          {progress && stats && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <BigStat icon={Flame} tone="warning" label="Current streak" value={`${progress.streak_days}`} hint={`Best: ${progress.longest_streak}`} />
              <BigStat icon={TrendingUp} tone="primary" label="Level" value={progress.level_name} hint={`${progress.xp.toLocaleString()} XP`} />
              <BigStat icon={Clock} tone="accent" label="Minutes" value={Math.round(stats.total_minutes).toString()} hint={`${stats.total_conversations} sessions`} />
              <BigStat icon={BookOpen} tone="primary" label="New words" value={stats.new_words_learned.toString()} hint="last 30 days" />
            </div>
          )}

          {stats && stats.avg_grammar !== null && (
            <Card className="space-y-4 p-6">
              <h2 className="font-semibold">Average scores</h2>
              <div className="grid grid-cols-3 gap-4">
                <ScoreBar label="Grammar" value={stats.avg_grammar ?? 0} />
                <ScoreBar label="Fluency" value={stats.avg_fluency ?? 0} />
                <ScoreBar label="Vocabulary" value={stats.avg_vocabulary ?? 0} />
              </div>
            </Card>
          )}

          {stats && stats.timeline.length > 0 && (
            <Card className="space-y-4 p-6">
              <h2 className="font-semibold">Score over time</h2>
              <Sparkline data={stats.timeline} />
              <p className="text-xs text-gray-500">Each bar is one conversation. Higher = better grammar score.</p>
            </Card>
          )}

          <Card className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Recent vocabulary</h2>
              {vocab.length > 0 && <span className="text-xs text-gray-500">{vocab.length} words</span>}
            </div>
            {vocab.length === 0 ? (
              <p className="text-sm text-gray-500">No vocabulary yet. Words you learn during conversations will show up here.</p>
            ) : (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {vocab.slice(0, 12).map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-lg bg-surface-900/50 px-3 py-2">
                    <span className="text-sm font-medium text-primary-300">{w.word}</span>
                    <span className="text-sm text-gray-400">{w.translation}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {stats && stats.total_conversations === 0 && (
            <div className="space-y-3 rounded-2xl border border-primary-500/20 bg-primary-500/10 p-6 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-primary-400" />
              <p className="text-sm text-primary-200">Practice a conversation to start seeing your progress here.</p>
              <Button onClick={() => navigate('/practice')} size="sm">
                <Mic className="h-4 w-4" /> Start practicing
              </Button>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  )
}

type Tone = 'primary' | 'accent' | 'warning'
const TONE_CLASSES: Record<Tone, string> = {
  primary: 'text-primary-400 bg-primary-500/10',
  accent: 'text-accent-400 bg-accent-500/10',
  warning: 'text-warning-400 bg-warning-500/10',
}

function BigStat({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: LucideIcon
  tone: Tone
  label: string
  value: string
  hint?: string
}) {
  return (
    <Card className="p-5">
      <div className={cn('mb-2 flex h-9 w-9 items-center justify-center rounded-lg', TONE_CLASSES[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-0.5 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </Card>
  )
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const colorClass = value >= 75 ? 'bg-success-500' : value >= 50 ? 'bg-warning-500' : 'bg-danger-500'
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-gray-400">
        <span>{label}</span>
        <span className="font-medium text-white">{Math.round(value)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-900">
        <div className={cn('h-full', colorClass)} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function Sparkline({ data }: { data: TimelineItem[] }) {
  const scored = data.filter((d) => d.grammar_score !== null)
  if (scored.length === 0) return <p className="text-sm text-gray-500">No scored conversations yet.</p>

  return (
    <div className="flex h-24 items-end gap-1">
      {scored.map((d) => {
        const v = d.grammar_score ?? 0
        const colorClass = v >= 75 ? 'bg-success-500' : v >= 50 ? 'bg-warning-500' : 'bg-danger-500'
        return (
          <div
            key={d.id}
            className={cn('flex-1 rounded-t opacity-80 transition-opacity hover:opacity-100', colorClass)}
            style={{ height: `${Math.max(v, 5)}%` }}
            title={`Score: ${v}`}
          />
        )
      })}
    </div>
  )
}

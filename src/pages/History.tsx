import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Drama, Mic, Target } from 'lucide-react'

import api from '../services/api'
import AppLayout from '../components/AppLayout'
import { Button, EmptyState, PageHeader, StaggerList, StaggerItem } from '../components/ui'
import type { Conversation } from '../types'
import { cn } from '../lib/cn'

export default function History() {
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<Conversation[]>('/conversations/?limit=50&finished_only=true')
      .then((r) => setConversations(r.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <PageHeader
        title="Conversation history"
        subtitle={
          loading
            ? 'Loading…'
            : `${conversations.length} session${conversations.length === 1 ? '' : 's'} completed`
        }
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-20" />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={Mic}
          title="No conversations yet"
          description="Your past practice sessions and their feedback will show up here."
          action={<Button onClick={() => navigate('/practice')}>Start practicing</Button>}
        />
      ) : (
        <StaggerList className="space-y-3">
          {conversations.map((c) => (
            <StaggerItem key={c.id}>
              <button
                onClick={() => navigate(`/results/${c.id}`)}
                className="group w-full rounded-2xl border border-white/5 bg-surface-800 p-5 text-left transition-all hover:border-primary-500/40 hover:shadow-card-hover"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400">
                      {c.is_free_roleplay ? <Drama className="h-5 w-5" /> : <Target className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold transition-colors group-hover:text-primary-300">
                        {c.is_free_roleplay ? 'Free roleplay' : 'Scenario practice'}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {formatDate(c.started_at)} · {formatDuration(c.duration_seconds)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    {c.grammar_score !== null && <ScoreDot label="Grammar" value={c.grammar_score} />}
                    {c.fluency_score !== null && <ScoreDot label="Fluency" value={c.fluency_score} />}
                    {c.xp_earned > 0 && <span className="text-xs font-medium text-primary-400">+{c.xp_earned} XP</span>}
                    <ChevronRight className="h-4 w-4 text-gray-600 transition-colors group-hover:text-primary-400" />
                  </div>
                </div>
              </button>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </AppLayout>
  )
}

function ScoreDot({ label, value }: { label: string; value: number }) {
  const color = value >= 75 ? 'text-success-400' : value >= 50 ? 'text-warning-400' : 'text-danger-400'
  return (
    <div className="text-center">
      <div className={cn('text-sm font-bold', color)}>{Math.round(value)}</div>
      <div className="text-[9px] uppercase tracking-wider text-gray-500">{label}</div>
    </div>
  )
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  return `${Math.floor(seconds / 60)} min`
}

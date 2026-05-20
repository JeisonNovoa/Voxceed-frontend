import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sprout, Trophy } from 'lucide-react'

import api from '../services/api'
import AppLayout from '../components/AppLayout'
import { Button, EmptyState, PageHeader } from '../components/ui'
import { cn } from '../lib/cn'

interface LeaderboardEntry {
  rank: number
  user_id: string
  name: string
  xp_this_week: number
  is_me: boolean
}

interface LeaderboardResponse {
  week_start: string
  top: LeaderboardEntry[]
  me: {
    rank: number | null
    xp_this_week: number
    total_participants: number
  }
}

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function Leaderboard() {
  const navigate = useNavigate()
  const [data, setData] = useState<LeaderboardResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<LeaderboardResponse>('/leaderboard/weekly')
      .then((r) => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  const weekLabel = data?.week_start
    ? new Date(data.week_start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : ''

  return (
    <AppLayout maxWidth="md">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            Weekly leaderboard <Trophy className="h-6 w-6 text-warning-400" />
          </span>
        }
        subtitle={loading ? 'Loading…' : `Top XP earners this week (since ${weekLabel}). Resets every Monday.`}
      />

      {loading ? (
        <div className="skeleton h-80" />
      ) : data && data.top.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="No one has earned XP this week yet"
          description="Be the first! Start a conversation to claim the #1 spot."
          action={<Button onClick={() => navigate('/practice')}>Start practicing</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/5 bg-surface-800">
          <ul>
            {data?.top.map((entry) => (
              <li
                key={entry.user_id}
                className={cn(
                  'flex items-center justify-between border-b border-white/5 px-5 py-4 last:border-b-0',
                  entry.is_me && 'bg-primary-500/10',
                )}
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="w-8 text-center text-lg font-semibold text-gray-300">
                    {MEDALS[entry.rank] ?? `#${entry.rank}`}
                  </span>
                  <span className={cn('truncate', entry.is_me && 'font-semibold text-primary-200')}>
                    {entry.name}
                    {entry.is_me && <span className="ml-2 text-xs text-primary-400">(you)</span>}
                  </span>
                </div>
                <span className="whitespace-nowrap text-sm font-medium text-gray-300">
                  {entry.xp_this_week.toLocaleString()} XP
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data && data.me.rank && data.me.rank > 10 && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-primary-500/30 bg-surface-800 p-4">
          <div className="flex items-center gap-3">
            <span className="w-8 text-center text-lg">#{data.me.rank}</span>
            <span className="font-semibold text-primary-200">You</span>
          </div>
          <span className="text-sm font-medium text-gray-300">{data.me.xp_this_week.toLocaleString()} XP</span>
        </div>
      )}

      {data && !loading && (
        <p className="mt-4 text-center text-xs text-gray-500">
          {data.me.total_participants} player{data.me.total_participants === 1 ? '' : 's'} this week
        </p>
      )}
    </AppLayout>
  )
}

import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'

import api from '../services/api'
import AppLayout from '../components/AppLayout'
import { PageHeader, StaggerList, StaggerItem } from '../components/ui'
import { cn } from '../lib/cn'

interface Badge {
  id: string
  emoji: string
  name: string
  description: string
  earned: boolean
  earned_at: string | null
}

interface BadgesResponse {
  total: number
  earned_count: number
  badges: Badge[]
}

export default function BadgesPage() {
  const [data, setData] = useState<BadgesResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<BadgesResponse>('/badges/')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AppLayout>
      <PageHeader
        title="Badges"
        subtitle={loading ? 'Loading…' : `${data?.earned_count ?? 0} of ${data?.total ?? 0} unlocked`}
      />

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-36" />
          ))}
        </div>
      ) : (
        <StaggerList className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {data?.badges.map((b) => (
            <StaggerItem key={b.id}>
              <BadgeCard badge={b} />
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </AppLayout>
  )
}

function BadgeCard({ badge }: { badge: Badge }) {
  return (
    <div
      className={cn(
        'rounded-2xl border-2 p-5 text-center transition-all',
        badge.earned
          ? 'border-primary-500/40 bg-primary-500/10 hover:-translate-y-0.5'
          : 'border-white/5 bg-surface-800 opacity-70',
      )}
    >
      <div className={cn('mb-2 text-4xl', !badge.earned && 'grayscale')}>
        {badge.earned ? badge.emoji : <Lock className="mx-auto h-9 w-9 text-gray-600" />}
      </div>
      <h3 className={cn('text-sm font-semibold', badge.earned ? 'text-white' : 'text-gray-400')}>{badge.name}</h3>
      <p className="mt-1 text-xs text-gray-500">{badge.description}</p>
      {badge.earned && badge.earned_at && (
        <p className="mt-2 text-[10px] text-primary-400">{new Date(badge.earned_at).toLocaleDateString()}</p>
      )}
    </div>
  )
}

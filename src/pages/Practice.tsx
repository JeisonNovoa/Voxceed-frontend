import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Drama, Sprout } from 'lucide-react'

import AppLayout from '../components/AppLayout'
import { Badge, PageHeader, EmptyState, StaggerList, StaggerItem } from '../components/ui'
import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import type { Difficulty, Scenario } from '../types'
import { VERTICAL_ICONS, VERTICAL_LABELS } from '../utils/verticals'

const DIFFICULTY_TONE: Record<Difficulty, 'success' | 'warning' | 'danger'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'danger',
}

export default function Practice() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // El backend filtra automáticamente por la vertical del usuario actual
    api.get<Scenario[]>('/scenarios/').then((r) => {
      setScenarios(r.data)
      setLoading(false)
    })
  }, [])

  const VerticalIcon = user?.primary_vertical ? VERTICAL_ICONS[user.primary_vertical] : null
  const verticalLabel = user?.primary_vertical ? VERTICAL_LABELS[user.primary_vertical] : ''

  return (
    <AppLayout>
      <PageHeader
        title="Choose a scenario"
        subtitle={
          user?.primary_vertical ? (
            <>
              Scenarios for{' '}
              <span className="inline-flex items-center gap-1 font-medium text-primary-400">
                {VerticalIcon && <VerticalIcon className="h-3.5 w-3.5" />}
                {verticalLabel}
              </span>
              . Want another area?{' '}
              <Link to="/profile" className="text-primary-400 hover:underline">
                Change in Profile
              </Link>
            </>
          ) : (
            'Or create your own with Free Roleplay'
          )
        }
      />

      {/* Free Roleplay CTA */}
      <button
        onClick={() => navigate('/free-roleplay')}
        className="group mb-6 w-full overflow-hidden rounded-2xl border border-primary-500/30 bg-gradient-to-r from-primary-500/10 to-accent-500/10 p-5 text-left transition-all hover:border-primary-500/60 hover:shadow-glow"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/20 text-primary-300">
            <Drama className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h3 className="flex items-center gap-2 font-semibold transition-colors group-hover:text-primary-300">
              Free Roleplay
            </h3>
            <p className="text-sm text-gray-400">Define your own roles and practice any situation</p>
          </div>
          <ArrowRight className="h-5 w-5 text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-primary-400" />
        </div>
      </button>

      {/* Scenarios grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28" />
          ))}
        </div>
      ) : scenarios.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="No scenarios for your area yet"
          description="Try Free Roleplay to design your own conversation."
        />
      ) : (
        <StaggerList className="grid gap-4 md:grid-cols-2">
          {scenarios.map((s) => (
            <StaggerItem key={s.id}>
              <button
                onClick={() => navigate(`/scenarios/${s.id}`)}
                className="group h-full w-full rounded-2xl border border-white/5 bg-surface-800 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-card-hover"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-semibold transition-colors group-hover:text-primary-300">{s.title}</h3>
                  <Badge tone={DIFFICULTY_TONE[s.difficulty]}>{s.difficulty}</Badge>
                </div>
                <p className="text-sm text-gray-400">{s.description}</p>
              </button>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </AppLayout>
  )
}

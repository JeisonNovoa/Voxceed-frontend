import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  GraduationCap,
  History as HistoryIcon,
  Medal,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import AppLayout from '../components/AppLayout'
import { Badge, Card, StaggerList, StaggerItem } from '../components/ui'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'
import type { Scenario, UserProgress } from '../types'

interface RecommendedResponse {
  scenario_of_the_day: Scenario | null
  recommended: Scenario[]
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [scenarioOfDay, setScenarioOfDay] = useState<Scenario | null>(null)

  useEffect(() => {
    api.get<UserProgress>('/users/me/progress').then((r) => setProgress(r.data))
    api
      .get<RecommendedResponse>('/scenarios/recommended')
      .then((r) => setScenarioOfDay(r.data.scenario_of_the_day))
      .catch(() => undefined)
  }, [])

  return (
    <AppLayout>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Hey, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p className="mt-1 text-sm text-gray-400">Ready to practice today?</p>
        </div>
        <Badge tone={user?.plan === 'pro' ? 'warning' : 'neutral'}>
          {user?.plan === 'pro' ? (
            <>
              <Star className="h-3 w-3" /> Pro
            </>
          ) : (
            'Free plan'
          )}
        </Badge>
      </div>

      {/* Stats */}
      {progress && (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard icon={Flame} label="Streak" value={`${progress.streak_days}`} suffix="days" tone="warning" />
          <StatCard icon={TrendingUp} label="Level" value={progress.level_name} tone="primary" />
          <StatCard icon={Zap} label="XP" value={progress.xp.toLocaleString()} tone="accent" />
          <StatCard
            icon={Clock}
            label="Minutes"
            value={Math.round(progress.total_minutes_practiced).toString()}
            tone="primary"
          />
        </div>
      )}

      {/* Cuerpo: hero a la izquierda + atajos a la derecha (llena el ancho en desktop) */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {/* Scenario of the day / CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-6 md:p-8"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-500 to-accent-600" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-6 h-40 w-40 rounded-full bg-accent-400/20 blur-2xl" />
          <div className="relative">
            {scenarioOfDay ? (
              <>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-100">
                  <Sparkles className="h-3.5 w-3.5" /> Today's recommended scenario
                </p>
                <h2 className="mt-3 text-2xl font-bold md:text-3xl">{scenarioOfDay.title}</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-100">{scenarioOfDay.description}</p>
              </>
            ) : (
              <>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-100">
                  <Sparkles className="h-3.5 w-3.5" /> Get started
                </p>
                <h2 className="mt-3 text-2xl font-bold md:text-3xl">Start practicing now</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-100">
                  Choose a scenario and speak with your AI tutor.
                </p>
              </>
            )}
          </div>
          <div className="relative mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => (scenarioOfDay ? navigate(`/scenarios/${scenarioOfDay.id}`) : navigate('/practice'))}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-primary-700 transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {scenarioOfDay ? 'Practice this' : 'Practice'} <ArrowRight className="h-4 w-4" />
            </button>
            {scenarioOfDay && (
              <Link
                to="/practice"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse all
              </Link>
            )}
          </div>
        </motion.div>

        {/* Shortcuts */}
        <StaggerList className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <ShortcutCard to="/vocabulary/review" icon={BookOpen} title="Review vocab" subtitle="Practice your saved words" />
          <ShortcutCard to="/history" icon={HistoryIcon} title="History" subtitle="Past conversations" />
          <ShortcutCard to="/badges" icon={Medal} title="Badges" subtitle="Achievements unlocked" />
          <ShortcutCard to="/leaderboard" icon={Trophy} title="Leaderboard" subtitle="Weekly ranking" />
        </StaggerList>
      </div>

      {/* Certificates — fila ancha al pie */}
      <Link
        to="/certificates"
        className="group mt-4 flex items-center gap-3 rounded-2xl border border-white/5 bg-surface-800 p-4 transition-all hover:border-primary-500/40 hover:shadow-card-hover"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 transition-colors group-hover:bg-primary-500/20">
          <GraduationCap className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-tight transition-colors group-hover:text-primary-300">Certificates</p>
          <p className="mt-0.5 text-xs text-gray-500">Download proof of your English level as you earn XP</p>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-gray-600 transition-colors group-hover:text-primary-400" />
      </Link>
    </AppLayout>
  )
}

type Tone = 'primary' | 'accent' | 'warning'

const TONE_CLASSES: Record<Tone, string> = {
  primary: 'text-primary-400 bg-primary-500/10',
  accent: 'text-accent-400 bg-accent-500/10',
  warning: 'text-warning-400 bg-warning-500/10',
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: LucideIcon
  label: string
  value: string
  suffix?: string
  tone: Tone
}) {
  return (
    <Link to="/progress">
      <Card interactive className="flex items-center gap-3 p-4">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE_CLASSES[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-400">{label}</p>
          <p className="truncate text-lg font-bold leading-tight">
            {value}
            {suffix && <span className="ml-1 text-xs font-medium text-gray-500">{suffix}</span>}
          </p>
        </div>
      </Card>
    </Link>
  )
}

function ShortcutCard({
  to,
  icon: Icon,
  title,
  subtitle,
}: {
  to: string
  icon: LucideIcon
  title: string
  subtitle: string
}) {
  return (
    <StaggerItem>
      <Link
        to={to}
        className="group flex h-full items-center gap-3 rounded-2xl border border-white/5 bg-surface-800 p-4 transition-all hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-card-hover"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 transition-colors group-hover:bg-primary-500/20">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium leading-tight transition-colors group-hover:text-primary-300">{title}</p>
          <p className="mt-0.5 truncate text-xs text-gray-500">{subtitle}</p>
        </div>
      </Link>
    </StaggerItem>
  )
}

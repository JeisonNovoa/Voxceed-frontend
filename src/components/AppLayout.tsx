import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  GraduationCap,
  History as HistoryIcon,
  LayoutDashboard,
  LogOut,
  Medal,
  Menu,
  Mic,
  Trophy,
  X,
} from 'lucide-react'

import { useAuthStore } from '../store/authStore'
import { verticalLabel } from '../utils/verticals'
import { cn } from '../lib/cn'

interface NavItem {
  to: string
  label: string
  icon: typeof LayoutDashboard
}

const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/practice', label: 'Practice', icon: Mic },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/vocabulary/review', label: 'Vocabulary', icon: BookOpen },
  { to: '/history', label: 'History', icon: HistoryIcon },
  { to: '/badges', label: 'Badges', icon: Medal },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/certificates', label: 'Certificates', icon: GraduationCap },
]

interface AppLayoutProps {
  children: React.ReactNode
  /** Ancho máximo del contenido. */
  maxWidth?: 'md' | 'lg' | 'xl'
}

const MAX_WIDTHS = {
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl',
}

export default function AppLayout({ children, maxWidth = 'lg' }: AppLayoutProps) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <div className="min-h-screen">
      {/* ── Top nav ── */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-surface-900/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 text-white">
              <Mic className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight">Voxceed</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive ? 'bg-primary-500/15 text-primary-300' : 'text-gray-400 hover:bg-white/5 hover:text-white',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right: avatar + mobile toggle */}
          <div className="flex items-center gap-2">
            <Link
              to="/profile"
              title="Profile & settings"
              className="hidden items-center gap-2 rounded-full border border-white/10 py-1 pl-1 pr-3 transition-colors hover:border-primary-500/40 sm:flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-500/20 text-sm font-semibold text-primary-300">
                {initial}
              </span>
              <span className="text-xs text-gray-300">
                {user?.primary_vertical ? verticalLabel(user.primary_vertical) : 'Profile'}
              </span>
            </Link>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-300 hover:bg-white/5 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="border-t border-white/5 bg-surface-900/95 px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1">
              {NAV.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive ? 'bg-primary-500/15 text-primary-300' : 'text-gray-300 hover:bg-white/5',
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </div>
            <div className="mt-2 flex gap-1 border-t border-white/5 pt-2">
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex flex-1 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-300 hover:bg-white/5"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-500/20 text-xs font-semibold text-primary-300">
                  {initial}
                </span>
                Profile
              </NavLink>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-danger-400 hover:bg-danger-500/10"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* ── Content ── */}
      <main className={cn('mx-auto px-4 py-6 md:px-6 md:py-8', MAX_WIDTHS[maxWidth])}>{children}</main>
    </div>
  )
}

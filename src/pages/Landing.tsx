/**
 * Landing pública. Se ve en / cuando NO estás logueado.
 *
 * Objetivo: explicar qué es Voxceed en 10 segundos y empujar al CTA de
 * "Sign up free".
 */
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  Mic,
  Sparkles,
  UserCircle2,
  type LucideIcon,
} from 'lucide-react'

import { useAuthStore } from '../store/authStore'
import { Button } from '../components/ui'

export default function Landing() {
  const { isAuthenticated } = useAuthStore()
  // Si ya está logueado, lo mandamos al dashboard (no tiene sentido ver landing)
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen overflow-hidden">
      {/* ── Top nav ── */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-surface-900/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500">
              <Mic className="h-4 w-4 text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight">Voxceed</span>
          </div>
          <nav className="flex items-center gap-2">
            <Link to="/login" className="px-3 py-2 text-sm text-gray-300 transition-colors hover:text-white">
              Sign in
            </Link>
            <Link to="/register">
              <Button size="sm">Sign up free</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative">
        {/* fondo grid sutil */}
        <div className="pointer-events-none absolute inset-0 bg-grid [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-primary-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            English for tech professionals
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl"
          >
            Speak English at work.
            <br />
            <span className="text-gradient">Without the fear.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-400"
          >
            Practice real conversations for code reviews, stand-ups, interviews and incident calls.
            With an AI tutor that won't judge you and corrects you naturally.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.19 }}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link to="/register">
              <Button size="lg">
                Start free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="ghost">
                I already have an account
              </Button>
            </Link>
          </motion.div>
          <p className="mt-5 text-xs text-gray-500">No credit card needed. Built for devs, QA, security, PMs.</p>
        </div>
      </section>

      {/* ── 3 columnas con beneficios ── */}
      <section className="border-t border-white/5 bg-surface-850/40">
        <div className="mx-auto grid max-w-5xl gap-6 px-6 py-16 md:grid-cols-3">
          <Feature
            icon={Mic}
            title="Talk like in real life"
            text="Voice-to-voice with an AI tutor in real time. Hold space, speak, get a natural reply."
          />
          <Feature
            icon={UserCircle2}
            title="Built for tech, not tourists"
            text="35+ scenarios on stand-ups, code reviews, incident response, interviews and more."
          />
          <Feature
            icon={BarChart3}
            title="See yourself improve"
            text="Scores on grammar, fluency and vocabulary. Daily streak, XP, certificates."
          />
        </div>
      </section>

      {/* ── Cómo funciona ── */}
      <section className="mx-auto max-w-4xl px-6 py-20">
        <h3 className="mb-12 text-center text-3xl font-bold">How it works</h3>
        <div className="grid gap-8 md:grid-cols-3">
          <Step number="1" title="Pick a scenario">
            Daily stand-up, technical interview, angry CTO during outage — or invent your own roleplay.
          </Step>
          <Step number="2" title="Hold space and speak">
            Talk like you would with a colleague. The AI plays the character and replies in seconds.
          </Step>
          <Step number="3" title="Get instant feedback">
            See your grammar, fluency and vocabulary scores. The new words you used go into your review deck.
          </Step>
        </div>
      </section>

      {/* ── CTA final ── */}
      <section className="relative overflow-hidden border-y border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-accent-600 opacity-90" />
        <div className="relative mx-auto max-w-3xl px-6 py-16 text-center">
          <h3 className="text-3xl font-bold">Ready to stop being silent in English meetings?</h3>
          <p className="mt-3 text-primary-100">
            Free to start. Practice your first scenario in less than a minute.
          </p>
          <Link to="/register" className="mt-7 inline-block">
            <button className="rounded-xl bg-white px-7 py-3.5 font-semibold text-primary-700 transition-transform hover:scale-[1.02] active:scale-[0.98]">
              Create your free account
            </button>
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5">
        <div className="mx-auto max-w-6xl px-6 py-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Voxceed — Speak English. Exceed your limits.
        </div>
      </footer>
    </div>
  )
}

function Feature({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-white/5 bg-surface-800 p-6 transition-all hover:border-primary-500/30 hover:-translate-y-0.5"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/15 text-primary-400">
        <Icon className="h-5 w-5" />
      </div>
      <h4 className="mt-4 text-lg font-semibold">{title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">{text}</p>
    </motion.div>
  )
}

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500/30 to-accent-500/20 font-bold text-primary-300">
        {number}
      </div>
      <h4 className="mt-4 text-lg font-semibold">{title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">{children}</p>
    </motion.div>
  )
}

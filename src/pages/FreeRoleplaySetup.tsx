import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Bot,
  Briefcase,
  Clapperboard,
  Drama,
  Flame,
  GraduationCap,
  Handshake,
  Lightbulb,
  User,
  UserSquare,
  type LucideIcon,
} from 'lucide-react'

import { Alert, Button, FadeIn } from '../components/ui'

interface Template {
  icon: LucideIcon
  label: string
  aiRole: string
  userRole: string
  context: string
}

const TEMPLATES: Template[] = [
  {
    icon: UserSquare,
    label: 'Job interview at Google',
    aiRole: 'You are a senior engineering manager at Google interviewing the candidate for a backend role. Ask sharp behavioral and technical questions.',
    userRole: 'You are a software engineer candidate applying for a backend position. Try to impress.',
    context: 'It is a video call interview. You have 30 minutes. The candidate has 3 years of experience and uses Python and Go.',
  },
  {
    icon: Flame,
    label: 'Angry CTO during outage',
    aiRole: 'You are a CTO who just got paged at 3 AM because production is down. You are stressed, slightly rude, and want answers fast.',
    userRole: 'You are the on-call engineer who has to explain what happened and what the plan is.',
    context: 'It is 3:00 AM. The payment service has been down for 20 minutes and is affecting thousands of users.',
  },
  {
    icon: Handshake,
    label: 'Networking at a conference',
    aiRole: 'You are a friendly principal engineer at a startup. You met the user at a conference and want to know what they do.',
    userRole: 'You are introducing yourself and trying to make a good impression.',
    context: 'You are at the coffee break of a tech conference about distributed systems.',
  },
  {
    icon: GraduationCap,
    label: 'Teach me a concept',
    aiRole: 'You are a senior engineer learning about a topic from the user. Ask follow-up questions to test their explanation.',
    userRole: 'You are explaining a technical concept to someone who knows the basics. Use clear analogies.',
    context: 'You are pair programming and the topic came up naturally.',
  },
  {
    icon: Briefcase,
    label: 'Salary negotiation',
    aiRole: 'You are an HR recruiter negotiating an offer with the candidate. The initial offer is lower than what they want.',
    userRole: 'You are the candidate negotiating for a better offer (salary, equity, remote work).',
    context: 'You already had 3 rounds of interviews. The initial offer is $90K but the candidate expects $110K.',
  },
]

const TEXTAREA_CLASS =
  'w-full resize-none rounded-xl border border-white/10 bg-surface-800 px-4 py-3 text-sm text-white transition-colors placeholder:text-gray-600 focus:border-primary-500/70 focus:outline-none'

export default function FreeRoleplaySetup() {
  const navigate = useNavigate()
  const [aiRole, setAiRole] = useState('')
  const [userRole, setUserRole] = useState('')
  const [context, setContext] = useState('')

  const applyTemplate = (t: Template) => {
    setAiRole(t.aiRole)
    setUserRole(t.userRole)
    setContext(t.context)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!aiRole.trim() || !userRole.trim()) return
    const params = new URLSearchParams({ ai: aiRole.trim(), user: userRole.trim() })
    if (context.trim()) params.set('context', context.trim())
    navigate(`/conversation/free?${params.toString()}`)
  }

  const canStart = aiRole.trim().length > 10 && userRole.trim().length > 10

  return (
    <div className="min-h-screen p-6">
      <FadeIn className="mx-auto max-w-3xl space-y-7">
        <div>
          <button
            onClick={() => navigate('/practice')}
            className="mb-3 inline-flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to scenarios
          </button>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Drama className="h-6 w-6 text-primary-400" /> Free Roleplay
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Create your own scenario. The AI will play a character and you can practice any situation.
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-gray-300">Quick templates</p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {TEMPLATES.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.label}
                  onClick={() => applyTemplate(t)}
                  className="group rounded-xl border border-white/5 bg-surface-800 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary-500/40"
                >
                  <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/10 text-primary-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="text-sm font-medium">{t.label}</div>
                </button>
              )
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Field icon={<Bot className="h-4 w-4 text-accent-400" />} label="What's the AI's role?" hint="The AI will stay in this character. Be specific for best results.">
            <textarea
              value={aiRole}
              onChange={(e) => setAiRole(e.target.value)}
              rows={3}
              placeholder="e.g. You are a senior backend engineer interviewing me for a job at a fintech startup…"
              className={TEXTAREA_CLASS}
            />
          </Field>

          <Field icon={<User className="h-4 w-4 text-primary-400" />} label="What's your role?" hint="Describe who YOU are in this conversation.">
            <textarea
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              rows={3}
              placeholder="e.g. I'm a software engineer with 3 years of experience applying for the job…"
              className={TEXTAREA_CLASS}
            />
          </Field>

          <Field
            icon={<Clapperboard className="h-4 w-4 text-gray-400" />}
            label={<>Scene context <span className="font-normal text-gray-500">(optional)</span></>}
            hint="Where, when, or under what circumstances does the conversation happen?"
          >
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              rows={2}
              placeholder="e.g. It's a 30-minute Zoom call for a remote position at a Series B startup…"
              className={TEXTAREA_CLASS}
            />
          </Field>

          <Alert tone="info">
            <span className="flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4" /> The AI always teaches you English — even in character. It corrects
              mistakes naturally as you go.
            </span>
          </Alert>

          <Button type="submit" fullWidth size="lg" disabled={!canStart}>
            Start roleplay
          </Button>
        </form>
      </FadeIn>
    </div>
  )
}

function Field({
  icon,
  label,
  hint,
  children,
}: {
  icon: React.ReactNode
  label: React.ReactNode
  hint: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
        {icon} {label}
      </label>
      {children}
      <p className="text-xs text-gray-500">{hint}</p>
    </div>
  )
}

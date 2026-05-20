import { useEffect, useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Bot, FileText, Mic, PhoneOff, Square } from 'lucide-react'

import { useConversation } from '../hooks/useConversation'
import { useConversationStore } from '../store/conversationStore'
import { useAuthStore } from '../store/authStore'
import { DotsLoader } from '../components/ui'
import { cn } from '../lib/cn'

export default function Conversation() {
  const { scenarioId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const isFree = scenarioId === 'free'
  const numericId = isFree ? undefined : Number(scenarioId)

  const customAiRole = isFree ? searchParams.get('ai') ?? undefined : undefined
  const customUserRole = isFree ? searchParams.get('user') ?? undefined : undefined
  const customContext = isFree ? searchParams.get('context') ?? undefined : undefined

  const { connect, startListening, stopListening, endConversation, disconnect } = useConversation({
    scenarioId: numericId,
    customAiRole,
    customUserRole,
    customContext,
  })
  const {
    messages,
    partialTranscript,
    isConnected,
    isListening,
    isAISpeaking,
    feedback,
    conversationId,
    phase,
    sessionError,
  } = useConversationStore()
  const { user } = useAuthStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    connect()
    return () => disconnect()
  }, [connect, disconnect])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, partialTranscript])

  useEffect(() => {
    if (phase !== 'done' || !conversationId) return
    navigate(`/results/${conversationId}`)
  }, [feedback, conversationId, phase, navigate])

  // ─── Push-to-talk con barra espaciadora ───
  useEffect(() => {
    const canRecord = phase === 'ready' && !isAISpeaking

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInputFocused =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      if (e.code === 'Space' && !e.repeat && !isInputFocused && canRecord) {
        e.preventDefault()
        startListening()
      }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        stopListening()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [phase, isAISpeaking, startListening, stopListening])

  const showStartOverlay = phase === 'connecting' || phase === 'waiting-for-agent'
  const showEndOverlay = phase === 'ending'

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* ═══ Overlay de inicio ═══ */}
      <AnimatePresence>
        {showStartOverlay && (
          <Overlay key="start">
            <CallParticipants userName={user?.name?.split(' ')[0] || 'You'} userConnected={isConnected} agentConnected={false} />
            <p className="mt-8 text-lg font-medium">
              {phase === 'connecting' ? 'Connecting to room…' : 'Waiting for your AI tutor to join…'}
            </p>
            <p className="mt-2 text-sm text-gray-400">
              {phase === 'connecting'
                ? 'Setting up the secure connection.'
                : 'Your tutor will start the conversation in a few seconds.'}
            </p>
            <div className="mt-6">
              <DotsLoader />
            </div>
          </Overlay>
        )}

        {/* ═══ Overlay de fin ═══ */}
        {showEndOverlay && (
          <Overlay key="end">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-400">
              <FileText className="h-8 w-8" />
            </div>
            <p className="text-lg font-medium">Generating your feedback…</p>
            <p className="mt-2 text-sm text-gray-400">
              We're analyzing your conversation. Don't go back, this only takes a few seconds.
            </p>
            <div className="mt-6">
              <DotsLoader />
            </div>
          </Overlay>
        )}
      </AnimatePresence>

      {/* ═══ Header ═══ */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/5 bg-surface-900/80 px-6 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span
            className={cn('h-2 w-2 rounded-full', phase === 'ready' ? 'bg-success-500' : 'animate-pulse bg-warning-500')}
          />
          <span className="text-sm text-gray-400">{phase === 'ready' ? 'Connected' : 'Setting up…'}</span>
        </div>
        <button
          onClick={endConversation}
          disabled={phase !== 'ready'}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-danger-400 transition-colors hover:bg-danger-500/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PhoneOff className="h-4 w-4" /> End conversation
        </button>
      </div>

      {/* ═══ Banner de error ═══ */}
      <AnimatePresence>
        {sessionError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 border-b border-warning-500/30 bg-warning-500/15 px-6 py-3"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-warning-400" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-warning-200">{sessionError.message}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-warning-400/70">
                {ERROR_TYPE_LABELS[sessionError.errorType]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ Messages ═══ */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 overflow-y-auto p-6">
        {messages.length === 0 && phase === 'ready' && !isListening && (
          <div className="mt-20 text-center text-gray-500">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-800 text-primary-400">
              <Mic className="h-8 w-8" />
            </div>
            <p>
              Hold <Kbd>Space</Kbd> or the mic button to start speaking
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={msg.segmentId ?? `${msg.role}-${i}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}
          >
            <div
              className={cn(
                'max-w-[80%] rounded-2xl px-4 py-3 text-sm',
                msg.role === 'user'
                  ? 'rounded-br-md bg-primary-500 text-white'
                  : 'rounded-bl-md border border-white/5 bg-surface-800 text-gray-100',
              )}
            >
              {msg.content}
              {msg.streaming && <span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-primary-400 align-middle" />}
            </div>
          </motion.div>
        ))}

        {partialTranscript && (
          <div className="flex justify-end">
            <div className="max-w-[80%] rounded-2xl rounded-br-md bg-primary-500/30 px-4 py-3 text-sm italic text-primary-100">
              {partialTranscript}
            </div>
          </div>
        )}

        {isAISpeaking && !messages.some((m) => m.streaming) && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-white/5 bg-surface-800 px-4 py-3 text-sm text-gray-400">
              <DotsLoader inline /> AI is speaking…
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ═══ Mic button ═══ */}
      <div className="sticky bottom-0 flex flex-col items-center gap-2 border-t border-white/5 bg-surface-900/80 p-6 backdrop-blur-xl">
        <div className="relative">
          {isListening && (
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-danger-500/40" />
          )}
          <button
            onMouseDown={startListening}
            onMouseUp={stopListening}
            onMouseLeave={stopListening}
            onTouchStart={startListening}
            onTouchEnd={stopListening}
            disabled={phase !== 'ready' || isAISpeaking}
            className={cn(
              'relative flex h-16 w-16 items-center justify-center rounded-full text-white transition-all',
              isListening
                ? 'scale-110 bg-danger-500 ring-4 ring-danger-500/30'
                : 'bg-primary-500 hover:bg-primary-600 disabled:opacity-40',
            )}
          >
            {isListening ? <Square className="h-6 w-6 fill-current" /> : <Mic className="h-7 w-7" />}
          </button>
        </div>
        <p className="text-xs text-gray-500">
          Hold <Kbd>Space</Kbd> or the button to talk
        </p>
      </div>
    </div>
  )
}

const ERROR_TYPE_LABELS: Record<string, string> = {
  gemini: 'AI model (Gemini)',
  stt: 'Speech recognition',
  tts: 'Voice synthesis',
  livekit: 'Voice connection (LiveKit)',
  unknown: 'Unexpected',
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded bg-surface-800 px-1.5 py-0.5 text-[10px] font-medium text-gray-300">{children}</kbd>
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex items-center justify-center bg-surface-900/95 backdrop-blur-sm"
    >
      <div className="w-full max-w-md px-6 text-center">{children}</div>
    </motion.div>
  )
}

function CallParticipants({
  userName,
  userConnected,
  agentConnected,
}: {
  userName: string
  userConnected: boolean
  agentConnected: boolean
}) {
  return (
    <div className="flex items-center justify-center gap-8">
      <ParticipantCircle label={userName} connected={userConnected} />
      <div className="text-gray-600">
        <svg width="32" height="20" viewBox="0 0 32 20" fill="none">
          <path
            d="M2 10 L30 10 M22 4 L30 10 L22 16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <ParticipantCircle label="AI Tutor" connected={agentConnected} pending />
    </div>
  )
}

function ParticipantCircle({ label, connected, pending }: { label: string; connected: boolean; pending?: boolean }) {
  const isAgent = label === 'AI Tutor'
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          'flex h-20 w-20 items-center justify-center rounded-full border-2 text-2xl transition-colors',
          connected
            ? 'border-primary-500 bg-primary-500/20 text-primary-300'
            : pending
              ? 'animate-pulse border-warning-500/40 bg-surface-800 text-warning-400'
              : 'border-white/10 bg-surface-800 text-gray-500',
        )}
      >
        {isAgent ? <Bot className="h-8 w-8" /> : label.charAt(0).toUpperCase()}
      </div>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  )
}

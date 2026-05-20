import { create } from 'zustand'
import type { ConversationFeedback } from '../types'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  // ID interno usado para identificar mensajes del asistente en streaming
  // que aún se están "escribiendo". Cuando llega el segmento final con el mismo
  // ID, este flag pasa a false y el contenido queda como definitivo.
  segmentId?: string
  streaming?: boolean
}

/**
 * Fases del ciclo de vida de una sesión de conversación.
 * Usadas para mostrar al usuario el estado real (similar a una llamada):
 *
 *   idle → connecting → waiting-for-agent → ready → ending → done
 */
export type SessionPhase =
  | 'idle'                // antes de iniciar
  | 'connecting'          // pidiendo token y conectando a LiveKit
  | 'waiting-for-agent'   // ya estamos en la sala, falta que llegue el agente
  | 'ready'               // agente listo, conversación normal
  | 'ending'              // usuario hizo end → esperando feedback del backend
  | 'done'                // feedback recibido, listo para navegar

// Tipo de error que puede surgir durante la sesión, para mostrar al usuario
export type SessionErrorType = 'gemini' | 'stt' | 'tts' | 'livekit' | 'unknown'

export interface SessionError {
  errorType: SessionErrorType
  message: string
}

interface ConversationState {
  conversationId: number | null
  messages: Message[]
  partialTranscript: string         // texto en vivo mientras el usuario habla
  isConnected: boolean
  isListening: boolean
  isAISpeaking: boolean
  feedback: ConversationFeedback | null
  phase: SessionPhase
  sessionError: SessionError | null  // último error transitorio (banner en UI)

  setConversationId: (id: number) => void
  addMessage: (msg: Message) => void
  upsertAssistantStreamingMessage: (segmentId: string, text: string, final: boolean) => void
  setPartialTranscript: (text: string) => void
  setConnected: (v: boolean) => void
  setListening: (v: boolean) => void
  setAISpeaking: (v: boolean) => void
  setFeedback: (f: ConversationFeedback) => void
  setPhase: (p: SessionPhase) => void
  setSessionError: (e: SessionError | null) => void
  reset: () => void
}

const initialState = {
  conversationId: null,
  messages: [],
  partialTranscript: '',
  isConnected: false,
  isListening: false,
  isAISpeaking: false,
  feedback: null,
  phase: 'idle' as SessionPhase,
  sessionError: null as SessionError | null,
}

export const useConversationStore = create<ConversationState>((set) => ({
  ...initialState,
  setConversationId: (id) => set({ conversationId: id }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

  /**
   * Inserta o actualiza un mensaje del asistente identificado por `segmentId`.
   * - Si ya existe un mensaje con ese segmentId → actualiza su contenido (efecto streaming)
   * - Si no existe → lo inserta al final como un mensaje nuevo
   * - Cuando `final` es true, se marca como no-streaming (queda definitivo)
   */
  upsertAssistantStreamingMessage: (segmentId, text, final) =>
    set((s) => {
      const idx = s.messages.findIndex((m) => m.segmentId === segmentId)
      if (idx === -1) {
        return {
          messages: [
            ...s.messages,
            {
              role: 'assistant',
              content: text,
              timestamp: new Date().toISOString(),
              segmentId,
              streaming: !final,
            },
          ],
        }
      }
      const updated = [...s.messages]
      updated[idx] = {
        ...updated[idx],
        content: text,
        streaming: !final,
      }
      return { messages: updated }
    }),

  setPartialTranscript: (text) => set({ partialTranscript: text }),
  setConnected: (v) => set({ isConnected: v }),
  setListening: (v) => set({ isListening: v }),
  setAISpeaking: (v) => set({ isAISpeaking: v }),
  setFeedback: (f) => set({ feedback: f }),
  setPhase: (p) => set({ phase: p }),
  setSessionError: (e) => set({ sessionError: e }),
  reset: () => set(initialState),
}))

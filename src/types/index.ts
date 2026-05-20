export type Plan = 'free' | 'pro'
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export type Vertical = 'dev' | 'qa' | 'cybersec' | 'pm' | 'data'
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export interface User {
  id: string
  email: string
  name: string
  plan: Plan
  primary_vertical: Vertical | null
  primary_vertical_label?: string | null
  onboarding_completed: boolean
  created_at: string
}

export interface UserProgress {
  xp: number
  level: number
  level_name: string
  cefr_level: CEFRLevel
  streak_days: number
  longest_streak: number
  total_minutes_practiced: number
}

export interface Scenario {
  id: number
  title: string
  description: string
  vertical: Vertical
  difficulty: Difficulty
  ai_role: string
  user_role: string
  context: string
  key_vocabulary: VocabWord[]
  is_free: boolean
}

export interface VocabWord {
  word: string
  translation: string
  context?: string
}

export interface ConversationFeedback {
  grammar_score: number
  fluency_score: number
  vocabulary_score: number
  pronunciation_score?: number
  top_errors: string[]
  new_words: VocabWord[]
  tips: string[]
}

export interface Conversation {
  id: number
  scenario_id: number | null
  is_free_roleplay: boolean
  started_at: string
  ended_at: string | null
  duration_seconds: number
  grammar_score: number | null
  fluency_score: number | null
  vocabulary_score: number | null
  feedback: ConversationFeedback | null
  xp_earned: number
}

// WebSocket message types
// Outgoing (client → server)
export type WSOutgoingType =
  | 'auth'
  | 'audio_start'      // usuario empieza a hablar (push-to-talk presionado)
  | 'audio_chunk'      // chunk de audio en streaming
  | 'audio_end'        // usuario soltó el botón → procesar respuesta IA
  | 'end'              // terminar conversación completa

// Incoming (server → client)
export type WSIncomingType =
  | 'ready'
  | 'partial_transcript'  // texto provisional mientras el usuario habla
  | 'transcript'          // texto final del turno del usuario
  | 'ai_text'             // fragmento de texto de la IA (una oración)
  | 'ai_audio'            // audio mp3 base64 de una oración
  | 'feedback'            // resumen post-conversación
  | 'error'

export interface WSMessage {
  type: WSOutgoingType | WSIncomingType
  [key: string]: unknown
}

/**
 * useConversation — Hook para la conversación voz-a-voz usando LiveKit.
 *
 * Reemplaza la implementación anterior basada en WebSocket+MediaRecorder+base64.
 * Ahora:
 *  - El audio del usuario se envía vía WebRTC (latencia baja, gestionado por LiveKit)
 *  - El audio del agente se reproduce automáticamente (LiveKit suscribe el track)
 *  - El push-to-talk se controla con RPCs `start_turn`/`end_turn` que el worker escucha
 *  - Las transcripciones llegan vía evento `transcriptionReceived`
 *  - El feedback final llega vía `dataReceived` (el worker hace publish_data)
 */
import { useCallback, useRef } from 'react'
import {
  Room,
  RoomEvent,
  Track,
  type Participant,
  type RemoteParticipant,
  type RemoteTrack,
  type RemoteTrackPublication,
  type TranscriptionSegment,
} from 'livekit-client'

import api from '../services/api'
import { useAuthStore } from '../store/authStore'
import { useConversationStore, type SessionErrorType } from '../store/conversationStore'
import type { ConversationFeedback } from '../types'

interface TokenResponse {
  token: string
  room: string
  livekit_url: string
  conversation_id: number
}

interface FeedbackReadyDataMessage {
  type: 'feedback_ready'
  conversation_id: number
}

const textDecoder = new TextDecoder()

interface UseConversationOptions {
  scenarioId?: number
  customAiRole?: string
  customUserRole?: string
  customContext?: string
}

export function useConversation(opts: UseConversationOptions = {}) {
  const { scenarioId, customAiRole, customUserRole, customContext } = opts
  const roomRef = useRef<Room | null>(null)
  const audioElementsRef = useRef<HTMLAudioElement[]>([])

  // Guard contra llamadas concurrentes a connect(). React StrictMode en dev
  // monta-desmonta-remonta el componente rápido, lo que puede invocar connect()
  // dos veces ANTES de que la primera termine (la verificación roomRef.current
  // no es suficiente porque la primera todavía no ha asignado roomRef).
  const connectingRef = useRef<boolean>(false)

  const { token: authToken } = useAuthStore()
  const {
    setConversationId,
    addMessage,
    setPartialTranscript,
    setConnected,
    setListening,
    setAISpeaking,
    setFeedback,
    setPhase,
    setSessionError,
    reset,
  } = useConversationStore()

  // ── Suscribirse a tracks de audio del agente ──────────────────
  // Cuando se suscribe el track de audio del agente, es la señal de que
  // el agente está realmente listo. Pasamos a fase 'ready'.
  const handleTrackSubscribed = useCallback(
    (track: RemoteTrack, _pub: RemoteTrackPublication, _participant: RemoteParticipant) => {
      if (track.kind !== Track.Kind.Audio) return
      const audioEl = track.attach() as HTMLAudioElement
      audioEl.autoplay = true
      audioEl.style.display = 'none'
      document.body.appendChild(audioEl)
      audioElementsRef.current.push(audioEl)
      setPhase('ready')
    },
    [setPhase],
  )

  const handleTrackUnsubscribed = useCallback((track: RemoteTrack) => {
    track.detach().forEach((el) => el.remove())
  }, [])

  // ── Transcripciones (texto del usuario + del agente) ──────────
  // El agente envía la transcripción como "deltas" (segmentos parciales que
  // se acumulan) y al final un segmento `final=true` con el texto completo.
  // Para mostrar el efecto "tipeándose en tiempo real" mantenemos un buffer
  // por segmento ID y lo mostramos como mensaje del asistente que se actualiza.
  const handleTranscription = useCallback(
    (segments: TranscriptionSegment[], participant?: Participant | undefined) => {
      for (const seg of segments) {
        const isAgent = participant?.identity?.includes('agent') ?? false

        if (isAgent) {
          // Texto del agente — actualizamos el último mensaje del asistente en streaming
          if (seg.final) {
            // Cuando el segmento es final, dejamos el mensaje cerrado con su texto definitivo
            useConversationStore.getState().upsertAssistantStreamingMessage(seg.id, seg.text, true)
          } else {
            useConversationStore.getState().upsertAssistantStreamingMessage(seg.id, seg.text, false)
          }
        } else {
          // Texto del usuario — partials en la burbuja "in progress", final en el historial
          if (seg.final) {
            setPartialTranscript('')
            addMessage({
              role: 'user',
              content: seg.text,
              timestamp: new Date().toISOString(),
            })
          } else {
            setPartialTranscript(seg.text)
          }
        }
      }
    },
    [addMessage, setPartialTranscript],
  )

  // ── Datos del agente (feedback ready, errores de sesión) ──────
  const handleData = useCallback(
    async (payload: Uint8Array, _participant?: RemoteParticipant) => {
      try {
        const text = textDecoder.decode(payload)
        const msg = JSON.parse(text) as
          | FeedbackReadyDataMessage
          | { type: 'session_error'; error_type: SessionErrorType; message: string }

        if (msg.type === 'feedback_ready') {
          const res = await api.get<{ feedback: ConversationFeedback | null }>(
            `/conversations/${msg.conversation_id}`,
          )
          if (res.data.feedback) {
            setFeedback(res.data.feedback)
          }
        } else if (msg.type === 'session_error') {
          // Mostramos un banner transitorio con el tipo y mensaje del error
          setSessionError({ errorType: msg.error_type, message: msg.message })
          // Auto-ocultar después de 6 segundos
          window.setTimeout(() => setSessionError(null), 6000)
        }
      } catch {
        // payload no era JSON o no era un mensaje que entendamos
      }
    },
    [setFeedback, setSessionError],
  )

  // ── Agente empezando/terminando de hablar (visual) ────────────
  const handleAgentStartedSpeaking = useCallback(() => setAISpeaking(true), [setAISpeaking])
  const handleAgentStoppedSpeaking = useCallback(() => setAISpeaking(false), [setAISpeaking])

  // ── Conectarse a la sala ──────────────────────────────────────
  const connect = useCallback(async (): Promise<void> => {
    // Idempotente: ya conectado, conectando o en proceso de conectar
    if (connectingRef.current) return
    if (roomRef.current && roomRef.current.state !== 'disconnected') return

    connectingRef.current = true
    reset()
    setPhase('connecting')

    try {
      // 1) Pedir token al backend (también crea la Conversation en DB)
      const res = await api.post<TokenResponse>('/livekit/token', {
        scenario_id: scenarioId,
        is_free_roleplay: scenarioId === undefined,
        custom_ai_role: customAiRole,
        custom_user_role: customUserRole,
        custom_context: customContext,
      })
      const { token, livekit_url, conversation_id } = res.data
      setConversationId(conversation_id)

      // 2) Crear room y registrar listeners ANTES de conectar
      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
      })
      roomRef.current = room

      room
        .on(RoomEvent.TrackSubscribed, handleTrackSubscribed)
        .on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed)
        .on(RoomEvent.TranscriptionReceived, handleTranscription)
        .on(RoomEvent.DataReceived, handleData)
        .on(RoomEvent.ParticipantAttributesChanged, () => {
          // Detectar "speaking" del agente vía atributos si está disponible
        })
        .on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
          // Si el agente es un active speaker, mostramos el indicador
          const agentSpeaking = speakers.some((s) => s.identity?.includes('agent'))
          if (agentSpeaking) handleAgentStartedSpeaking()
          else handleAgentStoppedSpeaking()
        })
        .on(RoomEvent.Disconnected, () => {
          setConnected(false)
        })

      // 3) Conectar
      await room.connect(livekit_url, token, { autoSubscribe: true })

      // 4) Publicar micrófono (habilitado pero muteado hasta start_turn)
      await room.localParticipant.setMicrophoneEnabled(true)
      // El usuario empieza muteado — el worker controla el flujo con set_audio_enabled
      // Sin embargo, en push-to-talk también muteamos localmente para no enviar audio
      // hasta que el usuario presione el botón.
      const micPub = room.localParticipant.getTrackPublication(Track.Source.Microphone)
      if (micPub?.track) {
        micPub.track.mute()
      }

      setConnected(true)
      setPhase('waiting-for-agent')
    } catch (err) {
      // Si algo falla, limpiar
      console.error('LiveKit connect error:', err)
      roomRef.current?.disconnect()
      roomRef.current = null
      setConnected(false)
    } finally {
      connectingRef.current = false
    }
  }, [
    scenarioId,
    customAiRole,
    customUserRole,
    customContext,
    authToken,
    reset,
    setConversationId,
    setConnected,
    setPhase,
    handleTrackSubscribed,
    handleTrackUnsubscribed,
    handleTranscription,
    handleData,
    handleAgentStartedSpeaking,
    handleAgentStoppedSpeaking,
  ])

  // ── Helper: encontrar la identity del agente en la sala ───────
  const findAgentIdentity = useCallback((): string | null => {
    const room = roomRef.current
    if (!room) return null
    for (const participant of room.remoteParticipants.values()) {
      // Los agentes suelen identificarse con "agent" en el identity o tienen el atributo
      if (participant.identity?.includes('agent')) {
        return participant.identity
      }
    }
    // Fallback: el primer participante remoto (en LiveKit Agents siempre es el agente)
    const first = Array.from(room.remoteParticipants.values())[0]
    return first?.identity ?? null
  }, [])

  // ── Push-to-talk ──────────────────────────────────────────────
  const startListening = useCallback(async (): Promise<void> => {
    const room = roomRef.current
    if (!room || room.state !== 'connected') return

    try {
      // Desmutear el micrófono local
      const micPub = room.localParticipant.getTrackPublication(Track.Source.Microphone)
      if (micPub?.track) {
        micPub.track.unmute()
      }

      // Avisar al worker que arranca el turno
      const agentIdentity = findAgentIdentity()
      if (agentIdentity) {
        await room.localParticipant.performRpc({
          destinationIdentity: agentIdentity,
          method: 'start_turn',
          payload: '',
        })
      }
      setListening(true)
    } catch (err) {
      console.error('start_turn error:', err)
      setListening(false)
    }
  }, [findAgentIdentity, setListening])

  const stopListening = useCallback(async (): Promise<void> => {
    const room = roomRef.current
    if (!room || room.state !== 'connected') {
      setListening(false)
      return
    }

    try {
      // Mutear el micrófono local
      const micPub = room.localParticipant.getTrackPublication(Track.Source.Microphone)
      if (micPub?.track) {
        micPub.track.mute()
      }

      // Avisar al worker que se cerró el turno → genera la respuesta
      const agentIdentity = findAgentIdentity()
      if (agentIdentity) {
        await room.localParticipant.performRpc({
          destinationIdentity: agentIdentity,
          method: 'end_turn',
          payload: '',
        })
      }
    } catch (err) {
      console.error('end_turn error:', err)
    } finally {
      setListening(false)
    }
  }, [findAgentIdentity, setListening])

  const endConversation = useCallback(async (): Promise<void> => {
    // Desconectar de la sala — el worker detecta el participant_disconnected,
    // guarda el feedback en DB y envía publish_data. Como la sala se cierra
    // inmediatamente y publish_data puede no llegar a tiempo, también hacemos
    // polling al backend desde el store para obtener el feedback.
    const room = roomRef.current
    const conversationId = useConversationStore.getState().conversationId

    setPhase('ending')
    await room?.disconnect()

    // Polling al backend para obtener el feedback cuando esté listo
    if (conversationId) {
      const maxAttempts = 30  // ~30 segundos máximo (1 intento por segundo)
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
          const res = await api.get<{ feedback: ConversationFeedback | null }>(
            `/conversations/${conversationId}`,
          )
          if (res.data.feedback) {
            setFeedback(res.data.feedback)
            setPhase('done')
            return
          }
        } catch {
          // Ignorar errores intermedios y seguir intentando
        }
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
    }
    // Si llegamos aquí sin feedback, igual marcamos done para no quedar trabados
    setPhase('done')
  }, [setFeedback, setPhase])

  const disconnect = useCallback((): void => {
    const room = roomRef.current
    if (room) {
      room.disconnect().catch(() => {})
      roomRef.current = null
    }
    audioElementsRef.current.forEach((el) => el.remove())
    audioElementsRef.current = []
    setConnected(false)
  }, [setConnected])

  return { connect, startListening, stopListening, endConversation, disconnect }
}

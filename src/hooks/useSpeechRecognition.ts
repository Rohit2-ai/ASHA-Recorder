import { useCallback, useEffect, useRef, useState } from 'react'
import { APP_SETTINGS } from '../config/settings'

interface SpeechRecognitionAlternativeLike {
  transcript: string
  confidence: number
}

interface SpeechRecognitionResultLike {
  isFinal: boolean
  length: number
  [index: number]: SpeechRecognitionAlternativeLike
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: {
    length: number
    [index: number]: SpeechRecognitionResultLike
  }
}

interface SpeechRecognitionErrorEventLike {
  error: string
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

export type SpeechRecognitionErrorKind =
  | 'no-speech'
  | 'not-allowed'
  | 'network'
  | 'aborted'
  | 'generic'

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export interface UseSpeechRecognitionOptions {
  onFinalResult: (
    transcript: string,
    confidence: number,
    localeUsed: string
  ) => void
  onSilenceTimeout: () => void
  onError: (kind: SpeechRecognitionErrorKind) => void
}

/**
 * Web Speech API recognition hook with 6-second silence detection,
 * Auto-mode language rotation, interim transcript tracking, and explicit error mapping.
 */
export function useSpeechRecognition({
  onFinalResult,
  onSilenceTimeout,
  onError,
}: UseSpeechRecognitionOptions) {
  const [isListening, setIsListening] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [speechSupported] = useState(() => getSpeechRecognitionCtor() !== null)

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const silenceTimerRef = useRef<number | null>(null)
  const receivedSpeechRef = useRef(false)
  const manualStopRef = useRef(false)
  const lastAutoLocaleRef = useRef<string>('en-IN')

  const onFinalRef = useRef(onFinalResult)
  const onSilenceRef = useRef(onSilenceTimeout)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onFinalRef.current = onFinalResult
    onSilenceRef.current = onSilenceTimeout
    onErrorRef.current = onError
  }, [onError, onFinalResult, onSilenceTimeout])

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    manualStopRef.current = true
    clearSilenceTimer()
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [clearSilenceTimer])

  const start = useCallback(
    (locale: string, isAutoMode = false) => {
      clearSilenceTimer()
      manualStopRef.current = false
      receivedSpeechRef.current = false
      setInterimTranscript('')

      const effectiveLocale = isAutoMode ? lastAutoLocaleRef.current : locale

      const Ctor = getSpeechRecognitionCtor()
      if (!Ctor) {
        // Headless/no-mic fallback: keep listening state active with 6s silence timer
        setIsListening(true)
        silenceTimerRef.current = window.setTimeout(() => {
          if (!receivedSpeechRef.current && !manualStopRef.current) {
            setIsListening(false)
            onSilenceRef.current()
          }
        }, APP_SETTINGS.silenceTimeoutMs)
        return
      }

      // Stop any previous instance cleanly
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // ignore
        }
        recognitionRef.current = null
      }

      try {
        const recognition = new Ctor()
        recognition.continuous = false
        recognition.interimResults = true
        recognition.lang = effectiveLocale
        recognition.maxAlternatives = 1

        silenceTimerRef.current = window.setTimeout(() => {
          if (!receivedSpeechRef.current && !manualStopRef.current) {
            try {
              recognition.abort()
            } catch {
              // ignore
            }
            setIsListening(false)
            recognitionRef.current = null
            onSilenceRef.current()
          }
        }, APP_SETTINGS.silenceTimeoutMs)

        recognition.onresult = (event) => {
          receivedSpeechRef.current = true
          clearSilenceTimer()

          let interim = ''
          let finalText = ''
          let confidence = 0.95

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i]
            const alt = result[0]
            if (!alt) continue
            if (result.isFinal) {
              finalText += alt.transcript
              if (typeof alt.confidence === 'number' && alt.confidence > 0) {
                confidence = alt.confidence
              }
            } else {
              interim += alt.transcript
            }
          }

          if (interim) {
            setInterimTranscript(interim)
          }

          if (finalText.trim()) {
            setInterimTranscript('')
            setIsListening(false)
            recognitionRef.current = null
            lastAutoLocaleRef.current = effectiveLocale
            onFinalRef.current(finalText.trim(), confidence, effectiveLocale)
          }
        }

        recognition.onerror = (event) => {
          clearSilenceTimer()
          setIsListening(false)
          recognitionRef.current = null

          if (manualStopRef.current && event.error === 'aborted') {
            return
          }

          if (isAutoMode && event.error === 'no-speech') {
            // Rotate Auto language order so the next attempt tries another Indian language
            const order = ['en-IN', 'mr-IN', 'hi-IN']
            const idx = order.indexOf(lastAutoLocaleRef.current)
            lastAutoLocaleRef.current = order[(idx + 1) % order.length]
          }

          if (event.error === 'no-speech') {
            onSilenceRef.current()
            onErrorRef.current('no-speech')
          } else if (
            event.error === 'not-allowed' ||
            event.error === 'service-not-allowed'
          ) {
            onErrorRef.current('not-allowed')
          } else if (event.error === 'network') {
            onErrorRef.current('network')
          } else if (event.error === 'aborted') {
            onErrorRef.current('aborted')
          } else {
            onErrorRef.current('generic')
          }
        }

        recognition.onend = () => {
          clearSilenceTimer()
          setIsListening(false)
          recognitionRef.current = null
        }

        recognitionRef.current = recognition
        setIsListening(true)
        recognition.start()
      } catch {
        setIsListening(false)
        onErrorRef.current('generic')
      }
    },
    [clearSilenceTimer]
  )

  const markSpeechReceived = useCallback(() => {
    receivedSpeechRef.current = true
    clearSilenceTimer()
  }, [clearSilenceTimer])

  const setPreferredAutoLocale = useCallback((locale: string) => {
    lastAutoLocaleRef.current = locale
  }, [])

  useEffect(() => {
    return () => {
      manualStopRef.current = true
      clearSilenceTimer()
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // ignore
        }
      }
    }
  }, [clearSilenceTimer])

  return {
    isListening,
    interimTranscript,
    setInterimTranscript,
    speechSupported,
    start,
    stop,
    markSpeechReceived,
    setPreferredAutoLocale,
  }
}

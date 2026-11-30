import { useCallback, useEffect, useRef, useState } from 'react'

interface SpeechQueueItem {
  text: string
  locale: string
  onDone?: () => void
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: string
): SpeechSynthesisVoice | null {
  if (!voices.length) return null
  const exact = voices.find(
    (v) => v.lang.toLowerCase() === locale.toLowerCase()
  )
  if (exact) return exact

  const base = locale.split('-')[0].toLowerCase()
  const prefixMatch = voices.find((v) =>
    v.lang.toLowerCase().startsWith(base)
  )
  if (prefixMatch) return prefixMatch

  const indianEnglish = voices.find((v) =>
    v.lang.toLowerCase().startsWith('en-in')
  )
  return indianEnglish ?? voices[0] ?? null
}

/**
 * Reliable queue-based Text-to-Speech hook.
 * Cancels stale utterances before speaking, chooses the best available voice
 * for mr-IN / hi-IN / en-IN, and guarantees onDone fires even if a browser
 * fails to emit onend.
 */
export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  const queueRef = useRef<SpeechQueueItem[]>([])
  const activeTimeoutRef = useRef<number | null>(null)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return
    }

    const loadVoices = () => {
      try {
        const available = window.speechSynthesis.getVoices?.() ?? []
        if (isMountedRef.current) {
          setVoices(available)
        }
      } catch {
        // ignore
      }
    }

    loadVoices()
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)

    return () => {
      isMountedRef.current = false
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices)
      if (activeTimeoutRef.current !== null) {
        window.clearTimeout(activeTimeoutRef.current)
      }
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }
    }
  }, [])

  const clearSafetyTimer = useCallback(() => {
    if (activeTimeoutRef.current !== null) {
      window.clearTimeout(activeTimeoutRef.current)
      activeTimeoutRef.current = null
    }
  }, [])

  const cancel = useCallback(() => {
    clearSafetyTimer()
    queueRef.current = []
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }
    }
    if (isMountedRef.current) {
      setIsSpeaking(false)
    }
  }, [clearSafetyTimer])

  const processNext = useCallback(
    function runNext() {
      const item = queueRef.current.shift()
      if (!item) {
        if (isMountedRef.current) setIsSpeaking(false)
        return
      }

      const finishItem = () => {
        clearSafetyTimer()
        if (!isMountedRef.current) return
        if (queueRef.current.length === 0) {
          setIsSpeaking(false)
        }
        item.onDone?.()
        if (queueRef.current.length > 0) {
          runNext()
        }
      }

      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof window.SpeechSynthesisUtterance === 'undefined'
      ) {
        // Graceful fallback when TTS is unavailable (question still shown on screen)
        if (isMountedRef.current) setIsSpeaking(true)
        activeTimeoutRef.current = window.setTimeout(finishItem, 150)
        return
      }

      try {
        const utterance = new window.SpeechSynthesisUtterance(item.text)
        utterance.lang = item.locale
        utterance.rate = 0.94
        const voice = pickBestVoice(voices, item.locale)
        if (voice) {
          utterance.voice = voice
        }

        let completed = false
        const completeOnce = () => {
          if (completed) return
          completed = true
          finishItem()
        }

        utterance.onend = completeOnce
        utterance.onerror = completeOnce

        // Safety fallback in case browser/headless environment swallows onend
        const estimatedMs = Math.min(12000, Math.max(1200, item.text.length * 95))
        clearSafetyTimer()
        activeTimeoutRef.current = window.setTimeout(completeOnce, estimatedMs)

        if (isMountedRef.current) setIsSpeaking(true)
        window.speechSynthesis.speak(utterance)
      } catch {
        finishItem()
      }
    },
    [clearSafetyTimer, voices]
  )

  const speak = useCallback(
    (text: string, locale: string, onDone?: () => void) => {
      cancel()
      queueRef.current.push({ text, locale, onDone })
      processNext()
    },
    [cancel, processNext]
  )

  return {
    isSpeaking,
    speak,
    cancel,
    hasVoices: voices.length > 0,
  }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { APP_SETTINGS } from '../config/settings'
import { getTranslations } from '../i18n/translations'
import type {
  AssistantState,
  ConversationStep,
  ExtractableFieldKey,
  LanguageMode,
  VisitDraft,
} from '../types/asha'
import {
  createInitialConversationState,
  getStepProgress,
  processConversationTurn,
  type ConversationState,
} from '../utils/conversationMachine'
import { buildStepQuestionText, getSpeechLocale } from '../utils/readback'
import {
  useSpeechRecognition,
  type SpeechRecognitionErrorKind,
} from './useSpeechRecognition'
import { useSpeechSynthesis } from './useSpeechSynthesis'

export interface UseConversationOptions {
  languageMode: LanguageMode
  prefillPatientName?: string
  isDemoMode: boolean
  onConfirmSave: (draft: VisitDraft, rawTranscript: string) => void
  onCancel: () => void
}

const DEMO_SCRIPT: string[] = [
  'Sunita Patil',
  'Female',
  '28',
  'Yes',
  'Seven months pregnant',
  'Not taking iron tablets regularly',
  '150 over 100',
  'ANC',
  'Yes',
  'In 3 days',
  'Skip',
]

/**
 * Orchestrates the guided conversation state machine, TTS queue,
 * post-speech delayed STT listening, silence re-prompts, and field editing.
 */
export function useConversation({
  languageMode,
  prefillPatientName,
  isDemoMode,
  onConfirmSave,
  onCancel,
}: UseConversationOptions) {
  const [conv, setConv] = useState<ConversationState>(() =>
    createInitialConversationState(languageMode, prefillPatientName)
  )
  const [assistantState, setAssistantState] =
    useState<AssistantState>('speaking')
  const [finalTranscript, setFinalTranscript] = useState('')
  const [allTranscripts, setAllTranscripts] = useState<string[]>([])
  const [speechErrorMsg, setSpeechErrorMsg] = useState<string | null>(null)
  const [editingSingleField, setEditingSingleField] = useState(false)

  const silenceRepromptsRef = useRef(0)
  const postSpeechTimerRef = useRef<number | null>(null)
  const demoTimerRef = useRef<number | null>(null)
  const convRef = useRef(conv)
  const languageModeRef = useRef(languageMode)

  useEffect(() => {
    convRef.current = conv
  }, [conv])

  useEffect(() => {
    languageModeRef.current = languageMode
  }, [languageMode])

  const { speak: ttsSpeak, cancel: ttsCancel, isSpeaking } = useSpeechSynthesis()

  const clearTimers = useCallback(() => {
    if (postSpeechTimerRef.current !== null) {
      window.clearTimeout(postSpeechTimerRef.current)
      postSpeechTimerRef.current = null
    }
    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current)
      demoTimerRef.current = null
    }
  }, [])

  const speakAndListenRef = useRef<
    (text: string, locale: string, autoStartMic?: boolean) => void
  >(() => {})
  const setPreferredAutoLocaleRef = useRef<(locale: string) => void>(() => {})

  const {
    isListening,
    interimTranscript,
    speechSupported,
    start: sttStart,
    stop: sttStop,
    markSpeechReceived,
    setPreferredAutoLocale,
  } = useSpeechRecognition({
    onFinalResult: (transcript, confidence, localeUsed) => {
      silenceRepromptsRef.current = 0
      setSpeechErrorMsg(null)
      setFinalTranscript(transcript)
      setAllTranscripts((prev) => [...prev, transcript])
      setAssistantState('thinking')

      if (languageModeRef.current === 'auto') {
        setPreferredAutoLocaleRef.current(localeUsed)
      }

      handleAnswerInternal(transcript, confidence)
    },
    onSilenceTimeout: () => {
      const current = convRef.current
      const t = getTranslations(
        languageModeRef.current,
        current.draft.detectedLanguage
      )
      const locale = getSpeechLocale(
        languageModeRef.current,
        current.draft.detectedLanguage
      )

      silenceRepromptsRef.current += 1
      if (silenceRepromptsRef.current > APP_SETTINGS.maxSilenceReprompts) {
        setSpeechErrorMsg(t.speechErrors.pausedAfterSilence)
        setAssistantState('paused')
        return
      }

      setSpeechErrorMsg(t.speechErrors.noSpeech)
      speakAndListenRef.current(t.speechErrors.noSpeech, locale, true)
    },
    onError: (kind: SpeechRecognitionErrorKind) => {
      if (kind === 'no-speech') return // Handled by onSilenceTimeout
      const current = convRef.current
      const t = getTranslations(
        languageModeRef.current,
        current.draft.detectedLanguage
      )
      const locale = getSpeechLocale(
        languageModeRef.current,
        current.draft.detectedLanguage
      )

      const map: Record<SpeechRecognitionErrorKind, string> = {
        'no-speech': t.speechErrors.noSpeech,
        'not-allowed': t.speechErrors.notAllowed,
        network: t.speechErrors.network,
        aborted: t.speechErrors.aborted,
        generic: t.speechErrors.generic,
      }
      const msg = map[kind]
      setSpeechErrorMsg(msg)
      setAssistantState('paused')
      ttsSpeak(msg, locale)
    },
  })

  useEffect(() => {
    setPreferredAutoLocaleRef.current = setPreferredAutoLocale
  }, [setPreferredAutoLocale])

  const speakAndListen = useCallback(
    (text: string, locale: string, autoStartMic = true) => {
      clearTimers()
      sttStop()
      setAssistantState('speaking')

      ttsSpeak(text, locale, () => {
        if (!autoStartMic) {
          setAssistantState('paused')
          return
        }
        // Short delay after speech ends so mic never captures assistant's own voice
        postSpeechTimerRef.current = window.setTimeout(() => {
          setAssistantState('listening')
          sttStart(locale, languageModeRef.current === 'auto')
        }, APP_SETTINGS.postSpeechDelayMs)
      })
    },
    [clearTimers, sttStart, sttStop, ttsSpeak]
  )

  useEffect(() => {
    speakAndListenRef.current = speakAndListen
  }, [speakAndListen])

  const promptCurrentStep = useCallback(
    (nextConv: ConversationState, autoStartMic = true) => {
      const locale = getSpeechLocale(
        languageModeRef.current,
        nextConv.draft.detectedLanguage
      )
      const question = buildStepQuestionText(
        nextConv.step,
        nextConv.draft,
        languageModeRef.current
      )
      const spoken = nextConv.errorPrompt
        ? `${nextConv.errorPrompt} ${question}`
        : question

      speakAndListen(spoken, locale, autoStartMic)
    },
    [speakAndListen]
  )

  function handleAnswerInternal(utterance: string, confidence = 0.95) {
    const current = convRef.current
    const next = processConversationTurn(current, utterance, {
      languageMode: languageModeRef.current,
      confidenceScore: confidence,
      editingSingleField,
    })

    if (next.shouldCancel) {
      clearTimers()
      sttStop()
      ttsCancel()
      onCancel()
      return
    }

    if (next.shouldConfirmSave) {
      clearTimers()
      sttStop()
      ttsCancel()
      const combined = [...allTranscripts, utterance].join(' | ')
      onConfirmSave(next.draft, combined)
      return
    }

    if (next.step === 'review' && editingSingleField) {
      setEditingSingleField(false)
    }

    setConv(next)
    promptCurrentStep(next, !isDemoMode)
  }

  // Initial prompt or Demo Mode guided walkthrough on mount
  useEffect(() => {
    if (isDemoMode) {
      let stepIdx = 0
      const runDemoTurn = () => {
        if (stepIdx >= DEMO_SCRIPT.length) {
          return
        }
        const utterance = DEMO_SCRIPT[stepIdx]
        stepIdx += 1
        setFinalTranscript(utterance)
        setAllTranscripts((prev) => [...prev, utterance])
        setAssistantState('thinking')

        const next = processConversationTurn(convRef.current, utterance, {
          languageMode: languageModeRef.current,
          confidenceScore: 0.96,
        })
        convRef.current = next
        setConv(next)

        const q = buildStepQuestionText(
          next.step,
          next.draft,
          languageModeRef.current
        )
        const loc = getSpeechLocale(
          languageModeRef.current,
          next.draft.detectedLanguage
        )
        setAssistantState('speaking')
        ttsSpeak(q, loc, () => {
          if (next.step === 'review') {
            setAssistantState('paused')
          } else {
            demoTimerRef.current = window.setTimeout(runDemoTurn, 650)
          }
        })
      }

      const firstQ = buildStepQuestionText(
        convRef.current.step,
        convRef.current.draft,
        languageModeRef.current
      )
      ttsSpeak(firstQ, 'en-IN', () => {
        demoTimerRef.current = window.setTimeout(runDemoTurn, 500)
      })
    } else {
      const firstQ = buildStepQuestionText(
        convRef.current.step,
        convRef.current.draft,
        languageModeRef.current
      )
      const loc = getSpeechLocale(
        languageModeRef.current,
        convRef.current.draft.detectedLanguage
      )
      ttsSpeak(firstQ, loc, () => {
        postSpeechTimerRef.current = window.setTimeout(() => {
          setAssistantState('listening')
          sttStart(loc, languageModeRef.current === 'auto')
        }, APP_SETTINGS.postSpeechDelayMs)
      })
    }

    return () => {
      clearTimers()
      sttStop()
      ttsCancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submitAnswer = useCallback(
    (utterance: string, confidence = 0.96) => {
      const trimmed = utterance.trim()
      if (!trimmed) return
      clearTimers()
      markSpeechReceived()
      sttStop()
      ttsCancel()
      silenceRepromptsRef.current = 0
      setSpeechErrorMsg(null)
      setFinalTranscript(trimmed)
      setAllTranscripts((prev) => [...prev, trimmed])
      setAssistantState('thinking')
      handleAnswerInternal(trimmed, confidence)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clearTimers, editingSingleField, markSpeechReceived, sttStop, ttsCancel]
  )

  const toggleMic = useCallback(() => {
    setSpeechErrorMsg(null)
    silenceRepromptsRef.current = 0
    if (isListening) {
      sttStop()
      setAssistantState('paused')
    } else {
      ttsCancel()
      const locale = getSpeechLocale(
        languageModeRef.current,
        convRef.current.draft.detectedLanguage
      )
      setAssistantState('listening')
      sttStart(locale, languageModeRef.current === 'auto')
    }
  }, [isListening, sttStart, sttStop, ttsCancel])

  const repeatQuestion = useCallback(() => {
    setSpeechErrorMsg(null)
    silenceRepromptsRef.current = 0
    promptCurrentStep(convRef.current, true)
  }, [promptCurrentStep])

  const jumpToStep = useCallback(
    (step: ConversationStep, singleFieldMode = false) => {
      setEditingSingleField(singleFieldMode)
      setSpeechErrorMsg(null)
      silenceRepromptsRef.current = 0
      const next: ConversationState = {
        ...convRef.current,
        step,
        history: [...convRef.current.history, convRef.current.step],
        errorPrompt: null,
        showTapToEdit: false,
      }
      setConv(next)
      promptCurrentStep(next, true)
    },
    [promptCurrentStep]
  )

  const updateDraftDirectly = useCallback(
    (
      updater: (prev: VisitDraft) => VisitDraft,
      updatedKeys: ExtractableFieldKey[]
    ) => {
      setConv((prev) => {
        const nextDraft = updater(prev.draft)
        return {
          ...prev,
          draft: nextDraft,
          errorPrompt: null,
          lastUpdatedFields: updatedKeys,
        }
      })
    },
    []
  )

  const confirmAndSave = useCallback(() => {
    clearTimers()
    sttStop()
    ttsCancel()
    onConfirmSave(convRef.current.draft, allTranscripts.join(' | '))
  }, [allTranscripts, clearTimers, onConfirmSave, sttStop, ttsCancel])

  const cancelVisit = useCallback(() => {
    clearTimers()
    sttStop()
    ttsCancel()
    onCancel()
  }, [clearTimers, onCancel, sttStop, ttsCancel])

  const progress = getStepProgress(conv.step, conv.draft)

  return {
    step: conv.step,
    draft: conv.draft,
    errorPrompt: conv.errorPrompt,
    showTapToEdit: conv.showTapToEdit,
    lastUpdatedFields: conv.lastUpdatedFields,
    assistantState,
    finalTranscript,
    interimTranscript,
    isListening,
    isSpeaking,
    speechSupported,
    speechErrorMsg,
    progress,
    submitAnswer,
    toggleMic,
    repeatQuestion,
    jumpToStep,
    updateDraftDirectly,
    confirmAndSave,
    cancelVisit,
  }
}

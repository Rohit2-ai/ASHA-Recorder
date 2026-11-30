import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Volume2,
  X,
} from 'lucide-react'
import type { BpThreshold } from '../config/settings'
import { useConversation } from '../hooks/useConversation'
import { getTranslations } from '../i18n/translations'
import type {
  ExtractableFieldKey,
  Gender,
  IronAdherence,
  LanguageMode,
  VisitDraft,
  VisitType,
} from '../types/asha'
import {
  getApplicableSteps,
  isStepAnswered,
  stepToPrimaryField,
} from '../utils/conversationMachine'
import { buildStepQuestionText, getSpeechLocale } from '../utils/readback'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis'
import { ReviewScreen } from './ReviewScreen'

interface ConversationScreenProps {
  languageMode: LanguageMode
  prefillPatientName?: string
  isDemoMode: boolean
  bpThreshold: BpThreshold
  onConfirmSave: (draft: VisitDraft, rawTranscript: string) => void
  onCancel: () => void
}

export function ConversationScreen({
  languageMode,
  prefillPatientName,
  isDemoMode,
  bpThreshold,
  onConfirmSave,
  onCancel,
}: ConversationScreenProps) {
  const [typedAnswer, setTypedAnswer] = useState('')
  const { speak } = useSpeechSynthesis()

  const conv = useConversation({
    languageMode,
    prefillPatientName,
    isDemoMode,
    onConfirmSave,
    onCancel,
  })

  const t = getTranslations(languageMode, conv.draft.detectedLanguage)
  const spokenQuestionText = buildStepQuestionText(
    conv.step,
    conv.draft,
    languageMode
  )
  const displayQuestionText =
    conv.step === 'review' ? t.questions.review : spokenQuestionText
  const hintText = t.questionHints[conv.step]
  const applicableSteps = getApplicableSteps(conv.draft)

  const handleSubmitTyped = (e: React.FormEvent) => {
    e.preventDefault()
    const val = typedAnswer.trim()
    if (!val) return
    setTypedAnswer('')
    conv.submitAnswer(val, 0.98)
  }

  const renderFieldStatusClass = (
    hasValue: boolean,
    key: ExtractableFieldKey
  ): string => {
    const isHighlighted = conv.lastUpdatedFields.includes(key)
    const meta = conv.draft.fieldMeta[key]
    const base = !hasValue
      ? 'chip-status-missing'
      : meta.confidence === 'low' || !meta.confirmed
        ? 'chip-status-amber'
        : 'chip-status-ok'
    return `${base} ${isHighlighted ? 'field-highlight-pop' : ''}`
  }

  const activePrimaryField = stepToPrimaryField(conv.step)

  return (
    <div
      className="conversation-fullscreen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="conv-question-heading"
    >
      {/* Top Bar: Assistant State, Stepper, Cancel */}
      <div className="conv-top-bar">
        <div className="conv-top-row">
          <span
            className={`assistant-pill state-${conv.assistantState}`}
            aria-live="polite"
          >
            <span className="state-dot" aria-hidden="true" />
            {t.assistantStates[conv.assistantState]}
          </span>

          <span className="stepper-count">
            {t.stepOf(conv.progress.currentIndex, conv.progress.totalSteps)}
          </span>

          <button
            type="button"
            className="icon-close-btn"
            onClick={conv.cancelVisit}
            aria-label={t.cancelVisit}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {/* Visual Progress Stepper */}
        <ol className="progress-stepper" aria-label="Visit progress">
          {applicableSteps.map((s, idx) => {
            const done = s !== 'review' && isStepAnswered(s, conv.draft)
            const current = s === conv.step
            return (
              <li
                key={s}
                className={`step-dot ${done ? 'done' : ''} ${current ? 'current' : ''}`}
                title={s}
              >
                {done ? (
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      {/* Main Scrollable Middle Area */}
      <div className="conv-body">
        {/* Large Current Question at Top */}
        <section className="question-card" aria-live="polite">
          <div className="question-header-row">
            <h2 id="conv-question-heading" className="question-large">
              {displayQuestionText}
            </h2>
            <button
              type="button"
              className="btn-icon-round"
              onClick={conv.repeatQuestion}
              aria-label={t.readAloud}
            >
              <Volume2 size={22} aria-hidden="true" />
            </button>
          </div>
          {hintText && <p className="question-hint">{hintText}</p>}
          {conv.errorPrompt && (
            <div className="status-callout" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{conv.errorPrompt}</span>
            </div>
          )}
          {conv.speechErrorMsg && (
            <div className="speech-error-box" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{conv.speechErrorMsg}</span>
              <button
                type="button"
                className="btn-retry-sm"
                onClick={conv.toggleMic}
              >
                <RefreshCw size={15} aria-hidden="true" />
                <span>{t.speechErrors.retryButton}</span>
              </button>
            </div>
          )}
        </section>

        {conv.step === 'review' ? (
          <ReviewScreen
            draft={conv.draft}
            languageMode={languageMode}
            bpThreshold={bpThreshold}
            t={t}
            onReadAloud={() =>
              speak(
                spokenQuestionText,
                getSpeechLocale(languageMode, conv.draft.detectedLanguage)
              )
            }
            onReAskStep={(s) => conv.jumpToStep(s, true)}
            onUpdateDraft={conv.updateDraftDirectly}
            onConfirmSave={conv.confirmAndSave}
            onCancel={conv.cancelVisit}
          />
        ) : (
          <>
            {/* Live Transcript (interim distinct from final) */}
            <section className="transcript-panel" aria-live="polite">
              <span className="transcript-label">{t.liveTranscriptLabel}</span>
              <p className="transcript-text">
                {conv.interimTranscript ? (
                  <span className="transcript-interim">
                    {t.interimLabel} {conv.interimTranscript}
                  </span>
                ) : conv.finalTranscript ? (
                  <span className="transcript-final">
                    {conv.finalTranscript}
                  </span>
                ) : (
                  <span className="transcript-placeholder">…</span>
                )}
              </p>
            </section>

            {/* Tap-to-edit fallback triggered after 2 failed attempts */}
            {conv.showTapToEdit && activePrimaryField && (
              <section className="tap-to-edit-card">
                <p className="tap-edit-hint">{t.tapToEditHint}</p>
                <InlineStepEditor
                  step={conv.step}
                  draft={conv.draft}
                  t={t}
                  onCommit={(val) => conv.submitAnswer(val, 1)}
                />
              </section>
            )}

            {/* Live Record So Far Card */}
            <section
              className="record-sofar-card"
              aria-label={t.recordSoFarTitle}
            >
              <div className="sofar-header">
                <h3 className="sofar-title">{t.recordSoFarTitle}</h3>
                <span className="sofar-legend">
                  <span className="dot-ok" /> {t.confirmedLabel} ·{' '}
                  <span className="dot-amber" /> {t.needsReviewLabel} ·{' '}
                  <span className="dot-grey" /> {t.missingRequiredLabel}
                </span>
              </div>

              <div className="sofar-grid">
                <div
                  className={`sofar-item ${renderFieldStatusClass(
                    Boolean(conv.draft.beneficiaryName),
                    'beneficiaryName'
                  )}`}
                >
                  <span className="sofar-label">
                    {t.fields.beneficiaryName}
                  </span>
                  <strong className="sofar-value">
                    {conv.draft.beneficiaryName ?? '—'}
                  </strong>
                </div>

                <div
                  className={`sofar-item ${renderFieldStatusClass(
                    conv.draft.gender !== null,
                    'gender'
                  )}`}
                >
                  <span className="sofar-label">{t.fields.gender}</span>
                  <strong className="sofar-value">
                    {conv.draft.gender
                      ? t.genderOptions[conv.draft.gender]
                      : '—'}
                  </strong>
                </div>

                <div
                  className={`sofar-item ${renderFieldStatusClass(
                    conv.draft.age !== null,
                    'age'
                  )}`}
                >
                  <span className="sofar-label">{t.fields.age}</span>
                  <strong className="sofar-value">
                    {conv.draft.age ?? '—'}
                  </strong>
                </div>

                {conv.draft.gender === 'female' && (
                  <div
                    className={`sofar-item ${renderFieldStatusClass(
                      conv.draft.isPregnant !== null,
                      'isPregnant'
                    )}`}
                  >
                    <span className="sofar-label">{t.fields.isPregnant}</span>
                    <strong className="sofar-value">
                      {conv.draft.isPregnant === null
                        ? '—'
                        : conv.draft.isPregnant
                          ? t.yes
                          : t.no}
                    </strong>
                  </div>
                )}

                {conv.draft.gender === 'female' &&
                  conv.draft.isPregnant === true && (
                    <>
                      <div
                        className={`sofar-item ${renderFieldStatusClass(
                          conv.draft.pregnancyMonths !== null,
                          'pregnancyMonths'
                        )}`}
                      >
                        <span className="sofar-label">
                          {t.fields.pregnancyMonths}
                        </span>
                        <strong className="sofar-value">
                          {conv.draft.pregnancyMonths ?? '—'}
                        </strong>
                      </div>

                      <div
                        className={`sofar-item ${renderFieldStatusClass(
                          conv.draft.ironTablets !== null,
                          'ironTablets'
                        )}`}
                      >
                        <span className="sofar-label">
                          {t.fields.ironTablets}
                        </span>
                        <strong className="sofar-value">
                          {conv.draft.ironTablets
                            ? t.ironOptions[conv.draft.ironTablets]
                            : '—'}
                        </strong>
                      </div>
                    </>
                  )}

                <div
                  className={`sofar-item ${renderFieldStatusClass(
                    conv.draft.systolic !== null &&
                      conv.draft.diastolic !== null,
                    'systolic'
                  )}`}
                >
                  <span className="sofar-label">{t.fields.bloodPressure}</span>
                  <strong className="sofar-value">
                    {conv.draft.systolic !== null &&
                    conv.draft.diastolic !== null
                      ? `${conv.draft.systolic}/${conv.draft.diastolic}`
                      : '—'}
                  </strong>
                </div>

                <div
                  className={`sofar-item ${renderFieldStatusClass(
                    conv.draft.visitType !== null,
                    'visitType'
                  )}`}
                >
                  <span className="sofar-label">{t.fields.visitType}</span>
                  <strong className="sofar-value">
                    {conv.draft.visitType
                      ? t.visitTypeOptions[conv.draft.visitType]
                      : '—'}
                  </strong>
                </div>

                <div
                  className={`sofar-item ${renderFieldStatusClass(
                    conv.draft.followUpNeeded !== null,
                    'followUpNeeded'
                  )}`}
                >
                  <span className="sofar-label">
                    {t.fields.followUpNeeded}
                  </span>
                  <strong className="sofar-value">
                    {conv.draft.followUpNeeded === null
                      ? '—'
                      : conv.draft.followUpNeeded
                        ? t.yes
                        : t.no}
                  </strong>
                </div>

                {conv.draft.followUpNeeded === true && (
                  <div
                    className={`sofar-item ${renderFieldStatusClass(
                      conv.draft.followUpDate !== null,
                      'followUpDate'
                    )}`}
                  >
                    <span className="sofar-label">
                      {t.fields.followUpDate}
                    </span>
                    <strong className="sofar-value">
                      {conv.draft.followUpDate ?? '—'}
                    </strong>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      {/* Bottom Controls: Mic Pulse Button + Quick Commands + Typed Input Fallback */}
      <div className="conv-bottom-dock">
        <div className="quick-chips">
          {(conv.step === 'pregnant' ||
            conv.step === 'followUpNeeded' ||
            conv.step === 'review') && (
            <>
              <button
                type="button"
                className="chip-btn chip-confirm"
                onClick={() => conv.submitAnswer('yes')}
              >
                {t.quickCommands.yes}
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => conv.submitAnswer('no')}
              >
                {t.quickCommands.no}
              </button>
            </>
          )}
          <button
            type="button"
            className="chip-btn"
            onClick={() => conv.submitAnswer('repeat')}
          >
            {t.quickCommands.repeat}
          </button>
          {conv.step === 'notes' && (
            <button
              type="button"
              className="chip-btn"
              onClick={() => conv.submitAnswer('skip')}
            >
              {t.quickCommands.skip}
            </button>
          )}
          <button
            type="button"
            className="chip-btn"
            onClick={() => conv.submitAnswer('back')}
          >
            {t.quickCommands.back}
          </button>
        </div>

        <form className="typed-fallback-form" onSubmit={handleSubmitTyped}>
          <label htmlFor="conv-typed-input" className="visually-hidden">
            {t.typedFallbackLabel}
          </label>
          <input
            id="conv-typed-input"
            type="text"
            className="big-input"
            placeholder={t.typedFallbackPlaceholder}
            value={typedAnswer}
            onChange={(e) => setTypedAnswer(e.target.value)}
          />
          <button type="submit" className="btn-primary-sm">
            <Send size={18} aria-hidden="true" />
            <span>{t.sendAnswer}</span>
          </button>
        </form>

        <div className="dock-mic-row">
          <button
            type="button"
            className={`dock-mic-btn ${conv.isListening ? 'listening-pulse' : ''}`}
            onClick={conv.toggleMic}
            aria-pressed={conv.isListening}
          >
            {conv.isListening ? (
              <>
                <Mic size={26} aria-hidden="true" />
                <span>{t.listeningLabel}</span>
              </>
            ) : (
              <>
                <MicOff size={24} aria-hidden="true" />
                <span>
                  {conv.assistantState === 'paused'
                    ? t.pausedTapMic
                    : t.tapMicToSpeak}
                </span>
              </>
            )}
          </button>
        </div>
        <p className="commands-hint">{t.commandsHint}</p>
      </div>
    </div>
  )
}

function InlineStepEditor({
  step,
  draft,
  t,
  onCommit,
}: {
  step: string
  draft: VisitDraft
  t: ReturnType<typeof getTranslations>
  onCommit: (val: string) => void
}) {
  const [val, setVal] = useState('')

  if (step === 'gender') {
    return (
      <div className="segmented-row">
        {(['female', 'male', 'other'] as Gender[]).map((g) => (
          <button
            key={g}
            type="button"
            className="seg-btn"
            onClick={() => onCommit(g)}
          >
            {t.genderOptions[g]}
          </button>
        ))}
      </div>
    )
  }

  if (step === 'ironTablets') {
    return (
      <div className="segmented-row">
        {(['regular', 'irregular', 'none'] as IronAdherence[]).map((opt) => (
          <button
            key={opt}
            type="button"
            className="seg-btn"
            onClick={() => onCommit(opt)}
          >
            {t.ironOptions[opt]}
          </button>
        ))}
      </div>
    )
  }

  if (step === 'visitType') {
    return (
      <div className="segmented-row">
        {(['ANC', 'PNC', 'Follow-up', 'General'] as VisitType[]).map((vt) => (
          <button
            key={vt}
            type="button"
            className="seg-btn"
            onClick={() => onCommit(vt)}
          >
            {t.visitTypeOptions[vt]}
          </button>
        ))}
      </div>
    )
  }

  if (step === 'followUpDate') {
    return (
      <div className="typed-fallback-form">
        <input
          aria-label={t.fields.followUpDate}
          type="date"
          className="big-input"
          value={val || draft.followUpDate || ''}
          onChange={(e) => setVal(e.target.value)}
        />
        <button
          type="button"
          className="btn-primary-sm"
          onClick={() => val && onCommit(val)}
        >
          {t.sendAnswer}
        </button>
      </div>
    )
  }

  return (
    <div className="typed-fallback-form">
      <input
        aria-label="Direct field entry"
        type={step === 'age' || step === 'pregnancyMonths' ? 'number' : 'text'}
        className="big-input"
        value={val}
        onChange={(e) => setVal(e.target.value)}
      />
      <button
        type="button"
        className="btn-primary-sm"
        onClick={() => val.trim() && onCommit(val.trim())}
      >
        {t.sendAnswer}
      </button>
    </div>
  )
}

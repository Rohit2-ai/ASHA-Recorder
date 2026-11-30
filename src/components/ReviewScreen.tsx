import { useState } from 'react'
import {
  AlertOctagon,
  CheckCircle2,
  Edit3,
  Mic,
  Volume2,
} from 'lucide-react'
import type { BpThreshold } from '../config/settings'
import type { Translations } from '../i18n/translations'
import type {
  ConversationStep,
  ExtractableFieldKey,
  Gender,
  IronAdherence,
  LanguageMode,
  VisitDraft,
  VisitType,
} from '../types/asha'
import { isAboveBpThreshold } from '../utils/nluExtractor'
import { buildReviewReadback } from '../utils/readback'

interface ReviewScreenProps {
  draft: VisitDraft
  languageMode: LanguageMode
  bpThreshold: BpThreshold
  t: Translations
  onReadAloud: () => void
  onReAskStep: (step: ConversationStep) => void
  onUpdateDraft: (
    updater: (prev: VisitDraft) => VisitDraft,
    keys: ExtractableFieldKey[]
  ) => void
  onConfirmSave: () => void
  onCancel: () => void
}

export function ReviewScreen({
  draft,
  languageMode,
  bpThreshold,
  t,
  onReadAloud,
  onReAskStep,
  onUpdateDraft,
  onConfirmSave,
  onCancel,
}: ReviewScreenProps) {
  const [editingRow, setEditingRow] = useState<ConversationStep | null>(null)

  const showBpWarning = isAboveBpThreshold(
    draft.systolic,
    draft.diastolic,
    bpThreshold
  )
  const readback = buildReviewReadback(draft, languageMode)
  const isFemalePregnant =
    draft.gender === 'female' && draft.isPregnant === true

  return (
    <div className="review-container">
      {showBpWarning && (
        <div className="bp-warning-banner" role="alert">
          <AlertOctagon size={24} aria-hidden="true" />
          <span>{t.bpWarningBanner}</span>
        </div>
      )}

      <section className="readback-card">
        <div className="readback-header">
          <span className="unsaved-pill">{t.notSavedWarning}</span>
          <button
            type="button"
            className="btn-read-aloud"
            onClick={onReadAloud}
          >
            <Volume2 size={18} aria-hidden="true" />
            <span>{t.readAloud}</span>
          </button>
        </div>
        <p className="readback-quote">“{readback}”</p>
      </section>

      <section className="review-list" aria-label={t.reviewTitle}>
        {/* Name */}
        <ReviewRow
          label={t.fields.beneficiaryName}
          value={draft.beneficiaryName ?? '—'}
          isEditing={editingRow === 'name'}
          onToggleEdit={() =>
            setEditingRow(editingRow === 'name' ? null : 'name')
          }
          onReAsk={() => onReAskStep('name')}
          t={t}
        >
          <input
            aria-label={t.fields.beneficiaryName}
            type="text"
            className="big-input"
            value={draft.beneficiaryName ?? ''}
            onChange={(e) =>
              onUpdateDraft(
                (prev) => ({
                  ...prev,
                  beneficiaryName: e.target.value || null,
                }),
                ['beneficiaryName']
              )
            }
          />
        </ReviewRow>

        {/* Gender */}
        <ReviewRow
          label={t.fields.gender}
          value={draft.gender ? t.genderOptions[draft.gender] : '—'}
          isEditing={editingRow === 'gender'}
          onToggleEdit={() =>
            setEditingRow(editingRow === 'gender' ? null : 'gender')
          }
          onReAsk={() => onReAskStep('gender')}
          t={t}
        >
          <div className="segmented-row">
            {(['female', 'male', 'other'] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                className={`seg-btn ${draft.gender === g ? 'active' : ''}`}
                onClick={() =>
                  onUpdateDraft(
                    (prev) => ({
                      ...prev,
                      gender: g,
                      isPregnant: g === 'female' ? prev.isPregnant : false,
                      pregnancyMonths:
                        g === 'female' ? prev.pregnancyMonths : null,
                      ironTablets: g === 'female' ? prev.ironTablets : null,
                    }),
                    ['gender']
                  )
                }
              >
                {t.genderOptions[g]}
              </button>
            ))}
          </div>
        </ReviewRow>

        {/* Age */}
        <ReviewRow
          label={t.fields.age}
          value={draft.age !== null ? `${draft.age}` : '—'}
          isEditing={editingRow === 'age'}
          onToggleEdit={() =>
            setEditingRow(editingRow === 'age' ? null : 'age')
          }
          onReAsk={() => onReAskStep('age')}
          t={t}
        >
          <input
            aria-label={t.fields.age}
            type="number"
            min={0}
            max={120}
            className="big-input"
            value={draft.age ?? ''}
            onChange={(e) =>
              onUpdateDraft(
                (prev) => ({
                  ...prev,
                  age: e.target.value ? Number(e.target.value) : null,
                }),
                ['age']
              )
            }
          />
        </ReviewRow>

        {/* Pregnancy status (hidden for male/other) */}
        {draft.gender === 'female' && (
          <ReviewRow
            label={t.fields.isPregnant}
            value={
              draft.isPregnant === null
                ? '—'
                : draft.isPregnant
                  ? t.yes
                  : t.no
            }
            isEditing={editingRow === 'pregnant'}
            onToggleEdit={() =>
              setEditingRow(editingRow === 'pregnant' ? null : 'pregnant')
            }
            onReAsk={() => onReAskStep('pregnant')}
            t={t}
          >
            <div className="segmented-row">
              <button
                type="button"
                className={`seg-btn ${draft.isPregnant === true ? 'active' : ''}`}
                onClick={() =>
                  onUpdateDraft(
                    (prev) => ({ ...prev, isPregnant: true }),
                    ['isPregnant']
                  )
                }
              >
                {t.yes}
              </button>
              <button
                type="button"
                className={`seg-btn ${draft.isPregnant === false ? 'active' : ''}`}
                onClick={() =>
                  onUpdateDraft(
                    (prev) => ({
                      ...prev,
                      isPregnant: false,
                      pregnancyMonths: null,
                      ironTablets: null,
                    }),
                    ['isPregnant']
                  )
                }
              >
                {t.no}
              </button>
            </div>
          </ReviewRow>
        )}

        {/* Pregnancy months & Iron tablets (hidden unless female & pregnant) */}
        {isFemalePregnant && (
          <>
            <ReviewRow
              label={t.fields.pregnancyMonths}
              value={
                draft.pregnancyMonths !== null
                  ? `${draft.pregnancyMonths}`
                  : '—'
              }
              isEditing={editingRow === 'pregnancyMonths'}
              onToggleEdit={() =>
                setEditingRow(
                  editingRow === 'pregnancyMonths' ? null : 'pregnancyMonths'
                )
              }
              onReAsk={() => onReAskStep('pregnancyMonths')}
              t={t}
            >
              <input
                aria-label={t.fields.pregnancyMonths}
                type="number"
                min={1}
                max={9}
                className="big-input"
                value={draft.pregnancyMonths ?? ''}
                onChange={(e) =>
                  onUpdateDraft(
                    (prev) => ({
                      ...prev,
                      pregnancyMonths: e.target.value
                        ? Number(e.target.value)
                        : null,
                    }),
                    ['pregnancyMonths']
                  )
                }
              />
            </ReviewRow>

            <ReviewRow
              label={t.fields.ironTablets}
              value={
                draft.ironTablets ? t.ironOptions[draft.ironTablets] : '—'
              }
              isEditing={editingRow === 'ironTablets'}
              onToggleEdit={() =>
                setEditingRow(
                  editingRow === 'ironTablets' ? null : 'ironTablets'
                )
              }
              onReAsk={() => onReAskStep('ironTablets')}
              t={t}
            >
              <div className="segmented-row">
                {(['regular', 'irregular', 'none'] as IronAdherence[]).map(
                  (opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`seg-btn ${draft.ironTablets === opt ? 'active' : ''}`}
                      onClick={() =>
                        onUpdateDraft(
                          (prev) => ({ ...prev, ironTablets: opt }),
                          ['ironTablets']
                        )
                      }
                    >
                      {t.ironOptions[opt]}
                    </button>
                  )
                )}
              </div>
            </ReviewRow>
          </>
        )}

        {/* Blood Pressure */}
        <ReviewRow
          label={t.fields.bloodPressure}
          value={
            draft.systolic !== null && draft.diastolic !== null
              ? `${draft.systolic} / ${draft.diastolic} mmHg`
              : '—'
          }
          isEditing={editingRow === 'bloodPressure'}
          onToggleEdit={() =>
            setEditingRow(
              editingRow === 'bloodPressure' ? null : 'bloodPressure'
            )
          }
          onReAsk={() => onReAskStep('bloodPressure')}
          t={t}
        >
          <div className="bp-edit-pair">
            <input
              aria-label="Systolic BP"
              type="number"
              min={70}
              max={260}
              className="big-input"
              value={draft.systolic ?? ''}
              onChange={(e) =>
                onUpdateDraft(
                  (prev) => ({
                    ...prev,
                    systolic: e.target.value ? Number(e.target.value) : null,
                  }),
                  ['systolic']
                )
              }
            />
            <span>/</span>
            <input
              aria-label="Diastolic BP"
              type="number"
              min={40}
              max={160}
              className="big-input"
              value={draft.diastolic ?? ''}
              onChange={(e) =>
                onUpdateDraft(
                  (prev) => ({
                    ...prev,
                    diastolic: e.target.value ? Number(e.target.value) : null,
                  }),
                  ['diastolic']
                )
              }
            />
          </div>
        </ReviewRow>

        {/* Visit Type */}
        <ReviewRow
          label={t.fields.visitType}
          value={draft.visitType ? t.visitTypeOptions[draft.visitType] : '—'}
          isEditing={editingRow === 'visitType'}
          onToggleEdit={() =>
            setEditingRow(editingRow === 'visitType' ? null : 'visitType')
          }
          onReAsk={() => onReAskStep('visitType')}
          t={t}
        >
          <div className="segmented-row">
            {(['ANC', 'PNC', 'Follow-up', 'General'] as VisitType[]).map(
              (vt) => (
                <button
                  key={vt}
                  type="button"
                  className={`seg-btn ${draft.visitType === vt ? 'active' : ''}`}
                  onClick={() =>
                    onUpdateDraft(
                      (prev) => ({ ...prev, visitType: vt }),
                      ['visitType']
                    )
                  }
                >
                  {t.visitTypeOptions[vt]}
                </button>
              )
            )}
          </div>
        </ReviewRow>

        {/* Follow-up Needed */}
        <ReviewRow
          label={t.fields.followUpNeeded}
          value={
            draft.followUpNeeded === null
              ? '—'
              : draft.followUpNeeded
                ? t.yes
                : t.no
          }
          isEditing={editingRow === 'followUpNeeded'}
          onToggleEdit={() =>
            setEditingRow(
              editingRow === 'followUpNeeded' ? null : 'followUpNeeded'
            )
          }
          onReAsk={() => onReAskStep('followUpNeeded')}
          t={t}
        >
          <div className="segmented-row">
            <button
              type="button"
              className={`seg-btn ${draft.followUpNeeded === true ? 'active' : ''}`}
              onClick={() =>
                onUpdateDraft(
                  (prev) => ({ ...prev, followUpNeeded: true }),
                  ['followUpNeeded']
                )
              }
            >
              {t.yes}
            </button>
            <button
              type="button"
              className={`seg-btn ${draft.followUpNeeded === false ? 'active' : ''}`}
              onClick={() =>
                onUpdateDraft(
                  (prev) => ({
                    ...prev,
                    followUpNeeded: false,
                    followUpDate: null,
                  }),
                  ['followUpNeeded']
                )
              }
            >
              {t.no}
            </button>
          </div>
        </ReviewRow>

        {/* Follow-up Date (hidden when follow-up needed is No) */}
        {draft.followUpNeeded === true && (
          <ReviewRow
            label={t.fields.followUpDate}
            value={draft.followUpDate ?? '—'}
            isEditing={editingRow === 'followUpDate'}
            onToggleEdit={() =>
              setEditingRow(
                editingRow === 'followUpDate' ? null : 'followUpDate'
              )
            }
            onReAsk={() => onReAskStep('followUpDate')}
            t={t}
          >
            <input
              aria-label={t.fields.followUpDate}
              type="date"
              className="big-input"
              value={draft.followUpDate ?? ''}
              onChange={(e) =>
                onUpdateDraft(
                  (prev) => ({
                    ...prev,
                    followUpDate: e.target.value || null,
                  }),
                  ['followUpDate']
                )
              }
            />
          </ReviewRow>
        )}

        {/* Notes */}
        <ReviewRow
          label={t.fields.notes}
          value={
            draft.notesSkipped
              ? t.skippedLabel
              : draft.notes && draft.notes.length > 0
                ? draft.notes
                : '—'
          }
          isEditing={editingRow === 'notes'}
          onToggleEdit={() =>
            setEditingRow(editingRow === 'notes' ? null : 'notes')
          }
          onReAsk={() => onReAskStep('notes')}
          t={t}
        >
          <textarea
            aria-label={t.fields.notes}
            className="big-input"
            rows={2}
            value={draft.notes ?? ''}
            onChange={(e) =>
              onUpdateDraft(
                (prev) => ({
                  ...prev,
                  notes: e.target.value,
                  notesSkipped: false,
                }),
                ['notes']
              )
            }
          />
        </ReviewRow>
      </section>

      <div className="modal-footer-actions">
        <button type="button" className="btn-discard" onClick={onCancel}>
          {t.cancelVisit}
        </button>
        <button
          type="button"
          className="btn-confirm-save"
          onClick={onConfirmSave}
        >
          <CheckCircle2 size={20} aria-hidden="true" />
          <span>{t.confirmAndSave}</span>
        </button>
      </div>
    </div>
  )
}

interface ReviewRowProps {
  label: string
  value: string
  isEditing: boolean
  onToggleEdit: () => void
  onReAsk: () => void
  t: Translations
  children: React.ReactNode
}

function ReviewRow({
  label,
  value,
  isEditing,
  onToggleEdit,
  onReAsk,
  t,
  children,
}: ReviewRowProps) {
  return (
    <div className="review-row">
      <div className="review-row-main">
        <span className="field-label">{label}</span>
        <span className="field-value">{value}</span>
      </div>
      <div className="review-row-actions">
        <button
          type="button"
          className="tap-edit-btn"
          onClick={onReAsk}
          aria-label={`${t.reAskByVoice}: ${label}`}
          title={t.reAskByVoice}
        >
          <Mic size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="tap-edit-btn"
          onClick={onToggleEdit}
          aria-label={`${t.editField}: ${label}`}
          title={t.editField}
        >
          <Edit3 size={16} aria-hidden="true" />
        </button>
      </div>
      {isEditing && <div className="review-row-editor">{children}</div>}
    </div>
  )
}

import { APP_SETTINGS } from '../config/settings'
import { getTranslations } from '../i18n/translations'
import type {
  ConversationStep,
  ExtractableFieldKey,
  Gender,
  LanguageMode,
  ResolvedLanguage,
  VisitDraft,
  VisitType,
} from '../types/asha'
import {
  createInitialFieldMeta,
  detectLanguage,
  extractAge,
  extractBloodPressure,
  extractFollowUpDate,
  extractGender,
  extractIronAdherence,
  extractName,
  extractPregnancyMonths,
  extractPregnancyStatus,
  extractVisitType,
  parseVoiceCommand,
  parseYesNo,
} from './nluExtractor'
import { normalizeSpokenNumbers } from './numberNormalizer'

export interface ConversationState {
  step: ConversationStep
  draft: VisitDraft
  history: ConversationStep[]
  errorPrompt: string | null
  repeatTrigger: number
  shouldConfirmSave: boolean
  shouldCancel: boolean
  showTapToEdit: boolean
  lastUpdatedFields: ExtractableFieldKey[]
}

export function createEmptyDraft(
  languageMode: LanguageMode,
  prefillName?: string
): VisitDraft {
  const detectedLanguage: ResolvedLanguage =
    languageMode === 'auto' ? 'en' : languageMode
  const meta = createInitialFieldMeta('high')
  if (prefillName) {
    meta.beneficiaryName = { confidence: 'high', attempts: 0, confirmed: true }
  }
  return {
    beneficiaryName: prefillName ?? null,
    gender: null,
    age: null,
    isPregnant: null,
    pregnancyMonths: null,
    ironTablets: null,
    systolic: null,
    diastolic: null,
    visitType: null,
    followUpNeeded: null,
    followUpDate: null,
    notes: null,
    notesSkipped: false,
    detectedLanguage,
    fieldMeta: meta,
  }
}

export function createInitialConversationState(
  languageMode: LanguageMode,
  prefillName?: string
): ConversationState {
  const draft = createEmptyDraft(languageMode, prefillName)
  const firstStep = getNextPendingStep(draft)
  return {
    step: firstStep,
    draft,
    history: [],
    errorPrompt: null,
    repeatTrigger: 0,
    shouldConfirmSave: false,
    shouldCancel: false,
    showTapToEdit: false,
    lastUpdatedFields: [],
  }
}

/**
 * Returns the ordered list of steps that apply given the current draft's
 * branching decisions (gender & pregnancy & follow-up).
 */
export function getApplicableSteps(draft: VisitDraft): ConversationStep[] {
  const steps: ConversationStep[] = ['name', 'gender', 'age']

  if (draft.gender === 'female' || draft.gender === null) {
    steps.push('pregnant')
    if (draft.isPregnant === true) {
      steps.push('pregnancyMonths', 'ironTablets')
    }
  }

  steps.push('bloodPressure', 'visitType', 'followUpNeeded')

  if (draft.followUpNeeded !== false) {
    steps.push('followUpDate')
  }

  steps.push('notes', 'review')
  return steps
}

export function isStepAnswered(
  step: ConversationStep,
  draft: VisitDraft
): boolean {
  switch (step) {
    case 'name':
      return Boolean(draft.beneficiaryName && draft.beneficiaryName.trim())
    case 'gender':
      return draft.gender !== null
    case 'age':
      return draft.age !== null
    case 'pregnant':
      if (draft.gender !== 'female') return true
      return draft.isPregnant !== null
    case 'pregnancyMonths':
      if (draft.gender !== 'female' || draft.isPregnant !== true) return true
      return draft.pregnancyMonths !== null
    case 'ironTablets':
      if (draft.gender !== 'female' || draft.isPregnant !== true) return true
      return draft.ironTablets !== null
    case 'bloodPressure':
      return draft.systolic !== null && draft.diastolic !== null
    case 'visitType':
      return draft.visitType !== null
    case 'followUpNeeded':
      return draft.followUpNeeded !== null
    case 'followUpDate':
      if (draft.followUpNeeded === false) return true
      return draft.followUpDate !== null
    case 'notes':
      return draft.notesSkipped || (draft.notes !== null && draft.notes.length > 0)
    case 'review':
      return false
  }
}

export function getNextPendingStep(draft: VisitDraft): ConversationStep {
  const steps = getApplicableSteps(draft)
  for (const s of steps) {
    if (!isStepAnswered(s, draft)) {
      return s
    }
  }
  return 'review'
}

export function getStepProgress(
  step: ConversationStep,
  draft: VisitDraft
): { currentIndex: number; totalSteps: number; completedCount: number } {
  const steps = getApplicableSteps(draft)
  const idx = steps.indexOf(step)
  const currentIndex = idx >= 0 ? idx + 1 : steps.length
  const completedCount = steps.filter(
    (s) => s !== 'review' && isStepAnswered(s, draft)
  ).length
  return {
    currentIndex,
    totalSteps: steps.length,
    completedCount,
  }
}

export function stepToPrimaryField(
  step: ConversationStep
): ExtractableFieldKey | null {
  switch (step) {
    case 'name':
      return 'beneficiaryName'
    case 'gender':
      return 'gender'
    case 'age':
      return 'age'
    case 'pregnant':
      return 'isPregnant'
    case 'pregnancyMonths':
      return 'pregnancyMonths'
    case 'ironTablets':
      return 'ironTablets'
    case 'bloodPressure':
      return 'systolic'
    case 'visitType':
      return 'visitType'
    case 'followUpNeeded':
      return 'followUpNeeded'
    case 'followUpDate':
      return 'followUpDate'
    case 'notes':
      return 'notes'
    case 'review':
      return null
  }
}

function clearNonApplicablePregnancyFields(
  draft: VisitDraft,
  gender: Gender | null,
  isPregnant: boolean | null
): VisitDraft {
  if (gender !== 'female' || isPregnant === false) {
    const next = { ...draft }
    if (gender !== 'female') {
      next.isPregnant = false
    }
    next.pregnancyMonths = null
    next.ironTablets = null
    if (next.visitType === 'ANC' && gender !== 'female') {
      next.visitType = null
    }
    return next
  }
  return draft
}

/**
 * Applies any extra fields volunteered in one multi-part sentence
 * (e.g. "Sunita, female, 28, BP 150 over 100").
 */
function applyVolunteeredMultiFields(
  draft: VisitDraft,
  rawUtterance: string,
  normalized: string,
  confidence: 'high' | 'low',
  referenceDate: Date
): { draft: VisitDraft; updated: ExtractableFieldKey[] } {
  let next: VisitDraft = {
    ...draft,
    fieldMeta: { ...draft.fieldMeta },
  }
  const updated: ExtractableFieldKey[] = []

  // Extract name if not already set (or explicit "name is ...")
  const explicitName = extractName(rawUtterance, false)
  if (explicitName && !next.beneficiaryName) {
    next.beneficiaryName = explicitName
    next.fieldMeta.beneficiaryName = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('beneficiaryName')
  }

  const gender = extractGender(rawUtterance)
  if (gender) {
    next.gender = gender
    next.fieldMeta.gender = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('gender')
    next = clearNonApplicablePregnancyFields(next, gender, next.isPregnant)
  }

  const ageRes = extractAge(normalized, false)
  if (ageRes.value !== null) {
    next.age = ageRes.value
    next.fieldMeta.age = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('age')
  }

  const pregStatus = extractPregnancyStatus(rawUtterance, normalized)
  if (pregStatus !== null && next.gender !== 'male' && next.gender !== 'other') {
    next.isPregnant = pregStatus
    next.fieldMeta.isPregnant = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('isPregnant')
    if (next.gender === null) {
      next.gender = 'female'
      next.fieldMeta.gender = {
        confidence: 'high',
        attempts: 0,
        confirmed: true,
      }
      updated.push('gender')
    }
    next = clearNonApplicablePregnancyFields(next, next.gender, pregStatus)
  }

  const monthsRes = extractPregnancyMonths(normalized, false)
  if (monthsRes.value !== null && next.gender !== 'male' && next.gender !== 'other') {
    next.isPregnant = true
    next.pregnancyMonths = monthsRes.value
    next.fieldMeta.isPregnant = { confidence: 'high', attempts: 0, confirmed: true }
    next.fieldMeta.pregnancyMonths = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    if (next.gender === null) {
      next.gender = 'female'
      next.fieldMeta.gender = { confidence: 'high', attempts: 0, confirmed: true }
    }
    updated.push('pregnancyMonths')
  }

  const iron = extractIronAdherence(rawUtterance)
  if (iron && next.isPregnant !== false && next.gender !== 'male' && next.gender !== 'other') {
    next.ironTablets = iron
    next.fieldMeta.ironTablets = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('ironTablets')
  }

  const bp = extractBloodPressure(normalized)
  if (bp.systolic !== null && bp.diastolic !== null) {
    next.systolic = bp.systolic
    next.diastolic = bp.diastolic
    next.fieldMeta.systolic = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    next.fieldMeta.diastolic = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('systolic', 'diastolic')
  }

  const visitType = extractVisitType(rawUtterance)
  if (visitType) {
    next.visitType = visitType
    next.fieldMeta.visitType = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('visitType')
  }

  const fDate = extractFollowUpDate(normalized, referenceDate)
  if (fDate) {
    next.followUpNeeded = true
    next.followUpDate = fDate
    next.fieldMeta.followUpNeeded = { confidence: 'high', attempts: 0, confirmed: true }
    next.fieldMeta.followUpDate = {
      confidence,
      attempts: 0,
      confirmed: confidence === 'high',
    }
    updated.push('followUpNeeded', 'followUpDate')
  }

  return { draft: next, updated }
}

/**
 * Pure state machine transition for a single worker utterance (voice or typed).
 */
export function processConversationTurn(
  state: ConversationState,
  rawUtterance: string,
  options: {
    languageMode: LanguageMode
    confidenceScore?: number
    referenceDate?: Date
    editingSingleField?: boolean
  }
): ConversationState {
  const trimmed = rawUtterance.trim()
  if (!trimmed) return state

  const referenceDate = options.referenceDate ?? new Date()
  const confScore = options.confidenceScore ?? 0.95
  const fieldConf: 'high' | 'low' =
    confScore < APP_SETTINGS.lowConfidenceThreshold ? 'low' : 'high'

  const detectedLang = detectLanguage(trimmed, options.languageMode)
  const t = getTranslations(options.languageMode, detectedLang)

  // 1. Check global voice commands first
  const cmd = parseVoiceCommand(trimmed)
  if (cmd) {
    if (cmd.type === 'cancel') {
      return { ...state, shouldCancel: true, errorPrompt: null }
    }
    if (cmd.type === 'repeat') {
      return {
        ...state,
        repeatTrigger: state.repeatTrigger + 1,
        errorPrompt: null,
      }
    }
    if (cmd.type === 'back') {
      if (state.history.length > 0) {
        const prevStep = state.history[state.history.length - 1]
        return {
          ...state,
          step: prevStep,
          history: state.history.slice(0, -1),
          errorPrompt: null,
          showTapToEdit: false,
        }
      }
      return {
        ...state,
        repeatTrigger: state.repeatTrigger + 1,
        errorPrompt: null,
      }
    }
    if (cmd.type === 'skip') {
      if (state.step === 'notes') {
        const nextDraft: VisitDraft = {
          ...state.draft,
          notesSkipped: true,
          notes: '',
          fieldMeta: {
            ...state.draft.fieldMeta,
            notes: { confidence: 'high', attempts: 0, confirmed: true },
          },
        }
        return {
          ...state,
          draft: nextDraft,
          step: getNextPendingStep(nextDraft),
          history: [...state.history, state.step],
          errorPrompt: null,
          showTapToEdit: false,
          lastUpdatedFields: ['notes'],
        }
      }
      // For required steps, skip moves forward only if already answered, else prompts
      if (isStepAnswered(state.step, state.draft)) {
        const nextStep = getNextPendingStep(state.draft)
        return {
          ...state,
          step: nextStep,
          history: [...state.history, state.step],
          errorPrompt: null,
          showTapToEdit: false,
        }
      }
    }
    if (cmd.type === 'correct') {
      const target = cmd.targetStep ?? state.step
      return {
        ...state,
        step: target,
        history: [...state.history, state.step],
        errorPrompt: null,
        showTapToEdit: false,
      }
    }
  }

  // 2. Review step handling (confirm or correct)
  if (state.step === 'review') {
    const yn = parseYesNo(trimmed)
    const hasPayload = /\d|over|by|bp|age|male|female|regular|irregular|december|tomorrow|notes?/i.test(
      trimmed
    )
    if (yn === true && !hasPayload) {
      return { ...state, shouldConfirmSave: true, errorPrompt: null }
    }
    // Check if user volunteered a correction at review
    const normalized = normalizeSpokenNumbers(trimmed)
    const { draft: patched, updated } = applyVolunteeredMultiFields(
      state.draft,
      trimmed,
      normalized,
      fieldConf,
      referenceDate
    )
    if (updated.length > 0) {
      return {
        ...state,
        draft: { ...patched, detectedLanguage: detectedLang },
        lastUpdatedFields: updated,
        errorPrompt: null,
      }
    }
    return {
      ...state,
      errorPrompt: t.notSavedWarning,
    }
  }

  // 3. Process current step + any extra volunteered fields
  const normalized = normalizeSpokenNumbers(trimmed)
  let workingDraft: VisitDraft = {
    ...state.draft,
    detectedLanguage: detectedLang,
    fieldMeta: { ...state.draft.fieldMeta },
  }
  const updatedFields: ExtractableFieldKey[] = []

  // First extract any multi-field info volunteered in one sentence
  const volunteered = applyVolunteeredMultiFields(
    workingDraft,
    trimmed,
    normalized,
    fieldConf,
    referenceDate
  )
  workingDraft = volunteered.draft
  updatedFields.push(...volunteered.updated)

  let validationError: string | null = null

  // Now check if current step itself got answered (or needs step-specific bare parsing)
  switch (state.step) {
    case 'name': {
      if (!workingDraft.beneficiaryName) {
        const bareName = extractName(trimmed, true)
        if (bareName) {
          workingDraft.beneficiaryName = bareName
          workingDraft.fieldMeta.beneficiaryName = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('beneficiaryName')
        } else {
          validationError = t.validationErrors.name
        }
      }
      break
    }
    case 'gender': {
      if (!updatedFields.includes('gender')) {
        const g = extractGender(trimmed)
        if (g) {
          workingDraft.gender = g
          workingDraft.fieldMeta.gender = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          workingDraft = clearNonApplicablePregnancyFields(
            workingDraft,
            g,
            workingDraft.isPregnant
          )
          updatedFields.push('gender')
        } else {
          validationError = t.validationErrors.gender
        }
      }
      break
    }
    case 'age': {
      if (!updatedFields.includes('age')) {
        const res = extractAge(normalized, true)
        if (res.value !== null) {
          workingDraft.age = res.value
          workingDraft.fieldMeta.age = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('age')
        } else {
          validationError = t.validationErrors.age
        }
      }
      break
    }
    case 'pregnant': {
      if (!updatedFields.includes('isPregnant')) {
        const yn = parseYesNo(trimmed)
        const status = yn ?? extractPregnancyStatus(trimmed, normalized)
        if (status !== null) {
          workingDraft.isPregnant = status
          workingDraft.fieldMeta.isPregnant = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          workingDraft = clearNonApplicablePregnancyFields(
            workingDraft,
            workingDraft.gender,
            status
          )
          updatedFields.push('isPregnant')
        } else {
          validationError = t.validationErrors.pregnant
        }
      }
      break
    }
    case 'pregnancyMonths': {
      if (!updatedFields.includes('pregnancyMonths')) {
        const res = extractPregnancyMonths(normalized, true)
        if (res.value !== null) {
          workingDraft.pregnancyMonths = res.value
          workingDraft.fieldMeta.pregnancyMonths = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('pregnancyMonths')
        } else {
          validationError = t.validationErrors.pregnancyMonths
        }
      }
      break
    }
    case 'ironTablets': {
      if (!updatedFields.includes('ironTablets')) {
        const iron = extractIronAdherence(trimmed)
        if (iron) {
          workingDraft.ironTablets = iron
          workingDraft.fieldMeta.ironTablets = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('ironTablets')
        } else {
          validationError = t.validationErrors.ironTablets
        }
      }
      break
    }
    case 'bloodPressure': {
      if (!updatedFields.includes('systolic')) {
        const bp = extractBloodPressure(normalized)
        if (bp.systolic !== null && bp.diastolic !== null) {
          workingDraft.systolic = bp.systolic
          workingDraft.diastolic = bp.diastolic
          workingDraft.fieldMeta.systolic = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          workingDraft.fieldMeta.diastolic = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('systolic', 'diastolic')
        } else {
          validationError = t.validationErrors.bloodPressure
        }
      }
      break
    }
    case 'visitType': {
      if (!updatedFields.includes('visitType')) {
        let vt: VisitType | null = extractVisitType(trimmed)
        // If pregnant and user says "yes" / "ok" to the ANC auto-suggestion
        if (!vt && workingDraft.isPregnant === true && parseYesNo(trimmed) === true) {
          vt = 'ANC'
        }
        if (vt) {
          workingDraft.visitType = vt
          workingDraft.fieldMeta.visitType = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('visitType')
        } else {
          validationError = t.validationErrors.visitType
        }
      }
      break
    }
    case 'followUpNeeded': {
      if (!updatedFields.includes('followUpNeeded')) {
        const yn = parseYesNo(trimmed)
        if (yn !== null) {
          workingDraft.followUpNeeded = yn
          workingDraft.fieldMeta.followUpNeeded = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          if (!yn) {
            workingDraft.followUpDate = null
          }
          updatedFields.push('followUpNeeded')
        } else {
          validationError = t.validationErrors.followUpNeeded
        }
      }
      break
    }
    case 'followUpDate': {
      if (!updatedFields.includes('followUpDate')) {
        const fDate = extractFollowUpDate(normalized, referenceDate)
        if (fDate) {
          workingDraft.followUpDate = fDate
          workingDraft.followUpNeeded = true
          workingDraft.fieldMeta.followUpDate = {
            confidence: fieldConf,
            attempts: 0,
            confirmed: fieldConf === 'high',
          }
          updatedFields.push('followUpDate')
        } else {
          validationError = t.validationErrors.followUpDate
        }
      }
      break
    }
    case 'notes': {
      workingDraft.notes = trimmed
      workingDraft.notesSkipped = false
      workingDraft.fieldMeta.notes = {
        confidence: fieldConf,
        attempts: 0,
        confirmed: fieldConf === 'high',
      }
      updatedFields.push('notes')
      break
    }
  }

  // Handle validation error -> increment attempt counter; open tap-to-edit after 2 failed attempts
  if (validationError) {
    const primaryKey = stepToPrimaryField(state.step)
    let nextAttempts = 1
    if (primaryKey) {
      nextAttempts = workingDraft.fieldMeta[primaryKey].attempts + 1
      workingDraft.fieldMeta[primaryKey] = {
        ...workingDraft.fieldMeta[primaryKey],
        attempts: nextAttempts,
      }
    }
    return {
      ...state,
      draft: workingDraft,
      errorPrompt: validationError,
      showTapToEdit: nextAttempts >= APP_SETTINGS.maxVoiceAttemptsPerField,
      lastUpdatedFields: updatedFields,
    }
  }

  // If editing a single field from the Review screen, go straight back to Review
  const nextStep = options.editingSingleField
    ? 'review'
    : getNextPendingStep(workingDraft)

  return {
    ...state,
    draft: workingDraft,
    step: nextStep,
    history: [...state.history, state.step],
    errorPrompt: null,
    showTapToEdit: false,
    lastUpdatedFields: [...new Set(updatedFields)],
  }
}

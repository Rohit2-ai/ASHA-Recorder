import { getTranslations } from '../i18n/translations'
import type {
  ConversationStep,
  LanguageMode,
  ResolvedLanguage,
  VisitDraft,
} from '../types/asha'

function resolveLang(
  mode: LanguageMode,
  draftLang: ResolvedLanguage
): ResolvedLanguage {
  return mode === 'auto' ? draftLang : mode
}

export function getSpeechLocale(
  mode: LanguageMode,
  detected: ResolvedLanguage = 'en'
): string {
  const effective = mode === 'auto' ? detected : mode
  if (effective === 'mr') return 'mr-IN'
  if (effective === 'hi') return 'hi-IN'
  return 'en-IN'
}

export function buildStepQuestionText(
  step: ConversationStep,
  draft: VisitDraft,
  languageMode: LanguageMode
): string {
  if (step === 'review') {
    return buildReviewReadback(draft, languageMode)
  }

  const t = getTranslations(languageMode, draft.detectedLanguage)
  if (step === 'visitType' && draft.isPregnant === true) {
    const lang = resolveLang(languageMode, draft.detectedLanguage)
    if (lang === 'mr') {
      return 'भेटीचा प्रकार कोणता? सुचवलेले: ANC (किंवा PNC, फॉलो-अप, सामान्य सांगा).'
    }
    if (lang === 'hi') {
      return 'विज़िट का प्रकार क्या है? सुझाया गया: ANC (या PNC, फ़ॉलो-अप, सामान्य बोलें)।'
    }
    return 'What is the visit type? Suggested: ANC (or say PNC, follow-up, or general).'
  }

  return t.questions[step]
}

/**
 * Generates the review summary read-back in the selected/detected language,
 * omitting non-applicable pregnancy/iron fields for males or non-pregnant females.
 */
export function buildReviewReadback(
  draft: VisitDraft,
  languageMode: LanguageMode
): string {
  const lang = resolveLang(languageMode, draft.detectedLanguage)
  const t = getTranslations(languageMode, draft.detectedLanguage)
  const parts: string[] = []

  if (draft.beneficiaryName) parts.push(draft.beneficiaryName)
  if (draft.gender) parts.push(t.genderOptions[draft.gender])
  if (draft.age !== null) {
    if (lang === 'mr') parts.push(`वय ${draft.age}`)
    else if (lang === 'hi') parts.push(`उम्र ${draft.age}`)
    else parts.push(`age ${draft.age}`)
  }

  if (draft.gender === 'female' && draft.isPregnant === true) {
    if (draft.pregnancyMonths !== null) {
      if (lang === 'mr') parts.push(`${draft.pregnancyMonths} महिने गरोदर`)
      else if (lang === 'hi') parts.push(`${draft.pregnancyMonths} महीने गर्भवती`)
      else parts.push(`${draft.pregnancyMonths} months pregnant`)
    }
    if (draft.ironTablets) {
      if (lang === 'mr') parts.push(`लोह गोळ्या ${t.ironOptions[draft.ironTablets]}`)
      else if (lang === 'hi') parts.push(`आयरन गोलियाँ ${t.ironOptions[draft.ironTablets]}`)
      else parts.push(`iron tablets ${draft.ironTablets}`)
    }
  }

  if (draft.systolic !== null && draft.diastolic !== null) {
    if (lang === 'mr') parts.push(`रक्तदाब ${draft.systolic} बाय ${draft.diastolic}`)
    else if (lang === 'hi') parts.push(`ब्लड प्रेशर ${draft.systolic} ओवर ${draft.diastolic}`)
    else parts.push(`blood pressure ${draft.systolic} over ${draft.diastolic}`)
  }

  if (draft.visitType) {
    parts.push(`${t.visitTypeOptions[draft.visitType]}`)
  }

  if (draft.followUpNeeded === true) {
    if (lang === 'mr') {
      parts.push(
        draft.followUpDate
          ? `पुढील भेट ${draft.followUpDate}`
          : 'पुढील भेट आवश्यक'
      )
    } else if (lang === 'hi') {
      parts.push(
        draft.followUpDate
          ? `अगली विज़िट ${draft.followUpDate}`
          : 'फ़ॉलो-अप ज़रूरी'
      )
    } else {
      parts.push(
        draft.followUpDate
          ? `follow-up on ${draft.followUpDate}`
          : 'follow-up required'
      )
    }
  }

  if (lang === 'mr') return `${parts.join(', ')}. हे बरोबर आहे का?`
  if (lang === 'hi') return `${parts.join(', ')}। क्या यह सही है?`
  return `${parts.join(', ')}. Is this correct?`
}

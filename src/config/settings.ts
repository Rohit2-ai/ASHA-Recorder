/**
 * Configurable clinical and voice thresholds for ASHA Voice Record.
 * Thresholds trigger referral review banners only; the app never diagnoses
 * conditions or suggests medications.
 */
export interface BpThreshold {
  systolic: number
  diastolic: number
}

export interface AppSettings {
  bpWarningThreshold: BpThreshold
  silenceTimeoutMs: number
  maxSilenceReprompts: number
  postSpeechDelayMs: number
  lowConfidenceThreshold: number
  maxVoiceAttemptsPerField: number
  defaultLanguage: 'mr' | 'hi' | 'en' | 'auto'
  validationRanges: {
    age: { min: number; max: number }
    pregnancyMonths: { min: number; max: number }
    systolic: { min: number; max: number }
    diastolic: { min: number; max: number }
  }
}

export const APP_SETTINGS: AppSettings = {
  bpWarningThreshold: {
    systolic: 140,
    diastolic: 90,
  },
  silenceTimeoutMs: 6000,
  maxSilenceReprompts: 2,
  postSpeechDelayMs: 350,
  lowConfidenceThreshold: 0.7,
  maxVoiceAttemptsPerField: 2,
  defaultLanguage: 'auto',
  validationRanges: {
    age: { min: 0, max: 120 },
    pregnancyMonths: { min: 1, max: 9 },
    systolic: { min: 70, max: 260 },
    diastolic: { min: 40, max: 160 },
  },
}

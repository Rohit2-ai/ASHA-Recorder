export type LanguageMode = 'mr' | 'hi' | 'en' | 'auto'
export type ResolvedLanguage = 'mr' | 'hi' | 'en'

export type Gender = 'male' | 'female' | 'other'
export type VisitType = 'ANC' | 'PNC' | 'Follow-up' | 'General'
export type IronAdherence = 'regular' | 'irregular' | 'none'
export type SyncStatus = 'queued' | 'uploaded'

export type AssistantState = 'speaking' | 'listening' | 'thinking' | 'paused'

export type ConversationStep =
  | 'name'
  | 'gender'
  | 'age'
  | 'pregnant'
  | 'pregnancyMonths'
  | 'ironTablets'
  | 'bloodPressure'
  | 'visitType'
  | 'followUpNeeded'
  | 'followUpDate'
  | 'notes'
  | 'review'

export type ExtractableFieldKey =
  | 'beneficiaryName'
  | 'gender'
  | 'age'
  | 'isPregnant'
  | 'pregnancyMonths'
  | 'ironTablets'
  | 'systolic'
  | 'diastolic'
  | 'visitType'
  | 'followUpNeeded'
  | 'followUpDate'
  | 'notes'

export type FieldStateStatus = 'missing' | 'low_confidence' | 'confirmed'

export interface FieldMeta {
  confidence: 'high' | 'low'
  attempts: number
  confirmed: boolean
  needsConfirmation?: boolean
}

export type FieldMetaMap = Record<ExtractableFieldKey, FieldMeta>

export interface VisitDraft {
  beneficiaryName: string | null
  gender: Gender | null
  age: number | null
  isPregnant: boolean | null
  pregnancyMonths: number | null
  ironTablets: IronAdherence | null
  systolic: number | null
  diastolic: number | null
  visitType: VisitType | null
  followUpNeeded: boolean | null
  followUpDate: string | null // YYYY-MM-DD
  notes: string | null
  notesSkipped: boolean
  detectedLanguage: ResolvedLanguage
  fieldMeta: FieldMetaMap
}

export interface VisitRecord {
  id: string
  patientId: string
  beneficiaryName: string
  gender: Gender | null
  age: number | null
  isPregnant: boolean | null
  pregnancyMonths: number | null
  ironTablets: IronAdherence | null
  systolic: number | null
  diastolic: number | null
  visitType: VisitType
  followUpNeeded: boolean
  followUpDate: string | null
  notes: string
  rawTranscript: string
  languageUsed: ResolvedLanguage
  createdAt: string // ISO timestamp
  visitDate: string // YYYY-MM-DD local date
  syncStatus: SyncStatus
  bpWarningFlag: boolean
}

export interface Patient {
  id: string
  name: string
  gender: Gender | null
  age: number | null
  villageOrWard: string
  isPregnant: boolean | null
  pregnancyMonths: number | null
  nextScheduledVisit: string | null // YYYY-MM-DD
  lastVisitDate: string | null // YYYY-MM-DD
}

export type ActiveTab = 'home' | 'records' | 'reports' | 'settings'

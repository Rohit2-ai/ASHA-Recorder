import { useCallback, useEffect, useMemo, useState } from 'react'
import { APP_SETTINGS, type BpThreshold } from '../config/settings'
import {
  createInitialDemoPatients,
  createInitialDemoVisits,
} from '../data/demoPatients'
import type {
  LanguageMode,
  Patient,
  VisitDraft,
  VisitRecord,
} from '../types/asha'
import { isAboveBpThreshold, toLocalIsoDate } from '../utils/nluExtractor'
import {
  generateBeneficiarySummaries,
  getFollowUpLists,
  getTodayVisitsCount,
} from '../utils/summaries'

const STORAGE_KEYS = {
  patients: 'asha_voice_patients_v2',
  visits: 'asha_voice_visits_v2',
  language: 'asha_voice_language_v2',
  simulatedOffline: 'asha_voice_offline_sim_v2',
  bpThreshold: 'asha_voice_bp_threshold_v2',
}

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function loadInitialPatients(): Patient[] {
  const stored = safeReadJson<Patient[]>(STORAGE_KEYS.patients)
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored
  }
  const seeded = createInitialDemoPatients()
  safeWriteJson(STORAGE_KEYS.patients, seeded)
  return seeded
}

function loadInitialVisits(): VisitRecord[] {
  const stored = safeReadJson<VisitRecord[]>(STORAGE_KEYS.visits)
  if (stored && Array.isArray(stored)) {
    return stored
  }
  const seeded = createInitialDemoVisits()
  safeWriteJson(STORAGE_KEYS.visits, seeded)
  return seeded
}

function loadInitialLanguage(): LanguageMode {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.language)
    if (val === 'mr' || val === 'hi' || val === 'en' || val === 'auto') {
      return val
    }
  } catch {
    // ignore
  }
  return APP_SETTINGS.defaultLanguage
}

function loadInitialOffline(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.simulatedOffline) === 'true'
  } catch {
    return false
  }
}

function loadInitialThreshold(): BpThreshold {
  const stored = safeReadJson<BpThreshold>(STORAGE_KEYS.bpThreshold)
  if (
    stored &&
    typeof stored.systolic === 'number' &&
    typeof stored.diastolic === 'number'
  ) {
    return stored
  }
  return APP_SETTINGS.bpWarningThreshold
}

export function useRecordStore() {
  const [patients, setPatients] = useState<Patient[]>(loadInitialPatients)
  const [visits, setVisits] = useState<VisitRecord[]>(loadInitialVisits)
  const [languageMode, setLanguageModeState] =
    useState<LanguageMode>(loadInitialLanguage)
  const [simulatedOffline, setSimulatedOfflineState] =
    useState<boolean>(loadInitialOffline)
  const [browserOffline, setBrowserOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  )
  const [bpThreshold, setBpThresholdState] =
    useState<BpThreshold>(loadInitialThreshold)
  const [todayIso] = useState(() => toLocalIsoDate(new Date()))

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false)
    const onOffline = () => setBrowserOffline(true)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const isOffline = browserOffline || simulatedOffline

  const setLanguageMode = useCallback((mode: LanguageMode) => {
    setLanguageModeState(mode)
    try {
      window.localStorage.setItem(STORAGE_KEYS.language, mode)
    } catch {
      // ignore
    }
  }, [])

  const setSimulatedOffline = useCallback((offline: boolean) => {
    setSimulatedOfflineState(offline)
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.simulatedOffline,
        offline ? 'true' : 'false'
      )
    } catch {
      // ignore
    }
  }, [])

  const setBpThreshold = useCallback((next: BpThreshold) => {
    setBpThresholdState(next)
    safeWriteJson(STORAGE_KEYS.bpThreshold, next)
    setVisits((prev) => {
      const recalculated = prev.map((v) => ({
        ...v,
        bpWarningFlag: isAboveBpThreshold(v.systolic, v.diastolic, next),
      }))
      safeWriteJson(STORAGE_KEYS.visits, recalculated)
      return recalculated
    })
  }, [])

  /**
   * Saves a confirmed draft to localStorage. Nothing is persisted until this
   * function is explicitly called after user confirmation.
   */
  const saveConfirmedVisit = useCallback(
    (draft: VisitDraft, rawTranscript: string): VisitRecord => {
      const cleanName =
        draft.beneficiaryName?.trim() || 'Unnamed Beneficiary'
      const firstName = cleanName.split(/\s+/)[0].toLowerCase()

      let matched = patients.find(
        (p) =>
          p.name.toLowerCase() === cleanName.toLowerCase() ||
          p.name.toLowerCase().startsWith(`${firstName} `) ||
          p.name.toLowerCase() === firstName
      )

      let nextPatients = [...patients]
      if (!matched) {
        matched = {
          id: `pat-${Date.now()}`,
          name: cleanName,
          gender: draft.gender,
          age: draft.age,
          villageOrWard: 'Ward 2, Koregaon',
          isPregnant: draft.gender === 'female' ? draft.isPregnant : false,
          pregnancyMonths:
            draft.gender === 'female' && draft.isPregnant
              ? draft.pregnancyMonths
              : null,
          nextScheduledVisit:
            draft.followUpNeeded === true ? draft.followUpDate : null,
          lastVisitDate: todayIso,
        }
        nextPatients = [matched, ...nextPatients]
      } else {
        matched = {
          ...matched,
          gender: draft.gender ?? matched.gender,
          age: draft.age ?? matched.age,
          isPregnant:
            draft.gender === 'female'
              ? (draft.isPregnant ?? matched.isPregnant)
              : false,
          pregnancyMonths:
            draft.gender === 'female' && draft.isPregnant
              ? (draft.pregnancyMonths ?? matched.pregnancyMonths)
              : null,
          nextScheduledVisit:
            draft.followUpNeeded === true
              ? draft.followUpDate
              : draft.followUpNeeded === false
                ? null
                : matched.nextScheduledVisit,
          lastVisitDate: todayIso,
        }
        nextPatients = nextPatients.map((p) =>
          p.id === matched!.id ? matched! : p
        )
      }

      const newVisit: VisitRecord = {
        id: `vis-${Date.now()}`,
        patientId: matched.id,
        beneficiaryName: matched.name,
        gender: draft.gender,
        age: draft.age ?? matched.age,
        isPregnant: draft.gender === 'female' ? draft.isPregnant : false,
        pregnancyMonths:
          draft.gender === 'female' && draft.isPregnant
            ? draft.pregnancyMonths
            : null,
        ironTablets:
          draft.gender === 'female' && draft.isPregnant
            ? draft.ironTablets
            : null,
        systolic: draft.systolic,
        diastolic: draft.diastolic,
        visitType: draft.visitType ?? 'General',
        followUpNeeded: draft.followUpNeeded ?? false,
        followUpDate:
          draft.followUpNeeded === true ? draft.followUpDate : null,
        notes: draft.notes ?? '',
        rawTranscript,
        languageUsed: draft.detectedLanguage,
        createdAt: new Date().toISOString(),
        visitDate: todayIso,
        syncStatus: 'queued',
        bpWarningFlag: isAboveBpThreshold(
          draft.systolic,
          draft.diastolic,
          bpThreshold
        ),
      }

      const nextVisits = [newVisit, ...visits]
      setPatients(nextPatients)
      setVisits(nextVisits)
      safeWriteJson(STORAGE_KEYS.patients, nextPatients)
      safeWriteJson(STORAGE_KEYS.visits, nextVisits)
      return newVisit
    },
    [bpThreshold, patients, todayIso, visits]
  )

  const syncQueuedRecords = useCallback((): number => {
    const count = visits.filter((v) => v.syncStatus === 'queued').length
    if (simulatedOffline) {
      setSimulatedOffline(false)
    }
    const updated = visits.map((v) =>
      v.syncStatus === 'queued' ? { ...v, syncStatus: 'uploaded' as const } : v
    )
    setVisits(updated)
    safeWriteJson(STORAGE_KEYS.visits, updated)
    return count
  }, [setSimulatedOffline, simulatedOffline, visits])

  const resetDemo = useCallback(() => {
    const freshPatients = createInitialDemoPatients()
    const freshVisits = createInitialDemoVisits(new Date(), bpThreshold)
    setPatients(freshPatients)
    setVisits(freshVisits)
    safeWriteJson(STORAGE_KEYS.patients, freshPatients)
    safeWriteJson(STORAGE_KEYS.visits, freshVisits)
  }, [bpThreshold])

  const todayVisitCount = useMemo(
    () => getTodayVisitsCount(visits, todayIso),
    [todayIso, visits]
  )

  const { pending: pendingFollowUps, missed: missedVisits } = useMemo(
    () => getFollowUpLists(patients, visits, todayIso),
    [patients, todayIso, visits]
  )

  const beneficiarySummaries = useMemo(
    () => generateBeneficiarySummaries(patients, visits, todayIso),
    [patients, todayIso, visits]
  )

  const queuedCount = useMemo(
    () => visits.filter((v) => v.syncStatus === 'queued').length,
    [visits]
  )

  return {
    patients,
    visits,
    todayIso,
    todayVisitCount,
    pendingFollowUps,
    missedVisits,
    beneficiarySummaries,
    queuedCount,
    languageMode,
    setLanguageMode,
    isOffline,
    simulatedOffline,
    setSimulatedOffline,
    bpThreshold,
    setBpThreshold,
    saveConfirmedVisit,
    syncQueuedRecords,
    resetDemo,
  }
}

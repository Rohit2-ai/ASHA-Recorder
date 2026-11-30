import { APP_SETTINGS, type BpThreshold } from '../config/settings'
import type { Patient, VisitRecord } from '../types/asha'
import { isAboveBpThreshold, toLocalIsoDate } from '../utils/nluExtractor'

function offsetDate(daysOffset: number, base: Date = new Date()): string {
  const d = new Date(base)
  d.setDate(d.getDate() + daysOffset)
  return toLocalIsoDate(d)
}

export function createInitialDemoPatients(
  baseDate: Date = new Date()
): Patient[] {
  return [
    {
      id: 'pat-sunita',
      name: 'Sunita Patil',
      gender: 'female',
      age: 26,
      villageOrWard: 'Ward 2, Koregaon',
      isPregnant: true,
      pregnancyMonths: 7,
      nextScheduledVisit: offsetDate(0, baseDate), // Due today -> pending follow-up
      lastVisitDate: offsetDate(-4, baseDate),
    },
    {
      id: 'pat-kavita',
      name: 'Kavita Jadhav',
      gender: 'female',
      age: 29,
      villageOrWard: 'Ward 4, Koregaon',
      isPregnant: true,
      pregnancyMonths: 8,
      nextScheduledVisit: offsetDate(-2, baseDate), // 2 days overdue -> missed visit
      lastVisitDate: offsetDate(-6, baseDate),
    },
    {
      id: 'pat-meena',
      name: 'Meena Shinde',
      gender: 'female',
      age: 23,
      villageOrWard: 'Ward 1, Koregaon',
      isPregnant: true,
      pregnancyMonths: 5,
      nextScheduledVisit: offsetDate(5, baseDate), // Upcoming -> pending follow-up
      lastVisitDate: offsetDate(0, baseDate),
    },
  ]
}

export function createInitialDemoVisits(
  baseDate: Date = new Date(),
  threshold: BpThreshold = APP_SETTINGS.bpWarningThreshold
): VisitRecord[] {
  const today = offsetDate(0, baseDate)
  const fourDaysAgo = offsetDate(-4, baseDate)
  const sixDaysAgo = offsetDate(-6, baseDate)

  return [
    {
      id: 'vis-demo-1',
      patientId: 'pat-meena',
      beneficiaryName: 'Meena Shinde',
      gender: 'female',
      age: 23,
      isPregnant: true,
      pregnancyMonths: 5,
      ironTablets: 'regular',
      systolic: 118,
      diastolic: 76,
      visitType: 'ANC',
      followUpNeeded: true,
      followUpDate: offsetDate(5, baseDate),
      notes: 'Routine 5th month ANC checkup. Taking iron tablets regularly.',
      rawTranscript:
        'Meena Shinde, female, age 23, 5 months pregnant, BP 118 over 76, iron tablets regular.',
      languageUsed: 'en',
      createdAt: `${today}T09:30:00.000Z`,
      visitDate: today,
      syncStatus: 'uploaded',
      bpWarningFlag: isAboveBpThreshold(118, 76, threshold),
    },
    {
      id: 'vis-demo-2',
      patientId: 'pat-sunita',
      beneficiaryName: 'Sunita Patil',
      gender: 'female',
      age: 26,
      isPregnant: true,
      pregnancyMonths: 7,
      ironTablets: 'irregular',
      systolic: 134,
      diastolic: 86,
      visitType: 'ANC',
      followUpNeeded: true,
      followUpDate: today,
      notes: 'Sunita reported skipping iron tablets some days.',
      rawTranscript:
        'Sunita Patil, female, 7 months pregnant, BP 134 by 86, goli niyamit nahi ghete.',
      languageUsed: 'mr',
      createdAt: `${fourDaysAgo}T10:15:00.000Z`,
      visitDate: fourDaysAgo,
      syncStatus: 'uploaded',
      bpWarningFlag: isAboveBpThreshold(134, 86, threshold),
    },
    {
      id: 'vis-demo-3',
      patientId: 'pat-kavita',
      beneficiaryName: 'Kavita Jadhav',
      gender: 'female',
      age: 29,
      isPregnant: true,
      pregnancyMonths: 8,
      ironTablets: 'regular',
      systolic: 146,
      diastolic: 94,
      visitType: 'ANC',
      followUpNeeded: true,
      followUpDate: offsetDate(-2, baseDate),
      notes: 'Reading above warning limit noted. Referral slip advised.',
      rawTranscript:
        'Kavita Jadhav, female, age 29, 8 months pregnant, BP 146 over 94, iron tablets regular.',
      languageUsed: 'en',
      createdAt: `${sixDaysAgo}T11:00:00.000Z`,
      visitDate: sixDaysAgo,
      syncStatus: 'queued',
      bpWarningFlag: isAboveBpThreshold(146, 94, threshold),
    },
  ]
}

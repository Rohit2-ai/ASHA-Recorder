import type { IronAdherence, Patient, VisitRecord } from '../types/asha'
import { toLocalIsoDate } from './nluExtractor'

export interface FollowUpItem {
  patient: Patient
  dueDate: string
  isOverdue: boolean
  daysOverdue: number
  latestBp: string | null
  bpWarningFlag: boolean
  latestIron: IronAdherence | null
}

export interface BeneficiarySummary {
  patient: Patient
  daily: {
    visitCount: number
    latestReading: string | null
    ironTablets: IronAdherence | null
    bpWarningFlag: boolean
    summaryText: string
  }
  weekly: {
    visitCount: number
    bpReadings: string[]
    latestIron: IronAdherence | null
    bpWarningCount: number
    followUpStatus: 'missed' | 'pending' | 'none'
    nextVisitDate: string | null
    summaryText: string
  }
  visits: VisitRecord[]
}

function diffDays(dateA: string, dateB: string): number {
  const a = new Date(`${dateA}T00:00:00`)
  const b = new Date(`${dateB}T00:00:00`)
  return Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24))
}

export function getTodayVisitsCount(
  visits: VisitRecord[],
  todayIso: string = toLocalIsoDate(new Date())
): number {
  return visits.filter((v) => v.visitDate === todayIso).length
}

function getLatestPatientVisit(
  patientId: string,
  visits: VisitRecord[]
): VisitRecord | undefined {
  return [...visits]
    .filter((v) => v.patientId === patientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
}

/**
 * Computes pending follow-ups and missed visits directly from saved visits
 * and patient schedule state so dashboard counts stay accurate after every save.
 */
export function getFollowUpLists(
  patients: Patient[],
  visits: VisitRecord[],
  todayIso: string = toLocalIsoDate(new Date())
): { pending: FollowUpItem[]; missed: FollowUpItem[] } {
  const pending: FollowUpItem[] = []
  const missed: FollowUpItem[] = []

  for (const patient of patients) {
    const latest = getLatestPatientVisit(patient.id, visits)

    let dueDate: string | null = null
    if (latest) {
      if (latest.followUpNeeded) {
        dueDate = latest.followUpDate ?? patient.nextScheduledVisit
      } else {
        dueDate = null
      }
    } else {
      dueDate = patient.nextScheduledVisit
    }

    if (!dueDate) continue

    const daysDelta = diffDays(todayIso, dueDate)
    const isOverdue = daysDelta > 0
    const item: FollowUpItem = {
      patient,
      dueDate,
      isOverdue,
      daysOverdue: Math.max(0, daysDelta),
      latestBp:
        latest?.systolic !== null &&
        latest?.systolic !== undefined &&
        latest?.diastolic !== null &&
        latest?.diastolic !== undefined
          ? `${latest.systolic}/${latest.diastolic}`
          : null,
      bpWarningFlag: latest?.bpWarningFlag ?? false,
      latestIron: latest?.ironTablets ?? null,
    }

    if (isOverdue) {
      missed.push(item)
    } else {
      pending.push(item)
    }
  }

  pending.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  missed.sort((a, b) => b.daysOverdue - a.daysOverdue)

  return { pending, missed }
}

/**
 * Generates factual daily and weekly summaries per beneficiary.
 * Strictly avoids diagnosing or recommending medicines.
 */
export function generateBeneficiarySummaries(
  patients: Patient[],
  visits: VisitRecord[],
  todayIso: string = toLocalIsoDate(new Date())
): BeneficiarySummary[] {
  const weekStartDate = new Date(`${todayIso}T00:00:00`)
  weekStartDate.setDate(weekStartDate.getDate() - 6)
  const weekStartIso = toLocalIsoDate(weekStartDate)

  return patients.map((patient) => {
    const patientVisits = [...visits]
      .filter((v) => v.patientId === patient.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    const todayVisits = patientVisits.filter((v) => v.visitDate === todayIso)
    const weekVisits = patientVisits.filter(
      (v) => v.visitDate >= weekStartIso && v.visitDate <= todayIso
    )

    const latestToday = todayVisits[0]
    const latestAny = patientVisits[0]

    const latestReading =
      latestToday?.systolic && latestToday?.diastolic
        ? `${latestToday.systolic}/${latestToday.diastolic} mmHg`
        : null

    let dailySummaryText = 'No visit recorded today.'
    if (todayVisits.length > 0 && latestToday) {
      const bits: string[] = [
        `${todayVisits.length} visit${todayVisits.length > 1 ? 's' : ''} recorded today`,
      ]
      if (latestReading) bits.push(`BP ${latestReading}`)
      if (latestToday.isPregnant && latestToday.ironTablets) {
        bits.push(`iron tablets ${latestToday.ironTablets}`)
      }
      if (latestToday.bpWarningFlag) {
        bits.push('above warning limit (refer for review)')
      }
      dailySummaryText = `${bits.join('; ')}.`
    }

    const bpReadings = [...weekVisits]
      .reverse()
      .filter((v) => v.systolic !== null && v.diastolic !== null)
      .map((v) => `${v.systolic}/${v.diastolic}`)

    const bpWarningCount = weekVisits.filter((v) => v.bpWarningFlag).length
    const nextDate = latestAny
      ? latestAny.followUpNeeded
        ? latestAny.followUpDate ?? patient.nextScheduledVisit
        : null
      : patient.nextScheduledVisit

    const followUpStatus: 'missed' | 'pending' | 'none' = nextDate
      ? diffDays(todayIso, nextDate) > 0
        ? 'missed'
        : 'pending'
      : 'none'

    const weekBits: string[] = [
      `${weekVisits.length} visit${weekVisits.length !== 1 ? 's' : ''} in last 7 days`,
    ]
    if (bpReadings.length > 0) {
      weekBits.push(`BP readings: ${bpReadings.join(' -> ')}`)
    }
    if (latestAny?.isPregnant && latestAny?.ironTablets) {
      weekBits.push(`latest iron adherence: ${latestAny.ironTablets}`)
    }
    if (bpWarningCount > 0) {
      weekBits.push(`${bpWarningCount} reading(s) above warning limit`)
    }
    if (followUpStatus === 'missed' && nextDate) {
      weekBits.push(`missed follow-up from ${nextDate}`)
    } else if (followUpStatus === 'pending' && nextDate) {
      weekBits.push(`next follow-up ${nextDate}`)
    }

    return {
      patient,
      daily: {
        visitCount: todayVisits.length,
        latestReading,
        ironTablets: latestToday?.ironTablets ?? null,
        bpWarningFlag: latestToday?.bpWarningFlag ?? false,
        summaryText: dailySummaryText,
      },
      weekly: {
        visitCount: weekVisits.length,
        bpReadings,
        latestIron: latestAny?.ironTablets ?? null,
        bpWarningCount,
        followUpStatus,
        nextVisitDate: nextDate,
        summaryText: `${weekBits.join('; ')}.`,
      },
      visits: patientVisits,
    }
  })
}

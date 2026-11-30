import { useState } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  UserPlus,
} from 'lucide-react'
import type { Translations } from '../i18n/translations'
import type { BeneficiarySummary, FollowUpItem } from '../utils/summaries'

interface ReportsScreenProps {
  todayVisitCount: number
  pendingFollowUps: FollowUpItem[]
  missedVisits: FollowUpItem[]
  beneficiarySummaries: BeneficiarySummary[]
  onStartVisit: (patientName: string) => void
  t: Translations
}

export function ReportsScreen({
  todayVisitCount,
  pendingFollowUps,
  missedVisits,
  beneficiarySummaries,
  onStartVisit,
  t,
}: ReportsScreenProps) {
  const [expandedPatientId, setExpandedPatientId] = useState<string | null>(
    null
  )

  return (
    <div className="screen-stack">
      <section className="stats-grid-3" aria-label={t.reportsTitle}>
        <div className="stat-card stat-primary">
          <span className="stat-number">{todayVisitCount}</span>
          <span className="stat-label">{t.todayVisits}</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{pendingFollowUps.length}</span>
          <span className="stat-label">{t.pendingFollowUps}</span>
        </div>
        <div
          className={`stat-card ${missedVisits.length > 0 ? 'stat-danger' : ''}`}
        >
          <span className="stat-number">{missedVisits.length}</span>
          <span className="stat-label">{t.missedVisits}</span>
        </div>
      </section>

      {/* Missed Visits */}
      <section className="card-section" aria-labelledby="rep-missed-heading">
        <h2 id="rep-missed-heading" className="section-title">
          <AlertOctagon size={20} aria-hidden="true" />
          <span>
            {t.missedVisits} ({missedVisits.length})
          </span>
        </h2>

        {missedVisits.length === 0 ? (
          <p className="empty-state">{t.noMissedVisits}</p>
        ) : (
          <ul className="followup-list">
            {missedVisits.map((item) => (
              <li
                key={item.patient.id}
                className="followup-item followup-missed"
              >
                <div className="followup-info">
                  <div className="followup-name-row">
                    <strong className="patient-name">{item.patient.name}</strong>
                    <span className="badge-danger">
                      {item.daysOverdue}d overdue
                    </span>
                  </div>
                  <p className="followup-meta">
                    Scheduled: {item.dueDate}
                    {item.latestBp ? ` · Last BP ${item.latestBp}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={() => onStartVisit(item.patient.name)}
                >
                  <UserPlus size={16} aria-hidden="true" />
                  <span>{t.startVisit}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Pending Follow-ups */}
      <section className="card-section" aria-labelledby="rep-pending-heading">
        <h2 id="rep-pending-heading" className="section-title">
          <CalendarClock size={20} aria-hidden="true" />
          <span>
            {t.pendingFollowUps} ({pendingFollowUps.length})
          </span>
        </h2>

        {pendingFollowUps.length === 0 ? (
          <p className="empty-state">{t.noPendingFollowUps}</p>
        ) : (
          <ul className="followup-list">
            {pendingFollowUps.map((item) => (
              <li key={item.patient.id} className="followup-item">
                <div className="followup-info">
                  <div className="followup-name-row">
                    <strong className="patient-name">{item.patient.name}</strong>
                    {item.bpWarningFlag && (
                      <span className="badge-danger">
                        <AlertTriangle size={14} aria-hidden="true" />
                        BP {item.latestBp}
                      </span>
                    )}
                  </div>
                  <p className="followup-meta">
                    Due: {item.dueDate}
                    {item.latestIron ? ` · Iron: ${item.latestIron}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={() => onStartVisit(item.patient.name)}
                >
                  <UserPlus size={16} aria-hidden="true" />
                  <span>{t.startVisit}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Daily & Weekly Summaries + Per-Beneficiary History */}
      <section className="card-section" aria-labelledby="rep-summaries-heading">
        <h2 id="rep-summaries-heading" className="section-title">
          {t.perBeneficiaryHistory}
        </h2>

        <ul className="summary-list">
          {beneficiarySummaries.map((sum) => {
            const isExpanded = expandedPatientId === sum.patient.id
            return (
              <li key={sum.patient.id} className="summary-card">
                <div className="summary-card-header">
                  <div>
                    <strong className="patient-name">{sum.patient.name}</strong>
                    <p className="followup-meta">
                      {sum.patient.villageOrWard}
                      {sum.patient.age ? ` · Age ${sum.patient.age}` : ''}
                      {sum.patient.gender
                        ? ` · ${t.genderOptions[sum.patient.gender]}`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-link"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedPatientId(isExpanded ? null : sum.patient.id)
                    }
                  >
                    {isExpanded ? t.back : `${sum.visits.length} visits`}
                  </button>
                </div>

                <div className="summary-block">
                  <span className="summary-tag">{t.dailySummary}</span>
                  <p className="summary-text">{sum.daily.summaryText}</p>
                </div>

                <div className="summary-block">
                  <span className="summary-tag">{t.weeklySummary}</span>
                  <p className="summary-text">{sum.weekly.summaryText}</p>
                </div>

                {isExpanded && (
                  <ul className="visit-history-list">
                    {sum.visits.map((v) => (
                      <li key={v.id} className="visit-history-card">
                        <div className="visit-history-top">
                          <strong>
                            {v.visitDate} · {t.visitTypeOptions[v.visitType]}
                          </strong>
                          <span
                            className={
                              v.syncStatus === 'uploaded'
                                ? 'badge-success'
                                : 'badge-amber'
                            }
                          >
                            {v.syncStatus === 'uploaded' ? (
                              <CheckCircle2 size={14} aria-hidden="true" />
                            ) : (
                              <Clock size={14} aria-hidden="true" />
                            )}
                            {v.syncStatus === 'uploaded'
                              ? t.uploadedBadge
                              : t.queuedBadge}
                          </span>
                        </div>
                        <p className="visit-metrics">
                          {v.systolic && v.diastolic
                            ? `BP ${v.systolic}/${v.diastolic} mmHg`
                            : 'BP —'}
                          {v.isPregnant && v.pregnancyMonths
                            ? ` · ${v.pregnancyMonths}m pregnant`
                            : ''}
                          {v.isPregnant && v.ironTablets
                            ? ` · Iron: ${t.ironOptions[v.ironTablets]}`
                            : ''}
                        </p>
                        {v.notes && <p className="field-notes">{v.notes}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

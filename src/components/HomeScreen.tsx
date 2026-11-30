import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  Mic,
  Play,
} from 'lucide-react'
import type { Translations } from '../i18n/translations'
import type { VisitRecord } from '../types/asha'

interface HomeScreenProps {
  todayVisitCount: number
  pendingCount: number
  missedCount: number
  recentVisits: VisitRecord[]
  onStartVisit: (prefillPatientName?: string) => void
  onStartDemo: () => void
  onOpenReports: () => void
  onOpenRecord: (visitId: string) => void
  t: Translations
}

export function HomeScreen({
  todayVisitCount,
  pendingCount,
  missedCount,
  recentVisits,
  onStartVisit,
  onStartDemo,
  onOpenReports,
  onOpenRecord,
  t,
}: HomeScreenProps) {
  return (
    <div className="screen-stack">
      <section className="greeting-card" aria-label="Greeting">
        <h2 className="greeting-title">{t.greeting}</h2>
        <p className="greeting-subtitle">{t.tagline}</p>
      </section>

      <section className="stats-grid-3" aria-label="Daily visit overview">
        <div className="stat-card stat-primary">
          <span className="stat-number">{todayVisitCount}</span>
          <span className="stat-label">{t.todayVisits}</span>
        </div>

        <button
          type="button"
          className="stat-card stat-interactive"
          onClick={onOpenReports}
        >
          <span className="stat-number">{pendingCount}</span>
          <span className="stat-label">{t.pendingFollowUps}</span>
        </button>

        <button
          type="button"
          className={`stat-card stat-interactive ${missedCount > 0 ? 'stat-danger' : ''}`}
          onClick={onOpenReports}
        >
          <span className="stat-number">{missedCount}</span>
          <span className="stat-label">{t.missedVisits}</span>
        </button>
      </section>

      <section className="voice-hero-card">
        <button
          type="button"
          className="mic-hero-btn"
          onClick={() => onStartVisit()}
        >
          <span className="mic-circle" aria-hidden="true">
            <Mic size={36} strokeWidth={2.4} />
          </span>
          <span className="mic-hero-label">{t.startVisit}</span>
        </button>

        <div className="demo-action-block">
          <button type="button" className="demo-btn" onClick={onStartDemo}>
            <Play size={18} aria-hidden="true" />
            <span>{t.demoMode}</span>
          </button>
          <p className="demo-subtext">{t.demoNote}</p>
        </div>
      </section>

      <section className="card-section" aria-labelledby="home-recent-heading">
        <div className="section-header-row">
          <h2 id="home-recent-heading" className="section-title">
            {t.recentRecords}
          </h2>
        </div>

        {recentVisits.length === 0 ? (
          <p className="empty-state">{t.noRecentRecords}</p>
        ) : (
          <ul className="record-list">
            {recentVisits.slice(0, 4).map((visit) => (
              <li key={visit.id}>
                <button
                  type="button"
                  className="record-summary-btn"
                  onClick={() => onOpenRecord(visit.id)}
                >
                  <div className="record-card-main">
                    <div className="record-card-top">
                      <strong className="patient-name">
                        {visit.beneficiaryName}
                      </strong>
                      {visit.bpWarningFlag ? (
                        <span className="badge-danger">
                          <AlertTriangle size={14} aria-hidden="true" />
                          {visit.systolic}/{visit.diastolic}
                        </span>
                      ) : visit.systolic && visit.diastolic ? (
                        <span className="badge-success">
                          {visit.systolic}/{visit.diastolic}
                        </span>
                      ) : null}
                    </div>
                    <p className="followup-meta">
                      {visit.visitDate} · {visit.visitType}
                      {visit.followUpDate
                        ? ` · Follow-up: ${visit.followUpDate}`
                        : ''}
                    </p>
                  </div>

                  <span
                    className={
                      visit.syncStatus === 'uploaded'
                        ? 'badge-success'
                        : 'badge-amber'
                    }
                  >
                    {visit.syncStatus === 'uploaded' ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      <Clock size={14} aria-hidden="true" />
                    )}
                    {visit.syncStatus === 'uploaded'
                      ? t.uploadedBadge
                      : t.queuedBadge}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="privacy-note">
        <Lock size={16} aria-hidden="true" />
        <span>{t.privacyNote}</span>
      </p>
    </div>
  )
}

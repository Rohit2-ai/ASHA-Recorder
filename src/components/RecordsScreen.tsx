import { useMemo, useState } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react'
import type { Translations } from '../i18n/translations'
import type { VisitRecord } from '../types/asha'
import { toLocalIsoDate } from '../utils/nluExtractor'

interface RecordsScreenProps {
  visits: VisitRecord[]
  selectedVisitId: string | null
  onSelectVisit: (id: string | null) => void
  todayIso: string
  t: Translations
}

type DateFilter = 'all' | 'today' | 'week'

export function RecordsScreen({
  visits,
  selectedVisitId,
  onSelectVisit,
  todayIso,
  t,
}: RecordsScreenProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState<DateFilter>('all')
  const [flaggedOnly, setFlaggedOnly] = useState(false)

  const weekStartIso = useMemo(() => {
    const d = new Date(`${todayIso}T00:00:00`)
    d.setDate(d.getDate() - 6)
    return toLocalIsoDate(d)
  }, [todayIso])

  const filteredVisits = useMemo(() => {
    return visits.filter((v) => {
      if (
        searchQuery.trim() &&
        !v.beneficiaryName
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      ) {
        return false
      }
      if (dateFilter === 'today' && v.visitDate !== todayIso) {
        return false
      }
      if (
        dateFilter === 'week' &&
        (v.visitDate < weekStartIso || v.visitDate > todayIso)
      ) {
        return false
      }
      if (flaggedOnly && !v.bpWarningFlag) {
        return false
      }
      return true
    })
  }, [dateFilter, flaggedOnly, searchQuery, todayIso, visits, weekStartIso])

  const selectedVisit = visits.find((v) => v.id === selectedVisitId)

  if (selectedVisit) {
    const showPregnancy =
      selectedVisit.gender === 'female' && selectedVisit.isPregnant === true

    return (
      <div className="screen-stack">
        <button
          type="button"
          className="back-btn"
          onClick={() => onSelectVisit(null)}
        >
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t.back}</span>
        </button>

        {selectedVisit.bpWarningFlag && (
          <div className="bp-warning-banner" role="alert">
            <AlertOctagon size={24} aria-hidden="true" />
            <span>{t.bpWarningBanner}</span>
          </div>
        )}

        <section className="card-section">
          <div className="section-header-row">
            <h2 className="section-title">{t.recordDetailsTitle}</h2>
            <span
              className={
                selectedVisit.syncStatus === 'uploaded'
                  ? 'badge-success'
                  : 'badge-amber'
              }
            >
              {selectedVisit.syncStatus === 'uploaded' ? (
                <CheckCircle2 size={14} aria-hidden="true" />
              ) : (
                <Clock size={14} aria-hidden="true" />
              )}
              {selectedVisit.syncStatus === 'uploaded'
                ? t.uploadedBadge
                : t.queuedBadge}
            </span>
          </div>

          <dl className="detail-grid">
            <div className="detail-item">
              <dt>{t.fields.beneficiaryName}</dt>
              <dd>{selectedVisit.beneficiaryName}</dd>
            </div>
            <div className="detail-item">
              <dt>{t.fields.gender}</dt>
              <dd>
                {selectedVisit.gender
                  ? t.genderOptions[selectedVisit.gender]
                  : '—'}
              </dd>
            </div>
            <div className="detail-item">
              <dt>{t.fields.age}</dt>
              <dd>{selectedVisit.age ?? '—'}</dd>
            </div>
            {selectedVisit.gender === 'female' && (
              <div className="detail-item">
                <dt>{t.fields.isPregnant}</dt>
                <dd>
                  {selectedVisit.isPregnant === null
                    ? '—'
                    : selectedVisit.isPregnant
                      ? t.yes
                      : t.no}
                </dd>
              </div>
            )}
            {showPregnancy && (
              <>
                <div className="detail-item">
                  <dt>{t.fields.pregnancyMonths}</dt>
                  <dd>{selectedVisit.pregnancyMonths ?? '—'}</dd>
                </div>
                <div className="detail-item">
                  <dt>{t.fields.ironTablets}</dt>
                  <dd>
                    {selectedVisit.ironTablets
                      ? t.ironOptions[selectedVisit.ironTablets]
                      : '—'}
                  </dd>
                </div>
              </>
            )}
            <div className="detail-item">
              <dt>{t.fields.bloodPressure}</dt>
              <dd>
                {selectedVisit.systolic !== null &&
                selectedVisit.diastolic !== null
                  ? `${selectedVisit.systolic} / ${selectedVisit.diastolic} mmHg`
                  : '—'}
              </dd>
            </div>
            <div className="detail-item">
              <dt>{t.fields.visitType}</dt>
              <dd>{t.visitTypeOptions[selectedVisit.visitType]}</dd>
            </div>
            <div className="detail-item">
              <dt>{t.fields.followUpNeeded}</dt>
              <dd>{selectedVisit.followUpNeeded ? t.yes : t.no}</dd>
            </div>
            {selectedVisit.followUpNeeded && (
              <div className="detail-item">
                <dt>{t.fields.followUpDate}</dt>
                <dd>{selectedVisit.followUpDate ?? '—'}</dd>
              </div>
            )}
            <div className="detail-item detail-full">
              <dt>{t.fields.notes}</dt>
              <dd>{selectedVisit.notes || t.skippedLabel}</dd>
            </div>
          </dl>
        </section>
      </div>
    )
  }

  return (
    <div className="screen-stack">
      <section className="card-section" aria-labelledby="records-title-heading">
        <h2 id="records-title-heading" className="section-title">
          {t.recordsTitle} ({filteredVisits.length})
        </h2>

        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <label htmlFor="records-search" className="visually-hidden">
            {t.searchByNamePlaceholder}
          </label>
          <input
            id="records-search"
            type="search"
            className="search-input"
            placeholder={t.searchByNamePlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-row">
          {(
            [
              ['all', t.filterAllDates],
              ['today', t.filterToday],
              ['week', t.filterWeek],
            ] as Array<[DateFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`chip-btn ${dateFilter === key ? 'chip-active' : ''}`}
              aria-pressed={dateFilter === key}
              onClick={() => setDateFilter(key)}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            className={`chip-btn ${flaggedOnly ? 'chip-danger-active' : ''}`}
            aria-pressed={flaggedOnly}
            onClick={() => setFlaggedOnly((v) => !v)}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            <span>{t.filterFlaggedOnly}</span>
          </button>
        </div>

        {filteredVisits.length === 0 ? (
          <p className="empty-state">{t.noMatchingRecords}</p>
        ) : (
          <ul className="record-list">
            {filteredVisits.map((visit) => (
              <li key={visit.id}>
                <button
                  type="button"
                  className="record-card-btn"
                  onClick={() => onSelectVisit(visit.id)}
                >
                  <div className="record-card-top">
                    <strong className="patient-name">
                      {visit.beneficiaryName}
                    </strong>
                    {visit.bpWarningFlag ? (
                      <span className="badge-danger">
                        <AlertTriangle size={14} aria-hidden="true" />
                        {visit.systolic}/{visit.diastolic} · {t.bpHighBadge}
                      </span>
                    ) : visit.systolic && visit.diastolic ? (
                      <span className="badge-success">
                        {visit.systolic}/{visit.diastolic} · {t.bpNormalBadge}
                      </span>
                    ) : null}
                  </div>

                  <p className="followup-meta">
                    {visit.age !== null ? `Age ${visit.age} · ` : ''}
                    {visit.gender ? `${t.genderOptions[visit.gender]} · ` : ''}
                    {visit.visitDate} · {t.visitTypeOptions[visit.visitType]}
                  </p>

                  <div className="record-card-bottom">
                    <span className="followup-meta">
                      {visit.followUpDate
                        ? `${t.fields.followUpDate}: ${visit.followUpDate}`
                        : `${t.fields.followUpNeeded}: ${t.no}`}
                    </span>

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
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

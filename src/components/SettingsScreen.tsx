import { Lock, RefreshCw, RotateCcw, Wifi, WifiOff } from 'lucide-react'
import type { BpThreshold } from '../config/settings'
import type { Translations } from '../i18n/translations'
import type { LanguageMode } from '../types/asha'

interface SettingsScreenProps {
  languageMode: LanguageMode
  onLanguageChange: (mode: LanguageMode) => void
  bpThreshold: BpThreshold
  onThresholdChange: (next: BpThreshold) => void
  isOffline: boolean
  onToggleOffline: () => void
  queuedCount: number
  onSyncNow: () => void
  onResetDemo: () => void
  t: Translations
}

const LANGUAGE_OPTIONS: Array<{ mode: LanguageMode; label: string }> = [
  { mode: 'mr', label: 'मराठी' },
  { mode: 'hi', label: 'हिंदी' },
  { mode: 'en', label: 'English' },
  { mode: 'auto', label: 'Auto' },
]

export function SettingsScreen({
  languageMode,
  onLanguageChange,
  bpThreshold,
  onThresholdChange,
  isOffline,
  onToggleOffline,
  queuedCount,
  onSyncNow,
  onResetDemo,
  t,
}: SettingsScreenProps) {
  return (
    <div className="screen-stack">
      <section className="card-section">
        <h2 className="section-title">{t.settingsTitle}</h2>

        <div className="setting-block">
          <span className="field-label">{t.languageLabel}</span>
          <div
            className="lang-selector"
            role="group"
            aria-label={t.languageLabel}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.mode}
                type="button"
                className={`lang-btn ${languageMode === opt.mode ? 'active' : ''}`}
                aria-pressed={languageMode === opt.mode}
                onClick={() => onLanguageChange(opt.mode)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-block">
          <span className="field-label">{t.bpThresholdLabel}</span>
          <div className="field-two-col">
            <div>
              <label htmlFor="set-sys" className="followup-meta">
                {t.systolicLimitLabel}
              </label>
              <input
                id="set-sys"
                type="number"
                min={100}
                max={200}
                className="big-input"
                value={bpThreshold.systolic}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  if (val >= 100 && val <= 200) {
                    onThresholdChange({ ...bpThreshold, systolic: val })
                  }
                }}
              />
            </div>
            <div>
              <label htmlFor="set-dia" className="followup-meta">
                {t.diastolicLimitLabel}
              </label>
              <input
                id="set-dia"
                type="number"
                min={60}
                max={130}
                className="big-input"
                value={bpThreshold.diastolic}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  if (val >= 60 && val <= 130) {
                    onThresholdChange({ ...bpThreshold, diastolic: val })
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div className="setting-block">
          <span className="field-label">{t.connectivityLabel}</span>
          <div className="field-two-col">
            <button
              type="button"
              className="btn-secondary-sm"
              onClick={onToggleOffline}
            >
              {isOffline ? (
                <Wifi size={18} aria-hidden="true" />
              ) : (
                <WifiOff size={18} aria-hidden="true" />
              )}
              <span>
                {isOffline ? t.simulateOnline : t.simulateOffline}
              </span>
            </button>

            <button
              type="button"
              className="btn-primary-sm"
              onClick={onSyncNow}
              disabled={queuedCount === 0}
            >
              <RefreshCw size={18} aria-hidden="true" />
              <span>
                {t.syncNow} ({queuedCount})
              </span>
            </button>
          </div>
        </div>

        <div className="setting-block">
          <button
            type="button"
            className="btn-reset"
            onClick={onResetDemo}
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>{t.resetDemoData}</span>
          </button>
        </div>
      </section>

      <p className="privacy-note">
        <Lock size={16} aria-hidden="true" />
        <span>{t.privacyNote}</span>
      </p>
    </div>
  )
}

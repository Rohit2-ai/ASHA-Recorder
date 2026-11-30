import { CloudUpload, RefreshCw, Wifi, WifiOff } from 'lucide-react'
import type { Translations } from '../i18n/translations'
import type { LanguageMode } from '../types/asha'

interface HeaderBarProps {
  languageMode: LanguageMode
  onLanguageChange: (mode: LanguageMode) => void
  isOffline: boolean
  onToggleOffline: () => void
  queuedCount: number
  onSyncNow: () => void
  t: Translations
}

const LANGUAGE_OPTIONS: Array<{ mode: LanguageMode; label: string }> = [
  { mode: 'mr', label: 'मराठी' },
  { mode: 'hi', label: 'हिंदी' },
  { mode: 'en', label: 'English' },
  { mode: 'auto', label: 'Auto' },
]

export function HeaderBar({
  languageMode,
  onLanguageChange,
  isOffline,
  onToggleOffline,
  queuedCount,
  onSyncNow,
  t,
}: HeaderBarProps) {
  return (
    <header className="app-header">
      <div className="header-top">
        <div>
          <h1 className="app-title">{t.appName}</h1>
          <p className="app-tagline">{t.tagline}</p>
        </div>

        <div className="header-status-actions">
          <button
            type="button"
            className={`status-pill ${isOffline ? 'status-offline' : 'status-online'}`}
            onClick={onToggleOffline}
            aria-pressed={isOffline}
          >
            {isOffline ? (
              <WifiOff size={16} aria-hidden="true" />
            ) : (
              <Wifi size={16} aria-hidden="true" />
            )}
            <span>{isOffline ? t.offlineStatus : t.onlineStatus}</span>
          </button>

          {queuedCount > 0 ? (
            <button
              type="button"
              className="sync-pill"
              onClick={onSyncNow}
              title={t.syncNow}
            >
              <RefreshCw size={16} aria-hidden="true" />
              <span>
                {t.queuedCount(queuedCount)} · {t.syncNow}
              </span>
            </button>
          ) : (
            <span className="uploaded-pill">
              <CloudUpload size={16} aria-hidden="true" />
              <span>{t.uploadedBadge}</span>
            </span>
          )}
        </div>
      </div>

      <div
        className="lang-selector"
        role="group"
        aria-label="Language selector"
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
    </header>
  )
}

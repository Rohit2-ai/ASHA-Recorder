import { RefreshCw, WifiOff } from 'lucide-react'
import type { Translations } from '../i18n/translations'

interface OfflineBannerProps {
  isOffline: boolean
  queuedCount: number
  onSimulateOnlineAndSync: () => void
  t: Translations
}

export function OfflineBanner({
  isOffline,
  queuedCount,
  onSimulateOnlineAndSync,
  t,
}: OfflineBannerProps) {
  if (!isOffline) return null

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      <div className="offline-banner-text">
        <WifiOff size={20} aria-hidden="true" />
        <span>
          {t.offlineBanner}
          {queuedCount > 0 ? ` (${t.queuedCount(queuedCount)})` : ''}
        </span>
      </div>
      <button
        type="button"
        className="offline-sync-btn"
        onClick={onSimulateOnlineAndSync}
      >
        <RefreshCw size={16} aria-hidden="true" />
        <span>
          {t.simulateOnline} &amp; {t.syncNow}
        </span>
      </button>
    </div>
  )
}

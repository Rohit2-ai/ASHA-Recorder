import { useEffect, useState } from 'react'
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Home,
  Settings,
} from 'lucide-react'
import { ConversationScreen } from './components/ConversationScreen'
import { HeaderBar } from './components/HeaderBar'
import { HomeScreen } from './components/HomeScreen'
import { OfflineBanner } from './components/OfflineBanner'
import { RecordsScreen } from './components/RecordsScreen'
import { ReportsScreen } from './components/ReportsScreen'
import { SettingsScreen } from './components/SettingsScreen'
import { getTranslations } from './i18n/translations'
import { useRecordStore } from './store/recordStore'
import type { ActiveTab, VisitDraft } from './types/asha'

export function App() {
  const store = useRecordStore()
  const t = getTranslations(store.languageMode)

  const [activeTab, setActiveTab] = useState<ActiveTab>('home')
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null)
  const [conversationOpen, setConversationOpen] = useState(false)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [prefillPatientName, setPrefillPatientName] = useState<
    string | undefined
  >(undefined)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    const htmlLang =
      store.languageMode === 'auto' ? 'en' : store.languageMode
    document.documentElement.lang = htmlLang
  }, [store.languageMode])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev))
    }, 3500)
  }

  const handleStartVisit = (patientName?: string) => {
    setPrefillPatientName(patientName)
    setIsDemoMode(false)
    setConversationOpen(true)
  }

  const handleStartDemo = () => {
    setPrefillPatientName(undefined)
    setIsDemoMode(true)
    setConversationOpen(true)
  }

  const handleConfirmSave = (draft: VisitDraft, rawTranscript: string) => {
    store.saveConfirmedVisit(draft, rawTranscript)
    setConversationOpen(false)
    showToast(isDemoMode ? t.demoSavedToast : t.savedToast)
  }

  const handleCancelConversation = () => {
    setConversationOpen(false)
    showToast(t.cancelledToast)
  }

  const handleSyncNow = () => {
    const uploadedCount = store.syncQueuedRecords()
    if (uploadedCount > 0) {
      showToast(t.syncedToast(uploadedCount))
    }
  }

  const handleOpenRecord = (visitId: string) => {
    setSelectedVisitId(visitId)
    setActiveTab('records')
  }

  return (
    <div className="app-shell">
      <HeaderBar
        languageMode={store.languageMode}
        onLanguageChange={store.setLanguageMode}
        isOffline={store.isOffline}
        onToggleOffline={() =>
          store.setSimulatedOffline(!store.simulatedOffline)
        }
        queuedCount={store.queuedCount}
        onSyncNow={handleSyncNow}
        t={t}
      />

      <OfflineBanner
        isOffline={store.isOffline}
        queuedCount={store.queuedCount}
        onSimulateOnlineAndSync={handleSyncNow}
        t={t}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={20} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="app-main">
        {activeTab === 'home' && (
          <HomeScreen
            todayVisitCount={store.todayVisitCount}
            pendingCount={store.pendingFollowUps.length}
            missedCount={store.missedVisits.length}
            recentVisits={store.visits}
            onStartVisit={handleStartVisit}
            onStartDemo={handleStartDemo}
            onOpenReports={() => setActiveTab('reports')}
            onOpenRecord={handleOpenRecord}
            t={t}
          />
        )}

        {activeTab === 'records' && (
          <RecordsScreen
            visits={store.visits}
            selectedVisitId={selectedVisitId}
            onSelectVisit={setSelectedVisitId}
            todayIso={store.todayIso}
            t={t}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsScreen
            todayVisitCount={store.todayVisitCount}
            pendingFollowUps={store.pendingFollowUps}
            missedVisits={store.missedVisits}
            beneficiarySummaries={store.beneficiarySummaries}
            onStartVisit={(name) => handleStartVisit(name)}
            t={t}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen
            languageMode={store.languageMode}
            onLanguageChange={store.setLanguageMode}
            bpThreshold={store.bpThreshold}
            onThresholdChange={store.setBpThreshold}
            isOffline={store.isOffline}
            onToggleOffline={() =>
              store.setSimulatedOffline(!store.simulatedOffline)
            }
            queuedCount={store.queuedCount}
            onSyncNow={handleSyncNow}
            onResetDemo={() => {
              store.resetDemo()
              showToast('Demo data reset.')
            }}
            t={t}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Primary">
        <button
          type="button"
          className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          onClick={() => setActiveTab('home')}
        >
          <Home size={20} aria-hidden="true" />
          <span>{t.navHome}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === 'records' ? 'active' : ''}`}
          aria-current={activeTab === 'records' ? 'page' : undefined}
          onClick={() => {
            setSelectedVisitId(null)
            setActiveTab('records')
          }}
        >
          <ClipboardList size={20} aria-hidden="true" />
          <span>{t.navRecords}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
          aria-current={activeTab === 'reports' ? 'page' : undefined}
          onClick={() => setActiveTab('reports')}
        >
          <BarChart3 size={20} aria-hidden="true" />
          <span>{t.navReports}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
          aria-current={activeTab === 'settings' ? 'page' : undefined}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={20} aria-hidden="true" />
          <span>{t.navSettings}</span>
        </button>
      </nav>

      {conversationOpen && (
        <ConversationScreen
          languageMode={store.languageMode}
          prefillPatientName={prefillPatientName}
          isDemoMode={isDemoMode}
          bpThreshold={store.bpThreshold}
          onConfirmSave={handleConfirmSave}
          onCancel={handleCancelConversation}
        />
      )}
    </div>
  )
}

export default App

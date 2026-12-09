import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { ArrowRight, LogIn, Youtube } from 'lucide-react'
import AudienceTabs from './components/AudienceTabs'
import AuthModal from './components/AuthModal'
import BottomCtaSection from './components/BottomCtaSection'
import ComparisonSection from './components/ComparisonSection'
import EducationHubPreview from './components/EducationHubPreview'
import FoundingPerks from './components/FoundingPerks'
import HeroSection from './components/HeroSection'
import InteractiveDrill from './components/InteractiveDrill'
import LegalModal from './components/LegalModal'
import ProductShowcase from './components/ProductShowcase'
import ProgressionRoadmap from './components/ProgressionRoadmap'
import SellGymLogo from './components/SellGymLogo'
import SimulatorWorld from './components/SimulatorWorld'
import ArticleDetailPage from './components/pages/ArticleDetailPage'
import CalculatorsPage from './components/pages/CalculatorsPage'
import CaseStudiesPage from './components/pages/CaseStudiesPage'
import LearnHomePage from './components/pages/LearnHomePage'
import QuizzesPage from './components/pages/QuizzesPage'
import TemplatesPage from './components/pages/TemplatesPage'
import VideosPage from './components/pages/VideosPage'
import { analytics, clearAllLocalUserCaches } from './engine/analytics'
import {
  apiClient,
  cancelPendingSave,
  flushPendingSave,
  getAuthToken,
  scheduleSave,
  setAuthToken,
} from './engine/apiClient'
import { GAME_DATA, hydrateGameDataFromServer } from './engine/SimulationEngine'
import { soundEngine } from './engine/soundEngine'

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/learn', label: 'Learn Sales' },
  { path: '/calculators', label: 'Calculators' },
  { path: '/templates', label: 'Templates' },
  { path: '/quizzes', label: 'Quizzes' },
  { path: '/case-studies', label: 'Case Studies' },
  { path: '/videos', label: 'Videos' },
]

function normalizePath(p) {
  if (!p || p === '/') return '/'
  const clean = p.replace(/\/+$/, '')
  return clean || '/'
}

export default function App() {
  const [routePath, setRoutePath] = useState(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  )
  const [view, setView] = useState('website') // 'website' | 'simulator'
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState('register')
  const [legalModal, setLegalModal] = useState({ open: false, tab: 'terms' })
  const [earnedMiniSimPoints, setEarnedMiniSimPoints] = useState(0)
  const [userRecord, setUserRecord] = useState(null)
  const [publicStats, setPublicStats] = useState(null)
  const [justLoggedOut, setJustLoggedOut] = useState(false)

  useEffect(() => {
    const onPopState = () => {
      setRoutePath(normalizePath(window.location.pathname))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigateTo = (targetPath) => {
    soundEngine.playTap()
    const clean = normalizePath(targetPath)
    if (typeof window !== 'undefined' && normalizePath(window.location.pathname) !== clean) {
      window.history.pushState({}, '', clean)
    }
    setRoutePath(clean)
    setView('website')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const refreshPublicStats = () => {
    apiClient
      .getPublicStats()
      .then((stats) => setPublicStats(stats))
      .catch(() => {})
  }

  // Hydrate authenticated session & protected levels in a single fast call + load live platform stats
  useEffect(() => {
    refreshPublicStats()

    const token = getAuthToken()
    if (!token) return
    apiClient
      .getMe()
      .then(async (meRes) => {
        if (meRes.levels && meRes.levels.length > 0) {
          hydrateGameDataFromServer(meRes.levels, meRes.badges)
        } else {
          const lvlRes = await apiClient.getLevels()
          hydrateGameDataFromServer(lvlRes.levels, lvlRes.badges)
        }
        analytics.setActiveUser(meRes.user?.profile?.email)
        setUserRecord(meRes.user)
      })
      .catch((err) => {
        console.warn('Session restore failed:', err.message)
        setAuthToken(null)
        clearAllLocalUserCaches()
      })
  }, [])

  const openAuth = (mode = 'register') => {
    soundEngine.playTap()
    setAuthMode(mode)
    setAuthModalOpen(true)
  }

  const handleAuthSuccess = (user) => {
    soundEngine.playWin()
    setJustLoggedOut(false)
    analytics.setActiveUser(user?.profile?.email)
    setUserRecord(user)
    setAuthModalOpen(false)
    setView('simulator')
    refreshPublicStats()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleEnterWithPoints = () => {
    soundEngine.playTap()
    if (userRecord && GAME_DATA.lessons.length > 0) {
      setView('simulator')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      openAuth(justLoggedOut ? 'login' : 'register')
    }
  }

  const handleUpdateRecord = (updater) => {
    setUserRecord((prev) => {
      if (!prev) return prev
      const next = typeof updater === 'function' ? updater(prev) : updater
      scheduleSave(next)
      return next
    })
  }

  const handleLogout = async () => {
    soundEngine.playTap()
    await flushPendingSave()
    cancelPendingSave()
    setAuthToken(null)
    clearAllLocalUserCaches()
    setUserRecord(null)
    setEarnedMiniSimPoints(0)
    setJustLoggedOut(true)
    setView('website')
    refreshPublicStats()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteAccount = async () => {
    soundEngine.playTap()
    cancelPendingSave()
    await apiClient.deleteMe()
    setAuthToken(null)
    clearAllLocalUserCaches()
    setUserRecord(null)
    setEarnedMiniSimPoints(0)
    setJustLoggedOut(false)
    setView('website')
    refreshPublicStats()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToMiniSim = () => {
    soundEngine.playTap()
    if (routePath !== '/') {
      navigateTo('/')
      setTimeout(() => {
        document.getElementById('play-sim')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
      return
    }
    document.getElementById('play-sim')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (view === 'simulator' && userRecord && GAME_DATA.lessons.length > 0) {
    return (
      <MotionConfig reducedMotion="user">
        <SimulatorWorld
          key={userRecord.profile.email}
          record={userRecord}
          onUpdateRecord={handleUpdateRecord}
          onBackToWebsite={() => {
            setView('website')
            refreshPublicStats()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          onLogout={handleLogout}
          onDeleteAccount={handleDeleteAccount}
        />
      </MotionConfig>
    )
  }

  const isNavActive = (itemPath) => {
    if (itemPath === '/') return routePath === '/'
    return routePath === itemPath || routePath.startsWith(`${itemPath}/`)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0F172A] bg-gym-grid text-[#F8FAFC] flex flex-col">
        <header className="sticky top-0 z-40 backdrop-blur-md bg-[#0F172A]/90 border-b border-[#1E293B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[72px] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateTo('/')}
              aria-label="SellGym Home"
              className="focus:outline-none cursor-pointer shrink-0"
            >
              <SellGymLogo size="sm" />
            </button>

            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigateTo(item.path)}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
                    isNavActive(item.path)
                      ? 'bg-[#84CC16] text-[#0F172A]'
                      : 'text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-[#1E293B]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <a
                href="https://www.youtube.com/@veertheboos/videos"
                target="_blank"
                rel="noreferrer"
                className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#1E293B] border border-[#334155] hover:border-[#EF4444]/60 px-3 py-2 text-xs font-bold text-[#CBD5E1] transition-colors"
              >
                <Youtube className="w-4 h-4 text-[#EF4444]" />
                <span>@veertheboos</span>
              </a>

              {userRecord ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap()
                    setView('simulator')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="btn-lime min-h-[44px] px-4 rounded-full font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Sales World ({userRecord.profile.name.split(' ')[0]})</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.75]" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuth('login')}
                    className="btn-slate min-h-[44px] px-3.5 rounded-full font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-[#84CC16]" />
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth('register')}
                    className="btn-lime min-h-[44px] px-4 rounded-full font-extrabold text-xs sm:text-sm inline-flex items-center justify-center cursor-pointer"
                  >
                    Start Free
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile / Tablet Page Switcher Strip */}
          <div className="lg:hidden border-t border-[#1E293B] px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigateTo(item.path)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                  isNavActive(item.path)
                    ? 'bg-[#84CC16] text-[#0F172A]'
                    : 'bg-[#1E293B] text-[#CBD5E1]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1">
          {routePath === '/learn' ? (
            <LearnHomePage onNavigate={navigateTo} />
          ) : routePath.startsWith('/learn/') ? (
            <ArticleDetailPage slug={routePath.slice('/learn/'.length)} onNavigate={navigateTo} />
          ) : routePath === '/calculators' ? (
            <CalculatorsPage onNavigate={navigateTo} />
          ) : routePath === '/templates' ? (
            <TemplatesPage onNavigate={navigateTo} />
          ) : routePath === '/quizzes' ? (
            <QuizzesPage onNavigate={navigateTo} />
          ) : routePath === '/case-studies' ? (
            <CaseStudiesPage onNavigate={navigateTo} />
          ) : routePath === '/videos' ? (
            <VideosPage onNavigate={navigateTo} />
          ) : (
            <>
              <HeroSection
                userRecord={userRecord}
                publicStats={publicStats}
                justLoggedOut={justLoggedOut}
                earnedPoints={earnedMiniSimPoints}
                onOpenAuth={openAuth}
                onEnterSimulator={() => {
                  soundEngine.playTap()
                  setView('simulator')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                onScrollToMiniSim={scrollToMiniSim}
              />

              <InteractiveDrill
                onEarnPoints={(pts) => setEarnedMiniSimPoints(pts)}
                onEnterWithPoints={handleEnterWithPoints}
              />

              <ProductShowcase publicStats={publicStats} userRecord={userRecord} />

              <EducationHubPreview onNavigate={navigateTo} />

              <ComparisonSection onTryLevel1={scrollToMiniSim} />

              <FoundingPerks />

              <ProgressionRoadmap />

              <AudienceTabs />

              <BottomCtaSection
                user={userRecord?.profile}
                onOpenAuth={openAuth}
                onEnterSimulator={() => {
                  soundEngine.playTap()
                  setView('simulator')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </>
          )}
        </main>

        <footer className="border-t border-[#1E293B] py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <SellGymLogo size="sm" showTagline />

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-[#94A3B8]">
              <button type="button" onClick={() => navigateTo('/learn')} className="hover:text-[#A3E635] cursor-pointer">
                Learn Sales
              </button>
              <button type="button" onClick={() => navigateTo('/calculators')} className="hover:text-[#22D3EE] cursor-pointer">
                Calculators
              </button>
              <button type="button" onClick={() => navigateTo('/templates')} className="hover:text-[#F8FAFC] cursor-pointer">
                Templates
              </button>
              <button type="button" onClick={() => navigateTo('/case-studies')} className="hover:text-[#F8FAFC] cursor-pointer">
                Case Studies
              </button>
              <a
                href="https://www.youtube.com/@veertheboos/videos"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#CBD5E1] hover:text-[#EF4444] font-bold"
              >
                <Youtube className="w-4 h-4 text-[#EF4444]" />
                <span>YouTube (@veertheboos)</span>
              </a>
              <button
                type="button"
                onClick={() => setLegalModal({ open: true, tab: 'terms' })}
                className="hover:text-[#F8FAFC] cursor-pointer"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => setLegalModal({ open: true, tab: 'privacy' })}
                className="hover:text-[#F8FAFC] cursor-pointer"
              >
                Privacy
              </button>
            </div>

            <p className="text-xs text-[#64748B]">
              © {new Date().getFullYear()} SellGym. All rights reserved.
            </p>
          </div>
        </footer>

        <AuthModal
          isOpen={authModalOpen}
          initialMode={authMode}
          earnedPoints={earnedMiniSimPoints}
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />

        <LegalModal
          isOpen={legalModal.open}
          tab={legalModal.tab}
          onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
        />
      </div>
    </MotionConfig>
  )
}

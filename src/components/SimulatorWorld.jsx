import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  DollarSign,
  Flame,
  Gift,
  Heart,
  HeartCrack,
  LogOut,
  Map,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
  XCircle,
  Youtube,
  Zap,
} from 'lucide-react'
import {
  GAME_DATA,
  getBuyerForLesson,
  getPlayerRank,
  mapOutcomeToMood,
} from '../engine/SimulationEngine'
import { apiClient } from '../engine/apiClient'
import { analytics } from '../engine/analytics'
import { prefersReducedMotion, soundEngine } from '../engine/soundEngine'
import {
  evaluateBadges,
  getHeartCountdownMs,
  getLessonNodeState,
  getTodayKey,
  isChapterComplete,
  isLevelComplete,
  isStreakAtRisk,
  MAX_HEARTS,
  syncTimeBasedUserState,
} from '../engine/userDatabase'
import AcademySection from './AcademySection'
import BuyerCard from './BuyerCard'
import { ChapterCompleteModal, LevelUpModal } from './CelebrationModals'
import EarlyAccessModal from './EarlyAccessModal'
import FastForwardSequence from './FastForwardSequence'
import LeaderboardView from './LeaderboardView'
import LiveComposerChips from './LiveComposerChips'
import MissionCard from './MissionCard'
import PathMap from './PathMap'
import PlacementModal from './PlacementModal'
import ProfileView from './ProfileView'
import QuestsPanel from './QuestsPanel'
import SellGymLogo from './SellGymLogo'
import SwipeVaultView from './SwipeVaultView'

function formatCountdown(ms) {
  if (ms <= 0) return ''
  const totalSec = Math.ceil(ms / 1000)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export default function SimulatorWorld({
  record,
  onUpdateRecord,
  onBackToWebsite,
  onLogout,
  onDeleteAccount,
}) {
  const firstLesson = (() => {
    const nextAvailable = GAME_DATA.lessons.find(
      (l) => getLessonNodeState(l, record).status === 'available',
    )
    if (nextAvailable) return nextAvailable
    if (record.profile.startingLevel >= 2) {
      return GAME_DATA.lessons.find((l) => l.levelNumber === 2) || GAME_DATA.lessons[0]
    }
    return GAME_DATA.lessons[0]
  })()

  const [screen, setScreen] = useState('lesson')
  const [activeLesson, setActiveLesson] = useState(firstLesson)
  const [muted, setMuted] = useState(soundEngine.getMuted())
  const [countdownMs, setCountdownMs] = useState(() => getHeartCountdownMs(record))

  // Modals & VFX
  const [placementOpen, setPlacementOpen] = useState(false)
  const [earlyAccessOpen, setEarlyAccessOpen] = useState(false)
  const [completedChapterModal, setCompletedChapterModal] = useState(null)
  const [levelUpModal, setLevelUpModal] = useState(null)
  const [failureVignette, setFailureVignette] = useState(false)

  // Mission Start 1s Flash
  const [missionIntroVisible, setMissionIntroVisible] = useState(true)
  const [introTick, setIntroTick] = useState(1)

  // Lesson Run State
  const initialBuyer = getBuyerForLesson(firstLesson)
  const [interest, setInterest] = useState(initialBuyer.startInterest ?? 45)
  const [interestDelta, setInterestDelta] = useState(null)
  const [mood, setMood] = useState(initialBuyer.mood || 'Skeptical')
  const [bossResistance, setBossResistance] = useState(100)
  const [whisperUnlocked, setWhisperUnlocked] = useState(false)
  const [isSuspense, setIsSuspense] = useState(false)
  const [missionOutcome, setMissionOutcome] = useState(null)

  // Email Mode
  const [subject, setSubject] = useState(firstLesson.starterSubject || '')
  const [emailBody, setEmailBody] = useState(firstLesson.starterBody || '')
  const [inboxSimResult, setInboxSimResult] = useState(null)

  // Chat / Call / Pick / Boss Mode
  const [turnIndex, setTurnIndex] = useState(0)
  const [chatLog, setChatLog] = useState([])
  const [chatXpAccum, setChatXpAccum] = useState(0)
  const [customChatText, setCustomChatText] = useState('')

  // Ads Sandbox Mode
  const [selectedAudience, setSelectedAudience] = useState('niche')
  const [selectedHeadline, setSelectedHeadline] = useState('pain')
  const [selectedOffer, setSelectedOffer] = useState('sandbox')
  const [prospectingPct, setProspectingPct] = useState(70)

  // Ads attempt counter & result
  const [adAttempt, setAdAttempt] = useState(1)
  const [adSimResult, setAdSimResult] = useState(null)

  // API error state — shown as a dismissible banner with Retry button
  const [simError, setSimError] = useState(null)

  useEffect(() => {
    analytics.track('lesson_started', {
      lessonId: firstLesson.id,
      levelNumber: firstLesson.levelNumber,
      type: firstLesson.type,
    })
    const t = setTimeout(() => setMissionIntroVisible(false), 1000)
    return () => clearTimeout(t)
  }, [])

  // Track dropoff_point if user closes tab/browser mid-lesson before completing it
  useEffect(() => {
    const handleUnload = () => {
      if (!missionOutcome && !inboxSimResult) {
        analytics.track('dropoff_point', {
          lessonId: activeLesson.id,
          levelNumber: activeLesson.levelNumber,
          turnIndex,
        })
      }
    }
    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [activeLesson.id, activeLesson.levelNumber, turnIndex, missionOutcome, inboxSimResult])

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownMs(getHeartCountdownMs(record))
      if (record.hearts < MAX_HEARTS && getHeartCountdownMs(record) === 0) {
        onUpdateRecord((prev) => syncTimeBasedUserState(prev))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [record, onUpdateRecord])

  const rankInfo = getPlayerRank(record.xp || 0)
  const streakAtRisk = isStreakAtRisk(record)
  const activeBuyer = getBuyerForLesson(activeLesson)
  const isBossLesson = Boolean(activeLesson.isBoss || activeLesson.type === 'boss')

  const flashFailureVignette = () => {
    setFailureVignette(true)
    setTimeout(() => setFailureVignette(false), 750)
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    soundEngine.setMuted(next)
    if (!next) soundEngine.playTap()
  }

  const startLesson = (lesson) => {
    if (!lesson) return
    if (activeLesson && activeLesson.id !== lesson.id && !missionOutcome && !inboxSimResult) {
      analytics.track('dropoff_point', {
        lessonId: activeLesson.id,
        levelNumber: activeLesson.levelNumber,
        turnIndex,
        reason: 'switched_lesson',
      })
    }
    analytics.track('lesson_started', {
      lessonId: lesson.id,
      levelNumber: lesson.levelNumber,
      type: lesson.type,
    })
    soundEngine.playTap()
    const buyer = getBuyerForLesson(lesson)
    setActiveLesson(lesson)
    setInterest(buyer.startInterest ?? 45)
    setInterestDelta(null)
    setMood(buyer.mood || 'Skeptical')
    setBossResistance(100)
    setWhisperUnlocked(false)
    setIsSuspense(false)
    setMissionOutcome(null)

    setSubject(lesson.starterSubject || '')
    setEmailBody(lesson.starterBody || '')
    setInboxSimResult(null)
    setTurnIndex(0)
    setChatLog([])
    setChatXpAccum(0)
    setCustomChatText('')
    setSelectedAudience(lesson.adConfig?.audiences?.[1]?.id || 'niche')
    setSelectedHeadline(lesson.adConfig?.headlines?.[1]?.id || 'pain')
    setSelectedOffer(lesson.adConfig?.offers?.[1]?.id || 'sandbox')
    setProspectingPct(70)
    setAdAttempt(1)
    setAdSimResult(null)

    setScreen('lesson')
    setIntroTick((t) => t + 1)
    setMissionIntroVisible(true)
    if (lesson.isBoss || lesson.type === 'boss') soundEngine.playBossHit()
    else soundEngine.playWin()
    setTimeout(() => setMissionIntroVisible(false), 1000)
  }

  const recordSimulationFinish = (lesson, simResult, customVaultScript = null) => {
    onUpdateRecord((prev) => {
      const today = getTodayKey()
      const synced = syncTimeBasedUserState(prev)
      const won = simResult.stars >= 1
      const prevStars = synced.lessonStars[lesson.id] || 0

      let nextHearts = synced.hearts
      let nextHeartLostAt = synced.lastHeartLostAt
      if (!won && nextHearts > 0) {
        nextHearts = nextHearts - 1
        if (!nextHeartLostAt) nextHeartLostAt = Date.now()
        analytics.track('heart_lost', { lessonId: lesson.id, remainingHearts: nextHearts })
      }

      if (won) {
        analytics.track('lesson_completed', {
          lessonId: lesson.id,
          levelNumber: lesson.levelNumber,
          outcome: simResult.outcome,
        })
        analytics.track('stars_earned', {
          lessonId: lesson.id,
          stars: simResult.stars,
        })
      }

      let nextStreak = synced.streak
      let nextFreezes = synced.streakFreezes || 0
      if (!synced.playedToday && won) {
        nextStreak = synced.lastPlayedDate === today ? synced.streak : synced.streak + 1
        if (nextStreak % 7 === 0) nextFreezes += 1
      }

      const xpGain = won ? (prevStars === 0 ? simResult.xp : Math.round(simResult.xp * 0.25)) : 10
      const nextXp = synced.xp + xpGain
      const nextWeeklyXp = (synced.weeklyXp || 0) + xpGain

      const alreadyBooked = synced.bookedLessons?.includes(lesson.id)
      const isDealClosed = simResult.outcome === 'booked' || (won && lesson.isBoss)
      const nextPipeline =
        isDealClosed && !alreadyBooked
          ? (synced.pipelineRevenue || 0) + lesson.dealValue
          : synced.pipelineRevenue || 0
      const nextBookedLessons =
        isDealClosed && !alreadyBooked
          ? [...(synced.bookedLessons || []), lesson.id]
          : synced.bookedLessons || []

      const nextLessonStars = won
        ? { ...synced.lessonStars, [lesson.id]: Math.max(prevStars, simResult.stars) }
        : synced.lessonStars

      const dq = { ...(synced.dailyQuests || {}) }
      dq.dateKey = today
      if (won) dq.winsToday = (dq.winsToday || 0) + 1
      if ((simResult.scores?.clarity || 0) >= 8) dq.clarity80Today = true
      if (simResult.outcome === 'booked' || (won && lesson.isBoss)) dq.bookedToday = true

      // Auto-save every 3-star response into Swipe Vault
      let nextVault = [...(synced.swipeVault || [])]
      if (simResult.stars === 3) {
        const templateObj = customVaultScript || lesson.vaultUnlock
        if (templateObj && !nextVault.some((v) => v.title === templateObj.title)) {
          nextVault.push(templateObj)
        }
      }

      const chapter = GAME_DATA.chapters.find((c) => c.id === lesson.chapterId)
      const level = GAME_DATA.levels.find((l) => l.id === chapter?.levelId)
      const wasChComplete = chapter ? synced.completedChapters?.includes(chapter.id) : false
      const nowChComplete = chapter ? isChapterComplete(chapter.id, nextLessonStars) : false
      const nextCompletedChapters =
        chapter && nowChComplete && !wasChComplete
          ? [...(synced.completedChapters || []), chapter.id]
          : synced.completedChapters || []

      const wasLvlComplete = level ? synced.completedLevels?.includes(level.id) : false
      const nowLvlComplete = level ? isLevelComplete(level.id, nextLessonStars) : false
      const nextCompletedLevels =
        level && nowLvlComplete && !wasLvlComplete
          ? [...(synced.completedLevels || []), level.id]
          : synced.completedLevels || []

      let nextUnlockedLevels = [...(synced.unlockedLevels || [1])]
      if (level && nowLvlComplete && !nextUnlockedLevels.includes(level.number + 1)) {
        nextUnlockedLevels.push(level.number + 1)
      }

      const draftRecord = {
        ...synced,
        xp: nextXp,
        weeklyXp: nextWeeklyXp,
        hearts: nextHearts,
        lastHeartLostAt: nextHeartLostAt,
        streak: nextStreak,
        streakFreezes: nextFreezes,
        lastPlayedDate: today,
        playedToday: synced.playedToday || won,
        pipelineRevenue: nextPipeline,
        bookedLessons: nextBookedLessons,
        lessonStars: nextLessonStars,
        dailyQuests: dq,
        swipeVault: nextVault,
        completedChapters: nextCompletedChapters,
        completedLevels: nextCompletedLevels,
        unlockedLevels: nextUnlockedLevels,
      }

      draftRecord.badges = evaluateBadges(draftRecord, { lastResult: simResult, lesson })
      const finalSynced = syncTimeBasedUserState(draftRecord)

      if (chapter && nowChComplete && !wasChComplete) {
        const chStars = GAME_DATA.lessons
          .filter((l) => l.chapterId === chapter.id)
          .reduce((sum, l) => sum + (nextLessonStars[l.id] || 0), 0)
        setTimeout(() => {
          setCompletedChapterModal({ chapter, totalStars: chStars, xpBonus: 100 })
        }, 400)
      }
      if (level && nowLvlComplete && !wasLvlComplete) {
        analytics.track('level_completed', {
          levelId: level.id,
          levelNumber: level.number,
        })
        setTimeout(() => {
          setLevelUpModal({ level, rankTitle: getPlayerRank(finalSynced.xp).title })
        }, 900)
      }

      return finalSynced
    })
  }

  const handleUnlockWhisperXp = () => {
    if (whisperUnlocked || record.xp < 15) return
    soundEngine.playWin()
    onUpdateRecord((prev) => ({ ...prev, xp: Math.max(0, prev.xp - 15) }))
    setWhisperUnlocked(true)
  }

  const handleUnlockWhisperHeart = () => {
    if (whisperUnlocked || record.hearts <= 1) return
    soundEngine.playTap()
    onUpdateRecord((prev) => ({
      ...prev,
      hearts: Math.max(1, prev.hearts - 1),
      lastHeartLostAt: prev.lastHeartLostAt || Date.now(),
    }))
    setWhisperUnlocked(true)
  }

  // EMAIL SUBMIT (Server-Side Scoring)
  const handleSendColdEmail = async (e) => {
    e.preventDefault()
    if (inboxSimResult || record.hearts <= 0) return
    setSimError(null)
    try {
      const result = await apiClient.simulateEmail(activeLesson.id, subject, emailBody)
      // Attach expertExample returned from server onto lesson copy for FastForward diff
      if (result.expertExample) {
        setActiveLesson((prev) => ({ ...prev, expertExample: result.expertExample }))
      }
      setInboxSimResult(result)

      setTimeout(() => {
        setInterest(result.interest)
        setInterestDelta(result.interestDelta)
        setMood(mapOutcomeToMood(result.outcome))
        if (result.stars === 0) flashFailureVignette()
        recordSimulationFinish(activeLesson, result, {
          title: `${activeLesson.title} (3★)`,
          belt: 'White Belt',
          tag: 'Cold Email',
          script: `Subject: ${subject}\n\n${emailBody}`,
        })
      }, 2850)
    } catch {
      setSimError('Connection issue — the server did not respond. Check your connection and try again.')
    }
  }

  // CHAT / CALL / PICK / BOSS REPLY (Server-Side Scoring)
  const handleChatReply = async (option = null, rawText = null) => {
    if (isSuspense || missionOutcome || record.hearts <= 0) return
    const text = (rawText ?? option?.text ?? '').trim()
    if (!text) return
    setSimError(null)
    const currentTurn = activeLesson.turns[turnIndex]
    soundEngine.playTap()
    setIsSuspense(true)
    soundEngine.playSuspense()

    try {
      const simRes = await apiClient.simulateChat(
        activeLesson.id,
        text,
        option?.id || null,
        interest,
        turnIndex,
      )

      setTimeout(() => {
        setIsSuspense(false)
        setInterest(simRes.interest)
        setInterestDelta(simRes.interestDelta)
        setMood(mapOutcomeToMood(simRes.outcome))
        setCustomChatText('')

        if (isBossLesson) {
          const resistanceDrop =
            simRes.interestDelta > 0 ? Math.round(simRes.interestDelta * 1.55) : -12
          setBossResistance((r) => Math.max(0, Math.min(100, r - resistanceDrop)))
        }

        const nextXp = chatXpAccum + simRes.xp
        setChatXpAccum(nextXp)

        setChatLog((prev) => [
          ...prev,
          {
            buyerPrompt:
              turnIndex > 0 && chatLog.length > 0
                ? chatLog[chatLog.length - 1].buyerReaction
                : currentTurn.buyerMessage,
            userReply: text,
            category:
              option?.category ||
              (simRes.interestDelta >= 10
                ? 'diagnostic'
                : simRes.interestDelta < 0
                  ? 'destructive'
                  : 'risky'),
            coachTip: simRes.coachTip,
            buyerReaction: simRes.buyerReply,
          },
        ])

        if (simRes.interestDelta < 0) {
          soundEngine.playLoss()
          flashFailureVignette()
        } else {
          soundEngine.playDing()
        }

        const nextTurn = turnIndex + 1
        if (simRes.outcome === 'angry' || nextTurn >= activeLesson.turns.length) {
          const finalRes = {
            ...simRes,
            xp: nextXp,
            stars: simRes.outcome === 'angry' ? 0 : simRes.stars,
          }
          const won = finalRes.stars >= 1
          if (won) {
            soundEngine.playFanfare()
            soundEngine.playCoin()
            if (!prefersReducedMotion()) {
              confetti({
                particleCount: finalRes.stars === 3 ? 85 : 50,
                spread: 75,
                origin: { y: 0.6 },
                colors: ['#84CC16', '#F59E0B', '#22D3EE'],
              })
            }
          } else {
            soundEngine.playLoss()
            flashFailureVignette()
          }

          setMissionOutcome({
            won,
            stars: finalRes.stars,
            xpEarned: won ? nextXp : 10,
            scores: finalRes.scores,
            flags: finalRes.flags,
            summary: won
              ? `${activeBuyer.name} moved forward! $${activeLesson.dealValue.toLocaleString()} deal advancing.`
              : 'Buyer resisted! Lost 1 Heart—reset and try a diagnostic framing.',
          })
          recordSimulationFinish(activeLesson, finalRes, simRes.vaultUnlock)
        } else {
          setTurnIndex(nextTurn)
        }
      }, 1050)
    } catch {
      setIsSuspense(false)
      setSimError('Connection issue — the server did not respond. Try submitting again.')
    }
  }

  // ADS SANDBOX LAUNCH (Server-Side Scoring)
  const handleLaunchCampaign = async () => {
    if (isSuspense || missionOutcome || record.hearts <= 0) return
    soundEngine.playTap()
    setSimError(null)
    setIsSuspense(true)
    soundEngine.playSuspense()

    try {
      const result = await apiClient.simulateAds(
        activeLesson.id,
        selectedAudience,
        selectedHeadline,
        selectedOffer,
        prospectingPct,
        adAttempt,
      )

      setTimeout(() => {
        setIsSuspense(false)
        setInterest(result.interest)
        setInterestDelta(result.interestDelta)
        setMood(mapOutcomeToMood(result.outcome))
        setAdSimResult(result)
        setAdAttempt((a) => a + 1)

        const won = result.stars >= 2
        if (won) {
          soundEngine.playFanfare()
          soundEngine.playCoin()
          if (!prefersReducedMotion()) {
            confetti({
              particleCount: 70,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#84CC16', '#F59E0B', '#22D3EE'],
            })
          }
        } else {
          soundEngine.playLoss()
          flashFailureVignette()
        }

        setMissionOutcome({
          won,
          stars: won ? result.stars : 0,
          xpEarned: result.xp,
          scores: result.scores,
          flags: result.flags,
          summary: result.coachTip,
        })
        recordSimulationFinish(activeLesson, { ...result, stars: won ? result.stars : 0 }, result.vaultUnlock)
      }, 1200)
    } catch {
      setIsSuspense(false)
      setSimError('Connection issue — campaign could not be evaluated. Try again.')
    }
  }

  const handleOpenQuestChest = () => {
    onUpdateRecord((prev) => {
      const next = {
        ...prev,
        xp: prev.xp + 150,
        weeklyXp: (prev.weeklyXp || 0) + 150,
        streakFreezes: (prev.streakFreezes || 0) + 1,
        dailyQuests: { ...prev.dailyQuests, chestOpened: true },
      }
      next.badges = evaluateBadges(next, {})
      return syncTimeBasedUserState(next)
    })
  }

  const handlePassPlacement = (targetLevel) => {
    setPlacementOpen(false)
    onUpdateRecord((prev) => {
      const unlocked = Array.from({ length: targetLevel }, (_, i) => i + 1)
      const next = {
        ...prev,
        unlockedLevels: [...new Set([...(prev.unlockedLevels || [1]), ...unlocked])],
        passedPlacement: true,
        xp: prev.xp + targetLevel * 100,
        weeklyXp: (prev.weeklyXp || 0) + targetLevel * 100,
      }
      next.badges = evaluateBadges(next, {})
      return syncTimeBasedUserState(next)
    })

    const targetLesson =
      GAME_DATA.lessons.find((l) => l.levelNumber === targetLevel) || activeLesson
    startLesson(targetLesson)
  }

  const allLessons = GAME_DATA.lessons
  const currentIdx = allLessons.findIndex((l) => l.id === activeLesson.id)
  const nextMissionLesson = allLessons[currentIdx + 1]

  const inCharacterWaitMsg =
    activeLesson.type === 'email'
      ? `${activeBuyer.name} is checking their inbox...`
      : activeLesson.type === 'ads'
        ? `${activeBuyer.name} is reviewing campaign ROAS...`
        : `${activeBuyer.name} is weighing your reply...`

  return (
    <div className="min-h-screen bg-[#0F172A] bg-gym-grid text-[#F8FAFC] flex flex-col relative pb-20 md:pb-0 overflow-x-hidden">
      {/* Red Vignette Flash on Failure / Heart Loss */}
      <AnimatePresence>
        {failureVignette && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(239,68,68,0.48)_100%)]"
          />
        )}
      </AnimatePresence>

      {/* MISSION START 1s Flash */}
      <AnimatePresence>
        {missionIntroVisible && screen === 'lesson' && (
          <motion.div
            key={`mission-flash-${introTick}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/75 backdrop-blur-xs px-4"
          >
            <div
              className={`rounded-3xl bg-[#1E293B] border-2 px-8 py-6 text-center shadow-2xl ${isBossLesson ? 'border-[#EF4444]' : 'border-[#84CC16]'
                }`}
            >
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-[#22D3EE] mb-1">
                {isBossLesson ? (
                  <Swords className="w-4 h-4 text-[#EF4444]" />
                ) : (
                  <Zap className="w-4 h-4 fill-[#22D3EE]" />
                )}
                <span>{isBossLesson ? 'Boss Encounter' : 'Simulation Engaged'}</span>
              </div>
              <p
                className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${isBossLesson ? 'text-[#EF4444]' : 'text-[#84CC16]'
                  }`}
              >
                {isBossLesson ? 'BOSS BATTLE!' : 'MISSION START'}
              </p>
              <p className="text-sm font-bold text-[#F8FAFC] mt-1">
                {activeLesson.title} • ${activeLesson.dealValue.toLocaleString()} Deal
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP HUD BAR */}
      <header className="sticky top-0 z-40 bg-[#0F172A]/95 backdrop-blur-md border-b border-[#334155]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 min-h-[72px] py-2 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap()
                setScreen('lesson')
              }}
              className="cursor-pointer focus:outline-none"
            >
              <SellGymLogo size="sm" />
            </button>

            <button
              type="button"
              onClick={() => setScreen('profile')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#84CC16]/12 border border-[#84CC16]/40 px-3 py-1.5 text-xs font-extrabold text-[#F8FAFC] hover:border-[#84CC16] cursor-pointer"
              title={`Logged in as ${record.profile.name} (${record.profile.email})`}
            >
              <User className="w-3.5 h-3.5 text-[#84CC16]" />
              <span className="max-w-[140px] truncate">{record.profile.name}</span>
              <span className="text-[#94A3B8] font-bold">• {Object.keys(record.lessonStars || {}).length}/90</span>
            </button>

            <div
              title={`You've closed $${(record.pipelineRevenue || 0).toLocaleString()} in simulated deals`}
              className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-1.5 text-xs font-extrabold text-[#A3E635] font-mono-num"
            >
              <DollarSign className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>${(record.pipelineRevenue || 0).toLocaleString()} Pipeline</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Streak Flame + Post-6pm Warning */}
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-xs font-extrabold text-[#FBBF24] font-mono-num">
              <motion.span
                animate={{ scale: [1, 1.2, 1], rotate: [-4, 4, -4] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="inline-flex"
              >
                <Flame className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
              </motion.span>
              <span>{record.streak}d</span>
              {streakAtRisk && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-[#EF4444] ml-1">
                  <AlertTriangle className="w-3 h-3" /> At risk!
                </span>
              )}
            </div>

            {/* 5 Hearts + 30m Regen Timer */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5">
              {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-3.5 h-3.5 ${idx < record.hearts ? 'text-[#EF4444] fill-[#EF4444]' : 'text-[#475569]'
                    }`}
                />
              ))}
              {record.hearts < MAX_HEARTS && countdownMs > 0 && (
                <span
                  aria-live="off"
                  className="font-mono-num text-[10px] font-extrabold text-[#22D3EE] ml-1"
                >
                  {formatCountdown(countdownMs)}
                </span>
              )}
            </div>

            {/* XP Bar + 10-Tier Rank */}
            <div className="hidden lg:flex items-center gap-2.5 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-1.5">
              <div>
                <div className="flex items-center justify-between gap-3 text-[11px] font-extrabold">
                  <span className="text-[#22D3EE]">{rankInfo.title}</span>
                  <span className="font-mono-num text-[#FBBF24]">{record.xp} XP</span>
                </div>
                <div className="w-24 h-2 rounded-full bg-[#0F172A] overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-[#84CC16] transition-all"
                    style={{ width: `${rankInfo.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Desktop Nav Buttons */}
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScreen(screen === 'academy' ? 'lesson' : 'academy')}
                className={`min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer border ${screen === 'academy'
                  ? 'bg-[#22D3EE] text-[#0F172A] border-[#0891B2]'
                  : 'bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
                  }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Learn &amp; Calc</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen(screen === 'quests' ? 'lesson' : 'quests')}
                className={`min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer border ${screen === 'quests'
                  ? 'bg-[#F59E0B] text-[#0F172A] border-[#B45309]'
                  : 'bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
                  }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Quests</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen(screen === 'vault' ? 'lesson' : 'vault')}
                className={`min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer border ${screen === 'vault'
                  ? 'bg-[#F59E0B] text-[#0F172A] border-[#B45309]'
                  : 'bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
                  }`}
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Vault ({record.swipeVault.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen(screen === 'leaderboard' ? 'lesson' : 'leaderboard')}
                className={`min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer border ${screen === 'leaderboard'
                  ? 'bg-[#22D3EE] text-[#0F172A] border-[#0891B2]'
                  : 'bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
                  }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>{record.league}</span>
              </button>

              <button
                type="button"
                onClick={() => setScreen(screen === 'profile' ? 'lesson' : 'profile')}
                className={`min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer border ${screen === 'profile'
                  ? 'bg-[#84CC16] text-[#0F172A] border-[#4D7C0F]'
                  : 'bg-[#1E293B] text-[#F8FAFC] border-[#334155]'
                  }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Profile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="min-h-[38px] w-9 rounded-xl bg-[#1E293B] border border-[#334155] flex items-center justify-center cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-[#EF4444]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#84CC16]" />
              )}
            </button>

            <a
              href="https://www.youtube.com/@veertheboos/videos"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube channel @veertheboos"
              title="Watch sales & marketing videos on YouTube (@veertheboos)"
              className="hidden xl:inline-flex min-h-[38px] px-2.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/40 hover:border-[#EF4444] text-xs font-extrabold text-[#F8FAFC] items-center gap-1.5"
            >
              <Youtube className="w-3.5 h-3.5 text-[#EF4444]" />
              <span>Videos</span>
            </a>

            <button
              type="button"
              onClick={onBackToWebsite}
              className="hidden sm:inline-flex min-h-[38px] px-2.5 rounded-xl bg-[#1E293B] border border-[#334155] text-xs font-bold text-[#CBD5E1] items-center cursor-pointer"
            >
              Site
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              className="min-h-[38px] px-2.5 rounded-xl bg-[#1E293B] border border-[#334155] text-[#94A3B8] hover:text-[#EF4444] flex items-center justify-center cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* SUB-VIEWS */}
      {screen === 'academy' && (
        <AcademySection inSimulator onBack={() => setScreen('lesson')} />
      )}

      {screen === 'quests' && (
        <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 flex-1 space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-[#F8FAFC]">Daily Quests &amp; Streak</h1>
            <button
              type="button"
              onClick={() => setScreen('lesson')}
              className="btn-lime min-h-[42px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Back to Missions
            </button>
          </div>
          <QuestsPanel dailyQuests={record.dailyQuests} onOpenChest={handleOpenQuestChest} />
        </main>
      )}

      {screen === 'vault' && (
        <SwipeVaultView
          swipeVault={record.swipeVault}
          onUpdateTemplate={(idx, updated) => {
            onUpdateRecord((prev) => {
              const nextVault = [...prev.swipeVault]
              nextVault[idx] = { ...nextVault[idx], ...updated }
              return { ...prev, swipeVault: nextVault }
            })
          }}
          onBack={() => setScreen('lesson')}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardView record={record} onBack={() => setScreen('lesson')} />
      )}

      {screen === 'profile' && (
        <ProfileView
          record={record}
          onBack={() => setScreen('lesson')}
          onMarkProInterested={() => onUpdateRecord((prev) => ({ ...prev, proInterested: true }))}
          onDeleteAccount={onDeleteAccount}
        />
      )}

      {/* 3-COLUMN GAME HUD LESSON SCREEN */}
      {screen === 'lesson' && (
        <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-24 md:pb-6 flex-1">
          {simError && (
            <div className="mb-4 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/60 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2 text-sm font-bold text-[#EF4444]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{simError}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => { setSimError(null); setIsSuspense(false) }}
                  className="px-3 py-1.5 rounded-xl bg-[#EF4444] text-white text-xs font-extrabold cursor-pointer hover:bg-[#DC2626]"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={() => setSimError(null)}
                  className="text-xs font-bold text-[#64748B] hover:text-[#F8FAFC] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT: Winding Vertical Path Map (10 Levels / 90 Lessons) */}
            <aside
              id="path-map-drawer"
              className="lg:col-span-3 order-3 lg:order-1 surface-card rounded-3xl p-4 pb-0 max-h-[780px] overflow-y-auto relative"
            >
              <PathMap
                record={record}
                activeLessonId={activeLesson.id}
                onSelectLesson={startLesson}
                onOpenPlacementTest={() => setPlacementOpen(true)}
                onOpenEarlyAccess={() => setEarlyAccessOpen(true)}
                onMarkProInterested={() => onUpdateRecord((prev) => ({ ...prev, proInterested: true }))}
                compact
              />
              <div
                aria-hidden="true"
                className="sticky bottom-0 -mx-4 h-10 bg-gradient-to-t from-[#131C2E] via-[#131C2E]/85 to-transparent pointer-events-none"
              />
            </aside>

            {/* CENTER: Mission Card + Action Workspace */}
            <section className="lg:col-span-5 order-2 surface-card rounded-3xl border-[#22D3EE]/25 p-4 sm:p-6 shadow-[0_0_50px_-18px_rgba(34,211,238,0.16),0_22px_50px_-15px_rgba(2,6,23,0.9)] space-y-5">
              <MissionCard
                lesson={activeLesson}
                buyer={activeBuyer}
                isFirstAttempt={(record.lessonStars?.[activeLesson.id] || 0) === 0}
              />

              {record.hearts <= 0 && (
                <div className="rounded-2xl bg-[#EF4444]/15 border-2 border-[#EF4444] p-4 text-center space-y-2">
                  <p className="text-sm font-extrabold text-[#EF4444]">
                    Out of Hearts! Next heart regenerates in{' '}
                    {formatCountdown(countdownMs) || '30:00'}.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRecord((prev) => ({
                        ...prev,
                        hearts: MAX_HEARTS,
                        lastHeartLostAt: null,
                      }))
                    }
                    className="btn-amber px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                  >
                    Refill Free Beta Hearts ❤️
                  </button>
                </div>
              )}

              {isBossLesson && (
                <div className="rounded-2xl bg-[#0F172A] border-2 border-[#EF4444]/60 p-3.5">
                  <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
                    <span className="text-[#EF4444] uppercase tracking-wider flex items-center gap-1.5">
                      <Swords className="w-4 h-4" />
                      <span>Boss Resistance</span>
                    </span>
                    <span className="text-[#FBBF24]">{bossResistance}% HP</span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-[#1E293B] border border-[#334155] overflow-hidden p-0.5">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#F59E0B]"
                      initial={false}
                      animate={{ width: `${bossResistance}%` }}
                      transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                    />
                  </div>
                </div>
              )}

              <motion.div
                animate={
                  interestDelta !== null && interestDelta < 0
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.35 }}
                className="space-y-4"
              >
                {/* TYPE: EMAIL */}
                {activeLesson.type === 'email' && (
                  <>
                    {!inboxSimResult ? (
                      <div className="space-y-3.5">
                        {activeLesson.presets && (
                          <div className="flex flex-wrap gap-2">
                            {activeLesson.presets.map((p) => (
                              <button
                                key={p.label}
                                type="button"
                                onClick={() => {
                                  soundEngine.playTap()
                                  setSubject(p.subject)
                                  setEmailBody(p.body)
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#22D3EE] text-xs font-bold text-[#CBD5E1] cursor-pointer"
                              >
                                Preset: {p.label}
                              </button>
                            ))}
                          </div>
                        )}

                        <form onSubmit={handleSendColdEmail} className="space-y-3">
                          <div className="surface-well rounded-2xl overflow-hidden focus-within:border-[#22D3EE]/50 transition-colors">
                            {/* Inbox Header Bar */}
                            <div className="px-4 py-2.5 bg-white/[0.02] border-b border-white/10 flex items-center justify-between gap-2 text-[11px]">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-bold uppercase tracking-wider text-[#64748B]">To</span>
                                <span className="font-bold text-[#CBD5E1] truncate">
                                  {activeBuyer.name} &lt;{activeBuyer.role.split(' ')[0].toLowerCase()}@{activeBuyer.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.io&gt;
                                </span>
                              </div>
                              <span className="font-mono-num text-[10px] font-bold text-[#64748B] shrink-0">
                                DRAFT
                              </span>
                            </div>

                            {/* Subject Line Row */}
                            <div className="px-4 py-1.5 border-b border-white/10 flex items-center gap-2.5">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] shrink-0">
                                Subject
                              </span>
                              <input
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                aria-label="Subject"
                                placeholder="2–6 word lowercase subject..."
                                className="w-full min-h-[38px] bg-transparent focus:outline-none text-sm font-semibold text-[#F8FAFC] placeholder-[#475569]"
                              />
                            </div>

                            {/* Email Body Canvas */}
                            <textarea
                              rows={5}
                              value={emailBody}
                              onChange={(e) => setEmailBody(e.target.value)}
                              aria-label="Email body"
                              placeholder={`Write to ${activeBuyer.name}...`}
                              className="w-full p-4 bg-transparent focus:outline-none text-sm text-[#F8FAFC] placeholder-[#475569] leading-relaxed resize-y"
                            />

                            {/* Live Word-Target Ruler Footer */}
                            {(() => {
                              const emailWords = emailBody.trim() ? emailBody.trim().split(/\s+/).length : 0
                              const pct = Math.min(100, Math.round((emailWords / 150) * 100))
                              const barColor =
                                emailWords === 0
                                  ? 'bg-[#334155]'
                                  : emailWords < 15
                                    ? 'bg-[#94A3B8]'
                                    : emailWords <= 90
                                      ? 'bg-[#84CC16]'
                                      : emailWords <= 130
                                        ? 'bg-[#F59E0B]'
                                        : 'bg-[#EF4444]'
                              const wcColor =
                                emailWords === 0
                                  ? 'text-[#64748B]'
                                  : emailWords < 15
                                    ? 'text-[#94A3B8]'
                                    : emailWords <= 90
                                      ? 'text-[#A3E635]'
                                      : emailWords <= 130
                                        ? 'text-[#FBBF24]'
                                        : 'text-[#EF4444]'
                              const wcLabel =
                                emailWords === 0
                                  ? '0w • target 40–90 words'
                                  : emailWords < 15
                                    ? `${emailWords}w • too brief (40–90 ideal)`
                                    : emailWords <= 90
                                      ? `${emailWords}w • ideal executive length`
                                      : emailWords <= 130
                                        ? `${emailWords}w • getting long (≤90 ideal)`
                                        : `${emailWords}w • too long (>130 loses replies)`
                              return (
                                <div className="px-4 py-2 bg-white/[0.02] border-t border-white/10 flex items-center justify-between gap-3">
                                  <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden relative">
                                    <div
                                      className="absolute inset-y-0 left-[26%] w-[34%] bg-[#84CC16]/15 pointer-events-none"
                                      title="40–90 word sweet spot"
                                    />
                                    <div
                                      className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className={`font-mono-num text-[11px] font-bold shrink-0 ${wcColor}`}>
                                    {wcLabel}
                                  </span>
                                </div>
                              )
                            })()}
                          </div>

                          {/* Live Typing Feedback Chips */}
                          <LiveComposerChips
                            text={emailBody}
                            subject={subject}
                            lesson={activeLesson}
                            buyer={activeBuyer}
                            mode="email"
                          />

                          <button
                            type="submit"
                            disabled={record.hearts <= 0}
                            className="btn-lime min-h-[52px] w-full px-6 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            <Send className="w-4 h-4" />
                            <span>Send &amp; Fast-Forward 24 Hours</span>
                          </button>
                        </form>
                      </div>
                    ) : (
                      <FastForwardSequence
                        lesson={activeLesson}
                        buyer={activeBuyer}
                        userEmail={{ subject, body: emailBody }}
                        simResult={inboxSimResult}
                        rankInfo={rankInfo}
                        totalPoints={record.xp}
                        onRetry={() => startLesson(activeLesson)}
                        onNextMission={() => nextMissionLesson && startLesson(nextMissionLesson)}
                        onSaveToVault={() =>
                          onUpdateRecord((prev) => {
                            const entry = {
                              title: `${activeLesson.title} (Saved)`,
                              belt: 'White Belt',
                              tag: 'Cold Email',
                              script: `Subject: ${subject}\n\n${emailBody}`,
                            }
                            if (prev.swipeVault.some((v) => v.title === entry.title)) return prev
                            return { ...prev, swipeVault: [...prev.swipeVault, entry] }
                          })
                        }
                        hasNextMission={Boolean(nextMissionLesson)}
                      />
                    )}
                  </>
                )}

                {/* TYPE: CHAT / CALL / PICK / BOSS */}
                {(activeLesson.type === 'chat' ||
                  activeLesson.type === 'call' ||
                  activeLesson.type === 'pick' ||
                  activeLesson.type === 'boss') &&
                  activeLesson.turns && (
                    <div className="space-y-4">
                      {chatLog.length > 0 && (
                        <div className="space-y-3">
                          {chatLog.map((item, idx) => {
                            const catBadge =
                              item.category === 'destructive'
                                ? { label: 'Trust Breaker', cls: 'text-rose-300 bg-[#EF4444]/15 border-[#EF4444]/40' }
                                : item.category === 'risky'
                                  ? { label: 'Risky Move', cls: 'text-[#FBBF24] bg-[#F59E0B]/15 border-[#F59E0B]/40' }
                                  : { label: 'Diagnostic Move', cls: 'text-[#22D3EE] bg-[#22D3EE]/15 border-[#22D3EE]/40' }
                            return (
                              <div key={idx} className="space-y-2 animate-pop-in">
                                <div className="flex items-start gap-2 max-w-[92%]">
                                  <img
                                    src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(activeBuyer.id)}&backgroundColor=0b1220`}
                                    alt=""
                                    className="w-6 h-6 rounded-full border border-white/10 shrink-0 mt-1"
                                  />
                                  <div className="surface-well rounded-2xl rounded-tl-sm p-3 text-xs sm:text-sm text-[#CBD5E1]">
                                    {item.buyerPrompt}
                                  </div>
                                </div>
                                <div className="rounded-2xl rounded-tr-sm bg-[#84CC16]/12 border border-[#84CC16]/35 p-3 text-xs sm:text-sm text-[#F8FAFC] ml-auto max-w-[88%]">
                                  {item.userReply}
                                </div>
                                <div className="surface-well rounded-xl px-3 py-2.5 text-xs text-[#94A3B8] space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-extrabold text-[#22D3EE]">Coach Debrief</span>
                                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${catBadge.cls}`}>
                                      {catBadge.label}
                                    </span>
                                  </div>
                                  <p>{item.coachTip}</p>
                                  <p className="text-[#CBD5E1] font-medium pt-0.5">
                                    {activeBuyer.name}: &ldquo;{item.buyerReaction}&rdquo;
                                  </p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {!missionOutcome && !isSuspense && (
                        <div className="space-y-3">
                          <div className="surface-well rounded-2xl border-[#22D3EE]/35 p-4 flex items-start gap-3">
                            <img
                              src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(activeBuyer.id)}&backgroundColor=0b1220`}
                              alt=""
                              className="w-8 h-8 rounded-full border border-[#22D3EE]/40 shrink-0 mt-0.5"
                            />
                            <div className="min-w-0">
                              <span className="block font-mono-num text-[11px] font-extrabold uppercase text-[#22D3EE] mb-1">
                                Turn {turnIndex + 1}/{activeLesson.turns.length} • {activeBuyer.name}
                              </span>
                              <p className="text-sm sm:text-base font-bold text-[#F8FAFC]">
                                &ldquo;
                                {chatLog.length > 0
                                  ? chatLog[chatLog.length - 1].buyerReaction
                                  : activeLesson.turns[turnIndex].buyerMessage}
                                &rdquo;
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            {activeLesson.turns[turnIndex].options.map((opt) => (
                              <motion.button
                                key={opt.id}
                                type="button"
                                whileTap={{ scale: 0.99 }}
                                disabled={record.hearts <= 0}
                                onClick={() => handleChatReply(opt, null)}
                                className="surface-well w-full min-h-[54px] text-left rounded-2xl border border-white/10 border-b-4 border-b-[#020617] hover:border-[#22D3EE]/60 hover:bg-white/[0.03] p-3.5 cursor-pointer transition-colors disabled:opacity-50"
                              >
                                <span className="block font-mono-num text-[10px] font-extrabold uppercase text-[#94A3B8] mb-0.5">
                                  {opt.label}
                                </span>
                                <span className="text-xs sm:text-sm font-semibold text-[#F8FAFC]">
                                  {opt.text}
                                </span>
                              </motion.button>
                            ))}
                          </div>

                          {activeLesson.type !== 'pick' && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault()
                                handleChatReply(null, customChatText)
                              }}
                              className="space-y-2 pt-1"
                            >
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={customChatText}
                                  onChange={(e) => setCustomChatText(e.target.value)}
                                  placeholder={`Reply to ${activeBuyer.name}...`}
                                  aria-label="Custom chat reply"
                                  className="flex-1 min-h-[46px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#22D3EE] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] placeholder-[#64748B]"
                                />
                                <button
                                  type="submit"
                                  disabled={record.hearts <= 0}
                                  className="btn-lime min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>Send</span>
                                </button>
                              </div>
                              {customChatText.trim().length > 0 && (
                                <LiveComposerChips
                                  text={customChatText}
                                  lesson={activeLesson}
                                  buyer={activeBuyer}
                                  mode="chat"
                                />
                              )}
                            </form>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                {/* TYPE: ADS SANDBOX */}
                {activeLesson.type === 'ads' && activeLesson.adConfig && !missionOutcome && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-extrabold uppercase text-[#94A3B8] mb-1.5">
                          1. Target Audience
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {activeLesson.adConfig.audiences.map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => setSelectedAudience(a.id)}
                              className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${selectedAudience === a.id
                                ? 'bg-[#84CC16]/15 border-[#84CC16] text-[#F8FAFC]'
                                : 'bg-[#0F172A] border-[#334155] text-[#CBD5E1]'
                                }`}
                            >
                              {a.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-extrabold uppercase text-[#94A3B8] mb-1.5">
                          2. Ad Hook
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {activeLesson.adConfig.headlines.map((h) => (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() => setSelectedHeadline(h.id)}
                              className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${selectedHeadline === h.id
                                ? 'bg-[#84CC16]/15 border-[#84CC16] text-[#F8FAFC]'
                                : 'bg-[#0F172A] border-[#334155] text-[#CBD5E1]'
                                }`}
                            >
                              {h.text}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-extrabold uppercase text-[#94A3B8] mb-1.5">
                          3. Landing Offer CTA
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {activeLesson.adConfig.offers.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => setSelectedOffer(o.id)}
                              className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${selectedOffer === o.id
                                ? 'bg-[#84CC16]/15 border-[#84CC16] text-[#F8FAFC]'
                                : 'bg-[#0F172A] border-[#334155] text-[#CBD5E1]'
                                }`}
                            >
                              {o.text}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-3.5">
                        <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                          <span className="text-[#94A3B8] uppercase">4. $1,000 Budget Split</span>
                          <span className="text-[#22D3EE]">
                            {prospectingPct}% Prospecting / {100 - prospectingPct}% Retargeting
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={90}
                          step={10}
                          value={prospectingPct}
                          onChange={(e) => setProspectingPct(Number(e.target.value))}
                          className="w-full accent-[#84CC16] cursor-pointer"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isSuspense || record.hearts <= 0}
                      onClick={handleLaunchCampaign}
                      className="btn-lime min-h-[52px] w-full px-6 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>Launch $1,000 Simulation</span>
                    </button>
                  </div>
                )}

                {/* IN-CHARACTER SUSPENSE / TYPING BUBBLE */}
                <AnimatePresence>
                  {isSuspense && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="surface-well rounded-2xl border-[#22D3EE]/40 p-4 flex items-center gap-3.5"
                    >
                      <img
                        src={`https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(activeBuyer.id)}&backgroundColor=0b1220`}
                        alt=""
                        className="w-8 h-8 rounded-full border border-[#22D3EE]/50 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-extrabold text-[#22D3EE]">{inCharacterWaitMsg}</p>
                          <span className="inline-flex items-center gap-1" aria-hidden="true">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] animate-bounce" style={{ animationDelay: '300ms' }} />
                          </span>
                        </div>
                        <p className="text-xs text-[#94A3B8]">
                          Evaluating intent, mood shift, and deal momentum...
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* MISSION OUTCOME */}
                {missionOutcome && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`rounded-2xl p-5 border-2 space-y-4 ${missionOutcome.won
                      ? 'bg-[#84CC16]/10 border-[#84CC16]'
                      : 'bg-[#EF4444]/10 border-[#EF4444]'
                      }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {missionOutcome.won ? (
                          <Trophy className="w-6 h-6 text-[#F59E0B]" />
                        ) : (
                          <HeartCrack className="w-6 h-6 text-[#EF4444]" />
                        )}
                        <h3 className="text-lg font-extrabold text-[#F8FAFC]">
                          {missionOutcome.won ? 'Mission Cleared!' : 'Mission Failed'}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-5 h-5 ${s <= missionOutcome.stars
                              ? 'text-[#F59E0B] fill-[#F59E0B]'
                              : 'text-[#334155]'
                              }`}
                          />
                        ))}
                      </div>
                    </div>

                    {adSimResult && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                        {[
                          { label: 'CTR', value: adSimResult.metrics.ctr },
                          { label: 'CVR', value: adSimResult.metrics.cvr },
                          { label: 'CPL', value: adSimResult.metrics.cpl },
                          { label: 'ROAS', value: adSimResult.metrics.roas },
                        ].map((m) => (
                          <div
                            key={m.label}
                            className="rounded-xl bg-[#0F172A] border border-[#334155] p-2"
                          >
                            <p className="text-[10px] font-bold text-[#94A3B8]">{m.label}</p>
                            <p className="text-sm font-extrabold text-[#A3E635]">{m.value}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="text-sm text-[#CBD5E1]">{missionOutcome.summary}</p>

                    {missionOutcome.scores && (
                      <div className="grid grid-cols-2 gap-2.5 bg-[#0F172A] rounded-xl p-3 border border-[#334155]">
                        {[
                          { label: 'Clarity', val: missionOutcome.scores.clarity },
                          { label: 'Empathy', val: missionOutcome.scores.empathy },
                          { label: 'Framing', val: missionOutcome.scores.framing },
                          { label: 'Next-Step', val: missionOutcome.scores.nextStep },
                        ].map((s) => (
                          <div key={s.label}>
                            <div className="flex justify-between text-[11px] font-bold mb-1">
                              <span className="text-[#CBD5E1]">{s.label}</span>
                              <span className="text-[#A3E635]">{s.val}/10</span>
                            </div>
                            <div className="h-2 rounded-full bg-[#1E293B] overflow-hidden">
                              <div
                                className="h-full bg-[#84CC16]"
                                style={{ width: `${s.val * 10}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {missionOutcome.flags && (
                      <div className="flex flex-wrap gap-1.5">
                        {missionOutcome.flags.good?.map((f) => (
                          <span
                            key={f}
                            className="inline-flex items-center gap-1 text-[11px] font-bold rounded-full bg-[#84CC16]/15 text-[#A3E635] px-2.5 py-0.5"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {f}
                          </span>
                        ))}
                        {missionOutcome.flags.bad?.map((f) => (
                          <span
                            key={f}
                            className="inline-flex items-center gap-1 text-[11px] font-bold rounded-full bg-[#EF4444]/15 text-rose-300 px-2.5 py-0.5"
                          >
                            <XCircle className="w-3 h-3" />
                            {f}
                          </span>
                        ))}
                      </div>
                    )}

                    {missionOutcome.won && (
                      <div className="flex flex-wrap gap-2 text-xs font-extrabold">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/20 text-[#FBBF24] px-3 py-1">
                          <Sparkles className="w-3.5 h-3.5" />+{missionOutcome.xpEarned} XP
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#84CC16]/20 text-[#A3E635] px-3 py-1">
                          <DollarSign className="w-3.5 h-3.5" />
                          {activeLesson.dealValue.toLocaleString()} Deal Advanced
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => startLesson(activeLesson)}
                        className="btn-slate min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{missionOutcome.won ? 'Replay for 3 stars' : 'Retry Mission'}</span>
                      </button>

                      {nextMissionLesson ? (
                        <button
                          type="button"
                          onClick={() => startLesson(nextMissionLesson)}
                          className="btn-lime min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Next Mission</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        missionOutcome.won && (
                          <button
                            type="button"
                            onClick={() => setEarlyAccessOpen(true)}
                            className="btn-lime min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Level 11 Early Access &amp; Feedback</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )
                      )}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </section>

            {/* RIGHT: BUYER CARD */}
            <aside className="lg:col-span-4 order-1 lg:order-3 lg:sticky lg:top-24">
              <BuyerCard
                buyer={activeBuyer}
                mood={mood}
                interest={interest}
                interestDelta={interestDelta}
                dealValue={activeLesson.dealValue}
                coachWhisper={activeLesson.coachTips?.[0] || ''}
                whisperUnlocked={whisperUnlocked}
                canUnlockWithXp={record.xp >= 15}
                canUnlockWithHeart={record.hearts > 1}
                onUnlockWhisperWithXp={handleUnlockWhisperXp}
                onUnlockWhisperWithHeart={handleUnlockWhisperHeart}
                isSuspense={isSuspense}
                avatarPopKey={`${activeLesson.id}-${introTick}`}
              />
            </aside>
          </div>
        </main>
      )}

      {/* MOBILE BOTTOM NAV (Thumb-friendly >= 48px targets) */}
      <nav
        aria-label="Mobile simulator navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F172A]/95 backdrop-blur-md border-t border-[#334155] px-1.5 py-1.5 grid grid-cols-6 gap-1"
      >
        {[
          { id: 'lesson', label: 'Map', icon: Map },
          { id: 'academy', label: 'Learn', icon: BookOpen },
          { id: 'quests', label: 'Quests', icon: Gift },
          { id: 'vault', label: 'Vault', icon: BookmarkCheck },
          { id: 'leaderboard', label: 'League', icon: Trophy },
          { id: 'profile', label: 'Profile', icon: User },
        ].map((tab) => {
          const Icon = tab.icon
          const active = screen === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playTap()
                if (tab.id === 'lesson' && screen === 'lesson') {
                  document.getElementById('path-map-drawer')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                } else {
                  setScreen(tab.id)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold cursor-pointer ${active ? 'bg-[#84CC16]/15 text-[#A3E635]' : 'text-[#94A3B8]'
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>

      {/* MODALS */}
      <PlacementModal
        isOpen={placementOpen}
        onClose={() => setPlacementOpen(false)}
        onPassPlacement={handlePassPlacement}
      />

      <ChapterCompleteModal
        chapter={completedChapterModal?.chapter}
        totalStars={completedChapterModal?.totalStars || 0}
        xpBonus={completedChapterModal?.xpBonus || 100}
        onContinue={() => setCompletedChapterModal(null)}
      />

      <LevelUpModal
        level={levelUpModal?.level}
        rankTitle={levelUpModal?.rankTitle}
        onContinue={() => {
          const completedLvl = levelUpModal?.level?.number
          setLevelUpModal(null)
          if (completedLvl === 10) {
            setEarlyAccessOpen(true)
          }
        }}
      />

      <EarlyAccessModal
        isOpen={earlyAccessOpen}
        onClose={() => setEarlyAccessOpen(false)}
        record={record}
        level10Completed={
          isLevelComplete('lvl-10', record.lessonStars) ||
          Boolean(record.completedLevels?.includes('lvl-10'))
        }
        onSubmitted={(updatedUser) => {
          onUpdateRecord((prev) => ({
            ...prev,
            earlyAccessFeedback: updatedUser.earlyAccessFeedback,
            proInterested: updatedUser.proInterested,
          }))
        }}
      />
    </div>
  )
}

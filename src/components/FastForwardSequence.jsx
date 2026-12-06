import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import {
  Archive,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Eye,
  FastForward,
  Mail,
  RotateCcw,
  Sparkles,
  Star,
  Wrench,
  XCircle,
} from 'lucide-react'
import { prefersReducedMotion, soundEngine } from '../engine/soundEngine'

export default function FastForwardSequence({
  lesson,
  buyer,
  userEmail,
  simResult,
  rankInfo,
  totalPoints,
  onRetry,
  onNextMission,
  onSaveToVault,
  hasNextMission,
}) {
  // Steps: 1=SEND, 2=CLOCK, 3=SUSPENSE, 4=REVEAL, 5=SCORES, 6=REWARD
  const [step, setStep] = useState(1)
  const [typedReply, setTypedReply] = useState('')
  const [barsRevealed, setBarsRevealed] = useState(0)
  const [starsStamped, setStarsStamped] = useState(0)
  const [xpCounter, setXpCounter] = useState(0)
  const [savedVault, setSavedVault] = useState(false)
  const [showExpertDiff, setShowExpertDiff] = useState(false)

  // Timeline orchestration (~5.0s total, skippable)
  useEffect(() => {
    const timers = []

    soundEngine.playWhoosh()
    // Step 2: CLOCK (at 650ms)
    timers.push(
      setTimeout(() => {
        setStep(2)
      }, 650),
    )

    // Step 3: SUSPENSE inbox (at 1650ms)
    timers.push(
      setTimeout(() => {
        setStep(3)
        soundEngine.playHeartbeat()
      }, 1650),
    )

    // Step 4: REVEAL outcome (at 2850ms)
    timers.push(
      setTimeout(() => {
        setStep(4)
        if (simResult.outcome === 'booked') {
          soundEngine.playFanfare()
          if (!prefersReducedMotion()) {
            confetti({
              particleCount: 80,
              spread: 75,
              origin: { y: 0.55 },
              colors: ['#84CC16', '#F59E0B', '#22D3EE'],
            })
          }
        } else if (simResult.outcome === 'replied') {
          soundEngine.playDing()
        } else if (simResult.outcome === 'opened') {
          soundEngine.playTick()
        } else {
          soundEngine.playLoss()
        }
      }, 2850),
    )

    // Step 5: SCORE BREAKDOWN (at 4200ms)
    timers.push(
      setTimeout(() => {
        setStep(5)
      }, 4200),
    )

    // Step 6: REWARD (at 5100ms)
    timers.push(
      setTimeout(() => {
        setStep(6)
      }, 5100),
    )

    return () => timers.forEach(clearTimeout)
  }, [simResult])

  // Letter-by-letter typing during Step 4 when replied/booked
  useEffect(() => {
    if (step < 4) return
    if (simResult.outcome !== 'replied' && simResult.outcome !== 'booked') return

    const fullText = simResult.buyerReply || ''
    let idx = 0
    setTypedReply('')
    const interval = setInterval(() => {
      idx += 2
      setTypedReply(fullText.slice(0, idx))
      if (idx >= fullText.length) {
        clearInterval(interval)
      }
    }, 18)

    return () => clearInterval(interval)
  }, [step, simResult])

  // Step 5: Fill 4 score bars one by one with tick sound
  useEffect(() => {
    if (step < 5) return
    setBarsRevealed(0)
    const timers = [1, 2, 3, 4].map((count, i) =>
      setTimeout(() => {
        setBarsRevealed(count)
        soundEngine.playTick()
      }, i * 170),
    )
    return () => timers.forEach(clearTimeout)
  }, [step])

  // Step 6: Count up XP + Stamp stars 1 by 1
  useEffect(() => {
    if (step < 6) return
    const targetXp = simResult.xp || 0
    let current = 0
    const stepAmt = Math.max(2, Math.ceil(targetXp / 18))
    const xpInt = setInterval(() => {
      current = Math.min(targetXp, current + stepAmt)
      setXpCounter(current)
      if (current >= targetXp) {
        soundEngine.playCoin()
        clearInterval(xpInt)
      }
    }, 25)

    const starTimers = []
    for (let s = 1; s <= (simResult.stars || 0); s++) {
      starTimers.push(
        setTimeout(() => {
          setStarsStamped(s)
          soundEngine.playStarStamp()
        }, s * 220),
      )
    }

    if (simResult.stars >= 2 && !prefersReducedMotion()) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#84CC16', '#F59E0B', '#22D3EE'],
      })
    }

    return () => {
      clearInterval(xpInt)
      starTimers.forEach(clearTimeout)
    }
  }, [step, simResult])

  const handleSkip = () => {
    soundEngine.playTap()
    setTypedReply(simResult.buyerReply || '')
    setBarsRevealed(4)
    setStep(6)
  }

  const scoreMetrics = [
    { key: 'clarity', label: 'Clarity', value: simResult.scores.clarity },
    { key: 'empathy', label: 'Empathy', value: simResult.scores.empathy },
    { key: 'framing', label: 'Framing', value: simResult.scores.framing },
    { key: 'nextStep', label: 'Next-Step', value: simResult.scores.nextStep },
  ]

  const isWin = simResult.outcome === 'replied' || simResult.outcome === 'booked'

  return (
    <div className="space-y-4">
      {/* Skip Button while steps 1-5 are playing */}
      {step < 6 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSkip}
            className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#22D3EE] text-xs font-extrabold text-[#22D3EE] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Skip Sequence</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* STEP 1: SEND (Email card shrinks & flies out) */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-send"
            initial={{ scale: 1, opacity: 1, y: 0 }}
            animate={{ scale: 0.55, opacity: 0, y: -70, x: 90 }}
            transition={{ duration: 0.6, ease: 'easeIn' }}
            className="rounded-2xl bg-[#0F172A] border-2 border-[#84CC16] p-5"
          >
            <p className="text-xs font-extrabold text-[#84CC16] uppercase tracking-wider">
              Sending to {buyer.name}...
            </p>
            <p className="text-sm font-bold text-[#F8FAFC] mt-1">{userEmail.subject}</p>
            <p className="text-xs text-[#94A3B8] mt-1 line-clamp-2">{userEmail.body}</p>
          </motion.div>
        )}

        {/* STEP 2: FULL-SCREEN CLOCK OVERLAY ("24 hours later...") */}
        {step === 2 && (
          <motion.div
            key="step-clock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0F172A]/92 backdrop-blur-md flex flex-col items-center justify-center p-6"
          >
            <button
              type="button"
              onClick={handleSkip}
              className="absolute top-6 right-6 px-4 py-2 rounded-xl bg-[#1E293B] border border-[#334155] text-xs font-extrabold text-[#22D3EE] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Skip</span>
              <FastForward className="w-3.5 h-3.5" />
            </button>

            <div className="relative flex items-center justify-center mb-5">
              <div className="absolute w-36 h-36 rounded-full bg-[#22D3EE]/20 blur-2xl animate-pulse" />
              <svg viewBox="0 0 100 100" className="w-28 h-28 relative">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="#1E293B"
                  stroke="#22D3EE"
                  strokeWidth="3.5"
                />
                {/* Minute hand spinning fast */}
                <motion.line
                  x1="50"
                  y1="50"
                  x2="50"
                  y2="16"
                  stroke="#84CC16"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  style={{ originX: '50px', originY: '50px' }}
                  animate={{ rotate: 720 }}
                  transition={{ duration: 0.95, ease: 'linear' }}
                />
                {/* Hour hand */}
                <motion.line
                  x1="50"
                  y1="50"
                  x2="72"
                  y2="50"
                  stroke="#F59E0B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  style={{ originX: '50px', originY: '50px' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.95, ease: 'linear' }}
                />
                <circle cx="50" cy="50" r="4" fill="#F8FAFC" />
              </svg>
            </div>

            <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#22D3EE] drop-shadow-[0_0_16px_rgba(34,211,238,0.45)]">
              ⏩ 24 hours later...
            </p>
            <p className="text-xs font-bold text-[#94A3B8] mt-2">
              Fast-forwarding {buyer.name}&apos;s inbox at {buyer.company}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STEP 3 & 4: INBOX SUSPENSE -> REVEAL */}
      {step >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: step === 4 && (simResult.outcome === 'ignored' || simResult.outcome === 'angry') ? 0.85 : 1,
            y: 0,
            x: step >= 4 && !isWin ? [0, -5, 5, -3, 3, 0] : 0,
          }}
          transition={{ duration: 0.35 }}
          className="rounded-2xl bg-[#0F172A] border-2 border-[#334155] p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8] pb-2 border-b border-[#334155]">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>{buyer.name}&apos;s Inbox</span>
            </span>

            {step === 3 && (
              <span className="inline-flex items-center gap-1.5 text-[#F59E0B] animate-pulse">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                Waiting for {buyer.name.split(' ')[0]}...
              </span>
            )}
          </div>

          {/* 2 Distractor Emails */}
          <div className="rounded-xl bg-[#1E293B]/60 border border-[#334155]/70 px-3 py-2 flex items-center justify-between text-xs text-[#64748B]">
            <span className="truncate">
              <strong className="text-[#94A3B8]">GrowthBlast AI:</strong> URGENT 10x Synergy Quick Call!!
            </span>
            <span className="text-[10px] shrink-0 ml-2">Spam</span>
          </div>
          <div className="rounded-xl bg-[#1E293B]/60 border border-[#334155]/70 px-3 py-2 flex items-center justify-between text-xs text-[#64748B]">
            <span className="truncate">
              <strong className="text-[#94A3B8]">SaaS Weekly #142:</strong> 7 Churn Benchmarks for Q2
            </span>
            <span className="text-[10px] shrink-0 ml-2">9:02 AM</span>
          </div>

          {/* STEP 4 REVEAL */}
          {step >= 4 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-xl p-3.5 border-2 ${
                simResult.outcome === 'booked'
                  ? 'bg-[#84CC16]/15 border-[#84CC16]'
                  : simResult.outcome === 'replied'
                    ? 'bg-[#22D3EE]/10 border-[#22D3EE]'
                    : simResult.outcome === 'opened'
                      ? 'bg-[#F59E0B]/10 border-[#F59E0B]/60'
                      : 'bg-[#EF4444]/10 border-[#EF4444]/60'
              }`}
            >
              {simResult.outcome === 'booked' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#A3E635]">
                      MEETING BOOKED 🎉
                    </span>
                    <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#84CC16] text-[#0F172A]">
                      ${lesson.dealValue.toLocaleString()} Deal
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#F8FAFC] font-medium">
                    &ldquo;{typedReply}&rdquo;
                  </p>
                </div>
              )}

              {simResult.outcome === 'replied' && (
                <div>
                  <p className="text-xs font-extrabold text-[#22D3EE] mb-1">
                    New Reply from {buyer.name}:
                  </p>
                  <p className="text-xs sm:text-sm text-[#F8FAFC] font-medium">
                    &ldquo;{typedReply}&rdquo;
                  </p>
                </div>
              )}

              {simResult.outcome === 'opened' && (
                <div className="flex items-start gap-2.5">
                  <Eye className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-extrabold text-[#FBBF24]">Opened 2x, no reply</p>
                    <p className="text-xs text-[#CBD5E1] mt-0.5">{simResult.buyerReply}</p>
                  </div>
                </div>
              )}

              {(simResult.outcome === 'ignored' || simResult.outcome === 'angry') && (
                <motion.div
                  initial={{ x: 0 }}
                  animate={{ x: [0, 12, 0] }}
                  className="flex items-start gap-2.5"
                >
                  <Archive className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-extrabold text-[#EF4444]">
                      {simResult.outcome === 'angry'
                        ? `${buyer.name} rejected aggressively`
                        : 'Email slid to Archived'}
                    </p>
                    <p className="text-xs text-[#CBD5E1] mt-0.5">{simResult.buyerReply}</p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* STEP 5: SCORE BREAKDOWN (4 animated bars + good/bad flag chips) */}
      {step >= 5 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-well rounded-2xl p-4 space-y-3"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8]">
            Score Breakdown
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scoreMetrics.map((metric, idx) => {
              const active = barsRevealed > idx
              const pct = active ? metric.value * 10 : 0
              const barColor =
                metric.value >= 7 ? '#84CC16' : metric.value >= 5 ? '#F59E0B' : '#EF4444'

              return (
                <div key={metric.key}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-[#CBD5E1]">{metric.label}</span>
                    <span className="font-mono-num" style={{ color: barColor }}>
                      {active ? `${metric.value}/10` : '0/10'}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#131C2E] border border-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%`, backgroundColor: barColor }}
                      transition={{ duration: 0.35 }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Good / Bad Flag Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {simResult.flags.good.map((flag) => (
              <span
                key={flag}
                className="inline-flex items-center gap-1 text-[11px] font-bold rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 text-[#A3E635] px-2.5 py-0.5"
              >
                <CheckCircle2 className="w-3 h-3" />
                {flag}
              </span>
            ))}
            {simResult.flags.bad.map((flag) => (
              <span
                key={flag}
                className="inline-flex items-center gap-1 text-[11px] font-bold rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 text-rose-300 px-2.5 py-0.5"
              >
                <XCircle className="w-3 h-3" />
                {flag}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* STEP 6: REWARD + BUTTONS + REPLAY WITH IMPROVEMENTS */}
      {step >= 6 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="surface-well rounded-2xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono-num text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
                {rankInfo.title} • {totalPoints} Total XP
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono-num inline-flex items-center gap-1 text-lg font-extrabold text-[#FBBF24]">
                  <Sparkles className="w-5 h-5" />+{xpCounter} XP
                </span>
              </div>
            </div>

            {/* 1-3 Stars stamping one at a time */}
            <div className="flex items-center gap-1.5" aria-label={`${simResult.stars} stars`}>
              {[1, 2, 3].map((s) => {
                const stamped = s <= starsStamped
                return (
                  <motion.div
                    key={s}
                    animate={stamped ? { scale: [0.4, 1.3, 1] } : { scale: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        stamped ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#334155]'
                      }`}
                    />
                  </motion.div>
                )
              })}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#CBD5E1]">{simResult.coachTip}</p>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap()
                onRetry()
              }}
              className="btn-slate min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry for 3 stars</span>
            </button>

            {lesson.expertExample && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap()
                  setShowExpertDiff((v) => !v)
                }}
                className="btn-slate min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border-[#22D3EE]/50 text-[#22D3EE]"
              >
                <Wrench className="w-4 h-4" />
                <span>{showExpertDiff ? 'Hide Expert Version' : 'Replay with improvements'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playWin()
                setSavedVault(true)
                onSaveToVault()
              }}
              className="btn-amber min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {savedVault ? <Check className="w-4 h-4" /> : <BookmarkCheck className="w-4 h-4" />}
              <span>{savedVault ? 'Saved to Vault' : 'Save to Swipe Vault'}</span>
            </button>

            {hasNextMission && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap()
                  onNextMission()
                }}
                className="btn-lime min-h-[46px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next Mission</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Side-by-Side Expert Version Comparison ("Replay with improvements") */}
          <AnimatePresence>
            {showExpertDiff && lesson.expertExample && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden pt-2"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-white/10">
                  <div className="surface-card rounded-xl p-3.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                      Your Draft
                    </p>
                    <p className="text-xs font-bold text-[#F8FAFC] mb-1">
                      Subj: {userEmail.subject}
                    </p>
                    <p className="text-xs text-[#CBD5E1] leading-relaxed">{userEmail.body}</p>
                  </div>

                  <div className="rounded-xl bg-[#84CC16]/10 border border-[#84CC16]/50 p-3.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#A3E635] mb-1.5">
                      Expert Benchmark (95+ Score)
                    </p>
                    <p className="text-xs font-bold text-[#F8FAFC] mb-1">
                      Subj: {lesson.expertExample.subject}
                    </p>
                    <p className="text-xs text-[#F8FAFC] leading-relaxed">
                      {lesson.expertExample.body || lesson.expertExample.script}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-white/[0.03] border border-[#22D3EE]/30 p-3 text-xs space-y-1">
                  <p className="font-extrabold text-[#22D3EE]">Highlighted Improvements:</p>
                  {lesson.expertExample.improvements?.map((imp) => (
                    <p key={imp} className="text-[#CBD5E1]">
                      • {imp}
                    </p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DollarSign, Gauge, Heart, Lock, MessageCircleQuestion, Sparkles } from 'lucide-react'

const MOOD_CONFIG = {
  Skeptical: {
    emoji: '😐',
    label: 'Skeptical',
    classes: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/50',
  },
  Curious: {
    emoji: '🙂',
    label: 'Curious',
    classes: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/50',
  },
  Annoyed: {
    emoji: '😠',
    label: 'Annoyed',
    classes: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/50',
  },
  Excited: {
    emoji: '🤩',
    label: 'Excited',
    classes: 'bg-[#84CC16]/20 text-[#A3E635] border-[#84CC16]/60',
  },
  Ghosting: {
    emoji: '👻',
    label: 'Ghosting',
    classes: 'bg-slate-600/30 text-slate-300 border-slate-500/60',
  },
}

function useSmoothCount(target, durationMs = 550) {
  const [display, setDisplay] = useState(target)
  const prevRef = useRef(target)

  useEffect(() => {
    const startVal = prevRef.current
    const diff = target - startVal
    if (diff === 0) return

    let rafId = null
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      const nextVal = Math.round(startVal + diff * eased)
      setDisplay(nextVal)

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        prevRef.current = target
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      prevRef.current = target
    }
  }, [target, durationMs])

  return display
}

export default function BuyerCard({
  buyer,
  mood = 'Skeptical',
  interest = 45,
  interestDelta = null,
  dealValue = 4800,
  coachWhisper = '',
  whisperUnlocked = false,
  canUnlockWithXp = false,
  canUnlockWithHeart = false,
  onUnlockWhisperWithXp,
  onUnlockWhisperWithHeart,
  isSuspense = false,
  avatarPopKey = 'init',
  compactMode = false,
}) {
  const [avatarFailed, setAvatarFailed] = useState(false)
  const animatedInterest = useSmoothCount(interest, 600)

  const moodMeta = MOOD_CONFIG[mood] || MOOD_CONFIG.Skeptical
  // Color shifts: red (<30) -> amber (30-60) -> lime (>60)
  const meterColor =
    interest < 30 ? '#EF4444' : interest <= 60 ? '#F59E0B' : '#84CC16'

  const avatarUrl = `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(
    buyer.id,
  )}&backgroundColor=0b1220`

  const haloGlow =
    mood === 'Excited'
      ? 'rgba(132, 204, 22, 0.28)'
      : mood === 'Curious'
        ? 'rgba(34, 211, 238, 0.25)'
        : mood === 'Annoyed'
          ? 'rgba(239, 68, 68, 0.28)'
          : mood === 'Ghosting'
            ? 'rgba(148, 163, 184, 0.16)'
            : 'rgba(245, 158, 11, 0.22)'

  return (
    <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4 relative overflow-hidden">
      {/* Ambient Mood Rim Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-10 w-44 h-44 rounded-full blur-3xl transition-colors duration-700"
        style={{ backgroundColor: haloGlow }}
      />

      {/* Clear Practice Opponent Label */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#22D3EE]">
          Simulated Practice Buyer
        </span>
        <span className="text-[10px] font-bold text-[#64748B]">AI Scenario Target</span>
      </div>

      {/* Header: Illustrated DiceBear Avatar + Name / Role / Company + Deal Value */}
      <div className="flex items-start gap-3.5 relative">
        <motion.div
          key={avatarPopKey}
          initial={{ scale: 0.5, rotate: -8, opacity: 0 }}
          animate={
            isSuspense
              ? { scale: [1, 1.06, 1], rotate: 0, opacity: 1 }
              : mood === 'Annoyed' || mood === 'Ghosting'
                ? { scale: 1, x: [0, -3, 3, 0], opacity: 1 }
                : { scale: 1, rotate: 0, opacity: 1 }
          }
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className="relative shrink-0"
        >
          <div
            className="w-16 h-16 rounded-2xl border-2 bg-[#0F172A] overflow-hidden flex items-center justify-center shadow-md"
            style={{ borderColor: meterColor }}
          >
            {!avatarFailed ? (
              <img
                src={avatarUrl}
                alt={`${buyer.name} avatar`}
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span
                className="font-extrabold text-lg"
                style={{ color: buyer.accentColor || '#22D3EE' }}
              >
                {buyer.initials}
              </span>
            )}
          </div>
          <span
            className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#1E293B]"
            style={{ backgroundColor: meterColor }}
            aria-hidden="true"
          />
        </motion.div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#F8FAFC] truncate">{buyer.name}</h3>
            <motion.span
              key={moodMeta.label}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${moodMeta.classes}`}
            >
              <span aria-hidden="true">{moodMeta.emoji}</span>
              <span>{moodMeta.label}</span>
            </motion.span>
          </div>

          <p className="text-xs text-[#94A3B8] mt-0.5">
            {buyer.role} • {buyer.company}
          </p>

          <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1 text-xs font-extrabold text-[#A3E635] font-mono-num">
            <DollarSign className="w-3.5 h-3.5" />
            <span>${dealValue.toLocaleString()} deal</span>
          </div>
        </div>
      </div>

      {/* BUYER INTEREST METER (0-100): smooth animated bar + counting number */}
      <div className="surface-well rounded-xl p-3.5 relative">
        <div className="flex items-center justify-between text-xs font-extrabold mb-2">
          <span className="text-[#94A3B8] uppercase tracking-wider flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>Buyer Interest</span>
          </span>

          <div className="flex items-center gap-2 relative">
            <AnimatePresence>
              {interestDelta !== null && interestDelta !== 0 && (
                <motion.span
                  key={`${interest}-${interestDelta}`}
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: -2, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                  className={`font-mono-num text-xs font-extrabold px-1.5 py-0.5 rounded-md border ${
                    interestDelta > 0
                      ? 'text-[#A3E635] bg-[#84CC16]/15 border-[#84CC16]/40'
                      : 'text-rose-300 bg-[#EF4444]/15 border-[#EF4444]/40'
                  }`}
                >
                  {interestDelta > 0 ? `+${interestDelta}%` : `${interestDelta}%`}
                </motion.span>
              )}
            </AnimatePresence>
            <span className="font-mono-num text-sm font-extrabold" style={{ color: meterColor }}>
              {animatedInterest}%
            </span>
          </div>
        </div>

        <div
          className={`h-3.5 w-full rounded-full bg-[#131C2E] border overflow-hidden p-0.5 transition-shadow ${
            interest > 80
              ? 'border-[#84CC16]/80 shadow-[0_0_16px_rgba(132,204,22,0.45)] animate-pulse'
              : 'border-white/10'
          }`}
        >
          <motion.div
            className="h-full rounded-full"
            initial={false}
            animate={{ width: `${Math.max(4, interest)}%`, backgroundColor: meterColor }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="flex justify-between text-[10px] font-bold text-[#64748B] mt-1.5">
          <span>&lt;30 Lost</span>
          <span>30–60 Guarded</span>
          <span>&gt;60 Hot</span>
        </div>
      </div>

      {/* 3 Buyer Traits Chips */}
      {buyer.traits && buyer.traits.length > 0 && (
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#94A3B8] mb-2">
            Buyer Traits
          </p>
          <div className="flex flex-wrap gap-1.5">
            {buyer.traits.slice(0, 3).map((trait) => (
              <span
                key={trait}
                className="text-[11px] font-bold rounded-full bg-white/[0.04] border border-white/10 px-2.5 py-1 text-[#CBD5E1]"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Coach Whisper Bubble (unlockable via XP or Hearts) */}
      {!compactMode && coachWhisper && (
        <div className="surface-well rounded-2xl border-[#22D3EE]/35 p-3.5 relative">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#22D3EE] mb-1.5">
            <MessageCircleQuestion className="w-3.5 h-3.5" />
            <span>Coach Whisper</span>
          </div>

          {whisperUnlocked ? (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-[#F8FAFC] leading-relaxed font-medium"
            >
              &ldquo;{coachWhisper}&rdquo;
            </motion.p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-[#94A3B8] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <span>Need a 1-line tactical hint?</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!canUnlockWithXp}
                  onClick={onUnlockWhisperWithXp}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/50 hover:bg-[#F59E0B]/25 disabled:opacity-40 text-[11px] font-extrabold text-[#FBBF24] inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Unlock (-15 XP)</span>
                </button>
                <button
                  type="button"
                  disabled={!canUnlockWithHeart}
                  onClick={onUnlockWhisperWithHeart}
                  className="px-2.5 py-1.5 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/50 hover:bg-[#EF4444]/25 disabled:opacity-40 text-[11px] font-extrabold text-rose-300 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Heart className="w-3 h-3 fill-current" />
                  <span>Unlock (-1 ❤️)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

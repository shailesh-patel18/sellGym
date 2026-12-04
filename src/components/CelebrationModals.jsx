import { useState } from 'react'
import { motion } from 'framer-motion'
import { Award, Check, Copy, Share2, Sparkles, Star, Trophy } from 'lucide-react'

export function ChapterCompleteModal({ chapter, totalStars, xpBonus, onContinue }) {
  if (!chapter) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/85 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md rounded-3xl bg-[#1E293B] border-2 border-[#F59E0B] p-7 text-center shadow-[0_0_50px_rgba(245,158,11,0.3)] space-y-4"
      >
        <motion.div
          animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] }}
          transition={{ duration: 0.8 }}
          className="w-16 h-16 rounded-2xl bg-[#F59E0B]/20 border border-[#F59E0B] flex items-center justify-center mx-auto"
        >
          <Trophy className="w-9 h-9 text-[#F59E0B]" />
        </motion.div>

        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FBBF24]">
            Zone Cleared!
          </span>
          <h2 className="text-2xl font-extrabold text-[#F8FAFC] mt-1">{chapter.title}</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Badge Earned: <strong className="text-[#A3E635]">{chapter.badgeName}</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3">
            <p className="text-[10px] font-bold uppercase text-[#94A3B8]">Zone Stars</p>
            <p className="text-lg font-extrabold text-[#FBBF24] flex items-center justify-center gap-1 mt-0.5">
              <Star className="w-4 h-4 fill-[#F59E0B]" />
              {totalStars}
            </p>
          </div>
          <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3">
            <p className="text-[10px] font-bold uppercase text-[#94A3B8]">Zone Bonus</p>
            <p className="text-lg font-extrabold text-[#A3E635] flex items-center justify-center gap-1 mt-0.5">
              <Sparkles className="w-4 h-4" />+{xpBonus} XP
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="btn-lime w-full min-h-[50px] rounded-2xl font-extrabold text-sm cursor-pointer"
        >
          Continue Campaign →
        </button>
      </motion.div>
    </div>
  )
}

export function LevelUpModal({ level, rankTitle, onContinue }) {
  const [copied, setCopied] = useState(false)
  if (!level) return null

  const shareText = `I just reached Level ${level.number}: ${level.title} (${level.belt} • ${rankTitle}) on SellGym — the Flight Simulator for Sales & Marketing! 🚀`

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
    } catch {
      // Ignore fallback
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/95 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg rounded-3xl bg-[#1E293B] border-2 border-[#84CC16] p-7 text-center shadow-[0_0_70px_rgba(132,204,22,0.35)] space-y-5"
      >
        <motion.div
          animate={{ scale: [0.8, 1.15, 1] }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full bg-[#84CC16]/20 border border-[#84CC16] px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#A3E635]"
        >
          <Award className="w-4 h-4" />
          <span>LEVEL UP UNLOCKED</span>
        </motion.div>

        <div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
            Level {level.number} Complete!
          </h2>
          <p className="text-base font-bold text-[#22D3EE] mt-1">
            New Belt Unlocked: {level.belt} • Rank: {rankTitle}
          </p>
          {level.number === 10 && (
            <p className="text-xs sm:text-sm text-[#CBD5E1] mt-2">
              You conquered all 10 campaign levels! Share quick feedback &amp; help shape Level 11+.
            </p>
          )}
        </div>

        {/* Share Card */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-4 text-left space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#FBBF24]">
            <span>Shareable Milestone Card</span>
            <Share2 className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm text-[#F8FAFC] font-semibold">&ldquo;{shareText}&rdquo;</p>
          <button
            type="button"
            onClick={handleCopyShare}
            className="btn-amber w-full min-h-[44px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Milestone!' : 'Copy Share Card'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="btn-lime w-full min-h-[52px] rounded-2xl font-extrabold text-base cursor-pointer"
        >
          {level.number === 10 ? 'Continue to Level 11 Early Access →' : 'Enter Next Level →'}
        </button>
      </motion.div>
    </div>
  )
}

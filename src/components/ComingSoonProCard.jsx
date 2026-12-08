import { useEffect, useState } from 'react'
import { Bot, Check, Crown, Sparkles } from 'lucide-react'
import { analytics } from '../engine/analytics'
import { soundEngine } from '../engine/soundEngine'

export default function ComingSoonProCard({ initialInterested = false, onMarkInterested }) {
  const [interested, setInterested] = useState(Boolean(initialInterested))

  useEffect(() => {
    setInterested(Boolean(initialInterested))
  }, [initialInterested])

  const handleInterest = () => {
    if (interested) return
    soundEngine.playWin()
    setInterested(true)
    analytics.track('pro_waitlist_interest', { source: 'coming_soon_card' })
    onMarkInterested?.()
  }

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] border-2 border-dashed border-[#22D3EE]/50 p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#22D3EE] bg-[#22D3EE]/10 border border-[#22D3EE]/30 rounded-full px-2.5 py-1">
          <Bot className="w-3.5 h-3.5" />
          <span>Coming Soon</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FBBF24]">
          <Crown className="w-3.5 h-3.5" />
          No Payment Today
        </span>
      </div>

      <div>
        <h3 className="text-base font-extrabold text-[#F8FAFC]">
          Coming soon: AI Buyers &amp; Pro Levels
        </h3>
        <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
          Unscripted Claude-powered AI buyers that reply to anything you type, unlimited hearts, and
          the 50-template Pro Vault.
        </p>
      </div>

      <button
        type="button"
        onClick={handleInterest}
        className={`w-full min-h-[44px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
          interested
            ? 'bg-[#84CC16]/20 border border-[#84CC16] text-[#A3E635]'
            : 'btn-slate border-[#22D3EE]/50 text-[#22D3EE]'
        }`}
      >
        {interested ? (
          <>
            <Check className="w-4 h-4" />
            <span>Interest Recorded — We&apos;ll Notify You!</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Notify Me When AI Buyers Launch</span>
          </>
        )}
      </button>
    </div>
  )
}

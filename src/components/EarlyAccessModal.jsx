import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import {
  CheckCircle2,
  Crown,
  DollarSign,
  MessageSquarePlus,
  Send,
  Sparkles,
  Star,
  X,
} from 'lucide-react'
import { apiClient } from '../engine/apiClient'
import { analytics } from '../engine/analytics'
import { prefersReducedMotion, soundEngine } from '../engine/soundEngine'

const ENJOYMENT_OPTIONS = [
  { value: 1, label: 'Not for me', emoji: '😕' },
  { value: 2, label: 'Okay', emoji: '🙂' },
  { value: 3, label: 'Good', emoji: '😊' },
  { value: 4, label: 'Really fun', emoji: '🔥' },
  { value: 5, label: 'Loved it!', emoji: '🚀' },
]

const CONTINUE_OPTIONS = [
  { value: 'yes', label: 'Yes — Keep building Level 11+!' },
  { value: 'maybe', label: 'Maybe — With improvements' },
  { value: 'no', label: 'No — 10 levels is enough' },
]

const PRICING_OPTIONS = [
  { value: 'yes_onetime', label: 'Yes — $5 one-time unlock' },
  { value: 'yes_monthly', label: 'Yes — $5/month for new levels & AI' },
  { value: 'maybe', label: 'Maybe — Depends on new features' },
  { value: 'no', label: 'No — Keep it free only' },
]

export default function EarlyAccessModal({
  isOpen,
  onClose,
  record,
  level10Completed = false,
  onSubmitted,
}) {
  const existing = record?.earlyAccessFeedback || null

  const [enjoymentRating, setEnjoymentRating] = useState(existing?.enjoymentRating || 5)
  const [shouldContinue, setShouldContinue] = useState(existing?.shouldContinue || 'yes')
  const [willingToPay5, setWillingToPay5] = useState(existing?.willingToPay5 || 'yes_onetime')
  const [feedback, setFeedback] = useState(existing?.feedback || '')
  const [contactEmail, setContactEmail] = useState(
    existing?.contactEmail || record?.profile?.email || '',
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setSubmitted(false)
    setError('')
    setEnjoymentRating(existing?.enjoymentRating || 5)
    setShouldContinue(existing?.shouldContinue || 'yes')
    setWillingToPay5(existing?.willingToPay5 || 'yes_onetime')
    setFeedback(existing?.feedback || '')
    setContactEmail(existing?.contactEmail || record?.profile?.email || '')
  }, [isOpen, existing, record?.profile?.email])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')
    setSubmitting(true)

    try {
      const payload = {
        enjoymentRating,
        shouldContinue,
        willingToPay5,
        feedback: feedback.trim(),
        contactEmail: contactEmail.trim(),
        level10Completed,
      }
      const res = await apiClient.submitEarlyAccess(payload)
      analytics.track('early_access_feedback_submitted', payload)
      soundEngine.playFanfare()
      if (!prefersReducedMotion() && enjoymentRating >= 4) {
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#84CC16', '#F59E0B', '#22D3EE'],
        })
      }
      if (res?.user) {
        onSubmitted?.(res.user)
      }
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Could not save your feedback right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="early-access-title"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-xl rounded-3xl bg-[#1E293B] border-2 border-[#22D3EE] p-6 sm:p-7 shadow-[0_0_60px_rgba(34,211,238,0.25)] my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Early Access Form"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-[#0F172A] border border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 rounded-2xl bg-[#84CC16]/20 border border-[#84CC16] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-[#84CC16]" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#22D3EE]">
                Level 11 Early Access Confirmed
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] mt-1">
                Thanks for Your Feedback!
              </h2>
              <p className="text-sm text-[#CBD5E1] mt-2 leading-relaxed">
                Your vote is recorded. This directly helps us decide how to expand Level 11+ and
                pricing—you&apos;re first in line when Level 11 drops!
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-lime w-full min-h-[48px] rounded-2xl font-extrabold text-sm cursor-pointer"
            >
              Back to Sales World →
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#22D3EE]">
                <Crown className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>
                  {level10Completed
                    ? 'Level 10 Complete • Level 11 Starting'
                    : 'Level 10 Ending • Level 11 Early Access'}
                </span>
              </div>
              <h2
                id="early-access-title"
                className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC] mt-2"
              >
                Enjoyed SellGym? Shape Level 11+
              </h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                Want more levels? Tell us if you enjoyed the game, whether we should continue
                building it, and if a $5 pass feels fair.
              </p>
              {existing && (
                <p className="text-[11px] font-bold text-[#A3E635] mt-1.5">
                  ✓ You already submitted feedback—feel free to update it anytime below.
                </p>
              )}
            </div>

            {/* 1. Enjoyment Rating */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F8FAFC]">
                <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                <span>1. How much did you enjoy the game?</span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {ENJOYMENT_OPTIONS.map((opt) => {
                  const selected = enjoymentRating === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        soundEngine.playTap()
                        setEnjoymentRating(opt.value)
                      }}
                      className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-all ${
                        selected
                          ? 'bg-[#84CC16]/15 border-[#84CC16] text-[#F8FAFC]'
                          : 'bg-[#0F172A] border-[#334155] text-[#94A3B8] hover:border-[#475569]'
                      }`}
                    >
                      <span className="block text-lg leading-none">{opt.emoji}</span>
                      <span className="block text-[10px] font-extrabold mt-1 leading-tight">
                        {opt.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 2. Continue building? */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F8FAFC]">
                <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
                <span>2. Should we continue building Level 11+?</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {CONTINUE_OPTIONS.map((opt) => {
                  const selected = shouldContinue === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        soundEngine.playTap()
                        setShouldContinue(opt.value)
                      }}
                      className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold cursor-pointer transition-all ${
                        selected
                          ? 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                          : 'bg-[#0F172A] border-[#334155] text-[#CBD5E1] hover:border-[#475569]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 3. $5 fee question */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F8FAFC]">
                <DollarSign className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>3. Would you pay a $5 fee for Level 11+ Early Access?</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRICING_OPTIONS.map((opt) => {
                  const selected = willingToPay5 === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        soundEngine.playTap()
                        setWillingToPay5(opt.value)
                      }}
                      className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold cursor-pointer transition-all ${
                        selected
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#FBBF24]'
                          : 'bg-[#0F172A] border-[#334155] text-[#CBD5E1] hover:border-[#475569]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 4. Feedback */}
            <div className="space-y-1.5">
              <label
                htmlFor="early-access-feedback"
                className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F8FAFC]"
              >
                <MessageSquarePlus className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>4. Any feedback or ideas for Level 11?</span>
              </label>
              <textarea
                id="early-access-feedback"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What did you enjoy? What felt missing? Would you want AI buyers or new industries in Level 11?"
                className="w-full p-3 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#22D3EE] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] placeholder-[#64748B]"
              />
            </div>

            {/* 5. Contact Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="early-access-email"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#94A3B8]"
              >
                Email for Level 11 Early Access Invite
              </label>
              <input
                id="early-access-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#22D3EE] focus:outline-none text-xs sm:text-sm text-[#F8FAFC]"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/40 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-lime w-full min-h-[50px] rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Feedback & Join Level 11 Early Access'}</span>
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}

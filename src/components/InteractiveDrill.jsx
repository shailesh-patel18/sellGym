import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowRight, CheckCircle2, Radio, RotateCcw, Sparkles, Star, XCircle } from 'lucide-react'
import { MINI_SIM_DATA } from '../data/landingData'
import { getBuyerById } from '../engine/AIProvider'
import { soundEngine } from '../engine/soundEngine'
import BuyerCard from './BuyerCard'

export default function InteractiveDrill({ onEarnPoints, onEnterWithPoints }) {
  const buyer = getBuyerById('buyer-alex')
  const [selectedId, setSelectedId] = useState(null)
  const [isSuspense, setIsSuspense] = useState(false)
  const [revealedOption, setRevealedOption] = useState(null)

  const interest = revealedOption ? revealedOption.nextMomentum : MINI_SIM_DATA.initialMomentum
  const delta = revealedOption ? revealedOption.nextMomentum - MINI_SIM_DATA.initialMomentum : null
  const mood = revealedOption
    ? revealedOption.isCorrect
      ? 'Excited'
      : revealedOption.id === 'A'
        ? 'Ghosting'
        : 'Annoyed'
    : 'Skeptical'
  const points = revealedOption?.isCorrect ? MINI_SIM_DATA.xpReward : 0

  const handleSelect = (option) => {
    if (isSuspense) return
    soundEngine.playTap()
    setSelectedId(option.id)
    setRevealedOption(null)
    setIsSuspense(true)
    soundEngine.playSuspense()

    setTimeout(() => {
      setIsSuspense(false)
      setRevealedOption(option)
      if (option.isCorrect) {
        soundEngine.playFanfare()
        onEarnPoints(MINI_SIM_DATA.xpReward)
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.7 },
          colors: ['#84CC16', '#F59E0B', '#22D3EE'],
        })
      } else {
        soundEngine.playLoss()
      }
    }, 1150)
  }

  const handleReset = () => {
    soundEngine.playTap()
    setSelectedId(null)
    setRevealedOption(null)
  }

  return (
    <section id="play-sim" className="py-14 sm:py-20 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#22D3EE] mb-3">
            <Radio className="w-3.5 h-3.5" />
            <span>Live Flight Simulator • No Login Required</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            Play 1 Round Right Now
          </h2>
        </div>

        {/* Tactical Simulator Frame */}
        <motion.div
          animate={
            revealedOption && !revealedOption.isCorrect
              ? { x: [0, -6, 6, -4, 4, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.4 }}
          className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-5 sm:p-8 shadow-[0_20px_50px_-15px_rgba(2,6,23,0.85)]"
        >
          <BuyerCard
            buyer={buyer}
            mood={mood}
            interest={interest}
            interestDelta={delta}
            dealValue={12000}
            isSuspense={isSuspense}
            compactMode
          />

          {/* Incoming Buyer Line */}
          <div className="mt-5 rounded-2xl bg-[#0F172A] border border-[#334155] p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#22D3EE] mb-1">
                Sample Prospect Reply • {buyer.name}
              </p>
              <p className="text-base sm:text-lg font-bold text-[#F8FAFC] leading-snug">
                {MINI_SIM_DATA.prompt}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3 py-1 text-xs font-extrabold text-[#FBBF24] shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
              {points} XP
            </span>
          </div>

          {/* Choice Buttons */}
          <div className="mt-5 space-y-3" role="group" aria-label="Simulator reply options">
            {MINI_SIM_DATA.options.map((option) => {
              const isSelected = selectedId === option.id
              const isRevealedThis = revealedOption?.id === option.id
              let cardClasses =
                'bg-[#0F172A] border-[#334155] hover:border-[#22D3EE]/70 text-[#F8FAFC]'

              if (isRevealedThis && option.isCorrect) {
                cardClasses =
                  'bg-[#84CC16]/15 border-[#84CC16] text-[#F8FAFC] shadow-[0_0_24px_rgba(132,204,22,0.25)]'
              } else if (isRevealedThis && !option.isCorrect) {
                cardClasses = 'bg-[#EF4444]/10 border-[#EF4444] text-[#F8FAFC]'
              } else if (isSelected && isSuspense) {
                cardClasses = 'bg-[#22D3EE]/10 border-[#22D3EE] text-[#F8FAFC]'
              }

              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  disabled={isSuspense}
                  onClick={() => handleSelect(option)}
                  className={`w-full min-h-[56px] text-left rounded-2xl border-2 border-b-4 p-4 transition-colors cursor-pointer flex items-start gap-3.5 disabled:opacity-80 ${cardClasses}`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5 ${
                      isRevealedThis && option.isCorrect
                        ? 'bg-[#84CC16] text-[#0F172A]'
                        : isRevealedThis && !option.isCorrect
                          ? 'bg-[#EF4444] text-white'
                          : 'bg-[#1E293B] border border-[#334155] text-[#CBD5E1]'
                    }`}
                  >
                    {option.id}
                  </span>
                  <div className="flex-1">
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8] mb-0.5">
                      {option.moveType}
                    </span>
                    <span className="text-sm sm:text-base font-semibold leading-snug">
                      {option.text}
                    </span>
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* SUSPENSE THEN REVEAL */}
          <AnimatePresence mode="wait">
            {isSuspense && (
              <motion.div
                key="suspense"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-6 rounded-2xl bg-[#0F172A] border-2 border-[#22D3EE]/60 p-5 flex items-center gap-3.5"
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#22D3EE] animate-ping shrink-0" />
                <div>
                  <p className="text-sm font-extrabold text-[#22D3EE]">
                    {buyer.name} is reading your reply...
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    Analyzing tone, diagnostic framing, and deal leverage...
                  </p>
                </div>
              </motion.div>
            )}

            {!isSuspense && revealedOption && (
              <motion.div
                key={`reveal-${revealedOption.id}`}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`mt-6 rounded-2xl p-5 border-2 ${
                  revealedOption.isCorrect
                    ? 'bg-[#84CC16]/10 border-[#84CC16]/80'
                    : 'bg-[#EF4444]/10 border-[#EF4444]/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  {revealedOption.isCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-[#84CC16] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#EF4444] shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        className={`text-base sm:text-lg font-extrabold ${
                          revealedOption.isCorrect ? 'text-[#A3E635]' : 'text-rose-300'
                        }`}
                      >
                        {revealedOption.feedbackTitle}
                      </h3>
                      {revealedOption.isCorrect && (
                        <div className="flex items-center gap-1" aria-label="3 stars earned">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]"
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <p className="mt-1.5 text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                      {revealedOption.feedbackBody}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {revealedOption.isCorrect ? (
                        <button
                          type="button"
                          onClick={onEnterWithPoints}
                          className="btn-lime min-h-[48px] px-5 rounded-xl font-extrabold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span>Save +50 XP &amp; Enter Sales World</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.75]" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="btn-slate min-h-[48px] px-5 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Reset &amp; Try Another Move</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Progress Indicator showing larger 90-lesson world */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-2 text-xs font-bold text-[#94A3B8]">
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#84CC16]" />
            <span>Preview: Lesson 1 of 90 • Level 1 Foundations</span>
          </span>
          <span className="text-[#22D3EE]">89 more Inbox, Call, Ad &amp; Boss missions inside →</span>
        </div>
      </div>
    </section>
  )
}

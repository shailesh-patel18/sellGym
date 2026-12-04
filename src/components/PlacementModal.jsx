import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { CheckCircle2, Clock, Trophy, X, Zap } from 'lucide-react'
import { soundEngine } from '../engine/soundEngine'

const PLACEMENT_QUESTIONS = [
  {
    q: 'A SaaS founder replies to your cold email: "Just send me a pricing PDF." What is the highest-leverage reply?',
    options: [
      'Attach your 12-page brochure and ask them to review.',
      'Ask an either/or diagnostic question so you send the right tier.',
      'Refuse to share pricing until they book a 30-min call.',
    ],
    correctIdx: 1,
  },
  {
    q: 'A VP says: "Your competitor quoted 30% less." What protects margin and trust?',
    options: [
      'Match the 30% discount immediately if they sign Friday.',
      'Explain how your competitor is terrible and unreliable.',
      'Validate the comparison, contrast what is missing (live practice), and offer a small proof pilot.',
    ],
    correctIdx: 2,
  },
  {
    q: 'Your champion says the CFO wants to delay rollout until next quarter. Best move?',
    options: [
      'Ask what CFO metric matters most and co-author a 3-bullet ROI memo together.',
      'Find the CFO’s email and pitch them directly without telling your champion.',
      'Send a generic PDF deck and wait 2 weeks.',
    ],
    correctIdx: 0,
  },
  {
    q: 'Which $1,000 ad funnel combination produces the lowest Cost Per Qualified Lead?',
    options: [
      'Broad startup audience + generic potential headline + 45-min demo CTA.',
      'Specific B2B role + vivid pain-moment hook + 3-min interactive try-now CTA.',
      'Retargeting 90% of budget to cold traffic with a webinar form.',
    ],
    correctIdx: 1,
  },
]

export default function PlacementModal({ isOpen, onClose, onPassPlacement }) {
  const [idx, setIdx] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setIdx(0)
      setCorrectCount(0)
      setSecondsLeft(60)
      setFinished(false)
      return
    }
    if (finished) return

    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFinished(true)
          return 0
        }
        return s - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isOpen, finished])

  if (!isOpen) return null

  const current = PLACEMENT_QUESTIONS[idx]
  const unlockedLevel = correctCount === 4 ? 4 : correctCount >= 3 ? 3 : 1

  const handleAnswer = (optIdx) => {
    soundEngine.playTap()
    const isRight = optIdx === current.correctIdx
    const nextCorrect = isRight ? correctCount + 1 : correctCount
    setCorrectCount(nextCorrect)

    if (idx + 1 >= PLACEMENT_QUESTIONS.length) {
      setFinished(true)
      if (nextCorrect >= 3) {
        soundEngine.playFanfare()
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#84CC16', '#F59E0B', '#22D3EE'],
        })
      }
    } else {
      setIdx(idx + 1)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 shadow-2xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close placement test"
          className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-[#0F172A] border border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!finished ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between pr-10">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
                <Zap className="w-4 h-4 fill-[#F59E0B]" />
                60s Skip-Ahead Placement Test
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] border border-[#334155] px-2.5 py-1 text-xs font-extrabold text-[#22D3EE]">
                <Clock className="w-3.5 h-3.5" />
                {secondsLeft}s
              </span>
            </div>

            <div className="h-2 rounded-full bg-[#0F172A] overflow-hidden">
              <div
                className="h-full bg-[#84CC16] transition-all"
                style={{ width: `${((idx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <p className="text-xs font-bold text-[#94A3B8]">
              Scenario {idx + 1} of {PLACEMENT_QUESTIONS.length}
            </p>
            <h2 className="text-base sm:text-lg font-extrabold text-[#F8FAFC] leading-snug">
              {current.q}
            </h2>

            <div className="space-y-2.5">
              {current.options.map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(i)}
                  className="w-full text-left rounded-2xl bg-[#0F172A] border-2 border-[#334155] border-b-4 hover:border-[#22D3EE] p-3.5 text-xs sm:text-sm font-semibold text-[#F8FAFC] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-4 space-y-4">
            <Trophy className="w-12 h-12 text-[#F59E0B] mx-auto" />
            <h2 className="text-2xl font-extrabold text-[#F8FAFC]">
              Scored {correctCount} / {PLACEMENT_QUESTIONS.length}
            </h2>

            {unlockedLevel >= 3 ? (
              <>
                <p className="text-sm text-[#A3E635] font-bold">
                  <CheckCircle2 className="w-4 h-4 inline mr-1" />
                  Unlocked straight to Level {unlockedLevel}! (+{unlockedLevel * 100} XP)
                </p>
                <button
                  type="button"
                  onClick={() => onPassPlacement(unlockedLevel)}
                  className="btn-lime min-h-[48px] px-6 rounded-xl text-sm font-extrabold cursor-pointer"
                >
                  Jump to Level {unlockedLevel} Now →
                </button>
              </>
            ) : (
              <>
                <p className="text-sm text-[#94A3B8]">
                  Score 3/4 or higher to skip ahead. Start at Level 1 to sharpen fundamentals!
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-slate min-h-[48px] px-6 rounded-xl text-sm font-extrabold cursor-pointer"
                >
                  Return to Level 1
                </button>
              </>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}

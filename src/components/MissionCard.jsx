import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Clock, DollarSign, Sparkles, Star, Target } from 'lucide-react'

export default function MissionCard({ lesson, buyer, isFirstAttempt = true }) {
  const [expanded, setExpanded] = useState(isFirstAttempt)

  useEffect(() => {
    setExpanded(isFirstAttempt)
  }, [lesson.id, isFirstAttempt])

  return (
    <motion.div
      key={lesson.id}
      initial={{ x: 24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="rounded-2xl bg-[#0F172A] border-2 border-[#334155] p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/40 flex items-center justify-center shrink-0 mt-0.5">
            <Target className="w-4 h-4 text-[#22D3EE]" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#22D3EE]">
              Mission Goal • {lesson.title}
            </p>
            <p className="text-sm font-bold text-[#F8FAFC] mt-0.5 line-clamp-2">
              {lesson.goal}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-[#334155]/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#1E293B] border border-[#334155] px-2.5 py-1 text-[11px] font-extrabold text-[#A3E635]">
            <DollarSign className="w-3 h-3" />
            <span>${lesson.dealValue.toLocaleString()} Stakes</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#1E293B] border border-[#334155] px-2.5 py-1 text-[11px] font-bold text-[#CBD5E1]">
            <Clock className="w-3 h-3 text-[#22D3EE]" />
            <span>{lesson.durationMin || 3} min</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-2.5 py-1 text-[11px] font-extrabold text-[#FBBF24]">
            <Sparkles className="w-3 h-3" />
            <span>+{lesson.xp} XP</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-2.5 py-1 text-[11px] font-extrabold text-[#FBBF24]">
            <Star className="w-3 h-3 fill-[#F59E0B]" />
            <span>1–3 ★</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#22D3EE] hover:text-cyan-300 cursor-pointer"
        >
          <span>{expanded ? 'Hide details' : 'Show details'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-xl bg-[#1E293B] border border-[#334155] p-3 text-xs text-[#CBD5E1] space-y-1.5">
              <p className="font-semibold text-[#F8FAFC]">{lesson.context}</p>
              {lesson.coachTips?.map((tip) => (
                <p key={tip} className="text-[#94A3B8]">
                  • {tip}
                </p>
              ))}
              {buyer?.traits && (
                <p className="text-[#22D3EE] font-semibold pt-0.5">
                  Buyer Persona: {buyer.personality} ({buyer.traits.join(' • ')})
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

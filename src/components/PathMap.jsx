import { motion } from 'framer-motion'
import {
  Check,
  ChevronDown,
  Lock,
  Mail,
  MessageSquare,
  PhoneCall,
  Star,
  Swords,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { GAME_DATA } from '../engine/SimulationEngine'
import { getChapterLessons, getLessonNodeState } from '../engine/userDatabase'
import ComingSoonProCard from './ComingSoonProCard'
import PremiumGate from './PremiumGate'

const TYPE_ICONS = {
  email: Mail,
  chat: MessageSquare,
  call: PhoneCall,
  ads: TrendingUp,
  boss: Swords,
  pick: Zap,
}

const TYPE_EMOJI = {
  email: '✉️',
  chat: '💬',
  call: '📞',
  ads: '📈',
  boss: '⚔️',
  pick: '🎯',
}

// Sinusoidal winding offsets so nodes weave down like Duolingo
const WINDING_OFFSETS = ['translate-x-0', '-translate-x-10 sm:-translate-x-14', 'translate-x-0', 'translate-x-10 sm:translate-x-14']

export default function PathMap({
  record,
  activeLessonId,
  onSelectLesson,
  onOpenPlacementTest,
  compact = false,
}) {
  // Determine the single "current" lesson = first available uncompleted lesson
  let firstAvailableId = null
  for (const ch of GAME_DATA.chapters) {
    const chLessons = getChapterLessons(ch.id)
    for (const l of chLessons) {
      const st = getLessonNodeState(l, record)
      if (st.status === 'available' && !firstAvailableId) {
        firstAvailableId = l.id
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Placement Test Banner */}
      <div className="rounded-2xl bg-[#1E293B] border border-[#F59E0B]/40 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#FBBF24]">
          <Zap className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B] shrink-0" />
          <span>Already experienced? Skip ahead to Level 3–4</span>
        </div>
        <button
          type="button"
          onClick={onOpenPlacementTest}
          className="px-3 py-1.5 rounded-xl bg-[#F59E0B] text-[#0F172A] border-b-2 border-[#B45309] text-xs font-extrabold cursor-pointer hover:bg-[#FBBF24]"
        >
          60s Placement Test →
        </button>
      </div>

      {/* Levels & Chapter Zones */}
      {GAME_DATA.levels.map((level) => {
        const chapters = GAME_DATA.chapters.filter((c) => c.levelId === level.id)

        return (
          <PremiumGate
            key={level.id}
            isPremium={level.isPremium}
            title={`Level ${level.number}: ${level.title}`}
          >
          <div className="space-y-5">
            {/* Level Header */}
            <div className="flex items-center justify-between px-1">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#84CC16]">
                  Level {level.number} • {level.belt}
                </span>
                <h2 className="text-sm sm:text-base font-extrabold text-[#F8FAFC]">{level.title}</h2>
              </div>
              <span className="text-[11px] font-bold text-[#94A3B8]">{level.rankUnlocked}</span>
            </div>

            {chapters.map((chapter) => {
              const lessons = getChapterLessons(chapter.id)
              const theme = chapter.themeColor || '#22D3EE'

              return (
                <div key={chapter.id} className="space-y-5">
                  {/* Chapter Zone Banner */}
                  <div
                    className="rounded-2xl p-3.5 border-2 border-b-4 shadow-md"
                    style={{
                      backgroundColor: '#1E293B',
                      borderColor: theme,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${theme}22`, color: theme }}
                      >
                        {chapter.badgeName} Zone
                      </span>
                      <span className="text-[11px] font-bold text-[#94A3B8]">
                        {lessons.filter((l) => (record.lessonStars[l.id] || 0) >= 1).length}/
                        {lessons.length}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#F8FAFC] mt-1">{chapter.title}</h3>
                    {!compact && (
                      <p className="text-xs text-[#94A3B8] mt-0.5">{chapter.subtitle}</p>
                    )}
                  </div>

                  {/* Winding Path of Circular Nodes */}
                  <div className="relative flex flex-col items-center gap-6 py-2">
                    {lessons.map((lesson, idx) => {
                      const nodeState = getLessonNodeState(lesson, record)
                      const isCurrent =
                        lesson.id === activeLessonId ||
                        (!activeLessonId && lesson.id === firstAvailableId) ||
                        (nodeState.status === 'available' && lesson.id === firstAvailableId)
                      const isBoss = Boolean(lesson.isBoss || lesson.type === 'boss')
                      const isLocked = nodeState.status === 'locked'
                      const isCompleted = nodeState.status === 'completed'
                      const stars = record.lessonStars[lesson.id] || 0
                      const offsetClass = WINDING_OFFSETS[idx % WINDING_OFFSETS.length]
                      const Icon = TYPE_ICONS[lesson.type] || Mail

                      const nodeSize = isBoss ? 'w-20 h-20' : 'w-16 h-16'

                      return (
                        <div
                          key={lesson.id}
                          className={`relative flex flex-col items-center group ${offsetClass}`}
                        >
                          {/* Bouncing Arrow on Current Node */}
                          {isCurrent && !isLocked && (
                            <motion.div
                              animate={{ y: [0, -6, 0] }}
                              transition={{ duration: 1.1, repeat: Infinity }}
                              className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-[#22D3EE] text-[#0F172A] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-lg"
                            >
                              <span>Play</span>
                              <ChevronDown className="w-3 h-3 stroke-[3]" />
                            </motion.div>
                          )}

                          {/* Circular Node Button */}
                          <motion.button
                            type="button"
                            whileHover={!isLocked ? { scale: 1.07 } : {}}
                            whileTap={!isLocked ? { scale: 0.94 } : {}}
                            disabled={isLocked}
                            onClick={() => onSelectLesson(lesson)}
                            aria-label={`${lesson.title} (${nodeState.status})`}
                            className={`relative ${nodeSize} rounded-full flex items-center justify-center border-4 border-b-[6px] transition-all ${
                              isLocked
                                ? 'bg-[#1E293B] border-[#334155] border-b-[#0F172A] text-[#64748B] cursor-not-allowed opacity-75'
                                : isBoss
                                  ? 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C] border-[#F59E0B] border-b-[#7F1D1D] text-white shadow-[0_0_30px_rgba(239,68,68,0.5)] cursor-pointer'
                                  : isCompleted
                                    ? 'bg-[#84CC16] border-[#A3E635] border-b-[#4D7C0F] text-[#0F172A] shadow-[0_0_20px_rgba(132,204,22,0.3)] cursor-pointer'
                                    : isCurrent
                                      ? 'bg-[#1E293B] border-[#22D3EE] border-b-[#0891B2] text-[#22D3EE] shadow-[0_0_26px_rgba(34,211,238,0.45)] cursor-pointer'
                                      : 'bg-[#1E293B] border-[#475569] border-b-[#0F172A] text-[#F8FAFC] hover:border-[#84CC16] cursor-pointer'
                            }`}
                          >
                            {/* Pulsing outer ring on current or boss */}
                            {isCurrent && !isLocked && (
                              <span
                                className="absolute -inset-2 rounded-full border-2 border-[#22D3EE]/50 animate-ping pointer-events-none"
                                aria-hidden="true"
                              />
                            )}

                            {isLocked ? (
                              <Lock className="w-6 h-6" />
                            ) : isCompleted ? (
                              <Check className="w-7 h-7 stroke-[3.2]" />
                            ) : (
                              <Icon className={isBoss ? 'w-8 h-8' : 'w-6 h-6'} />
                            )}

                            {/* Small Type Emoji Badge */}
                            <span
                              className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#0F172A] border border-[#334155] text-xs flex items-center justify-center"
                              aria-hidden="true"
                            >
                              {TYPE_EMOJI[lesson.type] || '✉️'}
                            </span>
                          </motion.button>

                          {/* Stars Below Completed Nodes */}
                          {isCompleted && (
                            <div className="flex items-center gap-0.5 mt-1.5" aria-label={`${stars} stars`}>
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= stars
                                      ? 'text-[#F59E0B] fill-[#F59E0B]'
                                      : 'text-[#334155]'
                                  }`}
                                />
                              ))}
                            </div>
                          )}

                          {/* Node Label */}
                          <p
                            className={`mt-1 text-center text-[11px] font-extrabold max-w-[140px] leading-tight ${
                              isLocked ? 'text-[#64748B]' : isBoss ? 'text-[#FBBF24]' : 'text-[#CBD5E1]'
                            }`}
                          >
                            {lesson.title}
                          </p>
                          <span className="text-[10px] font-bold text-[#84CC16]">
                            ${lesson.dealValue.toLocaleString()} • {lesson.xp} XP
                          </span>

                          {/* Unlock Requirement Tooltip on Locked Nodes */}
                          {isLocked && nodeState.reason && (
                            <div className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity absolute -top-10 z-20 w-48 rounded-xl bg-[#0F172A] border border-[#334155] px-2.5 py-1.5 text-[10px] font-bold text-[#FBBF24] text-center shadow-xl">
                              🔒 {nodeState.reason}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
          </PremiumGate>
        )
      })}

      <ComingSoonProCard initialInterested={Boolean(record.proInterested)} />
    </div>
  )
}

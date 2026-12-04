import { useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { CheckCircle2, Gift, Snowflake, Sparkles } from 'lucide-react'
import { soundEngine } from '../engine/soundEngine'

export default function QuestsPanel({ dailyQuests, onOpenChest }) {
  const [opening, setOpening] = useState(false)

  const quests = [
    {
      label: 'Win 2 simulations',
      done: (dailyQuests?.winsToday || 0) >= 2,
      progress: `${Math.min(2, dailyQuests?.winsToday || 0)}/2`,
    },
    {
      label: 'Score 80+ clarity',
      done: Boolean(dailyQuests?.clarity80Today),
      progress: dailyQuests?.clarity80Today ? '1/1' : '0/1',
    },
    {
      label: 'Get a booked meeting',
      done: Boolean(dailyQuests?.bookedToday),
      progress: dailyQuests?.bookedToday ? '1/1' : '0/1',
    },
  ]

  const allComplete = quests.every((q) => q.done)
  const chestOpened = Boolean(dailyQuests?.chestOpened)

  const handleChestClick = () => {
    if (!allComplete || chestOpened || opening) return
    setOpening(true)
    soundEngine.playFanfare()
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F59E0B', '#84CC16', '#22D3EE'],
    })
    setTimeout(() => {
      setOpening(false)
      onOpenChest()
    }, 650)
  }

  return (
    <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F59E0B]">
            Daily Quests (3 / Day)
          </p>
          <h2 className="text-base font-extrabold text-[#F8FAFC]">Earn Today&apos;s Chest</h2>
        </div>

        <motion.button
          type="button"
          whileHover={allComplete && !chestOpened ? { scale: 1.08 } : {}}
          animate={
            opening
              ? { rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }
              : allComplete && !chestOpened
                ? { y: [0, -4, 0] }
                : {}
          }
          transition={{ duration: 0.9, repeat: allComplete && !chestOpened && !opening ? Infinity : 0 }}
          disabled={!allComplete || chestOpened}
          onClick={handleChestClick}
          className={`px-3.5 py-2 rounded-2xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 ${
            chestOpened
              ? 'bg-[#0F172A] border-[#334155] text-[#64748B]'
              : allComplete
                ? 'bg-[#F59E0B] border-[#FBBF24] text-[#0F172A] cursor-pointer shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                : 'bg-[#0F172A] border-[#334155] text-[#94A3B8] opacity-75'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>{chestOpened ? 'Chest Opened' : allComplete ? 'Open Chest!' : 'Locked'}</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {quests.map((q) => (
          <div
            key={q.label}
            className={`rounded-xl p-3 border text-xs flex items-center justify-between gap-2 ${
              q.done
                ? 'bg-[#84CC16]/15 border-[#84CC16]/60 text-[#A3E635]'
                : 'bg-[#0F172A] border-[#334155] text-[#CBD5E1]'
            }`}
          >
            <span className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${q.done ? 'text-[#84CC16]' : 'text-[#475569]'}`} />
              <span>{q.label}</span>
            </span>
            <span className="font-extrabold shrink-0">{q.progress}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#94A3B8]">
        <span className="inline-flex items-center gap-1 text-[#FBBF24] font-bold">
          <Sparkles className="w-3.5 h-3.5" /> Chest Reward: +150 XP
        </span>
        <span className="inline-flex items-center gap-1 text-[#22D3EE] font-bold">
          <Snowflake className="w-3.5 h-3.5" /> +1 Streak Freeze
        </span>
      </div>
    </div>
  )
}

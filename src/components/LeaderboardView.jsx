import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Crown, Flame, Trophy } from 'lucide-react'
import { apiClient } from '../engine/apiClient'
import { buildWeeklyLeaderboard } from '../engine/userDatabase'

const LEAGUE_TIERS = ['Bronze', 'Silver', 'Gold', 'Diamond']

export default function LeaderboardView({ record, onBack }) {
  const [serverPlayers, setServerPlayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    apiClient
      .getLeaderboard()
      .then((res) => {
        if (active && res?.realPlayers) setServerPlayers(res.realPlayers)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const rows = buildWeeklyLeaderboard(record, serverPlayers)
  const currentLeague = record.league || 'Bronze'

  return (
    <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 flex-1">
      <div className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#F59E0B] flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              <span>Weekly XP League • {currentLeague} Division</span>
            </p>
            <h1 className="text-2xl font-extrabold text-[#F8FAFC] mt-1">Top 10 Leaderboard</h1>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="btn-lime min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
          >
            Back to Missions
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {LEAGUE_TIERS.map((tier) => {
            const active = tier === currentLeague
            return (
              <div
                key={tier}
                className={`rounded-xl p-2.5 text-center text-xs font-extrabold border ${
                  active
                    ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#FBBF24]'
                    : 'bg-[#0F172A] border-[#334155] text-[#64748B]'
                }`}
              >
                {tier}
              </div>
            )
          })}
        </div>

        <div className="space-y-2">
          {loading ? (
            [0, 1, 2].map((idx) => (
              <div
                key={`skeleton-${idx}`}
                className="rounded-2xl px-4 py-3.5 border border-[#334155] bg-[#0F172A] flex items-center justify-between gap-3 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-5 rounded bg-[#1E293B]" />
                  <div className="space-y-1.5">
                    <div className="w-28 h-3.5 rounded bg-[#1E293B]" />
                    <div className="w-16 h-2.5 rounded bg-[#1E293B]" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-3.5 rounded bg-[#1E293B]" />
                  <div className="w-16 h-4 rounded bg-[#1E293B]" />
                </div>
              </div>
            ))
          ) : (
            <>
              {rows.map((row) => (
                <div
                  key={`${row.rank}-${row.name}`}
                  className={`rounded-2xl px-4 py-3 border flex items-center justify-between gap-3 ${
                    row.isCurrentUser
                      ? 'bg-[#84CC16]/12 border-[#84CC16]/60 text-[#F8FAFC]'
                      : 'surface-well text-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-num w-7 text-center text-sm font-extrabold text-[#FBBF24]">
                      {row.rank === 1 ? (
                        <Crown className="w-4 h-4 mx-auto text-[#F59E0B]" />
                      ) : (
                        `#${row.rank}`
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold truncate">{row.name}</p>
                      <p className="text-[11px] text-[#94A3B8]">{row.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-num inline-flex items-center gap-1 text-xs font-bold text-[#FBBF24]">
                      <Flame className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {row.streak}d
                    </span>
                    <span className="font-mono-num text-sm font-extrabold text-[#A3E635]">
                      {row.xp} XP
                    </span>
                    {row.zone === 'promote' && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#84CC16] bg-[#84CC16]/15 px-2 py-0.5 rounded-full">
                        <ArrowUp className="w-3 h-3" /> Promote
                      </span>
                    )}
                    {row.zone === 'demote' && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#EF4444] bg-[#EF4444]/15 px-2 py-0.5 rounded-full">
                        <ArrowDown className="w-3 h-3" /> Demote
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {rows.length < 3 && (
                <div className="rounded-2xl border border-dashed border-[#334155] bg-[#0F172A]/60 px-4 py-4 text-center space-y-1">
                  <p className="text-xs font-extrabold text-[#F8FAFC]">
                    Real-player cohort is just warming up
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    Only verified SellGym players appear here — complete lessons to climb as new challengers join.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  )
}

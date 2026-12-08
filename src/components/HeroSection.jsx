import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Flame,
  Gauge,
  LogIn,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Youtube,
} from 'lucide-react'
import { getPlayerRank } from '../engine/SimulationEngine'

const PREVIEW_STATES = [
  {
    momentum: 45,
    mood: '😐 Skeptical',
    moodClass: 'text-[#FBBF24] bg-[#F59E0B]/15 border-[#F59E0B]/40',
    replyText: '"Thanks—just send me your pricing PDF and I\'ll check next month."',
    coachStatus: 'Waiting for your diagnostic pivot...',
    ptsDelta: 'Turn 1',
  },
  {
    momentum: 78,
    mood: '🙂 Curious',
    moodClass: 'text-[#22D3EE] bg-[#22D3EE]/15 border-[#22D3EE]/40',
    replyText: '"Fair question—Day-2 trial drop-off is actually our biggest leak."',
    coachStatus: 'Diagnostic pivot worked!',
    ptsDelta: '+60 XP',
  },
  {
    momentum: 91,
    mood: '🤩 Excited',
    moodClass: 'text-[#A3E635] bg-[#84CC16]/20 border-[#84CC16]/60',
    replyText: '"Send that 2-min teardown & Thursday 11am invite. See you then."',
    coachStatus: 'MEETING BOOKED • Practice Scenario',
    ptsDelta: '+120 XP',
  },
]

export default function HeroSection({
  userRecord,
  publicStats,
  justLoggedOut = false,
  earnedPoints,
  onOpenAuth,
  onEnterSimulator,
  onScrollToMiniSim,
}) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => (t + 1) % PREVIEW_STATES.length)
    }, 2600)
    return () => clearInterval(id)
  }, [])

  const activePreview = earnedPoints > 0 ? PREVIEW_STATES[2] : PREVIEW_STATES[tick]
  const displayMomentum = activePreview.momentum

  const userMissionsDone = userRecord ? Object.keys(userRecord.lessonStars || {}).length : 0
  const userProgressPct = Math.min(100, Math.round((userMissionsDone / 90) * 100))
  const userRank = userRecord ? getPlayerRank(userRecord.xp || 0) : null

  return (
    <section id="hero" className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full bg-[#84CC16]/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#1E293B] border border-[#334155] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#F8FAFC] shadow-sm mb-6">
              <span className="text-[#F59E0B]" aria-hidden="true">
                🔥
              </span>
              <span>The Free Game-Style Sales Simulator</span>
              <span className="text-[#475569]">•</span>
              <span className="text-[#A3E635]">90 Interactive Missions</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#F8FAFC]">
              Never Hesitate to Reply to a{' '}
              <span className="text-[#84CC16]">Client Again.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#94A3B8] leading-relaxed max-w-2xl">
              Stop wasting $1,000–$2,000 on long passive video lectures. Rehearse cold inboxes,
              live buyer discovery chats, and ad campaign budgets inside a realistic browser{' '}
              <strong className="text-[#F8FAFC]">Flight Simulator for Sales</strong> in 5 minutes a
              day.
            </p>

            {justLoggedOut && !userRecord && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#22D3EE]/12 border border-[#22D3EE]/40 px-4 py-2 text-xs font-extrabold text-[#22D3EE] animate-pop-in">
                <span>Logged out cleanly. Your saved progress is waiting — sign in anytime to resume.</span>
              </div>
            )}

            {earnedPoints > 0 && !userRecord && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3.5 py-1.5 text-xs font-extrabold text-[#FBBF24] animate-pop-in">
                <Sparkles className="w-3.5 h-3.5" />
                <span>+{earnedPoints} XP unlocked! Save your progress to unlock all 90 missions</span>
              </div>
            )}

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              {userRecord ? (
                <button
                  type="button"
                  onClick={onEnterSimulator}
                  className="btn-lime min-h-[54px] px-7 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>Continue as {userRecord.profile.name}</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.75]" />
                </button>
              ) : earnedPoints > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="btn-lime min-h-[54px] px-7 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <span>Save Progress (+{earnedPoints} XP) → Sign Up</span>
                    <ArrowRight className="w-5 h-5 stroke-[2.75]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="btn-slate min-h-[54px] px-6 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-[#84CC16]" />
                    <span>Login</span>
                  </button>
                </>
              ) : justLoggedOut ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="btn-lime min-h-[54px] px-7 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>Login to Your Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="btn-slate min-h-[54px] px-6 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Create New Account</span>
                    <ArrowRight className="w-4 h-4 text-[#84CC16]" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onScrollToMiniSim}
                    className="btn-lime min-h-[54px] px-7 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <MonitorPlay className="w-5 h-5" />
                    <span>Play Free — No Account Needed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="btn-slate min-h-[54px] px-6 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Enter Full Sales World</span>
                    <ArrowRight className="w-4 h-4 text-[#84CC16]" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>100% Free — no credit card required</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>Runs directly in your desktop or mobile browser</span>
              </span>
              <a
                href="https://www.youtube.com/@veertheboos/videos"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#FCA5A5] hover:text-[#EF4444] font-bold"
              >
                <Youtube className="w-4 h-4 text-[#EF4444] shrink-0" />
                <span>Watch on YouTube (@veertheboos)</span>
              </a>
            </div>
          </div>

          {/* Right Column: Real Logged-In Dashboard Card OR Live Sample Preview */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            {userRecord ? (
              <div className="w-full max-w-[400px] rounded-3xl bg-[#1E293B] border-2 border-[#84CC16]/60 p-5 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.9)] space-y-4">
                <div className="flex items-center justify-between pb-3.5 border-b border-[#334155]">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#22D3EE]">
                      Active Player Dashboard
                    </p>
                    <p className="text-base font-extrabold text-[#F8FAFC] mt-0.5">
                      {userRecord.profile.name}
                    </p>
                    <p className="text-xs text-[#94A3B8]">{userRecord.profile.role}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3 py-1 text-xs font-extrabold text-[#FBBF24]">
                    <Flame className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    <span>{userRecord.streak || 1}d</span>
                  </span>
                </div>

                <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span className="text-[#94A3B8] uppercase tracking-wider">
                      Campaign Progress
                    </span>
                    <span className="text-[#A3E635] font-extrabold tabular-nums">
                      {userMissionsDone} / 90 Missions
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#1E293B] overflow-hidden p-0.5 border border-[#334155]">
                    <div
                      className="h-full rounded-full bg-[#84CC16] transition-all duration-500"
                      style={{ width: `${Math.max(4, userProgressPct)}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
                    <p className="text-[10px] font-bold text-[#94A3B8]">XP</p>
                    <p className="text-sm font-extrabold text-[#FBBF24]">{userRecord.xp || 0}</p>
                  </div>
                  <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
                    <p className="text-[10px] font-bold text-[#94A3B8]">Rank</p>
                    <p className="text-xs font-extrabold text-[#22D3EE] truncate">
                      {userRank?.title || 'Intern'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
                    <p className="text-[10px] font-bold text-[#94A3B8]">Pipeline</p>
                    <p className="text-sm font-extrabold text-[#A3E635]">
                      ${(userRecord.pipelineRevenue || 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onEnterSimulator}
                  className="btn-lime w-full min-h-[46px] rounded-xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Resume Your Missions</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.75]" />
                </button>
              </div>
            ) : (
              <div className="w-full max-w-[400px] rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-5 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.9)] relative animate-float-slow">
                <div className="flex items-center justify-between pb-3.5 border-b border-[#334155]">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3 py-1">
                    <Flame className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                    <span className="text-xs font-extrabold text-[#FBBF24]">Scenario Preview</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold transition-all duration-500 ${activePreview.moodClass}`}
                  >
                    {activePreview.mood}
                  </span>
                </div>

                {/* Animated Buyer Momentum Meter */}
                <div className="mt-4 rounded-xl bg-[#0F172A] border border-[#334155] p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span className="text-[#94A3B8] uppercase tracking-wider flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5 text-[#84CC16]" />
                      Buyer Momentum
                    </span>
                    <span className="text-[#A3E635] font-extrabold tabular-nums transition-all duration-500">
                      {displayMomentum}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#1E293B] overflow-hidden p-0.5 border border-[#334155]">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-out ${
                        displayMomentum > 75
                          ? 'bg-[#84CC16] shadow-[0_0_12px_rgba(132,204,22,0.6)]'
                          : displayMomentum >= 50
                            ? 'bg-[#22D3EE]'
                            : 'bg-[#F59E0B]'
                      }`}
                      style={{ width: `${displayMomentum}%` }}
                    />
                  </div>
                </div>

                {/* Live Buyer Chat Simulation Frame */}
                <div className="mt-4 rounded-2xl bg-[#0F172A] border border-[#334155] p-4 space-y-3 min-h-[168px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#22D3EE]">
                      Simulated Buyer • SaaS Inbox
                    </span>
                    <span className="text-[11px] font-extrabold text-[#FBBF24] tabular-nums">
                      {earnedPoints > 0 ? `+${earnedPoints} XP` : 'Interactive'}
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#1E293B] border border-[#334155] p-3 text-xs text-[#F8FAFC] transition-all duration-300">
                    {activePreview.replyText}
                  </div>

                  <div className="rounded-xl bg-[#84CC16]/15 border border-[#84CC16]/50 px-3 py-2 text-[11px] font-extrabold text-[#A3E635] flex items-center justify-between">
                    <span>{activePreview.coachStatus}</span>
                    <span>{activePreview.ptsDelta}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#94A3B8]">
                  <span>
                    {publicStats
                      ? `${publicStats.totalPlayers} Active Players • ${publicStats.totalSimulations} Sims Run`
                      : '10 Levels • 90 Missions'}
                  </span>
                  <span className="text-[#A3E635]">Click &ldquo;Play Free&rdquo;</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

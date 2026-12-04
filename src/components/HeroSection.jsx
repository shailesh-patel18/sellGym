import { ArrowRight, Flame, Gauge, MonitorPlay, ShieldCheck, Sparkles, UserCheck } from 'lucide-react'

export default function HeroSection({
  user,
  earnedPoints,
  onOpenAuth,
  onEnterSimulator,
  onScrollToMiniSim,
}) {
  const displayMomentum = earnedPoints > 0 ? 85 : 68
  const displayPts = 120 + earnedPoints

  return (
    <section
      id="hero"
      className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 overflow-hidden"
    >
      {/* Subtle ambient radial glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full bg-[#84CC16]/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Pitch & Primary Web Simulator Entry CTAs */}
          <div className="lg:col-span-7 text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#1E293B] border border-[#334155] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#F8FAFC] shadow-sm mb-6">
              <span className="text-[#F59E0B]" aria-hidden="true">
                🔥
              </span>
              <span>Interactive Browser Simulator</span>
              <span className="text-[#475569]">•</span>
              <span className="text-[#A3E635]">100% Free to Play Now</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#F8FAFC]">
              Never Hesitate to Reply to a{' '}
              <span className="text-[#84CC16]">Client Again.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#94A3B8] leading-relaxed max-w-2xl">
              Stop wasting $1,000–$2,000 on long passive video lectures. Rehearse cold inboxes,
              live buyer discovery chats, and ad campaign budgets inside a realistic browser{' '}
              <strong className="text-[#F8FAFC]">Sales &amp; Marketing Simulator</strong> in 5
              minutes a day.
            </p>

            {earnedPoints > 0 && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3.5 py-1.5 text-xs font-extrabold text-[#FBBF24] animate-pop-in">
                <Sparkles className="w-3.5 h-3.5" />
                <span>+{earnedPoints} PTS earned in live sim! Register free to save &amp; continue</span>
              </div>
            )}

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              {user ? (
                <button
                  type="button"
                  onClick={onEnterSimulator}
                  className="btn-lime min-h-[54px] px-7 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>Enter Sales World Simulator</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.75]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="btn-lime min-h-[54px] px-7 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>Register Free &amp; Enter Simulator</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.75]" />
                </button>
              )}

              <button
                type="button"
                onClick={onScrollToMiniSim}
                className="btn-slate min-h-[54px] px-6 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MonitorPlay className="w-5 h-5 text-[#84CC16]" />
                <span>Play 1 Live Sim Below</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>Free access — no credit card required</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>Runs directly in your desktop or mobile browser</span>
              </span>
            </div>
          </div>

          {/* Right Column: Tactical Desktop/Web Simulator Preview Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[400px] rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-5 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.9)] relative animate-float-slow">
              {/* Top Simulator Status Bar */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#334155]">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-3 py-1">
                  <Flame className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                  <span className="text-xs font-extrabold text-[#FBBF24]">Daily Streak: 7</span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] border border-[#334155] px-2.5 py-1 text-xs font-bold text-[#CBD5E1]">
                  <span className="w-2 h-2 rounded-full bg-[#84CC16]" />
                  <span>Rank: Junior SDR</span>
                </div>
              </div>

              {/* Live Deal Momentum Meter */}
              <div className="mt-4 rounded-xl bg-[#0F172A] border border-[#334155] p-3.5">
                <div className="flex items-center justify-between text-xs font-bold mb-2">
                  <span className="text-[#94A3B8] uppercase tracking-wider flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-[#84CC16]" />
                    Buyer Momentum
                  </span>
                  <span className="text-[#A3E635] font-extrabold">{displayMomentum}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#1E293B] overflow-hidden p-0.5 border border-[#334155]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#84CC16] to-[#A3E635] transition-all duration-500"
                    style={{ width: `${displayMomentum}%` }}
                  />
                </div>
              </div>

              {/* Simulated Buyer Chat Preview */}
              <div className="mt-4 rounded-2xl bg-[#0F172A] border border-[#334155] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#84CC16]">
                    Live Buyer Chat Sim • Level 1
                  </span>
                  <span className="text-[11px] font-bold text-[#FBBF24]">{displayPts} PTS</span>
                </div>

                <div className="rounded-xl bg-[#1E293B] border border-[#334155] p-3 text-xs text-[#CBD5E1]">
                  <span className="block text-[10px] font-bold uppercase text-[#94A3B8] mb-1">
                    Alex Rivera (SaaS Founder)
                  </span>
                  &ldquo;We already tried a video course last year and nobody finished it.&rdquo;
                </div>

                <div className="rounded-xl bg-[#84CC16]/15 border border-[#84CC16]/50 p-3 text-xs text-[#F8FAFC] ml-4">
                  <span className="block text-[10px] font-bold uppercase text-[#A3E635] mb-1">
                    Your Simulated Reply (+60 PTS)
                  </span>
                  &ldquo;Makes sense—unused videos cost more than software. Want to test a 5-min
                  live rep with 3 reps first?&rdquo;
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#94A3B8]">
                <span>3 Workspaces: Inbox • Chat • Ads</span>
                <span className="text-[#A3E635]">Free Web App</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { BarChart3, BookmarkCheck, Mail, MessageSquare } from 'lucide-react'

export default function ProductShowcase({ publicStats, userRecord }) {
  const activePlayers = publicStats?.totalPlayers ?? 0
  const totalSimulations = publicStats?.totalSimulations ?? 0
  const totalLessonsCompleted = publicStats?.totalLessonsCompleted ?? 0
  const totalPipeline = publicStats?.totalPipeline ?? 0

  const userMissions = userRecord ? Object.keys(userRecord.lessonStars || {}).length : null
  const userVaultCount = userRecord ? (userRecord.swipeVault || []).length : null
  const userPipeline = userRecord ? userRecord.pipelineRevenue || 0 : null

  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#84CC16] mb-2">
            Built for Desktop &amp; Mobile Browsers
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            3 Interactive Workspaces Inside the Sales World
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#94A3B8] max-w-2xl mx-auto">
            Instead of reading PDFs or watching slides, step into realistic browser workspaces
            where every decision moves buyer interest, reply rates, and simulated revenue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Workspace 1: Simulated Inbox */}
          <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#334155]">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#A3E635]">
                  <Mail className="w-4 h-4 text-[#84CC16]" />
                  <span>Inbox &amp; DM Lab</span>
                </span>
                <span className="text-[11px] font-bold rounded-full bg-[#0F172A] border border-[#334155] px-2.5 py-1 text-[#CBD5E1]">
                  Prospecting
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#F8FAFC]">
                Simulated Cold Inbox
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Write a cold email or LinkedIn opener, hit &ldquo;Send &amp; Fast-Forward
                24h,&rdquo; and see if the simulated buyer opens, archives, or replies with an objection.
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs">
              <div className="flex items-center justify-between text-[#94A3B8] mb-1">
                <span>{userRecord ? 'Your Missions Completed' : 'Live Simulations Run'}</span>
                <span className="font-extrabold text-[#A3E635]">
                  {userRecord ? `${userMissions} / 90` : totalSimulations}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#94A3B8]">
                <span>Scoring Engine</span>
                <span className="font-bold text-[#22D3EE]">Real-Time Server Grader</span>
              </div>
            </div>
          </div>

          {/* Workspace 2: Live Discovery & Objection Chat */}
          <div className="rounded-3xl bg-[#1E293B] border-2 border-[#84CC16]/60 p-6 flex flex-col justify-between shadow-[0_14px_35px_-15px_rgba(132,204,22,0.2)]">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#334155]">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#A3E635]">
                  <MessageSquare className="w-4 h-4 text-[#84CC16]" />
                  <span>Sparring Arena</span>
                </span>
                <span className="text-[11px] font-bold rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-2.5 py-1 text-[#A3E635]">
                  Live Meter
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#F8FAFC]">
                Discovery &amp; Objection Chat
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Face skeptical founders and VPs across multi-turn conversations with a live{' '}
                <strong className="text-[#F8FAFC]">Deal Momentum Meter</strong> and 4-metric Scorecard.
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">
                  {userRecord ? 'Your Swipe Vault Scripts' : 'Active Registered Players'}
                </span>
                <span className="font-extrabold text-[#A3E635]">
                  {userRecord ? `${userVaultCount} Saved` : activePlayers}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[#FBBF24] font-bold">
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>3★ winning plays auto-save to your Vault</span>
              </div>
            </div>
          </div>

          {/* Workspace 3: $1,000 Ad Campaign Budget Sandbox */}
          <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#334155]">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FBBF24]">
                  <BarChart3 className="w-4 h-4 text-[#F59E0B]" />
                  <span>Marketing Sandbox</span>
                </span>
                <span className="text-[11px] font-bold rounded-full bg-[#0F172A] border border-[#334155] px-2.5 py-1 text-[#CBD5E1]">
                  $1,000 Sim Budget
                </span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#F8FAFC]">
                Ad &amp; Funnel Budget Sandbox
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                Pick target audience, scroll-stopping headline, and landing page offer—hit
                &ldquo;Launch&rdquo; and watch simulated CTR, CPL, and ROAS play out dynamically.
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs">
              <div className="flex items-center justify-between text-[#94A3B8] mb-1">
                <span>{userRecord ? 'Your Pipeline Closed' : 'Total Community Pipeline'}</span>
                <span className="font-extrabold text-[#A3E635]">
                  ${(userRecord ? userPipeline : totalPipeline).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#94A3B8]">
                <span>{userRecord ? 'Your XP' : 'Missions Cleared'}</span>
                <span className="font-extrabold text-[#FBBF24]">
                  {userRecord ? `${userRecord.xp || 0} XP` : `${totalLessonsCompleted} Cleared`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

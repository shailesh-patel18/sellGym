import { useState } from 'react'
import { Briefcase, CheckCircle2, Flame, PhoneCall, TrendingUp } from 'lucide-react'
import { AUDIENCE_TABS } from '../data/landingData'

const TAB_ICONS = {
  founders: Briefcase,
  sdrs: PhoneCall,
  marketers: TrendingUp,
}

export default function AudienceTabs() {
  const [activeId, setActiveId] = useState(AUDIENCE_TABS[0].id)
  const activeTab = AUDIENCE_TABS.find((t) => t.id === activeId) || AUDIENCE_TABS[0]

  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 sm:mb-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#84CC16] mb-2">
            Role-Based Simulator Tracks
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            Pick Your Role Inside the Sales World
          </h2>
        </div>

        {/* 3 Clickable Tabs */}
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6"
          role="tablist"
          aria-label="Audience roles"
        >
          {AUDIENCE_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id]
            const isActive = tab.id === activeId

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tab.id)}
                className={`min-h-[52px] px-4 py-3 rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-pointer transition-all border-2 border-b-4 ${
                  isActive
                    ? 'bg-[#84CC16] text-[#0F172A] border-[#84CC16] border-b-[#4D7C0F]'
                    : 'bg-[#1E293B] text-[#CBD5E1] border-[#334155] border-b-[#020617] hover:border-[#475569]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Active Tab Panel */}
        <div
          key={activeTab.id}
          role="tabpanel"
          className="animate-pop-in rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC] tracking-tight">
                {activeTab.headline}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                {activeTab.description}
              </p>

              <ul className="mt-5 space-y-3">
                {activeTab.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#F8FAFC] font-medium"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#84CC16] shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F59E0B] mb-2">
                  <Flame className="w-4 h-4 fill-[#F59E0B]" />
                  <span>{activeTab.workspaceLabel}</span>
                </div>
                <p className="text-base sm:text-lg font-extrabold text-[#F8FAFC] leading-snug">
                  {activeTab.workspaceValue}
                </p>
                <div className="mt-4 pt-3 border-t border-[#334155] flex items-center justify-between text-xs font-bold text-[#94A3B8]">
                  <span>Browser Web App</span>
                  <span className="text-[#84CC16]">100% Free</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

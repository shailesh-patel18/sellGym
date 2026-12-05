import { Award, Layers, Unlock, Zap } from 'lucide-react'
import { PROGRESSION_LEVELS } from '../data/landingData'

export default function ProgressionRoadmap() {
  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#84CC16] mb-2">
            Structured Simulator Hierarchy
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            Levels → Chapters → Lessons → Questions → Points
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#94A3B8] max-w-2xl mx-auto">
            Start as a Junior SDR / Growth Intern and climb to High-Ticket Closer through short
            missions—completely free during our open web beta.
          </p>

          {/* Placement / Hierarchy Callout Badge */}
          <div className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#F59E0B]/15 border border-[#F59E0B]/45 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FBBF24]">
            <Zap className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B] shrink-0" />
            <span>
              ⚡ Already experienced? Skip straight into Level 2+ simulations right from registration.
            </span>
          </div>
        </div>

        {/* Vertical Skill-Tree Cards */}
        <div className="relative space-y-4">
          <div
            className="hidden sm:block absolute left-[27px] top-8 bottom-8 w-0.5 bg-gradient-to-b from-[#84CC16] via-[#334155] to-[#F59E0B]"
            aria-hidden="true"
          />

          {PROGRESSION_LEVELS.map((item) => {
            const isFirst = item.level === 1
            const isMastery = item.level === 5

            return (
              <div key={item.level} className="relative sm:pl-16">
                <div
                  className={`hidden sm:flex absolute left-0 top-6 w-14 h-14 rounded-2xl border-2 items-center justify-center font-extrabold text-lg bg-[#0F172A] shadow-md ${item.ringColor}`}
                  aria-hidden="true"
                >
                  {isMastery ? (
                    <Award className="w-5 h-5 text-[#A3E635]" />
                  ) : isFirst ? (
                    <Unlock className="w-5 h-5 text-[#84CC16]" />
                  ) : (
                    <Layers className="w-5 h-5 text-[#94A3B8]" />
                  )}
                </div>

                <div
                  className={`rounded-2xl bg-[#1E293B] border p-5 sm:p-6 transition-colors ${
                    isFirst
                      ? 'border-[#84CC16]/60 shadow-[0_8px_30px_-12px_rgba(132,204,22,0.22)]'
                      : 'border-[#334155] hover:border-[#475569]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0F172A] border-2 border-[#84CC16]/60 text-sm font-extrabold text-[#A3E635]">
                        0{item.level}
                      </span>
                      <span className="text-xs sm:text-xs font-extrabold uppercase tracking-wider text-[#94A3B8]">
                        Level {item.level} • {item.rank}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${item.beltStyle}`}
                      >
                        {item.belt}
                      </span>
                    </div>

                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#84CC16]/15 text-[#A3E635]">
                      {item.chapters}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                    {item.summary}
                  </p>

                  <div className="mt-3.5 rounded-xl bg-[#0F172A] border border-[#334155] px-3.5 py-2.5 text-xs sm:text-sm text-[#CBD5E1]">
                    <span className="font-bold text-[#84CC16]">Inside this Level: </span>
                    <span>{item.sampleSim}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

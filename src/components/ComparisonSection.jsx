import { ArrowRight, Check, X } from 'lucide-react'
import { COMPARISON_DATA } from '../data/landingData'

export default function ComparisonSection({ onTryLevel1 }) {
  const { traditional, sellgym } = COMPARISON_DATA

  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#84CC16] mb-2">
            Why Simulators Beat Passive Lectures
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            $2,000 Video Courses vs. SellGym Simulator
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Traditional Courses Card — visually dimmer and smaller */}
          <div className="md:col-span-5 rounded-3xl bg-[#1E293B]/45 border border-[#334155]/70 p-6 opacity-75 md:scale-[0.96] flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8] bg-[#0F172A] border border-[#334155] rounded-full px-3 py-1">
                {traditional.badge}
              </span>
              <span className="text-xs font-bold text-rose-400">{traditional.tag}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#CBD5E1]">
              {traditional.title}
            </h3>

            <ul className="mt-5 space-y-3 flex-1">
              {traditional.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-xs sm:text-sm text-[#94A3B8]"
                >
                  <span className="w-5 h-5 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <X className="w-3 h-3 text-rose-400 stroke-[2.75]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* SellGym Simulator Card — breaks symmetry, brighter border glow + CTA */}
          <div className="md:col-span-7 rounded-3xl bg-[#1E293B] border-2 border-[#84CC16] p-6 sm:p-8 shadow-[0_22px_55px_-12px_rgba(132,204,22,0.3)] flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] bg-[#84CC16] rounded-full px-3 py-1">
                {sellgym.badge}
              </span>
              <span className="text-xs font-extrabold text-[#A3E635]">{sellgym.tag}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">{sellgym.title}</h3>

            <ul className="mt-5 space-y-3.5 flex-1">
              {sellgym.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm sm:text-base text-[#F8FAFC] font-medium"
                >
                  <span className="w-6 h-6 rounded-full bg-[#84CC16]/20 border border-[#84CC16]/60 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-[#A3E635] stroke-[3]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-5 border-t border-[#334155]">
              <button
                type="button"
                onClick={onTryLevel1}
                className="btn-lime min-h-[50px] w-full sm:w-auto px-6 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Try Level 1 Free</span>
                <ArrowRight className="w-4 h-4 stroke-[2.75]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

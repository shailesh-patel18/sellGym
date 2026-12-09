import { ArrowLeft, ExternalLink, TrendingUp } from 'lucide-react'
import { VERIFIED_CASE_STUDIES } from '../../data/academyData'

export default function CaseStudiesPage({ onNavigate }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
          <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#F8FAFC] cursor-pointer">
            Home
          </button>
          <span>/</span>
          <span className="text-[#A3E635]">Verified Case Studies</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/learn')}
          className="btn-slate min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Explore Pillar Guides</span>
        </button>
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#A3E635]">
          <TrendingUp className="w-4 h-4" />
          <span>Documented Real-World Evidence</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
          Real-World Sales, Growth &amp; Conversion Case Studies
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl">
          Zero hypothetical stories—only documented metrics from public company disclosures, SEC filings, and primary UX usability benchmarks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {VERIFIED_CASE_STUDIES.map((cs) => (
          <div
            key={cs.id}
            className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#84CC16]/15 text-[#A3E635]">
                  {cs.company}
                </span>
                <span className="text-[11px] font-bold text-[#22D3EE]">{cs.category}</span>
              </div>
              <h2 className="text-lg font-extrabold text-[#F8FAFC] leading-snug">{cs.headline}</h2>
              <div className="space-y-2 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                <p>
                  <strong className="text-[#F8FAFC]">Challenge: </strong>
                  {cs.problem}
                </p>
                <p>
                  <strong className="text-[#F8FAFC]">Execution: </strong>
                  {cs.strategy}
                </p>
              </div>
              <div className="space-y-2 pt-1">
                {cs.verifiedMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl bg-[#0F172A] border border-[#334155] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-[#94A3B8]">{m.label}</span>
                    <span className="font-extrabold text-[#A3E635] text-right">{m.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#334155] space-y-2">
              <p className="text-xs text-[#FBBF24] font-semibold">Takeaway: {cs.lesson}</p>
              <a
                href={cs.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#22D3EE] hover:underline"
              >
                <span>Source: {cs.verifiedSource}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

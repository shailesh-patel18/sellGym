import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { ACADEMY_META, ACADEMY_TOPICS, getTopicBySlug } from '../../data/academyData'

export default function ArticleDetailPage({ slug, onNavigate }) {
  const topic = getTopicBySlug(slug) || ACADEMY_TOPICS[0]
  const currentIdx = ACADEMY_TOPICS.findIndex((t) => t.slug === topic.slug)
  const prevTopic = currentIdx > 0 ? ACADEMY_TOPICS[currentIdx - 1] : null
  const nextTopic =
    currentIdx >= 0 && currentIdx < ACADEMY_TOPICS.length - 1
      ? ACADEMY_TOPICS[currentIdx + 1]
      : null

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#94A3B8]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-[#F8FAFC] cursor-pointer"
          >
            Home
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onNavigate('/learn')}
            className="hover:text-[#F8FAFC] cursor-pointer"
          >
            Learn Sales
          </button>
          <span>/</span>
          <span className="text-[#A3E635] truncate max-w-[240px] sm:max-w-md">{topic.title}</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/learn')}
          className="btn-slate min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Topics</span>
        </button>
      </div>

      {/* Main Dedicated Article */}
      <article className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-10 space-y-8 shadow-[0_20px_50px_-15px_rgba(2,6,23,0.85)]">
        <header className="space-y-4 pb-6 border-b border-[#334155]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
              <BookOpen className="w-4 h-4" />
              <span>{topic.category}</span>
            </span>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#0F172A] border border-[#334155] text-[#A3E635]">
              {topic.level}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#94A3B8]">
              <Clock className="w-3.5 h-3.5" />
              <span>{topic.readTime}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A3E635] bg-[#84CC16]/15 border border-[#84CC16]/40 rounded-full px-2.5 py-0.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Source-Verified</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC] leading-tight">
            {topic.title}
          </h1>

          <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">{topic.summary}</p>

          <p className="text-xs font-semibold text-[#64748B]">
            By {ACADEMY_META.author} • Reviewed {ACADEMY_META.reviewedDate}
          </p>

          <div className="rounded-2xl bg-[#0F172A] border border-[#84CC16]/50 p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#84CC16] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm font-semibold text-[#F8FAFC] leading-relaxed">
              <strong className="text-[#A3E635]">Core Principle: </strong>
              {topic.keyTakeaway}
            </p>
          </div>
        </header>

        {/* Detailed Multi-Section Body */}
        <div className="space-y-8">
          {topic.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#F8FAFC]">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">{sec.body}</p>

              {sec.table && (
                <div className="overflow-x-auto rounded-2xl border border-[#334155] bg-[#0F172A]">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#334155] bg-[#1E293B]/60">
                        {sec.table.headers.map((h) => (
                          <th key={h} className="px-4 py-3 font-extrabold text-[#22D3EE]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-[#334155]/60 last:border-0">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-3 align-top ${
                                cIdx === 0 ? 'font-bold text-[#F8FAFC]' : 'text-[#CBD5E1]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {sec.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-sm text-[#CBD5E1] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0 mt-1" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Helpful Tools CTA */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#22D3EE]/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold text-[#F8FAFC]">
              Ready to apply this framework with real numbers?
            </p>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Model your funnel math in our interactive calculators or practice live buyer replies.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/calculators')}
              className="btn-slate min-h-[42px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#22D3EE]" />
              <span>Calculators</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/templates')}
              className="btn-lime min-h-[42px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Templates &amp; Scripts
            </button>
          </div>
        </div>

        {/* Connected Cluster Articles */}
        {topic.relatedSlugs && topic.relatedSlugs.length > 0 && (
          <div className="pt-6 border-t border-[#334155] space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#84CC16]" />
              <span>Related Topic Cluster Guides</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {topic.relatedSlugs.map((relSlug) => {
                const rel = getTopicBySlug(relSlug)
                if (!rel) return null
                return (
                  <button
                    key={rel.slug}
                    type="button"
                    onClick={() => onNavigate(`/learn/${rel.slug}`)}
                    className="text-left rounded-2xl bg-[#0F172A] border border-[#334155] hover:border-[#84CC16] p-3.5 space-y-1 cursor-pointer transition-colors"
                  >
                    <p className="text-[10px] font-extrabold uppercase text-[#22D3EE]">
                      {rel.level} • {rel.readTime}
                    </p>
                    <p className="text-xs font-extrabold text-[#F8FAFC] line-clamp-2">
                      {rel.title}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Primary Verified External Sources */}
        <div className="pt-6 border-t border-[#334155] space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#94A3B8]">
            Verified External References
          </p>
          <div className="flex flex-wrap gap-2">
            {topic.sources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#22D3EE] px-3.5 py-2 text-xs font-bold text-[#22D3EE] transition-colors"
              >
                <span>{src.label}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </article>

      {/* Next / Prev Topic Pagination */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onNavigate(`/learn/${prevTopic.slug}`)}
            className="text-left rounded-2xl bg-[#1E293B] border border-[#334155] hover:border-[#84CC16] p-4 flex items-center gap-3 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#84CC16] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase text-[#94A3B8]">Previous Topic</p>
              <p className="text-sm font-extrabold text-[#F8FAFC] truncate">{prevTopic.title}</p>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextTopic && (
          <button
            type="button"
            onClick={() => onNavigate(`/learn/${nextTopic.slug}`)}
            className="text-right rounded-2xl bg-[#1E293B] border border-[#334155] hover:border-[#84CC16] p-4 flex items-center justify-end gap-3 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase text-[#94A3B8]">Next Topic</p>
              <p className="text-sm font-extrabold text-[#F8FAFC] truncate">{nextTopic.title}</p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#84CC16] shrink-0" />
          </button>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import { ArrowRight, BookOpen, Clock, ExternalLink, GraduationCap, Layers, Search } from 'lucide-react'
import { ACADEMY_META, ACADEMY_TOPICS, CATEGORY_DIRECTORY } from '../../data/academyData'

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced']

export default function LearnHomePage({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState('All')

  const cleanQuery = searchQuery.trim().toLowerCase()
  const filtered = ACADEMY_TOPICS.filter((topic) => {
    const matchesLevel = levelFilter === 'All' || topic.level === levelFilter
    if (!matchesLevel) return false
    if (!cleanQuery) return true
    return `${topic.title} ${topic.category} ${topic.summary} ${topic.sections.map((s) => s.heading).join(' ')}`
      .toLowerCase()
      .includes(cleanQuery)
  })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Breadcrumb + Page Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-[#F8FAFC] cursor-pointer"
          >
            Home
          </button>
          <span>/</span>
          <span className="text-[#A3E635]">Sales &amp; Business Academy</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#A3E635] mb-3">
              <GraduationCap className="w-4 h-4" />
              <span>16 Deep Pillar Guides • 25 Topic Categories</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
              The Complete Sales, Marketing &amp; Business Library
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#94A3B8] max-w-3xl">
              Select any topic below to open its full dedicated guide—complete with beginner explanations, step-by-step workflows, comparison tables, worked math, and primary source citations.
            </p>
            <p className="mt-1.5 text-[11px] font-bold text-[#64748B]">
              {ACADEMY_META.author} • Reviewed {ACADEMY_META.reviewedDate}
            </p>
          </div>

          <a
            href="https://www.saleshandy.com/cold-email-masterclass/introduction-cold-emailing"
            target="_blank"
            rel="noreferrer"
            className="btn-slate min-h-[44px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 shrink-0"
          >
            <span>Saleshandy Cold Email Masterclass</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#22D3EE]" />
          </a>
        </div>
      </div>

      {/* Search + Level Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ICP, Leads, Cold Email, SPIN, CAC, Incoterms..."
            aria-label="Search academy topics"
            className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-[#1E293B] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-sm text-[#F8FAFC] placeholder-[#64748B]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                levelFilter === lvl
                  ? 'bg-[#84CC16] text-[#0F172A] border-[#84CC16]'
                  : 'bg-[#1E293B] text-[#CBD5E1] border-[#334155] hover:border-[#475569]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Cards Grid (Each opens its own dedicated page /learn/:slug) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((topic) => (
          <button
            key={topic.slug}
            type="button"
            onClick={() => onNavigate(`/learn/${topic.slug}`)}
            className="text-left rounded-3xl bg-[#1E293B] border-2 border-[#334155] hover:border-[#84CC16] hover:-translate-y-0.5 p-6 flex flex-col justify-between gap-4 transition-all cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                <span className="text-[#22D3EE] uppercase tracking-wider truncate">
                  {topic.category}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#0F172A] border border-[#334155] text-[#A3E635] shrink-0">
                  {topic.level}
                </span>
              </div>

              <h2 className="text-lg font-extrabold text-[#F8FAFC] group-hover:text-[#A3E635] leading-snug">
                {topic.title}
              </h2>

              <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed line-clamp-3">
                {topic.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-[#334155] flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
                <Clock className="w-3.5 h-3.5" />
                <span>{topic.readTime}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#84CC16]">
                <span>Read Full Guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Full 25-Category Topic Cluster Directory */}
      <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#22D3EE]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">
            Complete 25-Category Learning Architecture
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_DIRECTORY.core15.map((cat) => (
            <button
              key={cat.num}
              type="button"
              onClick={() => onNavigate(`/learn/${cat.slug}`)}
              className="text-left rounded-2xl bg-[#0F172A] border border-[#334155] hover:border-[#84CC16] p-4 space-y-2 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#A3E635]">
                  {String(cat.num).padStart(2, '0')}. {cat.title}
                </p>
                <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
              </div>
              <ul className="space-y-1 text-[11px] text-[#94A3B8]">
                {cat.topics.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-[#334155] space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#22D3EE]">
            Specialized Growth Verticals (Categories 16–25)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {CATEGORY_DIRECTORY.specialized10.map((spec) => (
              <button
                key={spec.num}
                type="button"
                onClick={() =>
                  onNavigate(spec.route ? spec.route : `/learn/${spec.slug}`)
                }
                className="text-left rounded-2xl bg-[#0F172A] border border-[#334155] hover:border-[#22D3EE] p-3.5 space-y-1 cursor-pointer transition-colors"
              >
                <p className="text-xs font-extrabold text-[#22D3EE]">
                  {spec.num}. {spec.title}
                </p>
                <p className="text-[11px] text-[#94A3B8] leading-snug">{spec.focus}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

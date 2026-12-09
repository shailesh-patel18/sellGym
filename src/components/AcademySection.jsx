import { useState } from 'react'
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Link2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import {
  ACADEMY_META,
  ACADEMY_TOPICS,
  CATEGORY_DIRECTORY,
  QUIZ_QUESTIONS,
  TEMPLATES_LIBRARY,
  VERIFIED_CASE_STUDIES,
} from '../data/academyData'
import CalculatorsSuite from './CalculatorsSuite'

const HUB_VIEWS = [
  { id: 'guides', label: 'Pillar Guides (12)', icon: BookOpen },
  { id: 'templates', label: 'Templates & Scripts', icon: FileText },
  { id: 'quiz', label: 'Knowledge Quiz', icon: HelpCircle },
  { id: 'cases', label: 'Verified Case Studies', icon: TrendingUp },
  { id: 'directory', label: '25-Category Map', icon: Layers },
]

export default function AcademySection({ inSimulator = false, onBack }) {
  const [hubView, setHubView] = useState('guides')
  const [selectedId, setSelectedId] = useState(ACADEMY_TOPICS[0].id)
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedTplId, setCopiedTplId] = useState(null)

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  const cleanQuery = searchQuery.trim().toLowerCase()
  const filteredTopics = cleanQuery
    ? ACADEMY_TOPICS.filter((t) =>
        `${t.title} ${t.category} ${t.summary} ${t.sections.map((s) => `${s.heading} ${s.body}`).join(' ')}`
          .toLowerCase()
          .includes(cleanQuery),
      )
    : ACADEMY_TOPICS

  const activeTopic =
    filteredTopics.find((t) => t.id === selectedId) || filteredTopics[0] || ACADEMY_TOPICS[0]

  const openPillar = (pillarId) => {
    setHubView('guides')
    setSearchQuery('')
    setSelectedId(pillarId)
  }

  const handleCopyTemplate = async (tpl) => {
    try {
      await navigator.clipboard.writeText(tpl.content)
    } catch {
      // Ignore fallback
    }
    setCopiedTplId(tpl.id)
    setTimeout(() => setCopiedTplId(null), 2000)
  }

  const quizScore = QUIZ_QUESTIONS.reduce(
    (sum, q) => sum + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
    0,
  )

  return (
    <section
      id="academy"
      className={
        inSimulator
          ? 'max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 flex-1 space-y-8'
          : 'py-14 sm:py-20'
      }
    >
      <div className={inSimulator ? 'space-y-8' : 'max-w-6xl mx-auto px-4 sm:px-6 space-y-10'}>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#A3E635] mb-3">
              <GraduationCap className="w-4 h-4" />
              <span>The Complete Sales, Marketing &amp; Business Education Hub</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
              Learn Every Core Concept, Script, Formula &amp; Case Study
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#94A3B8] max-w-3xl">
              Built around pillar-and-cluster topics—from ICP, Leads vs. Prospects, Cold Email Deliverability, SPIN &amp; MEDDIC, to Unit Economics, Incoterms® 2020, and verified growth case studies.
            </p>
            <p className="mt-1.5 text-[11px] font-bold text-[#64748B]">
              {ACADEMY_META.author} • Reviewed {ACADEMY_META.reviewedDate} • {ACADEMY_META.editorialPolicy}
            </p>
          </div>

          {inSimulator && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-lime min-h-[44px] px-5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0"
            >
              Back to Missions
            </button>
          )}
        </div>

        {/* Hub Navigation Tabs */}
        <div
          id="academy-resources"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
          role="tablist"
          aria-label="Education hub sections"
        >
          {HUB_VIEWS.map((view) => {
            const Icon = view.icon
            const active = hubView === view.id
            return (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHubView(view.id)}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 border-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#84CC16] text-[#0F172A] border-[#84CC16]'
                    : 'bg-[#1E293B] text-[#CBD5E1] border-[#334155] hover:border-[#475569]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{view.label}</span>
              </button>
            )
          })}
        </div>

        {/* TAB 1: PILLAR GUIDES */}
        {hubView === 'guides' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Sidebar: Search + Topic Menu */}
            <div className="lg:col-span-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ICP, SPIN, CAC, Incoterms..."
                  aria-label="Search sales topics"
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-2xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] placeholder-[#64748B]"
                />
              </div>

              <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
                {filteredTopics.length === 0 ? (
                  <div className="rounded-2xl bg-[#1E293B] border border-[#334155] p-4 text-xs text-[#94A3B8]">
                    No topics match &ldquo;{searchQuery}&rdquo;. Try searching ICP, Cold Email, SPIN, or CAC.
                  </div>
                ) : (
                  filteredTopics.map((topic, idx) => {
                    const isSelected = topic.id === activeTopic.id
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedId(topic.id)}
                        className={`w-full text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1E293B] border-[#84CC16] shadow-[0_10px_30px_-12px_rgba(132,204,22,0.3)]'
                            : 'bg-[#1E293B]/60 border-[#334155] hover:border-[#475569]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                          <span className={isSelected ? 'text-[#A3E635]' : 'text-[#22D3EE]'}>
                            {String(idx + 1).padStart(2, '0')} • {topic.category}
                          </span>
                          <span className="text-[#64748B] shrink-0">{topic.readTime}</span>
                        </div>
                        <p className="text-sm font-extrabold text-[#F8FAFC] leading-snug">
                          {topic.title}
                        </p>
                      </button>
                    )
                  })
                )}
              </div>

              {/* Featured Saleshandy Masterclass Link */}
              <a
                href="https://www.saleshandy.com/cold-email-masterclass/introduction-cold-emailing"
                target="_blank"
                rel="noreferrer"
                className="block rounded-2xl bg-[#0F172A] border-2 border-[#22D3EE]/50 hover:border-[#22D3EE] p-4 space-y-1 transition-colors"
              >
                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#22D3EE]">
                  <span>External Masterclass</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
                <p className="text-sm font-extrabold text-[#F8FAFC]">
                  Saleshandy Cold Email Masterclass
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Introduction to cold emailing, targeting, DNS setup, copywriting &amp; follow-ups.
                </p>
              </a>
            </div>

            {/* Right: Active Pillar Article */}
            <article className="lg:col-span-8 rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-[#334155]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
                    <BookOpen className="w-4 h-4" />
                    <span>{activeTopic.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A3E635] bg-[#84CC16]/15 border border-[#84CC16]/40 rounded-full px-2.5 py-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Source-Verified • Updated {ACADEMY_META.reviewedDate}</span>
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">
                  {activeTopic.title}
                </h3>

                <div className="mt-3 rounded-2xl bg-[#0F172A] border border-[#84CC16]/40 p-3.5 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#84CC16] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-semibold text-[#F8FAFC]">
                    <strong className="text-[#A3E635]">Core Principle: </strong>
                    {activeTopic.keyTakeaway}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {activeTopic.sections.map((sec) => (
                  <div key={sec.heading} className="space-y-2">
                    <h4 className="text-base font-extrabold text-[#F8FAFC]">{sec.heading}</h4>
                    <p className="text-sm text-[#CBD5E1] leading-relaxed">{sec.body}</p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-1.5 pt-1">
                        {sec.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-start gap-2 text-xs sm:text-sm text-[#94A3B8]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {/* Internal Cluster Links */}
              {activeTopic.relatedIds && activeTopic.relatedIds.length > 0 && (
                <div className="pt-4 border-t border-[#334155] space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>Connected Topic Clusters</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeTopic.relatedIds.map((relId) => {
                      if (relId === 'calculators') {
                        return (
                          <a
                            key={relId}
                            href="#calculators"
                            className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#84CC16] text-xs font-bold text-[#A3E635]"
                          >
                            Open Interactive Calculators →
                          </a>
                        )
                      }
                      if (relId === 'case-studies') {
                        return (
                          <button
                            key={relId}
                            type="button"
                            onClick={() => setHubView('cases')}
                            className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#84CC16] text-xs font-bold text-[#A3E635] cursor-pointer"
                          >
                            Explore Verified Case Studies →
                          </button>
                        )
                      }
                      const relTopic = ACADEMY_TOPICS.find((t) => t.id === relId)
                      if (!relTopic) return null
                      return (
                        <button
                          key={relId}
                          type="button"
                          onClick={() => openPillar(relId)}
                          className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#84CC16] text-xs font-bold text-[#CBD5E1] cursor-pointer"
                        >
                          {relTopic.title.split(':')[0]} →
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Verified Primary Sources */}
              <div className="pt-4 border-t border-[#334155] space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8]">
                  Primary Reference Sources
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeTopic.sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] border border-[#334155] hover:border-[#22D3EE] px-3 py-1.5 text-xs font-bold text-[#22D3EE] transition-colors"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          </div>
        )}

        {/* TAB 2: FREE TEMPLATES & SCRIPTS LIBRARY */}
        {hubView === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {TEMPLATES_LIBRARY.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#22D3EE]/15 text-[#22D3EE]">
                      {tpl.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyTemplate(tpl)}
                      className="btn-lime min-h-[36px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedTplId === tpl.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Template</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-[#F8FAFC]">{tpl.title}</h3>
                    <p className="text-xs text-[#94A3B8] mt-1">{tpl.whenToUse}</p>
                  </div>

                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#E2E8F0] bg-[#0F172A] border border-[#334155] rounded-2xl p-4 leading-relaxed">
                    {tpl.content}
                  </pre>
                </div>

                <p className="text-[11px] font-semibold text-[#A3E635]">{tpl.sourceNote}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: INTERACTIVE KNOWLEDGE QUIZ */}
        {hubView === 'quiz' && (
          <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#334155]">
              <div>
                <h3 className="text-xl font-extrabold text-[#F8FAFC] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#F59E0B]" />
                  <span>Sales, Deliverability &amp; Unit Economics Check</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                  Test your grasp of real-world standards—all answers cite primary sources.
                </p>
              </div>

              {quizSubmitted && (
                <div className="flex items-center gap-3">
                  <span className="px-3.5 py-1.5 rounded-xl bg-[#84CC16]/20 border border-[#84CC16] text-sm font-extrabold text-[#A3E635]">
                    Score: {quizScore} / {QUIZ_QUESTIONS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({})
                      setQuizSubmitted(false)
                    }}
                    className="btn-slate min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {QUIZ_QUESTIONS.map((q, qIdx) => {
                const chosen = quizAnswers[q.id]
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#0F172A] border border-[#334155] p-5 space-y-3"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#22D3EE]">
                      Question {qIdx + 1} • {q.topic}
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-[#F8FAFC]">
                      {q.question}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx
                        const isRight = oIdx === q.correctIndex
                        let cls = 'bg-[#1E293B] border-[#334155] text-[#CBD5E1] hover:border-[#22D3EE]'
                        if (quizSubmitted) {
                          if (isRight) {
                            cls = 'bg-[#84CC16]/15 border-[#84CC16] text-[#A3E635]'
                          } else if (isPicked && !isRight) {
                            cls = 'bg-[#EF4444]/15 border-[#EF4444] text-rose-300'
                          }
                        } else if (isPicked) {
                          cls = 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                            }
                            className={`w-full text-left rounded-xl border-2 px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isRight && (
                              <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                            )}
                            {quizSubmitted && isPicked && !isRight && (
                              <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {quizSubmitted && (
                      <p className="text-xs text-[#94A3B8] pt-1">
                        <strong className="text-[#22D3EE]">Explanation: </strong>
                        {q.explanation}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>

            {!quizSubmitted && (
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < QUIZ_QUESTIONS.length}
                onClick={() => setQuizSubmitted(true)}
                className="btn-lime min-h-[48px] px-6 rounded-2xl text-sm font-extrabold cursor-pointer disabled:opacity-50"
              >
                Check Answers ({Object.keys(quizAnswers).length}/{QUIZ_QUESTIONS.length} Answered)
              </button>
            )}
          </div>
        )}

        {/* TAB 4: VERIFIED CASE STUDIES */}
        {hubView === 'cases' && (
          <div id="case-studies" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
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

                  <h3 className="text-lg font-extrabold text-[#F8FAFC] leading-snug">
                    {cs.headline}
                  </h3>

                  <div className="space-y-2 text-xs text-[#CBD5E1] leading-relaxed">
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
                  <p className="text-xs text-[#FBBF24] font-semibold">
                    Takeaway: {cs.lesson}
                  </p>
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
        )}

        {/* TAB 5: FULL 25-CATEGORY TOPIC CLUSTER DIRECTORY */}
        {hubView === 'directory' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 space-y-5">
              <div>
                <h3 className="text-xl font-extrabold text-[#F8FAFC]">
                  15 Core Sales, Marketing &amp; Business Pillars
                </h3>
                <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                  Click any category to open its source-verified Pillar Guide.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {CATEGORY_DIRECTORY.core15.map((cat) => (
                  <button
                    key={cat.num}
                    type="button"
                    onClick={() => openPillar(cat.pillarId)}
                    className="text-left rounded-2xl bg-[#0F172A] border border-[#334155] hover:border-[#84CC16] p-4 space-y-2 cursor-pointer transition-colors"
                  >
                    <p className="text-xs font-extrabold text-[#A3E635]">
                      {String(cat.num).padStart(2, '0')}. {cat.title}
                    </p>
                    <ul className="space-y-1 text-[11px] text-[#94A3B8]">
                      {cat.topics.map((t) => (
                        <li key={t}>• {t}</li>
                      ))}
                    </ul>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 space-y-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#F8FAFC]">
                  10 Specialized Growth &amp; Industry Verticals (Categories 16–25)
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1">
                  Specialized topic clusters expanding authority across e-commerce, international trade, pricing, and SEO.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {CATEGORY_DIRECTORY.specialized10.map((spec) => (
                  <div
                    key={spec.num}
                    className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 space-y-1"
                  >
                    <p className="text-xs font-extrabold text-[#22D3EE]">
                      {spec.num}. {spec.title}
                    </p>
                    <p className="text-[11px] text-[#94A3B8] leading-snug">{spec.focus}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Always-Visible Calculators Suite */}
        <CalculatorsSuite />
      </div>
    </section>
  )
}

import { useState } from 'react'
import { ArrowLeft, Check, Copy, FileText } from 'lucide-react'
import { TEMPLATES_LIBRARY } from '../../data/academyData'

const CATS = ['All', 'Cold Email', 'Follow-Up', 'Cold Call', 'Discovery', 'Objection Handling']

export default function TemplatesPage({ onNavigate }) {
  const [catFilter, setCatFilter] = useState('All')
  const [copiedId, setCopiedId] = useState(null)

  const filtered = TEMPLATES_LIBRARY.filter(
    (t) => catFilter === 'All' || t.category === catFilter,
  )

  const handleCopy = async (tpl) => {
    try {
      await navigator.clipboard.writeText(tpl.content)
    } catch {
      // Ignore fallback
    }
    setCopiedId(tpl.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
          <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#F8FAFC] cursor-pointer">
            Home
          </button>
          <span>/</span>
          <span className="text-[#A3E635]">Templates &amp; Scripts Library</span>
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
        <div className="inline-flex items-center gap-2 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
          <FileText className="w-4 h-4" />
          <span>Copy-Ready Playbooks</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F8FAFC]">
          Free Sales Templates, Cold Call Scripts &amp; Question Banks
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl">
          Every script is structured around verified methodologies (Saleshandy Masterclass, Gong Labs call data, Huthwaite SPIN, and FTC CAN-SPAM compliance).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
              catFilter === cat
                ? 'bg-[#84CC16] text-[#0F172A] border-[#84CC16]'
                : 'bg-[#1E293B] text-[#CBD5E1] border-[#334155] hover:border-[#475569]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((tpl) => (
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
                  onClick={() => handleCopy(tpl)}
                  className="btn-lime min-h-[36px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === tpl.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === tpl.id ? 'Copied' : 'Copy Template'}</span>
                </button>
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#F8FAFC]">{tpl.title}</h2>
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
    </div>
  )
}

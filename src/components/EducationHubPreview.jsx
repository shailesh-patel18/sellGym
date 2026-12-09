import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  FileText,
  GraduationCap,
  TrendingUp,
  Youtube,
} from 'lucide-react'

const HUB_CARDS = [
  {
    route: '/learn',
    icon: BookOpen,
    badge: '16 Deep Guides • 25 Categories',
    title: 'Sales & Business Academy',
    desc: 'In-depth, source-verified guides on ICPs, Leads vs. Prospects, Cold Emailing (Saleshandy), SPIN, Challenger, Sandler, MEDDIC & Incoterms®.',
    accent: 'text-[#A3E635] border-[#84CC16]/40 hover:border-[#84CC16]',
  },
  {
    route: '/calculators',
    icon: Calculator,
    badge: '6 Interactive Tools',
    title: 'Sales & Unit Economics Calculators',
    desc: 'Calculate Cold Email Pipeline, CAC & LTV (3:1 benchmark), Sales Velocity, OTE Commission Accelerators, Ad ROAS & Reverse Quotas.',
    accent: 'text-[#22D3EE] border-[#22D3EE]/40 hover:border-[#22D3EE]',
  },
  {
    route: '/templates',
    icon: FileText,
    badge: 'Copy-Ready Scripts',
    title: 'Templates & Objection Scripts',
    desc: 'Ready-to-use Cold Emails, Gong Labs Cold Call Openers, SPIN/MEDDIC Question Banks & Price Objection Responses.',
    accent: 'text-[#FBBF24] border-[#F59E0B]/40 hover:border-[#F59E0B]',
  },
  {
    route: '/quizzes',
    icon: Award,
    badge: 'Knowledge Checks',
    title: 'Interactive Sales Quizzes',
    desc: 'Test yourself on funnel definitions, Google <0.3% spam rules, SPIN Selling research & LTV:CAC benchmarks with explanations.',
    accent: 'text-[#A3E635] border-[#334155] hover:border-[#84CC16]',
  },
  {
    route: '/case-studies',
    icon: TrendingUp,
    badge: 'Primary Disclosures',
    title: 'Verified Case Studies',
    desc: 'Analyze real documented growth loops from Dropbox, Slack (S-1 filing), and Baymard Institute checkout usability research.',
    accent: 'text-[#22D3EE] border-[#334155] hover:border-[#22D3EE]',
  },
  {
    route: '/videos',
    icon: Youtube,
    badge: '@veertheboos',
    title: 'YouTube Learning Channel',
    desc: 'Watch live sales breakdowns, founder lessons, and real-world business videos directly from the @veertheboos YouTube channel.',
    accent: 'text-[#FCA5A5] border-[#EF4444]/40 hover:border-[#EF4444]',
  },
]

export default function EducationHubPreview({ onNavigate }) {
  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#A3E635] mb-3">
            <GraduationCap className="w-4 h-4" />
            <span>Complete Learning Platform • Separate Focused Pages</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            Explore Every Pillar, Calculator, Script &amp; Case Study
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#94A3B8]">
            Jump straight into any dedicated learning section—every guide is researched from primary sources with zero hypothetical fluff.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {HUB_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <button
                key={card.route}
                type="button"
                onClick={() => onNavigate(card.route)}
                className={`text-left rounded-3xl bg-[#1E293B] border-2 p-6 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 cursor-pointer group ${card.accent}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-11 h-11 rounded-2xl bg-[#0F172A] border border-[#334155] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0F172A] border border-[#334155] text-[#CBD5E1]">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-[#F8FAFC]">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">{card.desc}</p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <span>Open Page</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

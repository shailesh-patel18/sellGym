import { CORE_BENEFITS } from '../data/landingData'

export default function FoundingPerks() {
  return (
    <section className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#84CC16] mb-2">
            Built to Fix Fear, Hesitation &amp; Boredom
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            Why Builders Train Inside SellGym
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#94A3B8] max-w-2xl mx-auto">
            People don&apos;t hesitate to reply to clients because they lack IQ—they hesitate
            because they haven&apos;t rehearsed in a zero-risk sandbox first.
          </p>
        </div>

        {/* 6 Core User Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_BENEFITS.map((benefit, idx) => (
            <div
              key={benefit.id}
              className={`rounded-3xl bg-[#1E293B] border p-6 flex flex-col justify-between transition-transform hover:-translate-y-0.5 ${
                idx === 0
                  ? 'border-[#84CC16]/70 shadow-[0_14px_35px_-15px_rgba(132,204,22,0.22)]'
                  : 'border-[#334155]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="w-11 h-11 rounded-2xl bg-[#0F172A] border border-[#334155] flex items-center justify-center text-2xl">
                    {benefit.emoji}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      idx === 0
                        ? 'bg-[#84CC16]/15 text-[#A3E635] border border-[#84CC16]/40'
                        : 'bg-[#0F172A] text-[#94A3B8] border border-[#334155]'
                    }`}
                  >
                    {benefit.badge}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-[#F8FAFC]">{benefit.title}</h3>
                <p className="mt-2 text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

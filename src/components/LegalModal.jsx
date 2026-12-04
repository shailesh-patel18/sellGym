import { ShieldCheck, X } from 'lucide-react'

export default function LegalModal({ isOpen, tab = 'terms', onClose }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 shadow-2xl relative space-y-4 max-h-[85vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close legal modal"
          className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-[#0F172A] border border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#84CC16]">
          <ShieldCheck className="w-4 h-4" />
          <span>{tab === 'privacy' ? 'Privacy Policy' : 'Terms of Service & Copyright'}</span>
        </div>

        <h2 className="text-xl font-extrabold text-[#F8FAFC]">
          {tab === 'privacy' ? 'SellGym Privacy Policy' : 'SellGym Terms of Service'}
        </h2>

        {tab === 'terms' ? (
          <div className="space-y-3 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            <p>
              <strong>1. Proprietary Simulation Content:</strong> All SellGym lessons, buyer
              personas, reply banks, scoring heuristics, and Swipe Vault playbooks are copyright ©{' '}
              {new Date().getFullYear()} SellGym. Automated scraping, bulk extraction, or
              redistribution of curriculum endpoints without written permission is prohibited.
            </p>
            <p>
              <strong>2. Free Open Beta Access:</strong> SellGym is currently free to play. Any
              future optional paid features will never charge you automatically without explicit
              opt-in checkout.
            </p>
            <p>
              <strong>3. Educational Simulations:</strong> Simulated deal values (`$`), ROAS, and
              buyer replies are training scenarios designed for skill practice.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            <p>
              <strong>1. What We Collect:</strong> When you register or play SellGym, we store your
              account profile (name, email, role), salted password hash, progression stats (XP,
              streaks, hearts, badges), and simulation submissions.
            </p>
            <p>
              <strong>2. How We Use Play Data:</strong> Aggregated, anonymized simulation choices
              and drop-off metrics help us improve buyer realism and curriculum pacing. We never
              sell your personal email to third-party spammers.
            </p>
            <p>
              <strong>3. Account Deletion:</strong> Contact us via{' '}
              <a
                href="https://www.youtube.com/@veertheboos"
                target="_blank"
                rel="noreferrer"
                className="text-[#22D3EE] underline"
              >
                @veertheboos
              </a>{' '}
              to request account or data removal anytime.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="btn-lime w-full min-h-[46px] rounded-xl text-xs font-extrabold cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  )
}

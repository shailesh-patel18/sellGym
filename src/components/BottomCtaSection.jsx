import { ArrowRight, Flame, LogIn } from 'lucide-react'

export default function BottomCtaSection({ user, onOpenAuth, onEnterSimulator }) {
  return (
    <section id="enter-world" className="py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="rounded-[2rem] bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-2 border-[#334155] p-6 sm:p-10 text-center shadow-[0_24px_60px_-15px_rgba(2,6,23,0.9)]">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-3.5 py-1 text-xs font-extrabold text-[#A3E635] mb-4">
            <Flame className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
            <span>100% Free Access • No Credit Card Needed</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F8FAFC]">
            Ready to Step Into the Sales World Simulator?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#94A3B8] max-w-xl mx-auto">
            Create your free account in 10 seconds to enter the browser simulator—practice cold
            inboxes, live buyer chats, and $1,000 ad budget sandboxes right now.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            {user ? (
              <button
                type="button"
                onClick={onEnterSimulator}
                className="btn-lime min-h-[54px] px-8 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer w-full sm:w-auto"
              >
                <span>Enter Sales World Simulator</span>
                <ArrowRight className="w-5 h-5 stroke-[2.75]" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="btn-lime min-h-[54px] px-8 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer w-full sm:w-auto"
                >
                  <span>Create Free Account &amp; Start</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.75]" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="btn-slate min-h-[54px] px-6 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  <LogIn className="w-4 h-4 text-[#84CC16]" />
                  <span>Login</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

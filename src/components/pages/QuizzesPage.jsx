import { useState } from 'react'
import { ArrowLeft, Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { QUIZ_QUESTIONS } from '../../data/academyData'

export default function QuizzesPage({ onNavigate }) {
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  const quizScore = QUIZ_QUESTIONS.reduce(
    (sum, q) => sum + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
    0,
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
          <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#F8FAFC] cursor-pointer">
            Home
          </button>
          <span>/</span>
          <span className="text-[#FBBF24]">Interactive Sales Quizzes</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/learn')}
          className="btn-slate min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Review Study Guides</span>
        </button>
      </div>

      <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#334155]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] flex items-center gap-2.5">
              <Award className="w-6 h-6 text-[#F59E0B]" />
              <span>Sales, Deliverability &amp; Unit Economics Quiz</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
              Test your mastery of verified frameworks—Gartner, Huthwaite SPIN, Google Sender Guidelines, Bessemer LTV:CAC, and ICC Incoterms® 2020.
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
                <p className="text-sm sm:text-base font-extrabold text-[#F8FAFC]">{q.question}</p>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = chosen === oIdx
                    const isRight = oIdx === q.correctIndex
                    let cls = 'bg-[#1E293B] border-[#334155] text-[#CBD5E1] hover:border-[#22D3EE]'
                    if (quizSubmitted) {
                      if (isRight) cls = 'bg-[#84CC16]/15 border-[#84CC16] text-[#A3E635]'
                      else if (isPicked && !isRight) cls = 'bg-[#EF4444]/15 border-[#EF4444] text-rose-300'
                    } else if (isPicked) {
                      cls = 'bg-[#22D3EE]/15 border-[#22D3EE] text-[#F8FAFC]'
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`w-full text-left rounded-xl border-2 px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {quizSubmitted && isRight && <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />}
                        {quizSubmitted && isPicked && !isRight && <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" />}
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
    </div>
  )
}

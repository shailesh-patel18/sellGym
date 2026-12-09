import { useState } from 'react'
import ArticleDetailPage from './pages/ArticleDetailPage'
import CalculatorsPage from './pages/CalculatorsPage'
import CaseStudiesPage from './pages/CaseStudiesPage'
import LearnHomePage from './pages/LearnHomePage'
import QuizzesPage from './pages/QuizzesPage'
import TemplatesPage from './pages/TemplatesPage'

export default function AcademySection({ inSimulator = false, onBack }) {
  const [subRoute, setSubRoute] = useState('/learn')

  const handleNavigate = (path) => {
    if (path === '/' && onBack) {
      onBack()
      return
    }
    setSubRoute(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={inSimulator ? 'w-full pb-20 md:pb-6 flex-1' : 'w-full'}>
      {inSimulator && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] pb-4">
          <div className="flex flex-wrap gap-2">
            {[
              { path: '/learn', label: 'Guides (16)' },
              { path: '/calculators', label: 'Calculators (6)' },
              { path: '/templates', label: 'Templates' },
              { path: '/quizzes', label: 'Quizzes' },
              { path: '/case-studies', label: 'Case Studies' },
            ].map((tab) => (
              <button
                key={tab.path}
                type="button"
                onClick={() => handleNavigate(tab.path)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                  subRoute === tab.path || (tab.path === '/learn' && subRoute.startsWith('/learn/'))
                    ? 'bg-[#84CC16] text-[#0F172A] border-[#84CC16]'
                    : 'bg-[#1E293B] text-[#CBD5E1] border-[#334155] hover:border-[#475569]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-lime min-h-[38px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Back to Missions
            </button>
          )}
        </div>
      )}

      {subRoute === '/calculators' ? (
        <CalculatorsPage onNavigate={handleNavigate} />
      ) : subRoute === '/templates' ? (
        <TemplatesPage onNavigate={handleNavigate} />
      ) : subRoute === '/quizzes' ? (
        <QuizzesPage onNavigate={handleNavigate} />
      ) : subRoute === '/case-studies' ? (
        <CaseStudiesPage onNavigate={handleNavigate} />
      ) : subRoute.startsWith('/learn/') ? (
        <ArticleDetailPage slug={subRoute.slice('/learn/'.length)} onNavigate={handleNavigate} />
      ) : (
        <LearnHomePage onNavigate={handleNavigate} />
      )}
    </div>
  )
}

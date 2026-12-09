import { ArrowLeft } from 'lucide-react'
import YouTubeSection from '../YouTubeSection'

export default function VideosPage({ onNavigate }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
          <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#F8FAFC] cursor-pointer">
            Home
          </button>
          <span>/</span>
          <span className="text-[#FCA5A5]">YouTube Channel (@veertheboos)</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/learn')}
          className="btn-slate min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Explore Sales Academy</span>
        </button>
      </div>

      <YouTubeSection />
    </div>
  )
}

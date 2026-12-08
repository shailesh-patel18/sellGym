import { useEffect, useState } from 'react'
import { ExternalLink, Play, Youtube } from 'lucide-react'
import { apiClient } from '../engine/apiClient'

const CHANNEL_VIDEOS_URL = 'https://www.youtube.com/@veertheboos/videos'
const CHANNEL_SUBSCRIBE_URL = 'https://www.youtube.com/@veertheboos?sub_confirmation=1'

export default function YouTubeSection() {
  const [feed, setFeed] = useState({
    channelName: 'VEER | The Boss Monkey',
    channelHandle: '@veertheboos',
    channelUrl: CHANNEL_VIDEOS_URL,
    subscribeUrl: CHANNEL_SUBSCRIBE_URL,
    videos: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    apiClient
      .getYouTubeVideos()
      .then((res) => {
        if (active && res) setFeed(res)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section id="youtube-channel" className="py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#1E293B] via-[#172033] to-[#0F172A] border-2 border-[#EF4444]/40 p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(239,68,68,0.18)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#334155]">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FCA5A5]">
                <Youtube className="w-4 h-4 text-[#EF4444]" />
                <span>Official YouTube Channel • {feed.channelHandle || '@veertheboos'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F8FAFC]">
                Watch Real Sales &amp; Business Breakdowns on {feed.channelName}
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-2xl">
                Pair your daily SellGym simulations with real-world founder lessons, cold outreach
                teardowns, and live build-in-public videos on YouTube.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={feed.channelUrl || CHANNEL_VIDEOS_URL}
                target="_blank"
                rel="noreferrer"
                className="min-h-[46px] px-5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Youtube className="w-4 h-4" />
                <span>Watch All Videos</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={feed.subscribeUrl || CHANNEL_SUBSCRIBE_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-slate min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
              >
                <span>Subscribe Free</span>
              </a>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3 space-y-3 animate-pulse"
                >
                  <div className="aspect-video rounded-xl bg-[#1E293B]" />
                  <div className="h-4 w-4/5 rounded bg-[#1E293B]" />
                  <div className="h-3 w-1/3 rounded bg-[#1E293B]" />
                </div>
              ))}
            </div>
          ) : feed.videos && feed.videos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {feed.videos.slice(0, 6).map((video) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl bg-[#0F172A] border border-[#334155] hover:border-[#EF4444]/70 overflow-hidden flex flex-col transition-all hover:-translate-y-0.5"
                >
                  <div className="relative aspect-video bg-[#020617] overflow-hidden">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-[#EF4444]/95 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#F8FAFC] group-hover:text-[#FCA5A5] line-clamp-2 leading-snug">
                      {video.title}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#94A3B8]">
                      <span>
                        {video.published
                          ? new Date(video.published).toLocaleDateString()
                          : 'YouTube Video'}
                      </span>
                      <span className="text-[#EF4444] inline-flex items-center gap-1">
                        Watch <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <a
              href={CHANNEL_VIDEOS_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-[#0F172A] border border-[#334155] hover:border-[#EF4444] p-5 flex items-center justify-between gap-4 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-12 h-12 rounded-2xl bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center shrink-0">
                  <Play className="w-6 h-6 text-[#EF4444] fill-[#EF4444]" />
                </span>
                <div>
                  <p className="text-base font-extrabold text-[#F8FAFC]">
                    Explore @veertheboos Videos on YouTube
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    Watch the latest sales strategy, founder mindset &amp; marketing videos directly on YouTube.
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-[#EF4444] shrink-0 inline-flex items-center gap-1">
                Open Channel <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

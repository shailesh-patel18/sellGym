import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  Award,
  Check,
  Copy,
  DollarSign,
  Download,
  Flame,
  Share2,
  Snowflake,
  Star,
  Trash2,
  Trophy,
  Youtube,
} from 'lucide-react'
import { analytics } from '../engine/analytics'
import { apiClient } from '../engine/apiClient'
import { GAME_DATA, getPlayerRank } from '../engine/SimulationEngine'
import { isLevelComplete } from '../engine/userDatabase'
import ComingSoonProCard from './ComingSoonProCard'

export default function ProfileView({ record, onBack, onMarkProInterested, onDeleteAccount }) {
  const canvasRef = useRef(null)
  const [certPreviewUrl, setCertPreviewUrl] = useState('')
  const [copiedProfile, setCopiedProfile] = useState(false)
  const [copiedRef, setCopiedRef] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [telemetry, setTelemetry] = useState(() => analytics.getSummary(record.profile.email))

  useEffect(() => {
    apiClient
      .getAnalyticsSummary()
      .then((serverSummary) => {
        if (serverSummary && typeof serverSummary.lessonStarted === 'number') {
          setTelemetry(serverSummary)
        }
      })
      .catch(() => {})
  }, [])

  const rankInfo = getPlayerRank(record.xp || 0)
  const totalStars = Object.values(record.lessonStars || {}).reduce((s, v) => s + v, 0)
  const completedLevels = GAME_DATA.levels.filter((lvl) =>
    isLevelComplete(lvl.id, record.lessonStars || {}),
  )
  const certLevel = completedLevels[completedLevels.length - 1] ||
    GAME_DATA.levels[0] || { number: 1, title: 'Foundations', belt: 'White Belt' }

  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://sellgym.app'
  const referralUrl = `${origin}/?ref=${record.profile.referralCode || 'SELLGYM'}`

  const generateCertificate = (levelObj) => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = 1000
    canvas.height = 620
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#0F172A'
    ctx.fillRect(0, 0, 1000, 620)

    ctx.strokeStyle = '#84CC16'
    ctx.lineWidth = 8
    ctx.strokeRect(24, 24, 952, 572)

    ctx.strokeStyle = '#334155'
    ctx.lineWidth = 2
    ctx.strokeRect(42, 42, 916, 536)

    ctx.fillStyle = '#84CC16'
    ctx.font = '800 22px sans-serif'
    ctx.fillText('SELLGYM • FLIGHT SIMULATOR FOR SALES & MARKETING', 72, 105)

    ctx.fillStyle = '#22D3EE'
    ctx.font = '700 18px sans-serif'
    ctx.fillText('OFFICIAL SKILL CERTIFICATION', 72, 150)

    ctx.fillStyle = '#F8FAFC'
    ctx.font = '800 48px sans-serif'
    ctx.fillText(record.profile.name, 72, 235)

    ctx.fillStyle = '#94A3B8'
    ctx.font = '600 22px sans-serif'
    ctx.fillText(
      `Rank: ${rankInfo.title} • ${record.xp} XP • $${record.pipelineRevenue.toLocaleString()} Simulated Deals`,
      72,
      285,
    )

    ctx.fillStyle = '#F59E0B'
    ctx.font = '800 32px sans-serif'
    ctx.fillText(`Level ${levelObj.number}: ${levelObj.title} (${levelObj.belt})`, 72, 370)

    ctx.fillStyle = '#CBD5E1'
    ctx.font = '600 18px sans-serif'
    ctx.fillText(
      `Badges Earned: ${record.badges.length} / ${GAME_DATA.badges.length}   •   Total Stars: ${totalStars} ★`,
      72,
      440,
    )

    ctx.fillStyle = '#64748B'
    ctx.font = '600 16px sans-serif'
    ctx.fillText(`Issued ${new Date().toLocaleDateString()} via SellGym (@veertheboos)`, 72, 530)

    setCertPreviewUrl(canvas.toDataURL('image/png'))
  }

  const handleCopyShareProfile = async () => {
    const text = `${record.profile.name} on SellGym: Rank "${rankInfo.title}" | ${record.xp} XP | $${record.pipelineRevenue.toLocaleString()} closed in simulated deals | ${record.badges.length}/${GAME_DATA.badges.length} badges!`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Ignore fallback
    }
    setCopiedProfile(true)
    setTimeout(() => setCopiedProfile(false), 2500)
  }

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl)
    } catch {
      // Ignore fallback
    }
    setCopiedRef(true)
    setTimeout(() => setCopiedRef(false), 2500)
  }

  return (
    <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-6">
      {/* Shareable Profile Card */}
      <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#334155]">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
              Shareable Player Profile • {record.profile.role}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] mt-1">
              {record.profile.name}{' '}
              <span className="text-base font-extrabold text-[#84CC16]">• {rankInfo.title}</span>
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareProfile}
              className="btn-slate min-h-[44px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedProfile ? (
                <Check className="w-4 h-4 text-[#84CC16]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedProfile ? 'Profile Copied!' : 'Share Stats'}</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="btn-lime min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Back to Missions
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total XP', val: `${record.xp}`, icon: Award, color: 'text-[#FBBF24]' },
            {
              label: 'Pipeline Closed',
              val: `$${record.pipelineRevenue.toLocaleString()}`,
              icon: DollarSign,
              color: 'text-[#A3E635]',
            },
            { label: 'Streak', val: `${record.streak} Days`, icon: Flame, color: 'text-[#F59E0B]' },
            {
              label: 'Freezes',
              val: `${record.streakFreezes}`,
              icon: Snowflake,
              color: 'text-[#22D3EE]',
            },
            { label: 'Stars Earned', val: `${totalStars} ★`, icon: Star, color: 'text-[#FBBF24]' },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5"
              >
                <p className="text-[10px] font-extrabold uppercase text-[#94A3B8] flex items-center gap-1">
                  <Icon className={`w-3.5 h-3.5 ${stat.color}`} />
                  {stat.label}
                </p>
                <p className={`text-lg font-extrabold mt-1 ${stat.color}`}>{stat.val}</p>
              </div>
            )
          })}
        </div>

        {/* Referral & YouTube Community Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#0F172A] border border-[#84CC16]/40 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#A3E635]">
              <span className="inline-flex items-center gap-1.5">
                <Share2 className="w-4 h-4" />
                <span>Invite 2 Friends → +200 XP &amp; +1 Freeze</span>
              </span>
              <span>{record.referralCount || 0}/2 Joined</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={referralUrl}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#1E293B] border border-[#334155] text-xs font-mono text-[#CBD5E1]"
              />
              <button
                type="button"
                onClick={handleCopyReferral}
                className="btn-lime min-h-[40px] px-4 rounded-xl text-xs font-extrabold cursor-pointer shrink-0"
              >
                {copiedRef ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>

          <a
            href="https://www.youtube.com/@veertheboos/videos"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl bg-[#0F172A] border border-[#EF4444]/50 hover:border-[#EF4444] p-4 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center shrink-0">
                <Youtube className="w-6 h-6 text-[#EF4444]" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#F8FAFC]">
                  Follow SellGym on YouTube
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Daily cold email teardowns &amp; build-in-public updates (@veertheboos)
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#EF4444] shrink-0">Watch →</span>
          </a>
        </div>

        {/* LinkedIn Level Certificate Generator */}
        <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#F8FAFC]">
                Level Certificate Generator (LinkedIn Ready)
              </h2>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Generate a PNG certificate for {certLevel.title} ({certLevel.belt}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => generateCertificate(certLevel)}
              className="btn-amber min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Generate Certificate PNG
            </button>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {certPreviewUrl && (
            <div className="space-y-3">
              <img
                src={certPreviewUrl}
                alt="SellGym Level Certificate"
                className="w-full rounded-xl border border-[#334155]"
              />
              <a
                href={certPreviewUrl}
                download={`sellgym-level-${certLevel.number}-certificate.png`}
                className="btn-lime min-h-[44px] px-5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Certificate PNG</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* 32-Badge Trophy Wall */}
      <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#F8FAFC] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#F59E0B]" />
            <span>
              Trophy Wall ({record.badges.length} / {GAME_DATA.badges.length} Unlocked)
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {GAME_DATA.badges.map((badge) => {
            const unlocked = record.badges.includes(badge.id)
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-3.5 border text-left transition-all ${
                  unlocked
                    ? 'bg-[#0F172A] border-[#84CC16]/70 shadow-[0_0_18px_rgba(132,204,22,0.16)]'
                    : 'bg-[#0F172A]/40 border-[#334155]/50 opacity-50'
                }`}
              >
                <div className="text-2xl mb-1.5">{badge.icon}</div>
                <p className="text-xs font-extrabold text-[#F8FAFC]">{badge.name}</p>
                <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">{badge.desc}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Coming Soon & Live Personal Telemetry */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <ComingSoonProCard
          initialInterested={Boolean(record.proInterested)}
          onMarkInterested={onMarkProInterested}
        />

        <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#22D3EE]">
            <Activity className="w-4 h-4" />
            <span>Your Activity Telemetry ({record.profile.name})</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
              <span className="text-[#94A3B8] block text-[10px]">Lessons Started / Done</span>
              <strong className="text-[#F8FAFC]">
                {telemetry.lessonStarted} / {telemetry.lessonCompleted}
              </strong>
            </div>
            <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
              <span className="text-[#94A3B8] block text-[10px]">Stars / Hearts Lost</span>
              <strong className="text-[#FBBF24]">
                {telemetry.starsEarned} ★ / {telemetry.heartLost} ❤️
              </strong>
            </div>
            <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
              <span className="text-[#94A3B8] block text-[10px]">Drop-Offs Tracked</span>
              <strong className="text-[#EF4444]">
                {telemetry.dropoffCount}{' '}
                {telemetry.lastDropoffLessonId ? `(${telemetry.lastDropoffLessonId})` : ''}
              </strong>
            </div>
            <div className="rounded-xl bg-[#0F172A] border border-[#334155] p-2.5">
              <span className="text-[#94A3B8] block text-[10px]">AI &amp; Pro Waitlist Clicks</span>
              <strong className="text-[#A3E635]">{telemetry.proInterestClicked}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Account Management / Delete Data */}
      {onDeleteAccount && (
        <div className="rounded-3xl bg-[#1E293B] border-2 border-[#EF4444]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-[#F8FAFC]">Delete Account &amp; Data</h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              Permanently remove <strong className="text-[#CBD5E1]">{record.profile.email}</strong> and all saved progress from the database.
            </p>
          </div>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/50 hover:bg-[#EF4444]/25 text-xs font-extrabold text-rose-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete My Account</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true)
                  try {
                    await onDeleteAccount()
                  } finally {
                    setDeleting(false)
                  }
                }}
                className="min-h-[44px] px-4 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Confirm Permanent Delete'}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="btn-slate min-h-[44px] px-3.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  )
}

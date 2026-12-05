import { useState } from 'react'
import { BookmarkCheck, Check, Copy, Lock, Pencil, Save, Tag } from 'lucide-react'
import { FEATURE_FLAGS } from '../config/featureFlags'
import { soundEngine } from '../engine/soundEngine'

const VAULT_TAGS = ['All', 'Cold Email', 'Objection', 'Call', 'Ads', 'Boss']

export default function SwipeVaultView({ swipeVault, onUpdateTemplate, onBack }) {
  const [filterTag, setFilterTag] = useState('All')
  const [editingIdx, setEditingIdx] = useState(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftScript, setDraftScript] = useState('')
  const [draftTag, setDraftTag] = useState('Cold Email')
  const [copiedIdx, setCopiedIdx] = useState(null)

  const filtered = swipeVault
    .map((item, originalIdx) => ({ ...item, originalIdx }))
    .filter((item) => filterTag === 'All' || (item.tag || 'Cold Email') === filterTag)

  const startEdit = (item) => {
    soundEngine.playTap()
    setEditingIdx(item.originalIdx)
    setDraftTitle(item.title)
    setDraftScript(item.script)
    setDraftTag(item.tag || 'Cold Email')
  }

  const saveEdit = (idx) => {
    soundEngine.playWin()
    onUpdateTemplate(idx, { title: draftTitle, script: draftScript, tag: draftTag })
    setEditingIdx(null)
  }

  const handleCopy = async (script, idx) => {
    soundEngine.playTap()
    try {
      await navigator.clipboard.writeText(script)
    } catch {
      // Ignore fallback
    }
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  return (
    <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
      <div className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#334155]">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC] flex items-center gap-2">
              <BookmarkCheck className="w-6 h-6 text-[#F59E0B]" />
              <span>Personal Swipe Vault</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
              Every 3-star response auto-saves here. Copy, edit, and tag templates for real deals.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="btn-lime min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
          >
            Back to Missions
          </button>
        </div>

        {/* Tag Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {VAULT_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setFilterTag(tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer border ${
                filterTag === tag
                  ? 'bg-[#84CC16] text-[#0F172A] border-[#84CC16]'
                  : 'bg-[#0F172A] text-[#CBD5E1] border-[#334155] hover:border-[#64748B]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Hidden Premium Vault Teaser (behind feature flag for future paywall) */}
        {FEATURE_FLAGS.SHOW_PREMIUM_VAULT_TEASER && (
          <div className="rounded-2xl bg-[#0F172A] border-2 border-dashed border-[#F59E0B]/60 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-[#F59E0B]" />
              <div>
                <p className="text-sm font-extrabold text-[#FBBF24]">
                  Premium Vault: 50 Pro Templates
                </p>
                <p className="text-xs text-[#94A3B8]">
                  Battle-tested cold email, discovery &amp; enterprise redline scripts.
                </p>
              </div>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm font-bold text-[#F8FAFC]">
              Your Swipe Vault is empty right now.
            </p>
            <p className="text-xs text-[#94A3B8]">
              Earn 3★ on any lesson to unlock your first template.
            </p>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="btn-lime min-h-[48px] px-5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center cursor-pointer"
              >
                Back to Lesson →
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const isEditing = editingIdx === item.originalIdx
              return (
                <div
                  key={`${item.title}-${item.originalIdx}`}
                  className="rounded-2xl bg-[#0F172A] border border-[#334155] p-5 flex flex-col justify-between gap-3"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#1E293B] border border-[#334155] text-xs font-bold text-[#F8FAFC]"
                      />
                      <select
                        value={draftTag}
                        onChange={(e) => setDraftTag(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#1E293B] border border-[#334155] text-xs font-bold text-[#22D3EE]"
                      >
                        {VAULT_TAGS.filter((t) => t !== 'All').map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      <textarea
                        rows={4}
                        value={draftScript}
                        onChange={(e) => setDraftScript(e.target.value)}
                        className="w-full p-3 rounded-lg bg-[#1E293B] border border-[#334155] text-xs text-[#F8FAFC]"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(item.originalIdx)}
                        className="btn-lime w-full min-h-[40px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-sm font-extrabold text-[#F8FAFC]">
                            {item.title}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#22D3EE]/15 text-[#22D3EE]">
                            <Tag className="w-3 h-3" />
                            {item.tag || 'Cold Email'}
                          </span>
                        </div>
                        <pre className="whitespace-pre-wrap font-sans text-xs text-[#CBD5E1] bg-[#1E293B] border border-[#334155] rounded-xl p-3.5">
                          {item.script}
                        </pre>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.script, item.originalIdx)}
                          className="btn-slate flex-1 min-h-[40px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {copiedIdx === item.originalIdx ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="btn-slate px-3.5 min-h-[40px] rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

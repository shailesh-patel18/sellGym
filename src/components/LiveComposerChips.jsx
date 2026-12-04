import { CheckCircle2, XCircle } from 'lucide-react'

export default function LiveComposerChips({ text = '', subject = '', lesson, buyer, mode = 'email' }) {
  const combined = `${subject} ${text}`.toLowerCase()
  const words = text.trim().split(/\s+/).filter(Boolean)
  const wordCount = words.length

  const triggers = lesson?.triggers || [buyer?.company?.toLowerCase(), buyer?.name?.split(' ')[0]?.toLowerCase()].filter(Boolean)
  const isPersonalized = triggers.some((t) => combined.includes(t.toLowerCase()))
  const hasQuestion = /\?/.test(text)
  const badPhrases = lesson?.badPhrases || [
    'hope this finds you well',
    'quick call',
    'synergy',
    'revolutionary',
    'best in class',
    'just following up',
    'pick your brain',
  ]
  const detectedBad = badPhrases.find((p) => combined.includes(p.toLowerCase()))

  const chips = [
    {
      label: isPersonalized ? 'Personalized' : 'Add trigger/company',
      ok: isPersonalized,
    },
    {
      label: hasQuestion ? 'Has question' : 'Needs question',
      ok: hasQuestion,
    },
  ]

  if (mode === 'email') {
    if (wordCount > 130) {
      chips.push({ label: `Too long (${wordCount}w)`, ok: false })
    } else if (wordCount < 15) {
      chips.push({ label: `Too short (${wordCount}w)`, ok: false })
    } else {
      chips.push({ label: `Ideal length (${wordCount}w)`, ok: true })
    }
  }

  if (detectedBad) {
    chips.push({ label: `"${detectedBad}"`, ok: false })
  }

  return (
    <div className="flex flex-wrap gap-1.5" aria-live="polite">
      {chips.map((c) => (
        <span
          key={c.label}
          className={`inline-flex items-center gap-1 text-[11px] font-bold rounded-full px-2.5 py-0.5 border ${
            c.ok
              ? 'bg-[#84CC16]/15 border-[#84CC16]/40 text-[#A3E635]'
              : 'bg-[#EF4444]/15 border-[#EF4444]/40 text-rose-300'
          }`}
        >
          {c.ok ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
          <span>{c.label}</span>
        </span>
      ))}
    </div>
  )
}

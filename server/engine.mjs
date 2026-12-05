import { REPLY_BANK } from './store.mjs'

const DEFAULT_BAD_PHRASES = [
  'hope this finds you well',
  'quick call',
  'synergy',
  'revolutionary',
  'best in class',
  'just following up',
  'pick your brain',
  'leading agency',
  '3x revenue',
  '15 mins',
]

const SPAM_WORDS = [
  'guaranteed',
  'act now',
  'free trial',
  'limited time',
  '100% free',
  'click here',
  'buy now',
  'urgent!!!',
]

const CLICKBAIT_SUBJECT_WORDS = [
  'urgent',
  'free',
  'guaranteed',
  '10x',
  'revolutionary',
  'act now',
  'last chance',
]

const INTENT_PATTERNS = {
  asksQuestion: /\?|\b(how|what|which|when|who|are you|do you|would you|want me to|open to)\b/i,
  acknowledgesObjection: /\b(fair|makes sense|totally|understand|hear you|good point|valid|appreciate|respect)\b/i,
  pitchesTooEarly: /\b(8-module|feature|dashboard|webhooks|book a 30|calendar link|sign up today|45-minute|full tour)\b/i,
  offersPDF: /\b(attached|brochure|12-page|pdf|price sheet|deck over|send a brochure)\b/i,
  discounts: /\b(30% off|match their|discount|lower the price|cut our price|20% off|knock 10%)\b/i,
  mirrors: /\b(so it sounds like|if i hear|sounds like|trial drop-off|completion|ramp speed|unused|buried)\b/i,
  quantifiesPain: /\b(\$|mrr|quota|cost|savings|3x|30 days|20 trials|12%|unused seats|payback|cac|72k|20–30%)\b/i,
  proposesNextStep: /\b(pilot|2-min|teardown|10-min|12 mins|friday|thursday|monday|3-bullet|review|schedule|slot|sprint|workshop)\b/i,
  escalatesBehindBack: /\b(cfo's email|email your cfo|reach out directly|bypass)\b/i,
  bashesCompetitor: /\b(terrible|trash|everyone hates|garbage|awful|always mess up)\b/i,
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(val)))
}

function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function pickReplyFromLessonOrBank(lesson, buyer, outcome, seedStr) {
  const lessonVariants = lesson?.replyVariants?.[outcome]
  if (lessonVariants && lessonVariants.length > 0) {
    return lessonVariants[hashString(seedStr) % lessonVariants.length]
  }
  const bankForPersonality = REPLY_BANK[buyer.personality] || REPLY_BANK['Time-Poor Pragmatist']
  const list = bankForPersonality[outcome] || bankForPersonality.replied
  return list[hashString(seedStr) % list.length]
}

export function mapInterestToOutcome(interest, isAngry = false) {
  if (interest < 20) return isAngry ? 'angry' : 'ignored'
  if (interest < 45) return 'opened'
  if (interest <= 75) return 'replied'
  return 'booked'
}

export function mapInterestToStars(interest) {
  if (interest >= 85) return 3
  if (interest >= 65) return 2
  if (interest >= 40) return 1
  return 0
}

export function evaluateEmailServer(input, lesson) {
  const buyer = lesson.buyer
  const subject = (input.subject || '').trim()
  const body = (input.body || '').trim()
  const lowerBody = body.toLowerCase()
  const lowerSubject = subject.toLowerCase()

  const goodFlags = []
  const badFlags = []

  let clarity = 5
  let empathy = 5
  let framing = 5
  let nextStep = 5

  const words = body.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  if (wordCount >= 22 && wordCount <= 90) {
    clarity += 2
    goodFlags.push(`Crisp length (${wordCount} words)`)
  } else if (wordCount > 130) {
    clarity -= 3
    badFlags.push(`Too long (${wordCount} words)`)
  } else if (wordCount < 15) {
    clarity -= 2
    badFlags.push(`Too short (${wordCount} words)`)
  }

  const triggers = lesson.triggers || [buyer.company.toLowerCase(), buyer.name.split(' ')[0].toLowerCase()]
  const matchedTriggers = triggers.filter(
    (t) => lowerBody.includes(t.toLowerCase()) || lowerSubject.includes(t.toLowerCase()),
  )
  if (matchedTriggers.length > 0) {
    framing += 3
    empathy += 1
    goodFlags.push(`Personalized ("${matchedTriggers[0]}")`)
  } else {
    framing -= 2
    badFlags.push('Missing company/trigger personalization')
  }

  const idealKeywords = lesson.idealKeywords || []
  const matchedIdeal = idealKeywords.filter((k) => lowerBody.includes(k.toLowerCase()))
  if (matchedIdeal.length > 0) {
    clarity += 1
    framing += 1
    goodFlags.push(`Sharp context ("${matchedIdeal[0]}")`)
  }

  const questionMarks = (body.match(/\?/g) || []).length
  const endsWithQuestion = /\?\s*$/.test(body)
  if (questionMarks === 1 && endsWithQuestion) {
    nextStep += 3
    goodFlags.push('Single ending diagnostic question')
  } else if (questionMarks > 1) {
    nextStep -= 2
    clarity -= 1
    badFlags.push(`Multiple questions (${questionMarks})`)
  } else if (questionMarks === 0) {
    nextStep -= 2
    badFlags.push('No closing question')
  }

  const buyerWords = (lowerBody.match(/\b(you|your|yours|team|reps)\b/g) || []).length
  const selfWords = (lowerBody.match(/\b(we|our|ours|i|my|me)\b/g) || []).length
  if (buyerWords > selfWords) {
    empathy += 2
    goodFlags.push('Buyer-focused ("you/your")')
  } else if (selfWords > buyerWords + 1) {
    empathy -= 2
    badFlags.push('Self-focused ("we/our/I" heavy)')
  }

  const badList = lesson.badPhrases || DEFAULT_BAD_PHRASES
  const foundBad = badList.filter((p) => lowerBody.includes(p.toLowerCase()) || lowerSubject.includes(p.toLowerCase()))
  if (foundBad.length > 0) {
    framing -= 2 * foundBad.length
    empathy -= 1
    badFlags.push(`Cliche: "${foundBad[0]}"`)
  }

  const hasDiagnostic = /\b(or|which|are you|stalling|drop-off|converting|friction)\b/i.test(lowerBody) && questionMarks >= 1
  const hasObservation = /\b(saw|noticed|rolled out|launched|added|read)\b/i.test(lowerBody)
  if (hasObservation) {
    framing += 1
    goodFlags.push('Trigger observation')
  }
  if (hasDiagnostic) {
    nextStep += 2
    goodFlags.push('Low-friction diagnostic ask')
  }

  const foundSpam = SPAM_WORDS.filter((w) => lowerBody.includes(w) || lowerSubject.includes(w))
  const allCapsWords = words.filter((w) => w.length >= 4 && w === w.toUpperCase() && /[A-Z]/.test(w))
  const exclamations = (body.match(/!/g) || []).length + (subject.match(/!/g) || []).length
  let isAngry = false

  if (foundSpam.length > 0) {
    framing -= 3
    isAngry = true
    badFlags.push(`Spam phrase: "${foundSpam[0]}"`)
  }
  if (allCapsWords.length > 0) {
    clarity -= 2
    isAngry = true
    badFlags.push('ALL CAPS shouting')
  }
  if (exclamations >= 2) {
    empathy -= 2
    badFlags.push('Excessive exclamation marks')
  }

  const subjWords = subject.split(/\s+/).filter(Boolean)
  const hasClickbait = CLICKBAIT_SUBJECT_WORDS.some((w) => lowerSubject.includes(w))
  const mostlyLower = subjWords.filter((w) => /^[a-z]/.test(w)).length >= Math.max(1, subjWords.length - 2)
  if (subjWords.length >= 2 && subjWords.length <= 6 && !hasClickbait && mostlyLower) {
    clarity += 1
    framing += 1
    goodFlags.push('Natural 2–6 word subject')
  } else if (hasClickbait || subjWords.length > 8 || subjWords.length < 2) {
    framing -= 2
    badFlags.push('Weak/clickbait subject')
  }

  const scores = {
    clarity: clamp(clarity, 0, 10),
    empathy: clamp(empathy, 0, 10),
    framing: clamp(framing, 0, 10),
    nextStep: clamp(nextStep, 0, 10),
  }

  const weights = lesson.scoringWeights || { clarity: 0.25, empathy: 0.25, framing: 0.25, nextStep: 0.25 }
  const weighted10 =
    scores.clarity * weights.clarity +
    scores.empathy * weights.empathy +
    scores.framing * weights.framing +
    scores.nextStep * weights.nextStep

  const baseInterest = buyer.startInterest ?? 44
  const patiencePenalty = buyer.patience === 1 && badFlags.length > 0 ? 8 : 0
  const newInterest = clamp(weighted10 * 10 - patiencePenalty, 5, 96)
  const interestDelta = newInterest - baseInterest
  const outcome = mapInterestToOutcome(newInterest, isAngry || foundBad.length >= 2)
  const stars = mapInterestToStars(newInterest)
  const xpReward = lesson.xp || 100
  const xp = stars >= 2 ? xpReward : stars === 1 ? Math.round(xpReward * 0.5) : 15

  const buyerReply = pickReplyFromLessonOrBank(lesson, buyer, outcome, `${subject}-${body}-${newInterest}`)
  const lessonPositiveTip = lesson.coachTips?.[0] || `Strong trigger + buyer-first framing. ${goodFlags[0] || 'Clean diagnostic ask'} drove reply momentum.`
  const lessonNegativeTip = lesson.coachTips?.[1] || lesson.coachTips?.[0] || `Reference ${buyer.company}'s trigger, remove cliches, and end with 1 easy diagnostic question.`
  const coachTip =
    outcome === 'booked' || outcome === 'replied'
      ? lessonPositiveTip
      : lessonNegativeTip

  return {
    outcome,
    interest: newInterest,
    interestDelta,
    buyerReply,
    scores,
    flags: { good: [...new Set(goodFlags)].slice(0, 4), bad: [...new Set(badFlags)].slice(0, 4) },
    coachTip,
    xp,
    stars,
    expertExample: lesson.expertExample || null,
    vaultUnlock: stars >= 2 ? lesson.vaultUnlock : null,
  }
}

export function evaluateChatReplyServer(input, conversationState, lesson) {
  const buyer = lesson.buyer
  const text = (input.text || '').trim()
  const currentInterest = conversationState.interest ?? buyer.startInterest ?? 45
  const turnIndex = conversationState.turnIndex ?? 0
  const turnNode = lesson.turns?.[turnIndex]
  const serverOption = input.optionId
    ? turnNode?.options?.find((o) => o.id === input.optionId)
    : null

  const detectedIntents = Object.entries(INTENT_PATTERNS)
    .filter(([, regex]) => regex.test(text))
    .map(([intent]) => intent)

  const goodFlags = []
  const badFlags = []

  let delta = 0
  let clarity = 6
  let empathy = 5
  let framing = 5
  let nextStep = 5

  if (lesson.moveMap) {
    for (const intent of detectedIntents) {
      if (lesson.moveMap[intent] !== undefined) {
        const rule = lesson.moveMap[intent]
        delta += rule.interestDelta
        if (rule.interestDelta >= 0) goodFlags.push(rule.label || intent)
        else badFlags.push(rule.label || intent)
      }
    }
  }

  if (serverOption) {
    // Server-defined option scores are authoritative — they always override regex detection
    // This prevents users gaming keyword patterns when selecting predefined options
    delta = serverOption.interestDelta
    if (serverOption.goodFlag) goodFlags.push(serverOption.goodFlag)
    if (serverOption.badFlag) badFlags.push(serverOption.badFlag)
  } else if (delta !== 0) {
    // Anti-gaming guard for free-text replies: prevent short keyword stuffing ("why when how")
    const wordTokens = text.split(/\s+/).filter(Boolean)
    const contextTerms = [
      ...(lesson.triggers || []),
      ...(lesson.idealKeywords || []),
      buyer.name?.split(' ')[0],
      buyer.company,
    ]
      .filter(Boolean)
      .map((t) => String(t).toLowerCase())
    const lowerText = text.toLowerCase()
    const hasContextAnchor = contextTerms.some((term) => term.length > 2 && lowerText.includes(term))

    if (delta > 0 && (wordTokens.length < 6 || text.length < 28)) {
      delta = Math.min(delta, 5)
      badFlags.push('Too brief — write a full conversational reply')
    } else if (delta > 0 && detectedIntents.length >= 3 && wordTokens.length < 14 && !hasContextAnchor) {
      delta = Math.min(delta, 8)
      badFlags.push('Keyword-heavy without buyer context')
    } else {
      delta = Math.max(-20, Math.min(18, delta))
    }
  }

  // Only apply regex-based score adjustments for free-text replies (no predefined option selected)
  if (!serverOption) {
    if (detectedIntents.includes('asksQuestion')) {
      nextStep += 2
      clarity += 1
      if (!goodFlags.length) goodFlags.push('Asked diagnostic question')
    }
    if (detectedIntents.includes('acknowledgesObjection') || detectedIntents.includes('mirrors')) {
      empathy += 3
      goodFlags.push('Validated concern')
    }
    if (detectedIntents.includes('quantifiesPain')) {
      framing += 3
      goodFlags.push('Quantified impact')
    }
    if (detectedIntents.includes('proposesNextStep')) {
      nextStep += 3
      goodFlags.push('Clear next step')
    }
  }

  let isAngry = false
  if (detectedIntents.includes('offersPDF')) {
    delta = Math.min(delta, -25)
    framing -= 3
    nextStep -= 3
    badFlags.push('Cold PDF dump')
  }
  if (detectedIntents.includes('discounts')) {
    delta = Math.min(delta, -24)
    framing -= 3
    badFlags.push('Knee-jerk discount')
  }
  if (detectedIntents.includes('pitchesTooEarly')) {
    delta = Math.min(delta, -20)
    empathy -= 2
    badFlags.push('Pitched too early')
  }
  if (detectedIntents.includes('escalatesBehindBack') || detectedIntents.includes('bashesCompetitor')) {
    delta = Math.min(delta, -30)
    empathy -= 4
    isAngry = true
    badFlags.push('Broke buyer trust')
  }
  if (text.length < 12) {
    delta -= 12
    clarity -= 3
    badFlags.push('Reply too thin')
  }

  if (delta < 0 && (buyer.patience || 3) <= 1) {
    delta = Math.round(delta * 1.25)
  }

  const newInterest = clamp(currentInterest + delta, 5, 98)
  const actualDelta = newInterest - currentInterest
  const outcome = mapInterestToOutcome(newInterest, isAngry)
  const stars = mapInterestToStars(newInterest)

  const scores = {
    clarity: clamp(clarity + (actualDelta > 0 ? 2 : -1), 0, 10),
    empathy: clamp(empathy + (actualDelta > 0 ? 2 : -1), 0, 10),
    framing: clamp(framing + (actualDelta > 0 ? 2 : -1), 0, 10),
    nextStep: clamp(nextStep + (actualDelta > 0 ? 2 : -1), 0, 10),
  }

  let buyerReply = serverOption?.buyerReply
  if (!buyerReply && turnNode?.branches) {
    buyerReply = actualDelta >= 0 ? turnNode.branches.positive : turnNode.branches.negative
  }
  if (!buyerReply) {
    buyerReply = pickReplyFromLessonOrBank(lesson, buyer, outcome, `${text}-${turnIndex}`)
  }

  // Use option-specific coach tip, then lesson-level coachTip, then buyer-contextual guidance
  const traitHint = buyer.traits?.[0] ? ` Remember their trait: "${buyer.traits[0]}".` : ''
  const contextPositiveTip =
    lesson.coachTips?.[0] ||
    `Solid traction with ${buyer.name} (${buyer.company}). Anchor your next step directly to "${lesson.goal}".${traitHint}`
  const contextNegativeTip =
    lesson.coachTips?.[1] ||
    lesson.coachTips?.[0] ||
    `${buyer.name} (${buyer.personality}) cooled off. Validate their pushback first and ask one specific question toward "${lesson.goal}".${traitHint}`
  const coachTip =
    serverOption?.coachTip ||
    (actualDelta >= 0 ? contextPositiveTip : contextNegativeTip)

  const xpReward = lesson.xp || 120
  const xp =
    actualDelta >= 15
      ? Math.round(xpReward / Math.max(1, lesson.turns?.length || 2))
      : actualDelta >= 0
        ? 25
        : 10

  const isLastTurn = turnIndex + 1 >= (lesson.turns?.length || 1)
  return {
    outcome,
    interest: newInterest,
    interestDelta: actualDelta,
    buyerReply,
    scores,
    flags: { good: [...new Set(goodFlags)].slice(0, 4), bad: [...new Set(badFlags)].slice(0, 4) },
    coachTip,
    xp,
    stars,
    vaultUnlock: isLastTurn && stars >= 2 ? lesson.vaultUnlock : null,
  }
}

export function evaluateAdCampaignServer(input, lesson) {
  const buyer = lesson.buyer
  const adCfg = lesson.adConfig
  const audience = adCfg.audiences.find((a) => a.id === input.audienceId) || adCfg.audiences[0]
  const headline = adCfg.headlines.find((h) => h.id === input.headlineId) || adCfg.headlines[0]
  const offer = adCfg.offers.find((o) => o.id === input.offerId) || adCfg.offers[0]
  const prospectingPct = Number(input.prospectingPct ?? 70)
  const attempt = Number(input.attempt ?? 1)

  const seed = hashString(`${audience.id}-${headline.id}-${offer.id}-${prospectingPct}-${attempt}`)
  const variance = 0.94 + (seed % 13) / 100
  const budgetEfficiency =
    prospectingPct >= 60 && prospectingPct <= 80 ? 1.08 : prospectingPct < 40 ? 0.82 : 0.94

  const rawCtr = 1.65 * headline.ctrBoost * (audience.multiplier > 1 ? 1.15 : 0.85) * variance
  const rawCvr = 2.4 * offer.convBoost * budgetEfficiency * variance
  const ctr = Number(rawCtr.toFixed(2))
  const cvr = Number(rawCvr.toFixed(2))

  const clicks = Math.round((1000 / 2.2) * (ctr / 2.0))
  const leads = Math.max(2, Math.round(clicks * (cvr / 100) * audience.multiplier))
  const cpl = Number((1000 / leads).toFixed(2))
  const roas = Number(
    (1.45 * audience.multiplier * headline.ctrBoost * offer.convBoost * budgetEfficiency * variance).toFixed(2),
  )

  const goodFlags = []
  const badFlags = []
  if (audience.multiplier >= 1) goodFlags.push('Sharp ICP targeting')
  else badFlags.push('Broad audience waste')
  if (headline.ctrBoost >= 1) goodFlags.push('Pain-specific hook')
  else badFlags.push('Generic low-CTR headline')
  if (offer.convBoost >= 1) goodFlags.push('Zero-friction offer')
  else badFlags.push('High-friction calendar CTA')
  if (budgetEfficiency > 1) goodFlags.push('Optimal 60–80% prospecting split')
  else badFlags.push('Weak budget allocation')

  const interest = clamp(Math.round(roas * 21), 10, 96)
  const interestDelta = interest - (buyer.startInterest ?? 45)
  const outcome = mapInterestToOutcome(interest, roas < 1.2)
  const stars = mapInterestToStars(interest)
  const xpReward = lesson.xp || 130
  const xp = stars >= 2 ? xpReward : stars === 1 ? Math.round(xpReward * 0.5) : 25

  const scores = {
    clarity: clamp(Math.round(headline.ctrBoost * 6), 2, 10),
    empathy: clamp(Math.round(audience.multiplier * 6.5), 2, 10),
    framing: clamp(Math.round(budgetEfficiency * 8), 2, 10),
    nextStep: clamp(Math.round(offer.convBoost * 6), 2, 10),
  }

  const buyerReply = pickReplyFromLessonOrBank(
    lesson,
    buyer,
    outcome,
    `${audience.id}-${headline.id}-${offer.id}-${attempt}`,
  )

  return {
    outcome,
    interest,
    interestDelta,
    buyerReply,
    scores,
    flags: { good: goodFlags, bad: badFlags },
    coachTip:
      roas >= 3.0
        ? `Strong ${roas}x ROAS! Narrow audience + pain hook + frictionless CTA crushed CPL ($${cpl}).`
        : `ROAS landed at ${roas}x (target 3.0x+). Pair a specific B2B audience with a pain hook and free try-now CTA.`,
    xp,
    stars,
    metrics: {
      ctr: `${ctr}%`,
      cvr: `${cvr}%`,
      leads,
      cpl: `$${cpl}`,
      roas: `${roas}x`,
    },
    vaultUnlock: stars >= 2 ? lesson.vaultUnlock : null,
  }
}

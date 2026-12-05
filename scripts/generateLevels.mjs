import fs from 'node:fs'
import path from 'node:path'

const outDir = path.resolve('src/data/levels')
fs.mkdirSync(outDir, { recursive: true })

const BUYERS = [
  {
    id: 'buyer-alex',
    name: 'Alex Rivera',
    role: 'Founder & CEO',
    company: 'MetricPulse',
    personality: 'Time-Poor Pragmatist',
    traits: ['Hates fluff', 'Busy', 'Metrics-driven'],
  },
  {
    id: 'buyer-maya',
    name: 'Maya Chen',
    role: 'VP of Operations',
    company: 'FreightGrid',
    personality: 'Risk-Averse Analytical',
    traits: ['Fears wasted spend', 'Data-minded', 'Protects team time'],
  },
  {
    id: 'buyer-jordan',
    name: 'Jordan Vance',
    role: 'Growth Lead',
    company: 'StackFlow',
    personality: 'ROI-Obsessed Builder',
    traits: ['Loves data', 'Hates friction', 'Fast tester'],
  },
  {
    id: 'buyer-elena',
    name: 'Elena Rostova',
    role: 'Chief Revenue Officer',
    company: 'VeloceCloud',
    personality: 'High-Stakes Negotiator',
    traits: ['Executive-first', 'ROI-driven', 'Zero patience for fluff'],
  },
  {
    id: 'buyer-samira',
    name: 'Samira Patel',
    role: 'Head of Procurement',
    company: 'NorthStar FinTech',
    personality: 'Risk-Averse Analytical',
    traits: ['Term-strict', 'Benchmarks vendors', 'Protects cash flow'],
  },
  {
    id: 'buyer-liam',
    name: "Liam O'Connor",
    role: 'VP of Sales',
    company: 'PulseLogistics',
    personality: 'Time-Poor Pragmatist',
    traits: ['Quota-focused', 'Skeptical of tools', 'Direct'],
  },
]

const LEVEL_SPECS = [
  {
    num: 2,
    title: 'Cold Outreach',
    belt: 'Blue Belt',
    rankUnlocked: 'Junior SDR',
    xpThreshold: 350,
    themeColor: '#38BDF8',
    chapters: [
      { title: 'Chapter 1: Cold Email Hooks', theme: 'cold-email', badge: 'Inbox Striker', types: ['email', 'email', 'boss'] },
      { title: 'Chapter 2: LinkedIn DM Openers', theme: 'linkedin', badge: 'DM Architect', types: ['chat', 'pick', 'boss'] },
      { title: 'Chapter 3: Subject Line Lab', theme: 'subjects', badge: 'Open-Rate Pro', types: ['email', 'pick', 'boss'] },
    ],
  },
  {
    num: 3,
    title: 'Attention & Marketing',
    belt: 'Blue Belt',
    rankUnlocked: 'SDR',
    xpThreshold: 750,
    themeColor: '#84CC16',
    chapters: [
      { title: 'Chapter 1: Ad Hook Arena', theme: 'ad-hooks', badge: 'Scroll Stopper', types: ['pick', 'ads', 'boss'] },
      { title: 'Chapter 2: $1,000 Ad Budget Sandbox', theme: 'ad-budget', badge: 'ROAS Scientist', types: ['ads', 'ads', 'boss'] },
      { title: 'Chapter 3: Landing Page Teardown', theme: 'landing-page', badge: 'Conversion Surgeon', types: ['pick', 'chat', 'boss'] },
    ],
  },
  {
    num: 4,
    title: 'Discovery',
    belt: 'Purple Belt',
    rankUnlocked: 'Outbound Specialist',
    xpThreshold: 1200,
    themeColor: '#A855F7',
    chapters: [
      { title: 'Chapter 1: Opening the Call', theme: 'call-open', badge: 'Call Opener', types: ['call', 'call', 'boss'] },
      { title: 'Chapter 2: Asking Diagnostic Questions', theme: 'diagnostic', badge: 'SPIN Master', types: ['chat', 'pick', 'boss'] },
      { title: 'Chapter 3: Uncovering Hidden Pain', theme: 'hidden-pain', badge: 'Pain Detective', types: ['call', 'chat', 'boss'] },
    ],
  },
  {
    num: 5,
    title: 'Objections I',
    belt: 'Purple Belt',
    rankUnlocked: 'Account Exec',
    xpThreshold: 1700,
    themeColor: '#F59E0B',
    chapters: [
      { title: 'Chapter 1: "Send me a PDF"', theme: 'pdf-stall', badge: 'Ghost Buster', types: ['chat', 'email', 'boss'] },
      { title: 'Chapter 2: "Too expensive"', theme: 'price-objection', badge: 'Value Defender', types: ['chat', 'call', 'boss'] },
      { title: 'Chapter 3: "We use a competitor"', theme: 'competitor', badge: 'Price Ninja', types: ['chat', 'pick', 'boss'] },
    ],
  },
  {
    num: 6,
    title: 'Objections II',
    belt: 'Brown Belt',
    rankUnlocked: 'Senior AE',
    xpThreshold: 2300,
    themeColor: '#FB923C',
    chapters: [
      { title: 'Chapter 1: "Need to think about it"', theme: 'stall', badge: 'Stall Breaker', types: ['chat', 'call', 'boss'] },
      { title: 'Chapter 2: Ghosting & Follow-ups', theme: 'followup', badge: 'Thread Reviver', types: ['email', 'email', 'boss'] },
      { title: 'Chapter 3: Skeptical CFO', theme: 'cfo', badge: 'CFO Whisperer', types: ['chat', 'email', 'boss'] },
    ],
  },
  {
    num: 7,
    title: 'Presenting & Closing',
    belt: 'Brown Belt',
    rankUnlocked: 'Closer',
    xpThreshold: 2950,
    themeColor: '#22D3EE',
    chapters: [
      { title: 'Chapter 1: Demo Storytelling', theme: 'demo', badge: 'Demo Storyteller', types: ['call', 'pick', 'boss'] },
      { title: 'Chapter 2: Proposal & Pricing Framing', theme: 'proposal', badge: 'Price Framer', types: ['email', 'chat', 'boss'] },
      { title: 'Chapter 3: Asking for the Close', theme: 'closing', badge: 'Deal Closer', types: ['call', 'chat', 'boss'] },
    ],
  },
  {
    num: 8,
    title: 'Negotiation',
    belt: 'Brown Belt',
    rankUnlocked: 'Sales Manager',
    xpThreshold: 3650,
    themeColor: '#EF4444',
    chapters: [
      { title: 'Chapter 1: Discount Pressure', theme: 'discount', badge: 'Margin Shield', types: ['chat', 'call', 'boss'] },
      { title: 'Chapter 2: Procurement Battles', theme: 'procurement', badge: 'Redline Ninja', types: ['email', 'chat', 'boss'] },
      { title: 'Chapter 3: Multi-Stakeholder Rooms', theme: 'multi-thread', badge: 'Room Commander', types: ['chat', 'call', 'boss'] },
    ],
  },
  {
    num: 9,
    title: 'Funnel & Growth',
    belt: 'Black Belt',
    rankUnlocked: 'VP Sales',
    xpThreshold: 4400,
    themeColor: '#84CC16',
    chapters: [
      { title: 'Chapter 1: Email Sequences', theme: 'sequences', badge: 'Sequence Architect', types: ['email', 'pick', 'boss'] },
      { title: 'Chapter 2: Funnel Conversion Fixes', theme: 'funnel-fix', badge: 'Leak Fixer', types: ['ads', 'pick', 'boss'] },
      { title: 'Chapter 3: Scaling Ad Spend', theme: 'scale-ads', badge: 'Growth Scaler', types: ['ads', 'ads', 'boss'] },
    ],
  },
  {
    num: 10,
    title: 'Black Belt',
    belt: 'Black Belt',
    rankUnlocked: 'Revenue Legend',
    xpThreshold: 5300,
    themeColor: '#F59E0B',
    chapters: [
      { title: 'Chapter 1: High-Ticket Enterprise Deal', theme: 'enterprise', badge: 'Enterprise Titan', types: ['email', 'chat', 'boss'] },
      { title: 'Chapter 2: Crisis Recovery', theme: 'crisis', badge: 'Phoenix Closer', types: ['call', 'email', 'boss'] },
      { title: 'Chapter 3: FINAL EXAM — Revenue Legend Gauntlet', theme: 'final-exam', badge: 'Revenue Legend', types: ['chat', 'ads', 'boss'], finalExam: true },
    ],
  },
]

function buildReplyVariants(buyer, topic) {
  return {
    ignored: [
      `(${buyer.name} archived this in 2 seconds—zero ${topic} relevance.)`,
      `(Deleted unread at ${buyer.company}. Sounded like a template blast.)`,
      `(Skipped between executive reviews; failed to earn attention.)`,
      `(Left unopened—too vague for a ${buyer.role}.)`,
    ],
    angry: [
      `Stop wasting ${buyer.company}'s time with cliché pitches on ${topic}.`,
      `Hard pass. Aggressive or sloppy outreach gets blocked immediately.`,
      `Remove ${buyer.company} from this sequence now.`,
      `You completely ignored our real priority. Evaluation over.`,
    ],
    opened: [
      `(${buyer.name} skimmed for 5 seconds—curious, not urgent enough to reply.)`,
      `(Opened twice at ${buyer.company}, still missing a sharper diagnostic hook.)`,
      `(Read quickly; ask felt too heavy for cold outreach.)`,
      `(Almost replied on ${topic}, then got pulled into another meeting.)`,
    ],
    replied: [
      `Fair point on ${topic}. Keep it sharp—what are teams at ${buyer.company}'s stage actually seeing?`,
      `Okay, you caught my attention. How does that work without disrupting Q2?`,
      `Good question—${topic} has actually been bugging our team lately. What's the fix?`,
      `Interesting angle. Give me a 2-sentence proof point and I'll look.`,
    ],
    booked: [
      `Spot on regarding ${topic}—let's lock 15 minutes Thursday to walk through it.`,
      `Cleanest approach I've seen this month. Send the calendar invite for tomorrow at 11am.`,
      `You nailed ${buyer.company}'s exact bottleneck. Putting you on my calendar Friday.`,
      `Deal—let's review the ${topic} numbers live with my leadership team.`,
    ],
  }
}

function buildTurns(buyer, topic, roundsCount, levelNum) {
  const turns = []
  const interestUp = Math.max(16, 26 - Math.floor(levelNum / 2))
  const interestDown = -Math.min(34, 20 + levelNum)

  for (let r = 1; r <= roundsCount; r++) {
    const isFinal = r === roundsCount
    turns.push({
      buyerMessage:
        r === 1
          ? `Let's talk ${topic}. Why should ${buyer.company} prioritize this right now instead of pushing to next quarter?`
          : isFinal
            ? `Okay, I see the ${topic} gap—what exact low-risk next step makes sense for ${buyer.company}?`
            : `Fair point on ${topic}, but my team already tried fixing this before. What makes your approach hold up under pressure?`,
      branches: {
        positive: isFinal
          ? `Locked in—send the invite for Thursday at 10am.`
          : `Good insight. Quantify how that impacts ${buyer.company}'s metrics.`,
        negative: `Not seeing enough urgency yet—we'll revisit next quarter.`,
      },
      options: [
        {
          id: 'a',
          category: 'diagnostic',
          label: isFinal ? 'Lock Mutual Next Step' : r === 1 ? 'Diagnostic Pivot' : 'Quantify Impact + Proof',
          text: isFinal
            ? `Let's run a focused 10-min Thursday review at 10am with a 2-bullet ROI summary for ${buyer.company}. Does that work?`
            : r === 1
              ? `Totally fair to check timing—are you seeing bigger friction in ${topic} pipeline velocity or conversion drop-off right now?`
              : `Fair skepticism—teams like ${buyer.company} usually lose 20–30% margin on ${topic} lag. Want a 5-day pilot scorecard to prove it first?`,
          interestDelta: interestUp,
          heartCost: 0,
          goodFlag: isFinal ? 'Locked specific next step' : `Strong ${topic} diagnosis`,
          coachTip: isFinal
            ? `Locked concrete Thursday alignment for ${buyer.company} on ${topic}!`
            : `Diagnostic framing around ${buyer.company}'s ${topic} bottleneck raised ${buyer.name}'s trust.`,
          buyerReply: isFinal
            ? `Thursday 10am works—send the invite!`
            : `Honestly, ${topic} conversion drop-off is costing us real pipeline right now.`,
        },
        {
          id: 'b',
          category: r === 1 ? 'destructive' : 'risky',
          label: 'Generic Pitch / Concession',
          text:
            r === 1
              ? `We are a best-in-class platform with revolutionary synergy! Let me send our 12-page PDF brochure and give you 20% off!`
              : `Just trust us—everyone loves our features! When can we book a 45-minute full tour?`,
          interestDelta: interestDown,
          heartCost: 1,
          badFlag: 'Generic pitch / premature concession',
          coachTip: `Sending clichés or heavy demo demands to ${buyer.name} (${buyer.traits[0]}) destroys ${topic} leverage.`,
          buyerReply: `That sounds like every other vendor blast. Passing for now.`,
        },
      ],
    })
  }
  return turns
}

for (const spec of LEVEL_SPECS) {
  const startInterestBase = Math.max(26, 46 - (spec.num - 1) * 2)
  const patienceBase = spec.num >= 8 ? 1 : spec.num >= 5 ? 2 : 3

  const chapters = spec.chapters.map((ch, cIdx) => {
    const chId = `ch-${spec.num}-${cIdx + 1}`
    const chShortTopic = ch.title.replace(/^Chapter \d+:\s*/, '').replace(/"/g, '')
    const bossId = `l${spec.num}-c${cIdx + 1}-3`

    const lessons = ch.types.map((type, lIdx) => {
      const lId = `l${spec.num}-c${cIdx + 1}-${lIdx + 1}`
      const isBoss = lIdx === 2
      const isFinalExam = Boolean(ch.finalExam && isBoss)
      const buyerRaw = BUYERS[(spec.num + cIdx + lIdx) % BUYERS.length]
      const buyer = {
        ...buyerRaw,
        avatarSeed: buyerRaw.id,
        startInterest: Math.max(24, startInterestBase - lIdx * 2),
        mood: spec.num >= 7 && isBoss ? 'Annoyed' : 'Skeptical',
        patience: patienceBase,
      }

      const dealValue = isFinalExam
        ? 250000
        : Math.round((4500 + spec.num * 4200 + cIdx * 2200) * (isBoss ? 1.65 : 1))
      const xp = isFinalExam ? 600 : 100 + spec.num * 20 + (isBoss ? 80 : 0)
      const topic = `${chShortTopic}${lIdx === 0 ? '' : ` (Round ${lIdx + 1})`}`

      const baseLesson = {
        id: lId,
        title: isFinalExam
          ? 'FINAL EXAM: 5-Round Revenue Legend Gauntlet'
          : isBoss
            ? `BOSS: ${chShortTopic}`
            : `${chShortTopic} Drill ${lIdx + 1}`,
        type,
        isBoss,
        durationMin: isFinalExam ? 7 : isBoss ? 5 : 3,
        xp,
        dealValue,
        buyer,
        goal: isFinalExam
          ? 'Survive all 5 high-stakes executive rounds to claim the Black Belt Revenue Legend title.'
          : isBoss
            ? `Drain ${buyer.name}'s 100% resistance across 3 rounds on ${chShortTopic}.`
            : `Master ${chShortTopic} to raise ${buyer.name}'s interest above 70%.`,
        context: `${buyer.company} (${buyer.role}) is evaluating ${chShortTopic}. Stakes are $${dealValue.toLocaleString()} with patience level ${patienceBase}/3.`,
        triggers: [buyer.company.toLowerCase(), buyer.name.split(' ')[0].toLowerCase(), ch.theme, 'q2', 'pipeline'],
        idealKeywords: ['why', 'how', 'which', 'pilot', 'teardown', 'roi', buyer.company.toLowerCase()],
        badPhrases: ['hope this finds you well', 'quick call', 'synergy', 'revolutionary', 'best in class', 'just following up', 'pick your brain'],
        scoringWeights: { clarity: 0.25, empathy: 0.25, framing: 0.25, nextStep: 0.25 },
        replyVariants: buildReplyVariants(buyer, chShortTopic),
        coachTips: [
          `Keep ${buyer.name}'s traits (${buyer.traits.join(', ')}) top of mind.`,
          `Diagnose ${chShortTopic} impact before asking for calendar time.`,
        ],
      }

      if (type === 'email') {
        const subj = `${buyer.company.toLowerCase()} ${ch.theme} question`
        const body = `${buyer.name.split(' ')[0]} — noticed ${buyer.company} is scaling ${chShortTopic.toLowerCase()} this quarter. Are you seeing bigger friction in conversion drop-off or team ramp right now?`
        baseLesson.starterSubject = subj
        baseLesson.starterBody = body
        baseLesson.presets = [
          {
            label: 'Weak Cliché Blast',
            subject: `URGENT: Revolutionary 10x Synergy!!`,
            body: `Hope this finds you well! We are a best in class agency helping teams 3x revenue. Quick call for 15 mins to pick your brain?`,
          },
          {
            label: 'Trigger + Diagnostic',
            subject: subj,
            body,
          },
        ]
        baseLesson.expertExample = {
          subject: subj,
          body,
          improvements: [
            'Short lowercase 2–6 word peer subject line',
            `Mentions ${buyer.company} and ${chShortTopic} directly`,
            'Ends with 1 easy binary diagnostic question',
          ],
        }
        baseLesson.vaultUnlock = {
          title: `${chShortTopic} Email Play`,
          belt: spec.belt,
          tag: 'Cold Email',
          script: `Subject: ${subj}\n\n${body}`,
        }
      } else if (type === 'ads') {
        baseLesson.adConfig = {
          audiences: [
            { id: 'broad', name: `Broad "All Businesses & Startups"`, multiplier: 0.58, note: 'Low intent clicks dilute CPL.' },
            { id: 'niche', name: `Targeted ${buyer.role}s at 10–100p SaaS`, multiplier: 1.44, note: 'High urgency ICP fit.' },
          ],
          headlines: [
            { id: 'vague', text: `"Unlock Next-Gen ${chShortTopic} Synergy"`, ctrBoost: 0.62, note: 'Buzzwords ignored in feed.' },
            { id: 'pain', text: `"Fix ${chShortTopic} Leaks Before Losing Another Deal"`, ctrBoost: 1.52, note: 'Stops target buyers mid-scroll.' },
          ],
          offers: [
            { id: 'demo', text: `"Book a 45-Min Enterprise Committee Call"`, convBoost: 0.55, note: 'Too heavy for cold traffic.' },
            { id: 'sandbox', text: `"Run 3-Min Interactive ${chShortTopic} Benchmark"`, convBoost: 1.52, note: 'Instant value drives high CVR.' },
          ],
        }
        baseLesson.expertExample = {
          script: `Targeted ${buyer.role}s + Pain Hook ('Fix ${chShortTopic} Leaks') + 3-Min Interactive CTA + 70/30 Split`,
          improvements: ['Precision audience', 'Pain-first hook', 'Zero-friction interactive offer'],
        }
        baseLesson.vaultUnlock = {
          title: `${chShortTopic} High-ROAS Funnel`,
          belt: spec.belt,
          tag: 'Ads',
          script: `Audience: Targeted ${buyer.role}s | Hook: Fix ${chShortTopic} Leaks | CTA: 3-Min Interactive Benchmark`,
        }
      } else {
        // chat | call | pick | boss
        const rounds = isFinalExam ? 5 : isBoss ? 3 : type === 'pick' ? 1 : 2
        baseLesson.moveMap = {
          asksQuestion: { interestDelta: 20, label: 'Diagnostic question' },
          acknowledgesObjection: { interestDelta: 14, label: 'Calm validation' },
          quantifiesPain: { interestDelta: 18, label: 'Quantified ROI' },
          proposesNextStep: { interestDelta: 18, label: 'Clear next step' },
          pitchesTooEarly: { interestDelta: -24, label: 'Pitched too early' },
          offersPDF: { interestDelta: -26, label: 'Cold PDF stall' },
          discounts: { interestDelta: -24, label: 'Knee-jerk discount' },
        }
        baseLesson.turns = buildTurns(buyer, chShortTopic, rounds, spec.num)
        baseLesson.expertExample = {
          script: `1) Validate ${buyer.name}'s constraint. 2) Ask diagnostic question on ${chShortTopic}. 3) Quantify cost & lock a 10-min review.`,
          improvements: ['Held frame under pressure', 'Quantified dollar impact', 'Closed on specific mutual date'],
        }
        baseLesson.vaultUnlock = {
          title: `${chShortTopic} ${isBoss ? 'Boss' : 'Playbook'}`,
          belt: spec.belt,
          tag: isBoss ? 'Boss' : type === 'call' ? 'Call' : 'Objection',
          script: baseLesson.turns[0].options[0].text,
        }
      }

      return baseLesson
    })

    return {
      id: chId,
      title: ch.title,
      theme: ch.theme,
      themeColor: spec.themeColor,
      badgeName: ch.badge,
      bossLessonId: bossId,
      lessons,
    }
  })

  const levelObj = {
    id: `lvl-${spec.num}`,
    number: spec.num,
    title: spec.title,
    belt: spec.belt,
    rankUnlocked: spec.rankUnlocked,
    xpThreshold: spec.xpThreshold,
    isPremium: false,
    nextUnlockTeaser:
      spec.num < 10
        ? `Unlock Level ${spec.num + 1}: ${LEVEL_SPECS.find((s) => s.num === spec.num + 1)?.title}`
        : 'All 10 Campaign Levels Mastered!',
    chapters,
  }

  const fileName = `level-${String(spec.num).padStart(2, '0')}.json`
  fs.writeFileSync(path.join(outDir, fileName), JSON.stringify(levelObj, null, 2))
  console.log(`Generated ${fileName} (${chapters.length} chapters, ${chapters.reduce((s, c) => s + c.lessons.length, 0)} lessons)`)
}

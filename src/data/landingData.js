export const MINI_SIM_DATA = {
  buyerName: 'Alex Rivera',
  buyerRole: 'SaaS Founder • 18 Employees',
  channel: 'Cold Email Reply',
  initialMomentum: 40,
  xpReward: 50,
  prompt:
    '"Hey, thanks for reaching out. Just send me your pricing PDF and I\'ll take a look next month."',
  options: [
    {
      id: 'A',
      moveType: 'Passive Dump',
      text: '"Sure! Attached is our 12-page brochure and full pricing sheet. Let me know what you think."',
      nextMomentum: 10,
      isCorrect: false,
      feedbackTitle: 'Momentum Dropped to 10% — Ghosting Trap',
      feedbackBody:
        'Sending a 12-page PDF cold hands over all control. Alex skims the price with zero context and never replies next month.',
    },
    {
      id: 'B',
      moveType: 'Premature Quote',
      text: '"We have 3 plans starting at $500/mo. Which tier fits your Q1 budget?"',
      nextMomentum: 22,
      isCorrect: false,
      feedbackTitle: 'Momentum Dropped to 22% — Price Without Pain',
      feedbackBody:
        'Quoting numbers before uncovering what Alex actually needs turns your service into a commodity cost.',
    },
    {
      id: 'C',
      moveType: 'Diagnostic Pivot',
      text: '"Happy to send it over—just so I send the right numbers, are you trying to fix outbound reply rates or demo no-shows right now?"',
      nextMomentum: 85,
      isCorrect: true,
      feedbackTitle: '+50 PTS Earned! Buyer Momentum Surged to 85%',
      feedbackBody:
        'Clean control. You stayed helpful, avoided friction, and used a fast either/or question so Alex tells you his real bottleneck before seeing price.',
    },
  ],
}

export const COMPARISON_DATA = {
  traditional: {
    badge: 'THE OLD WAY',
    title: '$1,000–$2,000 Video Courses',
    tag: 'High cost • Zero practice',
    points: [
      '40+ hours of long, passive recorded lectures',
      'Forgotten in days without active repetition',
      'You still freeze when replying to a real client',
      'Expensive $1,000–$2,000 upfront tuition',
    ],
  },
  sellgym: {
    badge: 'THE SELLGYM SIMULATOR',
    title: 'Browser Sales & Marketing Simulator',
    tag: '100% Free to Play Now',
    points: [
      '3–5 minute realistic inbox, chat & ad simulations',
      'Live Buyer Momentum Meter reacts to every move',
      'Build real muscle memory before talking to clients',
      'Completely free to enter and practice daily',
    ],
  },
}

export const CORE_BENEFITS = [
  {
    id: 'free',
    emoji: '🎯',
    badge: 'Zero Cost Barrier',
    title: '100% Free to Start Simulating',
    description:
      'Skip $1,000–$2,000 sales bootcamps. Register in seconds and enter the browser simulator completely free.',
  },
  {
    id: 'expertise',
    emoji: '📈',
    badge: 'Day-by-Day Growth',
    title: 'Practical Day-by-Day Expertise',
    description:
      'Sharpen real-world outreach, discovery, and funnel judgment in 5 minutes a day instead of theoretical textbook fluff.',
  },
  {
    id: 'discipline',
    emoji: '🔥',
    badge: 'Habit Engine',
    title: 'Built-In Sales Discipline',
    description:
      'Daily streaks, points, and structured Levels → Chapters → Lessons keep you showing up consistently—even on low-energy days.',
  },
  {
    id: 'confidence',
    emoji: '🛡️',
    badge: 'Safe Sandbox',
    title: 'Unshakeable Deal Confidence',
    description:
      'Rehearse tough objections 50 times against simulated buyers so you never panic when real revenue is on the line.',
  },
  {
    id: 'hesitation',
    emoji: '⚡',
    badge: 'Instant Reflexes',
    title: 'Zero Client Hesitation',
    description:
      'Know exactly what to say next so you reply to prospects quickly, naturally, and persuasively—while enjoying the process.',
  },
  {
    id: 'games',
    emoji: '🎮',
    badge: 'Boredom-Proof',
    title: 'Short, Addictive Micro-Games',
    description:
      'Interactive 3-to-5-minute simulation rounds with live momentum meters and instant AI debriefs replace boring 60-minute lectures.',
  },
]

export const PROGRESSION_LEVELS = [
  {
    level: 1,
    rank: 'Growth Intern / Junior SDR',
    belt: 'White Belt',
    beltStyle: 'bg-slate-100 text-slate-900 border-slate-300',
    ringColor: 'border-slate-300',
    title: 'Foundations & Buyer Psychology',
    chapters: '3 Chapters • 9 Lessons',
    summary: 'ICP targeting, value propositions, and spotting weak messaging before hitting send.',
    sampleSim: 'Cold Inbox Sim: Fix a generic opener for a busy SaaS founder.',
    status: 'Free Access',
  },
  {
    level: 2,
    rank: 'Outbound Specialist',
    belt: 'Blue Belt',
    beltStyle: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
    ringColor: 'border-sky-400',
    title: 'Prospecting & Attention Labs',
    chapters: '3 Chapters • 10 Lessons',
    summary: 'Cold email inbox simulator, LinkedIn DM openers, and scroll-stopping ad hook A/B tests.',
    sampleSim: 'LinkedIn Sim: Turn a profile visit into a 2-line curiosity DM.',
    status: 'Free Access',
  },
  {
    level: 3,
    rank: 'Account Executive',
    belt: 'Purple Belt',
    beltStyle: 'bg-purple-500/20 text-purple-300 border-purple-400/50',
    ringColor: 'border-purple-400',
    title: 'Discovery & Live Diagnosis',
    chapters: '3 Chapters • 12 Lessons',
    summary: 'Multi-turn live buyer chat simulator; uncover hidden pain without pitching too early.',
    sampleSim: 'Live Buyer Chat: Keep Deal Momentum above 80% against a skeptical VP.',
    status: 'Skip-Ahead Target',
  },
  {
    level: 4,
    rank: 'Senior Closer',
    belt: 'Brown Belt',
    beltStyle: 'bg-amber-700/30 text-amber-300 border-amber-500/50',
    ringColor: 'border-amber-500',
    title: 'Objections & Funnel Conversion',
    chapters: '3 Chapters • 12 Lessons',
    summary: 'High-pressure objection sparring ("Too expensive," "Send a PDF") + landing page teardown.',
    sampleSim: 'Campaign Sandbox: Allocate $1,000 ad spend across hooks and audiences.',
    status: 'Free Beta',
  },
  {
    level: 5,
    rank: 'VP of Revenue / High-Ticket Closer',
    belt: 'Black Belt',
    beltStyle: 'bg-[#84CC16]/20 text-[#A3E635] border-[#84CC16]/60',
    ringColor: 'border-[#84CC16]',
    title: 'High-Ticket & Scale Mastery',
    chapters: '4 Chapters • 15 Lessons',
    summary: 'Multi-stakeholder enterprise negotiation and full-funnel revenue scaling simulations.',
    sampleSim: 'Enterprise Arena: Re-engage a stalled VP via the CFO cleanly.',
    status: 'Mastery',
  },
]

export const AUDIENCE_TABS = [
  {
    id: 'founders',
    label: 'Solo Founders & Freelancers',
    headline: 'Practice landing your first 10 clients in a zero-risk sandbox',
    description:
      'Stop staring at a blank DM box wondering what to write. Rehearse real client replies inside the browser simulator until closing feels natural.',
    bullets: [
      'Inbox Simulator: Test cold outreach hooks before sending to real prospects',
      'Live Buyer Chat: Handle "Send me a proposal" without discounting your fee',
      'Save every winning reply directly into your Personal Swipe Vault',
    ],
    workspaceLabel: 'Primary Workspace',
    workspaceValue: 'Simulated Inbox + Buyer Chat Arena (4 min)',
  },
  {
    id: 'sdrs',
    label: 'SDRs & Sales Reps',
    headline: '5-minute pre-call warmups with a live Deal Momentum Meter',
    description:
      'Warm up like an athlete before real discovery calls. Spar against skeptical AI buyer personas and track how every sentence shifts deal momentum.',
    bullets: [
      'Multi-turn Discovery Simulator using SPIN & MEDDIC diagnosis triggers',
      'Instant AI Scorecard on Clarity, Empathy, Framing & Next-Step Control',
      'Build unstoppable daily call discipline with streaks and career ranks',
    ],
    workspaceLabel: 'Primary Workspace',
    workspaceValue: 'Discovery & Objection Sparring Arena (5 min)',
  },
  {
    id: 'marketers',
    label: 'Marketers & Growth Builders',
    headline: 'Test $1,000 simulated ad budgets & hooks without burning cash',
    description:
      'Pick target segments, headlines, and landing page angles in our Campaign Sandbox—then watch simulated CTR, CPL, and ROAS play out instantly.',
    bullets: [
      'Campaign Budget Sandbox: Test hooks, offers & audience fit risk-free',
      'Landing Page Friction Teardowns to boost conversion rates faster',
      'Bridge the gap between marketing clicks and real sales conversations',
    ],
    workspaceLabel: 'Primary Workspace',
    workspaceValue: '$1,000 Campaign Budget Sandbox (5 min)',
  },
]

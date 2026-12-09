import { ARTICLES_PART_1 } from './academy/articlesPart1'
import { ARTICLES_PART_2 } from './academy/articlesPart2'

export const ACADEMY_META = {
  author: 'SellGym Curriculum Editorial Team',
  reviewedDate: 'December 2026',
  editorialPolicy:
    'Every framework, legal rule, financial formula, and case study on this platform is grounded in primary empirical research or official documentation—never hypothetical metrics.',
}

export const ACADEMY_TOPICS = [...ARTICLES_PART_1, ...ARTICLES_PART_2]

export function getTopicBySlug(slug) {
  return ACADEMY_TOPICS.find((t) => t.slug === slug || t.id === slug) || null
}

export const CATEGORY_DIRECTORY = {
  core15: [
    {
      num: 1,
      title: 'Sales Fundamentals',
      slug: 'what-is-sales-fundamentals',
      topics: [
        'What Is Sales? Complete Beginner Guide',
        'Types of Sales: B2B, B2C, SaaS & Enterprise',
        '7 Stages of the Sales Cycle',
        'Sales Funnel vs. Sales Pipeline',
        'Inbound vs. Outbound Sales',
      ],
    },
    {
      num: 2,
      title: 'Lead Generation & Prospecting',
      slug: 'lead-generation-mql-sql-prospects',
      topics: [
        'What Is Lead Generation?',
        'ICP & Qualified Lead Lists',
        'Cold Emailing Strategies',
        'Cold Calling for Beginners',
        'MQL vs. SQL: Key Differences',
      ],
    },
    {
      num: 3,
      title: 'Sales Techniques & Strategies',
      slug: 'consultative-and-spin-selling',
      topics: [
        'Consultative & Solution Selling',
        'SPIN Selling Method (35,000-Call Study)',
        'Challenger Sales Method (CEB/Gartner)',
        'Sandler Selling System & Pain Funnel',
        'Cross-Selling vs. Upselling',
      ],
    },
    {
      num: 4,
      title: 'Sales Psychology & Negotiation',
      slug: 'sales-psychology-and-persuasion',
      topics: [
        'Psychology Behind Buying Decisions',
        'Cialdini’s 7 Principles of Persuasion',
        'How to Build Trust With Customers',
        'Handling Price Objections Without Discounting',
        'Negotiation & Ethical Urgency',
      ],
    },
    {
      num: 5,
      title: 'Sales Communication & Closing',
      slug: 'pitching-followups-and-whatsapp-sales',
      topics: [
        'Structuring Demos & Presentations',
        'Handling Customer Objections',
        'Mutual Action Plans & B2B Closing',
        'Follow-Up Cadences That Get Replies',
        'WhatsApp Business Selling',
      ],
    },
    {
      num: 6,
      title: 'B2B & SaaS Sales',
      slug: 'b2b-saas-plg-and-churn-retention',
      topics: [
        'Complete B2B & SaaS Sales Process',
        'Buying Committees (6–10 Decision-Makers)',
        'Account-Based Marketing (1-to-1 / 1-to-few)',
        'Product-Led vs. Sales-Led Growth',
        'Reducing Customer Churn',
      ],
    },
    {
      num: 7,
      title: 'Marketing & Customer Acquisition',
      slug: 'cold-email-mastery-deliverability',
      topics: [
        'Cold Emailing vs. Email Marketing',
        'SPF, DKIM, DMARC & <0.3% Spam Threshold',
        'FTC CAN-SPAM Compliance',
        'CAC & Customer Lifetime Value (CLV)',
      ],
    },
    {
      num: 8,
      title: 'CRM & Sales Technology',
      slug: 'crm-sales-tech-and-ai-workflows',
      topics: [
        'What Is CRM Software?',
        'HubSpot vs. Salesforce vs. Zoho Overview',
        'Managing Clean Pipeline Stages',
        'Sales Automation & Hygiene',
      ],
    },
    {
      num: 9,
      title: 'Sales Management & Leadership',
      slug: 'sales-kpis-velocity-and-ote-compensation',
      topics: [
        'Building & Coaching a Sales Team',
        'Setting Quotas & OTE 50/50 Splits',
        'Quota Accelerators & Incentives',
        'Pipeline Coverage & Forecasting',
      ],
    },
    {
      num: 10,
      title: 'Sales Metrics & Analytics',
      slug: 'unit-economics-cac-ltv-payback',
      topics: [
        'Sales Velocity Formula',
        'Conversion Rate & Win Rate',
        'CAC, Gross-Margin LTV & Payback Period',
        'Break-Even CPA & ROAS',
      ],
    },
    {
      num: 11,
      title: 'Entrepreneurship & Business Dev',
      slug: 'entrepreneurship-validation-and-seo-growth',
      topics: [
        'Customer Development (Steve Blank)',
        'Lean Startup & MVP Validation (Eric Ries)',
        'Finding Your First 10 Customers',
        'Pillar-Cluster SEO Strategy',
      ],
    },
    {
      num: 12,
      title: 'AI in Sales & Marketing',
      slug: 'crm-sales-tech-and-ai-workflows',
      topics: [
        'AI Account Research & Briefs',
        'Human-Edited Email Personalization',
        'AI Call Summaries & CRM Updates',
        'People-First Content Standards',
      ],
    },
    {
      num: 13,
      title: 'Sales Careers & Growth',
      slug: 'what-is-sales-fundamentals',
      topics: [
        'SDR vs. BDR vs. Account Executive',
        'Breaking Into Your First Sales Role',
        'Cold Calling & Discovery Skills',
        'Compensation & Career Progression',
      ],
    },
    {
      num: 14,
      title: 'Customer Success & Retention',
      slug: 'b2b-saas-plg-and-churn-retention',
      topics: [
        'Customer Success vs. Support',
        'Onboarding & Time-to-Value',
        'Net Dollar Retention (NDR)',
        'Proactive Churn Prevention',
      ],
    },
    {
      num: 15,
      title: 'Templates, Scripts & Tools',
      slug: 'objection-handling-and-negotiation',
      topics: [
        'Cold Email & Follow-Up Templates',
        'Cold Call Openers (Gong Labs Data)',
        'SPIN / MEDDIC Discovery Questions',
        '6 Interactive Calculators',
      ],
    },
  ],
  specialized10: [
    {
      num: 16,
      title: 'E-commerce Sales',
      slug: 'ecommerce-cro-and-international-incoterms',
      focus: 'Checkout UX, guest checkout & cart recovery (Baymard 70.22% research)',
    },
    {
      num: 17,
      title: 'Retail Sales',
      slug: 'consultative-and-spin-selling',
      focus: 'Consultative needs discovery & value-based customer service',
    },
    {
      num: 18,
      title: 'International Sales',
      slug: 'ecommerce-cro-and-international-incoterms',
      focus: 'Export contracts & ICC Incoterms® 2020 (EXW, FOB, CIF, DDP)',
    },
    {
      num: 19,
      title: 'Pricing Strategies',
      slug: 'objection-handling-and-negotiation',
      focus: 'Value pricing, tier anchoring & Give-to-Get margin protection',
    },
    {
      num: 20,
      title: 'Sales Case Studies',
      route: '/case-studies',
      focus: 'Verified growth loops: Dropbox, Slack & Baymard checkout research',
    },
    {
      num: 21,
      title: 'Marketing Psychology',
      slug: 'sales-psychology-and-persuasion',
      focus: 'Cialdini’s 7 principles of persuasion & trust building',
    },
    {
      num: 22,
      title: 'Affiliate & Partner Marketing',
      slug: 'b2b-saas-plg-and-churn-retention',
      focus: 'Partner enablement, referral incentives & attribution',
    },
    {
      num: 23,
      title: 'Personal Branding',
      slug: 'cold-calling-and-linkedin-prospecting',
      focus: 'LinkedIn Social Selling pillars, authority & buyer trust',
    },
    {
      num: 24,
      title: 'Sales Tools & Comparisons',
      slug: 'crm-sales-tech-and-ai-workflows',
      focus: 'HubSpot vs. Salesforce vs. Zoho CRM evaluation',
    },
    {
      num: 25,
      title: 'Business Growth Strategies',
      slug: 'entrepreneurship-validation-and-seo-growth',
      focus: 'Customer Development, PLG loops & Google E-E-A-T SEO',
    },
  ],
}

export const TEMPLATES_LIBRARY = [
  {
    id: 'tpl-cold-email-trigger',
    category: 'Cold Email',
    title: 'Trigger-Based Cold Email (Saleshandy Framework)',
    whenToUse: 'When a prospect recently hired, launched a feature, or raised funding.',
    sourceNote: 'Structured per Saleshandy Cold Email Masterclass (<100 words, plain text, soft CTA) & FTC CAN-SPAM.',
    content: `Subject: quick question on {{Company}}'s {{Trigger_Event}}

Hi {{First_Name}},

Saw {{Company}} just {{Specific_Trigger}} — congrats to the team.

When {{Role_Plural}} hit this stage, we usually see {{Specific_Pain_Point}} quietly slow down {{Key_Metric}}.

We helped {{Comparable_Peer}} fix that exact bottleneck and {{Verified_Outcome}} without adding extra headcount.

Open to a 2-minute breakdown of how they approached it, or is {{Alternative_Priority}} the bigger focus this quarter?

Best,
{{Your_Name}}
{{Company_Name}} • {{Physical_Address}}
Reply "stop" if you'd prefer not to hear from me.`,
  },
  {
    id: 'tpl-followup-value',
    category: 'Follow-Up',
    title: 'Value-Add Follow-Up (No "Just Bumping This")',
    whenToUse: '3–5 business days after your initial email with zero reply.',
    sourceNote: 'Avoids passive bumps; adds a relevant benchmark or checklist.',
    content: `Subject: Re: quick question on {{Company}}'s {{Trigger_Event}}

Hi {{First_Name}},

Sharing one quick checklist in case {{Specific_Pain_Point}} is on your radar this quarter:

Most {{Industry}} teams lose momentum between {{Step_A}} and {{Step_B}} when {{Root_Cause}} goes unmeasured.

Happy to send over the 3-step audit we use to spot it—worth a look?

Best,
{{Your_Name}}`,
  },
  {
    id: 'tpl-cold-call-opener',
    category: 'Cold Call',
    title: 'Gong Labs Pattern-Interrupt Cold Call Opener',
    whenToUse: 'First 20 seconds of an outbound B2B call.',
    sourceNote: 'Based on Gong Labs call dataset ("How have you been?" + "The reason for my call is...").',
    content: `"Hi {{First_Name}}, this is {{Your_Full_Name}} calling from {{Company}}. How have you been?"

[Wait for reply]

"The reason for my call is I noticed {{Company}} is {{Specific_Trigger}}. Usually when I speak with {{Role_Plural}}, they mention either {{Pain_A}} or {{Pain_B}} slows down {{Metric}}. Is either of those on your plate right now?"`,
  },
  {
    id: 'tpl-spin-discovery',
    category: 'Discovery',
    title: 'SPIN + MEDDIC Discovery Call Question Bank',
    whenToUse: 'Running a 20–30 minute B2B qualification or discovery call.',
    sourceNote: 'Grounded in Huthwaite SPIN Selling & PTC MEDDIC frameworks.',
    content: `1. Situation (Keep brief): "How is your team currently handling {{Workflow}} today?"
2. Problem: "Where does that process break down or create manual rework?"
3. Implication (Quantify cost): "When {{Problem}} happens, what does that cost in missed pipeline, rep hours, or churn each month?"
4. Need-Payoff: "If you could cut {{Bottleneck}} in half before next quarter, what would that unlock for the team?"
5. MEDDIC Economic Buyer & Process: "Besides yourself, who else signs off on tools like this, and what steps does legal/finance normally require?"`,
  },
  {
    id: 'tpl-price-objection',
    category: 'Objection Handling',
    title: 'Price & "Send Me a Pricing PDF" Response Scripts',
    whenToUse: 'When a buyer asks for pricing cold or says your fee is too high.',
    sourceNote: 'Diagnose-before-prescribe principle to protect margin and uncover real buying criteria.',
    content: `[Scenario A: "Just send me your pricing PDF"]
"Happy to send it right over—so I send the right tier instead of a generic sheet, are you mainly looking to fix {{Pain_A}} or {{Pain_B}} right now?"

[Scenario B: "Your competitor is 30% cheaper"]
"Totally fair to compare options. Usually when teams look at a lower-cost tool, they trade off {{Key_Differentiator}}. Putting price aside for a second, if both cost the exact same, which workflow would actually solve {{Quantified_Pain}} faster for your team?"`,
  },
]

export const VERIFIED_CASE_STUDIES = [
  {
    id: 'cs-dropbox',
    company: 'Dropbox',
    category: 'Product-Led Referral Growth',
    headline: 'How Dropbox Replaced $233–$388 AdWords CAC With a Native Storage Referral Loop',
    verifiedSource: 'Drew Houston (Startup Lessons Learned Disclosures) & Sean Ellis Growth Case Studies',
    sourceUrl: 'https://www.bvp.com/atlas',
    problem:
      'In 2008, Dropbox sold a $99/year cloud storage product, while paid Google AdWords keywords cost $233–$388 per acquired customer—making paid acquisition mathematically unsustainable.',
    strategy:
      'Engineered a double-sided referral loop tied directly to core product utility: both the referrer and invited friend received 500MB of free bonus storage (up to 16GB), embedded straight into user onboarding.',
    verifiedMetrics: [
      { label: 'Permanent Signup Lift', value: '+60% overall signups' },
      { label: 'Daily Referral Share', value: '35% of daily signups' },
      { label: 'User Growth (15 Months)', value: '100k → 4M+ users (Sept 2008–Dec 2009)' },
    ],
    lesson:
      'Align referral incentives with your core product value rather than generic cash discounts, and place the invite loop directly inside onboarding.',
  },
  {
    id: 'cs-slack',
    company: 'Slack',
    category: 'Bottom-Up SaaS PLG & Expansion',
    headline: 'Bottom-Up Team Adoption Scaling to 8M+ DAU Before Traditional Enterprise Outbound',
    verifiedSource: 'Slack Technologies S-1 SEC Filing & Public Disclosures',
    sourceUrl: 'https://www.sec.gov/',
    problem:
      'Enterprise software historically required top-down CIO pitches and long procurement cycles before employees ever touched the product.',
    strategy:
      'Slack enabled individual teams to start free in minutes. Because team messaging requires coworkers to collaborate, one adopter organically pulled colleagues and adjacent departments into the workspace until leadership purchased enterprise plans.',
    verifiedMetrics: [
      { label: 'Day-One Launch (Aug 2013)', value: '~8,000 companies' },
      { label: 'Two-Week Adoption', value: '15,000 teams' },
      { label: 'Net Dollar Retention', value: '130%–140%+ NDR' },
    ],
    lesson:
      'Reduce friction for the end-user first; multi-player collaboration creates natural internal champions inside the buying committee.',
  },
  {
    id: 'cs-baymard',
    company: 'Baymard Institute Benchmark',
    category: 'E-commerce Checkout & CRO',
    headline: 'Fixing Preventable Checkout Friction Across Documented Online Stores',
    verifiedSource: 'Baymard Institute — E-commerce Checkout Usability & Cart Abandonment Research',
    sourceUrl: 'https://baymard.com/lists/cart-abandonment-rate',
    problem:
      'Aggregated studies compiled by Baymard Institute show an average documented shopping cart abandonment rate of 70.22%, driven heavily by unexpected extra costs (~40% cited) and forced account registration (~18%+ cited).',
    strategy:
      'Replacing mandatory registration walls with Guest Checkout, disclosing shipping/taxes early in the funnel, and simplifying form fields.',
    verifiedMetrics: [
      { label: 'Avg Cart Abandonment', value: '70.22% documented average' },
      { label: 'Top Friction Driver', value: 'Extra shipping/tax/fee surprises' },
      { label: 'Core Fix', value: 'Guest checkout + upfront pricing' },
    ],
    lesson:
      'Before spending more on paid ads, eliminate checkout surprises and unnecessary registration steps that leak high-intent buyers.',
  },
]

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    topic: 'Funnel & Qualification',
    question:
      'What is the key difference between a raw Lead and a qualified Prospect (SQL)?',
    options: [
      'A Lead has already signed a contract; a Prospect has not.',
      'A Lead matches basic profile or awareness criteria without proven intent, whereas a Prospect fits your ICP AND shows verified buying intent.',
      'Leads only come from paid ads, while Prospects only come from cold email.',
    ],
    correctIndex: 1,
    explanation:
      'Per HubSpot and B2B revenue frameworks, a Lead only advances to an SQL/Prospect once both ICP fit and active buying intent/pain are confirmed.',
  },
  {
    id: 'q2',
    topic: 'Google Deliverability & CAN-SPAM',
    question:
      'Under Google’s Sender Guidelines, what is the maximum daily reported spam complaint rate threshold you must stay strictly below?',
    options: ['3.0%', '1.5%', '0.3% (with <0.1% recommended)'],
    correctIndex: 2,
    explanation:
      'Google requires spam complaint rates to remain strictly below 0.3% (aiming for <0.1% in Postmaster Tools), alongside valid SPF, DKIM, and DMARC authentication.',
  },
  {
    id: 'q3',
    topic: 'SPIN Selling (35,000-Call Research)',
    question:
      'In Neil Rackham’s Huthwaite study of 35,000 sales calls, which question type best helps buyers feel the urgency to change?',
    options: [
      'Implication questions (exploring the business cost/consequences of the problem)',
      'Situation questions (asking basic facts already on their website)',
      'Feature checklist questions',
    ],
    correctIndex: 0,
    explanation:
      'Implication questions surface the financial and operational ripple effects of an unsolved problem—making them the strongest predictor of B2B deal progression.',
  },
  {
    id: 'q4',
    topic: 'B2B Buying Committees (Gartner)',
    question:
      'According to Gartner’s B2B Buying Journey research, roughly how many decision-makers are involved in a typical complex B2B purchase?',
    options: ['1–2 decision-makers', '6–10 decision-makers', '25–30 decision-makers'],
    correctIndex: 1,
    explanation:
      'Gartner found that complex B2B purchases involve 6 to 10 stakeholders, each bringing independent research and frequently looping across buying stages.',
  },
  {
    id: 'q5',
    topic: 'Unit Economics (Bessemer / HubSpot)',
    question:
      'What is the widely accepted healthy LTV:CAC benchmark for sustainable B2B SaaS growth?',
    options: ['0.5 : 1', '1 : 1', '3 : 1 or higher (typically 3:1–4:1)'],
    correctIndex: 2,
    explanation:
      'Bessemer Venture Partners and HubSpot benchmarks cite 3:1 LTV:CAC (using Gross-Margin-adjusted LTV) as the healthy baseline for scalable acquisition.',
  },
  {
    id: 'q6',
    topic: 'International B2B Sales (Incoterms® 2020)',
    question:
      'Under ICC Incoterms® 2020, which term places maximum obligation on the seller—requiring them to pay freight, import clearance, and import duties to the buyer’s destination?',
    options: ['EXW (Ex Works)', 'FOB (Free on Board)', 'DDP (Delivered Duty Paid)'],
    correctIndex: 2,
    explanation:
      'DDP (Delivered Duty Paid) places maximum obligation on the seller, whereas EXW places minimum obligation on the seller.',
  },
]

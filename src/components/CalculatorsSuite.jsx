import { useState } from 'react'
import {
  Award,
  BarChart3,
  Calculator,
  Check,
  Copy,
  DollarSign,
  Gauge,
  Info,
  Mail,
  RotateCcw,
  Target,
} from 'lucide-react'

const TABS = [
  { id: 'outbound', label: 'Cold Email Pipeline', icon: Mail },
  { id: 'unit', label: 'CAC, LTV & Payback', icon: DollarSign },
  { id: 'velocity', label: 'Sales Velocity', icon: Gauge },
  { id: 'commission', label: 'OTE & Commission', icon: Award },
  { id: 'roas', label: 'Ad ROAS & Break-Even', icon: BarChart3 },
  { id: 'quota', label: 'Reverse Quota', icon: Target },
]

function NumberField({ id, label, value, onChange, prefix, suffix, min = 0, step = 'any', helper }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-[#CBD5E1] mb-1">
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-xs font-bold text-[#94A3B8] pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value)
            onChange(Number.isFinite(parsed) ? Math.max(min, parsed) : 0)
          }}
          className={`w-full min-h-[42px] rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#22D3EE] focus:outline-none text-sm font-bold text-[#F8FAFC] font-mono-num ${
            prefix ? 'pl-7' : 'pl-3'
          } ${suffix ? 'pr-8' : 'pr-3'}`}
        />
        {suffix && (
          <span className="absolute right-3 text-xs font-bold text-[#94A3B8] pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {helper && <p className="text-[11px] text-[#64748B] mt-1">{helper}</p>}
    </div>
  )
}

function MetricBox({ label, value, sub, tone = 'default' }) {
  const toneCls =
    tone === 'lime'
      ? 'text-[#A3E635]'
      : tone === 'cyan'
        ? 'text-[#22D3EE]'
        : tone === 'amber'
          ? 'text-[#FBBF24]'
          : tone === 'red'
            ? 'text-rose-400'
            : 'text-[#F8FAFC]'
  return (
    <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5">
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#94A3B8]">{label}</p>
      <p className={`text-lg sm:text-xl font-extrabold font-mono-num mt-1 ${toneCls}`}>{value}</p>
      {sub && <p className="text-[11px] text-[#64748B] mt-0.5">{sub}</p>}
    </div>
  )
}

export default function CalculatorsSuite() {
  const [activeTab, setActiveTab] = useState('outbound')
  const [copied, setCopied] = useState(false)

  // 1. Cold Email Pipeline state
  const [ceProspects, setCeProspects] = useState(1000)
  const [ceOpenPct, setCeOpenPct] = useState(45)
  const [ceReplyPct, setCeReplyPct] = useState(4)
  const [cePositivePct, setCePositivePct] = useState(35)
  const [ceClosePct, setCeClosePct] = useState(25)
  const [ceDealValue, setCeDealValue] = useState(3000)
  const [ceMarginPct, setCeMarginPct] = useState(75)

  // 2. Unit Economics (CAC / LTV) state
  const [ueSpend, setUeSpend] = useState(6000)
  const [ueNewCust, setUeNewCust] = useState(8)
  const [ueArpu, setUeArpu] = useState(350)
  const [ueMarginPct, setUeMarginPct] = useState(80)
  const [ueChurnPct, setUeChurnPct] = useState(4)

  // 3. Ad ROAS & Break-Even CPA state
  const [adSpend, setAdSpend] = useState(2000)
  const [adCpc, setAdCpc] = useState(2.5)
  const [adCvrPct, setAdCvrPct] = useState(5)
  const [adClosePct, setAdClosePct] = useState(20)
  const [adDealValue, setAdDealValue] = useState(1500)
  const [adMarginPct, setAdMarginPct] = useState(70)

  // 4. Reverse Sales Quota state
  const [qGoal, setQGoal] = useState(30000)
  const [qDealSize, setQDealSize] = useState(5000)
  const [qWinPct, setQWinPct] = useState(25)
  const [qMeetingPct, setQMeetingPct] = useState(3)
  const [qWorkDays, setQWorkDays] = useState(22)

  // 5. Sales Velocity state
  const [svOpps, setSvOpps] = useState(50)
  const [svDealSize, setSvDealSize] = useState(12000)
  const [svWinPct, setSvWinPct] = useState(25)
  const [svCycleDays, setSvCycleDays] = useState(45)

  // 6. Sales Commission / OTE state
  const [cmOte, setCmOte] = useState(120000)
  const [cmBasePct, setCmBasePct] = useState(50)
  const [cmQuota, setCmQuota] = useState(600000)
  const [cmActualSales, setCmActualSales] = useState(720000)
  const [cmAccel, setCmAccel] = useState(1.5)

  const resetCurrent = () => {
    if (activeTab === 'outbound') {
      setCeProspects(1000)
      setCeOpenPct(45)
      setCeReplyPct(4)
      setCePositivePct(35)
      setCeClosePct(25)
      setCeDealValue(3000)
      setCeMarginPct(75)
    } else if (activeTab === 'unit') {
      setUeSpend(6000)
      setUeNewCust(8)
      setUeArpu(350)
      setUeMarginPct(80)
      setUeChurnPct(4)
    } else if (activeTab === 'velocity') {
      setSvOpps(50)
      setSvDealSize(12000)
      setSvWinPct(25)
      setSvCycleDays(45)
    } else if (activeTab === 'commission') {
      setCmOte(120000)
      setCmBasePct(50)
      setCmQuota(600000)
      setCmActualSales(720000)
      setCmAccel(1.5)
    } else if (activeTab === 'roas') {
      setAdSpend(2000)
      setAdCpc(2.5)
      setAdCvrPct(5)
      setAdClosePct(20)
      setAdDealValue(1500)
      setAdMarginPct(70)
    } else {
      setQGoal(30000)
      setQDealSize(5000)
      setQWinPct(25)
      setQMeetingPct(3)
      setQWorkDays(22)
    }
  }

  // Calculations
  // 1. Outbound
  const ceOpens = Math.round(ceProspects * (ceOpenPct / 100))
  const ceReplies = Math.round(ceProspects * (ceReplyPct / 100))
  const ceMeetings = +(ceReplies * (cePositivePct / 100)).toFixed(1)
  const ceDeals = +(ceMeetings * (ceClosePct / 100)).toFixed(2)
  const ceRevenue = Math.round(ceDeals * ceDealValue)
  const ceGrossProfit = Math.round(ceRevenue * (ceMarginPct / 100))

  // 2. Unit Economics
  const cac = ueNewCust > 0 ? ueSpend / ueNewCust : 0
  const monthlyGrossProfitPerCust = ueArpu * (ueMarginPct / 100)
  const lifespanMonths = ueChurnPct > 0 ? 100 / ueChurnPct : 0
  const ltv = monthlyGrossProfitPerCust * lifespanMonths
  const ltvCacRatio = cac > 0 ? ltv / cac : 0
  const paybackMonths = monthlyGrossProfitPerCust > 0 ? cac / monthlyGrossProfitPerCust : 0
  const ueHealth =
    cac === 0
      ? { label: 'Enter valid customer count', tone: 'amber' }
      : ltvCacRatio < 1
        ? { label: 'Unsustainable (<1:1 — losing money per customer)', tone: 'red' }
        : ltvCacRatio < 3
          ? { label: 'Below 3:1 benchmark — lower CAC or churn', tone: 'amber' }
          : ltvCacRatio <= 5
            ? { label: 'Healthy 3:1–5:1 benchmark (Bessemer / HubSpot)', tone: 'lime' }
            : { label: '>5:1 — strong unit economics (room to invest in growth)', tone: 'cyan' }

  // 3. Ad ROAS & Break-Even CPA
  const adClicks = adCpc > 0 ? Math.floor(adSpend / adCpc) : 0
  const adLeads = +(adClicks * (adCvrPct / 100)).toFixed(1)
  const adCpl = adLeads > 0 ? adSpend / adLeads : 0
  const adCustomers = +(adLeads * (adClosePct / 100)).toFixed(2)
  const adCpa = adCustomers > 0 ? adSpend / adCustomers : 0
  const adBreakEvenCpa = adDealValue * (adMarginPct / 100)
  const adRevenue = adCustomers * adDealValue
  const adRoas = adSpend > 0 ? adRevenue / adSpend : 0
  const adNetProfit = adRevenue * (adMarginPct / 100) - adSpend

  // 4. Reverse Quota
  const qDealsNeeded = qDealSize > 0 ? Math.ceil(qGoal / qDealSize) : 0
  const qSqlsNeeded = qWinPct > 0 ? Math.ceil(qDealsNeeded / (qWinPct / 100)) : 0
  const qPipeline3x = qGoal * 3
  const qOutreachNeeded = qMeetingPct > 0 ? Math.ceil(qSqlsNeeded / (qMeetingPct / 100)) : 0
  const qDailyOutreach = qWorkDays > 0 ? Math.ceil(qOutreachNeeded / qWorkDays) : 0

  // 5. Sales Velocity ($ / day)
  const svDailyVelocity = svCycleDays > 0 ? (svOpps * svDealSize * (svWinPct / 100)) / svCycleDays : 0
  const svMonthlyVelocity = svDailyVelocity * 30
  const svQuarterlyVelocity = svDailyVelocity * 90

  // 6. OTE & Commission
  const cmBaseSalary = cmOte * (cmBasePct / 100)
  const cmTargetVariable = cmOte - cmBaseSalary
  const cmBaseRate = cmQuota > 0 ? cmTargetVariable / cmQuota : 0
  const cmAttainmentPct = cmQuota > 0 ? (cmActualSales / cmQuota) * 100 : 0
  const cmCommissionEarned =
    cmActualSales <= cmQuota
      ? cmActualSales * cmBaseRate
      : cmQuota * cmBaseRate + (cmActualSales - cmQuota) * cmBaseRate * cmAccel
  const cmTotalEarnings = cmBaseSalary + cmCommissionEarned

  const copySummary = async () => {
    let summary = ''
    if (activeTab === 'outbound') {
      summary = `Cold Email Forecast (${ceProspects} prospects): ${ceOpens} opens, ${ceReplies} replies, ${ceMeetings} meetings, ${ceDeals} deals = $${ceRevenue.toLocaleString()} revenue ($${ceGrossProfit.toLocaleString()} gross profit).`
    } else if (activeTab === 'unit') {
      summary = `Unit Economics: CAC $${Math.round(cac).toLocaleString()} | LTV $${Math.round(ltv).toLocaleString()} | LTV:CAC ${ltvCacRatio.toFixed(1)}:1 | Payback ${paybackMonths.toFixed(1)} mo.`
    } else if (activeTab === 'velocity') {
      summary = `Sales Velocity: $${Math.round(svDailyVelocity).toLocaleString()}/day ($${Math.round(svMonthlyVelocity).toLocaleString()}/mo, $${Math.round(svQuarterlyVelocity).toLocaleString()}/quarter).`
    } else if (activeTab === 'commission') {
      summary = `OTE Compensation (${cmAttainmentPct.toFixed(0)}% Quota): Base $${Math.round(cmBaseSalary).toLocaleString()} + Commission $${Math.round(cmCommissionEarned).toLocaleString()} = $${Math.round(cmTotalEarnings).toLocaleString()} Total.`
    } else if (activeTab === 'roas') {
      summary = `Paid Funnel ($${adSpend.toLocaleString()} spend): ${adClicks} clicks, ${adLeads} leads ($${adCpl.toFixed(0)} CPL), ${adCustomers} customers, ROAS ${adRoas.toFixed(2)}x, Break-even CPA $${Math.round(adBreakEvenCpa).toLocaleString()}.`
    } else {
      summary = `Quota Plan ($${qGoal.toLocaleString()} target): ${qDealsNeeded} deals, ${qSqlsNeeded} qualified meetings, $${qPipeline3x.toLocaleString()} (3x pipeline), ${qOutreachNeeded} contacts/mo (${qDailyOutreach}/day).`
    }
    try {
      await navigator.clipboard.writeText(summary)
    } catch {
      // Ignore fallback
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div id="calculators" className="rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-5 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#334155]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#22D3EE] mb-1">
            <Calculator className="w-4 h-4" />
            <span>Interactive Sales &amp; Business Calculators</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">
            Model Your Funnel, Unit Economics &amp; Daily Quota
          </h3>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            All formulas use standard accounting &amp; SaaS definitions (zero hidden assumptions—adjust any input to match your real business).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetCurrent}
            className="btn-slate min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={copySummary}
            className="btn-lime min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Result'}</span>
          </button>
        </div>
      </div>

      {/* Calculator Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2" role="tablist" aria-label="Business calculators">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[46px] px-3 py-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 border-2 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#22D3EE] text-[#0F172A] border-[#22D3EE]'
                  : 'bg-[#0F172A] text-[#CBD5E1] border-[#334155] hover:border-[#475569]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* 1. COLD EMAIL PIPELINE */}
      {activeTab === 'outbound' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NumberField
              id="ce-prospects"
              label="Prospects Contacted / Mo"
              value={ceProspects}
              onChange={setCeProspects}
              step={50}
            />
            <NumberField
              id="ce-open"
              label="Open Rate"
              value={ceOpenPct}
              onChange={setCeOpenPct}
              suffix="%"
            />
            <NumberField
              id="ce-reply"
              label="Total Reply Rate"
              value={ceReplyPct}
              onChange={setCeReplyPct}
              suffix="%"
              step={0.5}
            />
            <NumberField
              id="ce-positive"
              label="Positive Reply → Meeting"
              value={cePositivePct}
              onChange={setCePositivePct}
              suffix="%"
            />
            <NumberField
              id="ce-close"
              label="Meeting → Close Rate"
              value={ceClosePct}
              onChange={setCeClosePct}
              suffix="%"
            />
            <NumberField
              id="ce-deal"
              label="Average Deal Value"
              value={ceDealValue}
              onChange={setCeDealValue}
              prefix="$"
              step={100}
            />
            <NumberField
              id="ce-margin"
              label="Gross Margin"
              value={ceMarginPct}
              onChange={setCeMarginPct}
              suffix="%"
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <MetricBox label="Estimated Opens" value={ceOpens.toLocaleString()} />
              <MetricBox label="Total Replies" value={ceReplies.toLocaleString()} tone="cyan" />
              <MetricBox label="Meetings Booked" value={ceMeetings} tone="amber" />
              <MetricBox label="Closed Deals" value={ceDeals} tone="lime" />
              <MetricBox
                label="Projected Revenue"
                value={`$${ceRevenue.toLocaleString()}`}
                tone="lime"
              />
              <MetricBox
                label="Gross Profit"
                value={`$${ceGrossProfit.toLocaleString()}`}
                tone="cyan"
              />
            </div>

            <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs text-[#94A3B8] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-[#F8FAFC]">
                  Formula: Deals = Prospects × Reply% × Positive% × Close%
                </p>
                <p>
                  Deliverability reminder (Google Sender Guidelines): Keep spam complaint rate strictly{' '}
                  <strong className="text-[#CBD5E1]">&lt;0.3%</strong> (target &lt;0.1%) with SPF, DKIM &amp; DMARC configured.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CAC, LTV & PAYBACK */}
      {activeTab === 'unit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NumberField
              id="ue-spend"
              label="Monthly Sales & Marketing Spend"
              value={ueSpend}
              onChange={setUeSpend}
              prefix="$"
              step={250}
              helper="Include ads, tools, salaries & commissions"
            />
            <NumberField
              id="ue-cust"
              label="New Customers / Month"
              value={ueNewCust}
              onChange={setUeNewCust}
              min={1}
            />
            <NumberField
              id="ue-arpu"
              label="Monthly Revenue / Customer (ARPU)"
              value={ueArpu}
              onChange={setUeArpu}
              prefix="$"
              step={25}
            />
            <NumberField
              id="ue-margin"
              label="Gross Margin"
              value={ueMarginPct}
              onChange={setUeMarginPct}
              suffix="%"
            />
            <NumberField
              id="ue-churn"
              label="Monthly Customer Churn"
              value={ueChurnPct}
              onChange={setUeChurnPct}
              suffix="%"
              min={0.1}
              step={0.5}
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <MetricBox label="CAC" value={`$${Math.round(cac).toLocaleString()}`} tone="amber" />
              <MetricBox
                label="Gross-Margin LTV"
                value={`$${Math.round(ltv).toLocaleString()}`}
                tone="lime"
              />
              <MetricBox
                label="LTV : CAC Ratio"
                value={`${ltvCacRatio.toFixed(1)} : 1`}
                tone={ueHealth.tone}
              />
              <MetricBox
                label="CAC Payback"
                value={`${paybackMonths.toFixed(1)} mo`}
                tone="cyan"
              />
              <MetricBox
                label="Avg Lifespan"
                value={`${lifespanMonths.toFixed(1)} mo`}
                sub="1 ÷ Monthly Churn"
              />
              <MetricBox
                label="Monthly GP / Cust"
                value={`$${Math.round(monthlyGrossProfitPerCust).toLocaleString()}`}
              />
            </div>

            <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs text-[#94A3B8] space-y-1">
              <p className="font-extrabold text-[#F8FAFC]">
                Benchmark Status: <span className="text-[#A3E635]">{ueHealth.label}</span>
              </p>
              <p>
                Formulas (Bessemer Cloud Atlas / HubSpot): CAC = S&amp;M Spend ÷ New Customers • LTV = (ARPU × Gross Margin%) ÷ Monthly Churn% • Payback = CAC ÷ (ARPU × Gross Margin%).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. SALES VELOCITY */}
      {activeTab === 'velocity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NumberField
              id="sv-opps"
              label="Qualified Open Opportunities"
              value={svOpps}
              onChange={setSvOpps}
            />
            <NumberField
              id="sv-deal"
              label="Average Deal Size"
              value={svDealSize}
              onChange={setSvDealSize}
              prefix="$"
              step={500}
            />
            <NumberField
              id="sv-win"
              label="Opportunity Win Rate"
              value={svWinPct}
              onChange={setSvWinPct}
              suffix="%"
            />
            <NumberField
              id="sv-cycle"
              label="Average Sales Cycle Length"
              value={svCycleDays}
              onChange={setSvCycleDays}
              suffix="days"
              min={1}
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <MetricBox
                label="Daily Velocity"
                value={`$${Math.round(svDailyVelocity).toLocaleString()}/d`}
                tone="lime"
              />
              <MetricBox
                label="30-Day Run Rate"
                value={`$${Math.round(svMonthlyVelocity).toLocaleString()}`}
                tone="cyan"
              />
              <MetricBox
                label="90-Day Run Rate"
                value={`$${Math.round(svQuarterlyVelocity).toLocaleString()}`}
                tone="amber"
              />
            </div>

            <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs text-[#94A3B8]">
              <p className="font-bold text-[#F8FAFC] mb-0.5">
                Standard HubSpot / Salesforce Formula: (Opportunities × Deal Size × Win Rate) ÷ Sales Cycle Days
              </p>
              <p>
                Tip: Segment Sales Velocity by SMB vs. Enterprise deals so long enterprise cycles do not distort shorter-cycle metrics.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. OTE & COMMISSION */}
      {activeTab === 'commission' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NumberField
              id="cm-ote"
              label="Annual OTE (On-Target Earnings)"
              value={cmOte}
              onChange={setCmOte}
              prefix="$"
              step={5000}
            />
            <NumberField
              id="cm-base"
              label="Base Salary Split"
              value={cmBasePct}
              onChange={setCmBasePct}
              suffix="%"
              helper="50% Base / 50% Variable is common in SaaS"
            />
            <NumberField
              id="cm-quota"
              label="Annual Quota Target"
              value={cmQuota}
              onChange={setCmQuota}
              prefix="$"
              min={1}
              step={25000}
            />
            <NumberField
              id="cm-actual"
              label="Actual Closed Revenue"
              value={cmActualSales}
              onChange={setCmActualSales}
              prefix="$"
              step={10000}
            />
            <NumberField
              id="cm-accel"
              label="Over-Quota Accelerator"
              value={cmAccel}
              onChange={setCmAccel}
              suffix="x"
              min={1}
              step={0.1}
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <MetricBox
                label="Base Salary"
                value={`$${Math.round(cmBaseSalary).toLocaleString()}`}
              />
              <MetricBox
                label="Base Comm. Rate"
                value={`${(cmBaseRate * 100).toFixed(1)}%`}
                sub="Variable ÷ Quota"
                tone="cyan"
              />
              <MetricBox
                label="Quota Attainment"
                value={`${cmAttainmentPct.toFixed(0)}%`}
                tone={cmAttainmentPct >= 100 ? 'lime' : 'amber'}
              />
              <MetricBox
                label="Commission Earned"
                value={`$${Math.round(cmCommissionEarned).toLocaleString()}`}
                tone="amber"
              />
              <MetricBox
                label="Total Annual Pay"
                value={`$${Math.round(cmTotalEarnings).toLocaleString()}`}
                tone="lime"
              />
              <MetricBox
                label="Quota : OTE Multiple"
                value={`${cmOte > 0 ? (cmQuota / cmOte).toFixed(1) : '0.0'}x`}
                sub="4x–6x SaaS norm"
              />
            </div>

            <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs text-[#94A3B8]">
              <p className="font-bold text-[#F8FAFC] mb-0.5">
                Accelerator Formula: Up to 100% Quota at Base Rate + Excess Closed Sales × (Base Rate × {cmAccel}x)
              </p>
              <p>
                Rewarding over-quota attainment prevents sandbagging at quarter-end and keeps top performers motivated past 100%.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 5. AD ROAS & BREAK-EVEN CPA */}
      {activeTab === 'roas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NumberField
              id="ad-spend"
              label="Monthly Ad Spend"
              value={adSpend}
              onChange={setAdSpend}
              prefix="$"
              step={100}
            />
            <NumberField
              id="ad-cpc"
              label="Cost Per Click (CPC)"
              value={adCpc}
              onChange={setAdCpc}
              prefix="$"
              min={0.05}
              step={0.1}
            />
            <NumberField
              id="ad-cvr"
              label="Landing Page Conversion Rate"
              value={adCvrPct}
              onChange={setAdCvrPct}
              suffix="%"
              step={0.5}
            />
            <NumberField
              id="ad-close"
              label="Lead-to-Customer Close Rate"
              value={adClosePct}
              onChange={setAdClosePct}
              suffix="%"
            />
            <NumberField
              id="ad-deal"
              label="Average Deal / Order Value"
              value={adDealValue}
              onChange={setAdDealValue}
              prefix="$"
              step={100}
            />
            <NumberField
              id="ad-margin"
              label="Gross Margin"
              value={adMarginPct}
              onChange={setAdMarginPct}
              suffix="%"
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <MetricBox label="Estimated Clicks" value={adClicks.toLocaleString()} />
              <MetricBox label="Estimated Leads" value={adLeads} tone="cyan" />
              <MetricBox label="Cost Per Lead" value={`$${Math.round(adCpl).toLocaleString()}`} />
              <MetricBox
                label="Actual Paid CPA"
                value={adCustomers > 0 ? `$${Math.round(adCpa).toLocaleString()}` : '—'}
                tone={adCpa <= adBreakEvenCpa ? 'lime' : 'red'}
              />
              <MetricBox
                label="Break-Even CPA"
                value={`$${Math.round(adBreakEvenCpa).toLocaleString()}`}
                tone="amber"
              />
              <MetricBox
                label="ROAS / Net Profit"
                value={`${adRoas.toFixed(2)}x`}
                sub={`${adNetProfit >= 0 ? '+' : ''}$${Math.round(adNetProfit).toLocaleString()} GP after ads`}
                tone={adNetProfit >= 0 ? 'lime' : 'red'}
              />
            </div>

            <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs text-[#94A3B8]">
              <p className="font-bold text-[#F8FAFC] mb-0.5">
                Break-Even Rule: Paid CPA must stay below Break-Even CPA (Deal Value × Gross Margin%)
              </p>
              <p>
                ROAS = Attributed Revenue ÷ Ad Spend. Always evaluate paid campaigns by Gross Profit minus Ad Spend rather than top-line ROAS alone.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. REVERSE QUOTA PLANNER */}
      {activeTab === 'quota' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NumberField
              id="q-goal"
              label="Monthly New Revenue Target"
              value={qGoal}
              onChange={setQGoal}
              prefix="$"
              step={1000}
            />
            <NumberField
              id="q-deal"
              label="Average Deal Size"
              value={qDealSize}
              onChange={setQDealSize}
              prefix="$"
              min={1}
              step={250}
            />
            <NumberField
              id="q-win"
              label="Qualified Meeting Win Rate"
              value={qWinPct}
              onChange={setQWinPct}
              suffix="%"
              min={1}
            />
            <NumberField
              id="q-meeting"
              label="Outreach → Meeting Rate"
              value={qMeetingPct}
              onChange={setQMeetingPct}
              suffix="%"
              min={0.1}
              step={0.5}
            />
            <NumberField
              id="q-days"
              label="Working Days / Month"
              value={qWorkDays}
              onChange={setQWorkDays}
              min={1}
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <MetricBox label="Deals Needed" value={qDealsNeeded} tone="lime" />
              <MetricBox label="SQLs / Meetings" value={qSqlsNeeded} tone="cyan" />
              <MetricBox
                label="3x Pipeline Coverage"
                value={`$${qPipeline3x.toLocaleString()}`}
                tone="amber"
              />
              <MetricBox
                label="Prospects / Month"
                value={qOutreachNeeded.toLocaleString()}
              />
              <MetricBox
                label="Daily Contact Quota"
                value={`${qDailyOutreach} / day`}
                tone="lime"
              />
              <MetricBox
                label="Avg Deals / Week"
                value={(qDealsNeeded / 4.33).toFixed(1)}
              />
            </div>

            <div className="rounded-2xl bg-[#0F172A] border border-[#334155] p-3.5 text-xs text-[#94A3B8]">
              <p className="font-bold text-[#F8FAFC] mb-0.5">
                Reverse Pipeline Formula: Daily Contacts = (Deals ÷ Win% ÷ Meeting%) ÷ Work Days
              </p>
              <p>
                Standard B2B revenue teams maintain 3x–4x qualified pipeline coverage relative to quota to absorb slippage and multi-stakeholder delays.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const getCfg = () => ({
  url: (process.env.SUPABASE_URL || '').replace(/\/+$/, ''),
  secretKey: process.env.SUPABASE_SECRET_KEY || '',
})

function isConfigured() {
  const { url, secretKey } = getCfg()
  return Boolean(url && secretKey)
}

async function sbFetch(pathAndQuery, options = {}) {
  const { url, secretKey } = getCfg()
  if (!url || !secretKey) return { ok: false, status: 0, data: null }

  const res = await fetch(`${url}/rest/v1/${pathAndQuery}`, {
    ...options,
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  return { ok: res.ok, status: res.status, data }
}

function buildUserPayload(record) {
  const { passwordHash, ...stateWithoutHash } = record
  return {
    email: record.profile.email.toLowerCase(),
    password_hash: passwordHash,
    name: record.profile.name,
    role: record.profile.role || 'Solo Founder / Freelancer',
    referral_code: record.profile.referralCode || null,
    referred_by: record.profile.referredBy || null,
    xp: record.xp || 0,
    weekly_xp: record.weeklyXp || 0,
    league: record.league || 'Bronze',
    hearts: record.hearts ?? 5,
    streak: record.streak || 1,
    streak_freezes: record.streakFreezes || 0,
    pipeline_revenue: record.pipelineRevenue || 0,
    pro_interested: Boolean(record.proInterested),
    state: stateWithoutHash,
    updated_at: new Date().toISOString(),
  }
}

export const supabaseStore = {
  isConfigured,

  async testConnection() {
    if (!isConfigured()) return { connected: false, reason: 'Missing SUPABASE_URL or SUPABASE_SECRET_KEY' }
    try {
      const res = await sbFetch('sellgym_users?select=email&limit=1')
      if (res.ok) return { connected: true, tablesReady: true }
      return {
        connected: res.status === 404 || res.status === 400,
        tablesReady: false,
        status: res.status,
        detail: res.data,
      }
    } catch (err) {
      return { connected: false, error: err.message }
    }
  },

  async getUser(email) {
    if (!isConfigured()) return null
    try {
      const res = await sbFetch(
        `sellgym_users?email=eq.${encodeURIComponent(email.toLowerCase())}&select=password_hash,state&limit=1`,
      )
      if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) return null
      const row = res.data[0]
      return {
        ...(row.state || {}),
        passwordHash: row.password_hash,
      }
    } catch {
      return null
    }
  },

  // Single-roundtrip insert for registration: returns { ok, conflict, error }
  async insertUser(record) {
    if (!isConfigured() || !record?.profile?.email) {
      return { ok: false, conflict: false, skipped: true }
    }
    try {
      const payload = buildUserPayload(record)
      const res = await sbFetch('sellgym_users', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(payload),
      })
      if (res.ok) return { ok: true, conflict: false }
      if (res.status === 409) return { ok: false, conflict: true }
      return { ok: false, conflict: false, status: res.status }
    } catch {
      return { ok: false, conflict: false }
    }
  },

  async upsertUser(record) {
    if (!isConfigured() || !record?.profile?.email) return false
    try {
      const payload = buildUserPayload(record)
      const res = await sbFetch('sellgym_users?on_conflict=email', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(payload),
      })
      return res.ok
    } catch {
      return false
    }
  },

  async deleteUser(email) {
    if (!isConfigured() || !email) return false
    const clean = encodeURIComponent(email.toLowerCase())
    try {
      const [uRes, aRes] = await Promise.all([
        sbFetch(`sellgym_users?email=eq.${clean}`, {
          method: 'DELETE',
          headers: { Prefer: 'return=minimal' },
        }),
        sbFetch(`sellgym_analytics?email=eq.${clean}`, {
          method: 'DELETE',
          headers: { Prefer: 'return=minimal' },
        }),
      ])
      return uRes.ok && aRes.ok
    } catch {
      return false
    }
  },

  async incrementReferrer(referralCode) {
    if (!isConfigured() || !referralCode) return false
    try {
      const res = await sbFetch(
        `sellgym_users?referral_code=eq.${encodeURIComponent(referralCode)}&select=password_hash,state&limit=1`,
      )
      if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) return false
      const row = res.data[0]
      const rec = { ...(row.state || {}), passwordHash: row.password_hash }
      rec.referralCount = (rec.referralCount || 0) + 1
      if (rec.referralCount >= 2 && !rec.referralClaimed) {
        rec.referralClaimed = true
        rec.xp = (rec.xp || 0) + 200
        rec.streakFreezes = (rec.streakFreezes || 0) + 1
      }
      return await this.upsertUser(rec)
    } catch {
      return false
    }
  },

  async listLeaderboard() {
    if (!isConfigured()) return null
    try {
      const res = await sbFetch(
        'sellgym_users?select=email,name,role,weekly_xp,xp,streak&order=weekly_xp.desc,xp.desc&limit=50',
      )
      if (!res.ok || !Array.isArray(res.data)) return null
      return res.data
    } catch {
      return null
    }
  },

  async getUserAnalytics(email) {
    if (!isConfigured() || !email) return null
    try {
      const res = await sbFetch(
        `sellgym_analytics?email=eq.${encodeURIComponent(email.toLowerCase())}&select=event,lesson_id,level_number,stars,outcome&order=created_at.desc&limit=500`,
      )
      if (!res.ok || !Array.isArray(res.data)) return null
      return res.data
    } catch {
      return null
    }
  },

  async getPublicStats() {
    if (!isConfigured()) return null
    try {
      const [uRes, aRes] = await Promise.all([
        sbFetch('sellgym_users?select=xp,pipeline_revenue,state'),
        sbFetch('sellgym_analytics?select=event,stars,outcome&limit=1000'),
      ])
      if (!uRes.ok || !Array.isArray(uRes.data)) return null
      const users = uRes.data
      const events = aRes.ok && Array.isArray(aRes.data) ? aRes.data : []
      const totalPlayers = users.length
      const totalXp = users.reduce((sum, u) => sum + (u.xp || 0), 0)
      const totalPipeline = users.reduce((sum, u) => sum + (u.pipeline_revenue || 0), 0)
      const totalLessonsCompleted = users.reduce(
        (sum, u) => sum + Object.keys(u.state?.lessonStars || {}).length,
        0,
      )
      const totalSimulations = events.filter((e) =>
        ['sim_email_submitted', 'sim_chat_submitted', 'sim_ads_submitted', 'lesson_completed'].includes(e.event),
      ).length
      const topPlayers = [...users]
        .sort((a, b) => (b.xp || 0) - (a.xp || 0))
        .slice(0, 3)
        .map((u) => ({
          name: u.state?.profile?.name || 'Player',
          role: (u.state?.profile?.role || 'Builder').split('/')[0].trim(),
          xp: u.xp || 0,
        }))

      return {
        totalPlayers,
        totalXp,
        totalPipeline,
        totalLessonsCompleted,
        totalSimulations,
        topPlayers,
      }
    } catch {
      return null
    }
  },

  async insertAnalytics(eventObj) {
    if (!isConfigured()) return false
    try {
      const res = await sbFetch('sellgym_analytics', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          event: eventObj.event || 'unknown',
          email: eventObj.email || null,
          lesson_id: eventObj.lessonId || null,
          level_number: eventObj.levelNumber ?? null,
          stars: eventObj.stars ?? null,
          outcome: eventObj.outcome || null,
          payload: eventObj,
        }),
      })
      return res.ok
    } catch {
      return false
    }
  },
}

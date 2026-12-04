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
        `sellgym_users?email=eq.${encodeURIComponent(email.toLowerCase())}&select=*&limit=1`,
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

  async upsertUser(record) {
    if (!isConfigured() || !record?.profile?.email) return false
    try {
      const { passwordHash, ...stateWithoutHash } = record
      const payload = {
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

  async listLeaderboard() {
    if (!isConfigured()) return null
    try {
      const res = await sbFetch(
        'sellgym_users?select=email,name,role,weekly_xp,streak&order=weekly_xp.desc&limit=10',
      )
      if (!res.ok || !Array.isArray(res.data)) return null
      return res.data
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

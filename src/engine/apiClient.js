const TOKEN_KEY = 'sellgym_auth_token_v1'

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }
  const res = await fetch(path, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export const apiClient = {
  register(payload) {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  login(payload) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  forgotPassword(email) {
    return request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  },
  resetPassword(payload) {
    return request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  getMe() {
    return request('/api/me')
  },
  updateMe(record) {
    return request('/api/me', {
      method: 'PUT',
      body: JSON.stringify(record),
    })
  },
  getLevels() {
    return request('/api/levels')
  },
  simulateEmail(lessonId, subject, body) {
    return request('/api/simulate/email', {
      method: 'POST',
      body: JSON.stringify({ lessonId, subject, body }),
    })
  },
  simulateChat(lessonId, text, optionId, interest, turnIndex) {
    return request('/api/simulate/chat', {
      method: 'POST',
      body: JSON.stringify({ lessonId, text, optionId, interest, turnIndex }),
    })
  },
  simulateAds(lessonId, audienceId, headlineId, offerId, prospectingPct, attempt) {
    return request('/api/simulate/ads', {
      method: 'POST',
      body: JSON.stringify({ lessonId, audienceId, headlineId, offerId, prospectingPct, attempt }),
    })
  },
  trackAnalytics(eventObj) {
    const token = getAuthToken()
    if (!token) return Promise.resolve({ ok: false })
    return request('/api/analytics', {
      method: 'POST',
      body: JSON.stringify(eventObj),
    }).catch(() => ({ ok: false }))
  },
  getAnalyticsSummary() {
    return request('/api/analytics/summary')
  },
  getLeaderboard() {
    return request('/api/leaderboard')
  },
  submitEarlyAccess(payload) {
    return request('/api/early-access', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}

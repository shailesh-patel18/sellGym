const TOKEN_KEY = 'sellgym_auth_token_v1'
const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

function buildApiUrl(path) {
  if (!API_BASE) return path
  return path.startsWith('/') ? `${API_BASE}${path}` : `${API_BASE}/${path}`
}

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
  const res = await fetch(buildApiUrl(path), { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

// Debounced save: batches rapid state updates into a single PUT /api/me
let _saveTimer = null
let _pendingRecord = null
let _pendingEmail = null

export function cancelPendingSave() {
  if (_saveTimer) {
    clearTimeout(_saveTimer)
    _saveTimer = null
  }
  _pendingRecord = null
  _pendingEmail = null
}

export async function flushPendingSave() {
  if (_saveTimer) {
    clearTimeout(_saveTimer)
    _saveTimer = null
  }
  if (!_pendingRecord || !getAuthToken()) {
    _pendingRecord = null
    _pendingEmail = null
    return
  }
  const toSave = _pendingRecord
  _pendingRecord = null
  _pendingEmail = null
  try {
    await apiClient.updateMe(toSave)
  } catch {
    // Best-effort flush on logout/unload
  }
}

export function scheduleSave(record, onSaved) {
  const email = record?.profile?.email?.toLowerCase() || null
  if (_pendingEmail && email && _pendingEmail !== email) {
    cancelPendingSave()
  }
  _pendingRecord = record
  _pendingEmail = email
  if (_saveTimer) clearTimeout(_saveTimer)
  _saveTimer = setTimeout(async () => {
    if (!_pendingRecord || !getAuthToken()) {
      _pendingRecord = null
      _pendingEmail = null
      return
    }
    const toSave = _pendingRecord
    _pendingRecord = null
    _pendingEmail = null
    try {
      const res = await apiClient.updateMe(toSave)
      if (onSaved) onSaved(res.user)
    } catch {
      // Ignore transient network errors
    }
  }, 900)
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
  deleteMe() {
    return request('/api/me', {
      method: 'DELETE',
    })
  },
  getLevels() {
    return request('/api/levels')
  },
  getPublicStats() {
    return request('/api/public/stats')
  },
  getYouTubeVideos() {
    return request('/api/youtube/videos')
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

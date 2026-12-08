import { apiClient } from './apiClient'

const ANALYTICS_PREFIX = 'sellgym_analytics_events_v2_'
let activeUserEmail = null

function getStorageKey(email = activeUserEmail) {
  const clean = (email || '').trim().toLowerCase()
  return clean ? `${ANALYTICS_PREFIX}${clean}` : null
}

function loadEvents(email = activeUserEmail) {
  const key = getStorageKey(email)
  if (!key) return []
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveEvents(events, email = activeUserEmail) {
  const key = getStorageKey(email)
  if (!key) return
  try {
    localStorage.setItem(key, JSON.stringify(events.slice(-500)))
  } catch {
    // Ignore storage errors
  }
}

export function clearAllLocalUserCaches() {
  activeUserEmail = null
  try {
    const toRemove = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (
        k &&
        (k.startsWith('sellgym_analytics_events') ||
          k.startsWith('sellgym_user_db') ||
          k.startsWith('sellgym_active_email'))
      ) {
        toRemove.push(k)
      }
    }
    toRemove.forEach((k) => localStorage.removeItem(k))
    if (typeof window !== 'undefined') {
      delete window.__SELLGYM_ANALYTICS__
    }
  } catch {
    // Ignore storage errors
  }
}

export const analytics = {
  setActiveUser(email) {
    activeUserEmail = email ? email.trim().toLowerCase() : null
  },

  track(eventName, properties = {}) {
    const entry = {
      event: eventName,
      timestamp: new Date().toISOString(),
      ...properties,
    }
    if (activeUserEmail) {
      const events = loadEvents(activeUserEmail)
      events.push(entry)
      saveEvents(events, activeUserEmail)
    }

    // Stream telemetry to backend database scoped to authenticated user
    apiClient.trackAnalytics(entry)
    return entry
  },

  getEvents(email = activeUserEmail) {
    return loadEvents(email)
  },

  getSummary(email = activeUserEmail) {
    const events = loadEvents(email)
    const count = (name) => events.filter((e) => e.event === name).length
    const dropoffs = events.filter((e) => e.event === 'dropoff_point')
    const lastDropoff = dropoffs[dropoffs.length - 1] || null

    return {
      totalEvents: events.length,
      lessonStarted: count('lesson_started'),
      lessonCompleted: count('lesson_completed'),
      starsEarned: events
        .filter((e) => e.event === 'stars_earned')
        .reduce((sum, e) => sum + (e.stars || 0), 0),
      heartLost: count('heart_lost'),
      streakLost: count('streak_lost'),
      levelCompleted: count('level_completed'),
      dropoffCount: dropoffs.length,
      lastDropoffLessonId: lastDropoff?.lessonId || null,
      proInterestClicked: count('pro_waitlist_interest'),
    }
  },
}

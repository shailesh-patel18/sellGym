import { apiClient } from './apiClient'

const ANALYTICS_KEY = 'sellgym_analytics_events_v1'

function loadEvents() {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveEvents(events) {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(events.slice(-500)))
  } catch {
    // Ignore storage errors
  }
}

export const analytics = {
  track(eventName, properties = {}) {
    const entry = {
      event: eventName,
      timestamp: new Date().toISOString(),
      ...properties,
    }
    const events = loadEvents()
    events.push(entry)
    saveEvents(events)

    if (typeof window !== 'undefined') {
      window.__SELLGYM_ANALYTICS__ = events
    }

    // Stream telemetry to backend database for proprietary dataset ownership
    apiClient.trackAnalytics(entry)
    return entry
  },

  getEvents() {
    return loadEvents()
  },

  getSummary() {
    const events = loadEvents()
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

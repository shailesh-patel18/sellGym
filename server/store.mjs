import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = path.resolve('server/data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.jsonl')
const EARLY_ACCESS_FILE = path.join(DATA_DIR, 'early_access.jsonl')
const SECRET_KEY = process.env.SELLGYM_AUTH_SECRET || 'sellgym-dev-secret-change-in-prod-2026'

fs.mkdirSync(DATA_DIR, { recursive: true })

export const MAX_HEARTS = 5
export const HEART_REGEN_MS = 30 * 60 * 1000

// Load all 10 level JSON files ONLY on the server (never shipped in client bundle)
const LEVELS_DIR = path.resolve('src/data/levels')
export const SERVER_LEVELS = Array.from({ length: 10 }, (_, i) => {
  const file = path.join(LEVELS_DIR, `level-${String(i + 1).padStart(2, '0')}.json`)
  return JSON.parse(fs.readFileSync(file, 'utf8'))
})

export const SERVER_BADGES = JSON.parse(
  fs.readFileSync(path.resolve('src/data/game/badges.json'), 'utf8'),
)
const REPLY_BANK = JSON.parse(
  fs.readFileSync(path.resolve('src/data/game/replyBank.json'), 'utf8'),
)

export const SERVER_CHAPTERS = []
export const SERVER_LESSONS = []

SERVER_LEVELS.forEach((lvl) => {
  lvl.chapters.forEach((ch, cIdx) => {
    SERVER_CHAPTERS.push({
      ...ch,
      levelId: lvl.id,
      levelNumber: lvl.number,
      order: cIdx + 1,
    })
    ch.lessons.forEach((lesson, lIdx) => {
      SERVER_LESSONS.push({
        ...lesson,
        chapterId: ch.id,
        levelId: lvl.id,
        levelNumber: lvl.number,
        order: lIdx + 1,
      })
    })
  })
})

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  const [salt, original] = (storedHash || '').split(':')
  if (!salt || !original) return false
  const derived = crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex')
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(original, 'hex'))
}

export function signToken(email) {
  const payload = Buffer.from(JSON.stringify({ email: email.toLowerCase(), iat: Date.now() })).toString('base64url')
  const sig = crypto.createHmac('sha256', SECRET_KEY).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null
  const [payload, sig] = token.split('.')
  const expectedSig = crypto.createHmac('sha256', SECRET_KEY).update(payload).digest('base64url')
  if (sig.length !== expectedSig.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}

export function loadUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) return {}
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'))
  } catch {
    return {}
  }
}

export function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2))
}

export function appendAnalytics(eventObj) {
  const line = JSON.stringify({ ...eventObj, timestamp: new Date().toISOString() })
  fs.appendFileSync(ANALYTICS_FILE, `${line}\n`)
}

export function appendEarlyAccessFeedback(entry) {
  const line = JSON.stringify({ ...entry, submittedAt: new Date().toISOString() })
  fs.appendFileSync(EARLY_ACCESS_FILE, `${line}\n`)
}

export function readAnalyticsSummary() {
  try {
    if (!fs.existsSync(ANALYTICS_FILE)) {
      return {
        totalEvents: 0,
        lessonStarted: 0,
        lessonCompleted: 0,
        starsEarned: 0,
        heartLost: 0,
        streakLost: 0,
        levelCompleted: 0,
        dropoffCount: 0,
        lastDropoffLessonId: null,
        proInterestClicked: 0,
      }
    }
    const lines = fs.readFileSync(ANALYTICS_FILE, 'utf8').trim().split('\n').filter(Boolean)
    const events = lines.map((l) => JSON.parse(l))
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
  } catch {
    return { totalEvents: 0 }
  }
}

export function getTodayKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function createUserRecord({ name, email, passwordHash, role, startingLevel, initialXp = 0, referredBy = null }) {
  const today = getTodayKey()
  const refCode = `SG${crypto.createHash('sha1').update(email.toLowerCase()).digest('hex').slice(0, 6).toUpperCase()}`
  return {
    passwordHash,
    profile: {
      name,
      email: email.toLowerCase(),
      role: role || 'Solo Founder / Freelancer',
      startingLevel: startingLevel || 1,
      referralCode: refCode,
      referredBy,
      createdAt: Date.now(),
    },
    xp: initialXp,
    weeklyXp: initialXp,
    league: 'Bronze',
    hearts: MAX_HEARTS,
    lastHeartLostAt: null,
    streak: 1,
    streakFreezes: 0,
    lastPlayedDate: today,
    playedToday: false,
    pipelineRevenue: 0,
    lessonStars: {},
    bookedLessons: [],
    unlockedLevels: startingLevel >= 2 ? [1, 2] : [1],
    completedChapters: [],
    completedLevels: [],
    passedPlacement: false,
    proInterested: false,
    referralClaimed: false,
    referralCount: 0,
    badges: [],
    swipeVault: [],
    dailyQuests: {
      dateKey: today,
      winsToday: 0,
      clarity80Today: false,
      bookedToday: false,
      chestOpened: false,
    },
  }
}

export function sanitizeUserForClient(record) {
  const { passwordHash: _removed, ...safe } = record
  return safe
}

export function syncUserTimeState(record) {
  const now = Date.now()
  const today = getTodayKey()
  const next = { ...record }

  if (next.hearts < MAX_HEARTS && next.lastHeartLostAt) {
    const elapsed = now - next.lastHeartLostAt
    const recovered = Math.floor(elapsed / HEART_REGEN_MS)
    if (recovered > 0) {
      const updatedHearts = Math.min(MAX_HEARTS, next.hearts + recovered)
      next.hearts = updatedHearts
      next.lastHeartLostAt =
        updatedHearts >= MAX_HEARTS ? null : next.lastHeartLostAt + recovered * HEART_REGEN_MS
    }
  } else if (next.hearts >= MAX_HEARTS) {
    next.lastHeartLostAt = null
  }

  if (!next.dailyQuests || next.dailyQuests.dateKey !== today) {
    if (next.lastPlayedDate && next.lastPlayedDate !== today) {
      const prevDate = new Date(`${next.lastPlayedDate}T00:00:00`)
      const currDate = new Date(`${today}T00:00:00`)
      const diffDays = Math.round((currDate - prevDate) / (24 * 60 * 60 * 1000))
      if (diffDays > 1) {
        if ((next.streakFreezes || 0) > 0) {
          next.streakFreezes -= 1
        } else if (next.streak > 1) {
          next.streak = 1
          appendAnalytics({ event: 'streak_lost', email: next.profile?.email })
        }
      }
    }
    next.dailyQuests = {
      dateKey: today,
      winsToday: 0,
      clarity80Today: false,
      bookedToday: false,
      chestOpened: false,
    }
    next.playedToday = false
  }

  if (next.weeklyXp >= 1200) next.league = 'Diamond'
  else if (next.weeklyXp >= 700) next.league = 'Gold'
  else if (next.weeklyXp >= 300) next.league = 'Silver'
  else next.league = 'Bronze'

  return next
}

function inferMoveCategory(option) {
  if (option.category) return option.category
  const lbl = `${option.label || ''} ${option.badFlag || ''}`.toLowerCase()
  if (/bash|bypass|insult|trash|spam|cave|attack|interrogation/.test(lbl)) return 'destructive'
  if (/discount|pdf|brochure|hardball|dump|vague|open-ended|tour|wait/.test(lbl)) return 'risky'
  return 'diagnostic'
}

/**
 * Strip secret scoring weights, moveMaps, replyVariants, badPhrases, and expertExample
 * before sending curriculum to the client so answer keys stay proprietary on the server.
 */
export function sanitizeLevelsForClient() {
  return SERVER_LEVELS.map((lvl) => ({
    id: lvl.id,
    number: lvl.number,
    title: lvl.title,
    belt: lvl.belt,
    rankUnlocked: lvl.rankUnlocked,
    xpThreshold: lvl.xpThreshold,
    isPremium: lvl.isPremium,
    nextUnlockTeaser: lvl.nextUnlockTeaser,
    chapters: lvl.chapters.map((ch, cIdx) => ({
      id: ch.id,
      levelId: lvl.id,
      levelNumber: lvl.number,
      order: cIdx + 1,
      title: ch.title,
      theme: ch.theme,
      themeColor: ch.themeColor,
      badgeName: ch.badgeName,
      bossLessonId: ch.bossLessonId,
      lessons: ch.lessons.map((l, lIdx) => ({
        id: l.id,
        chapterId: ch.id,
        levelId: lvl.id,
        levelNumber: lvl.number,
        order: lIdx + 1,
        title: l.title,
        type: l.type,
        isBoss: Boolean(l.isBoss),
        durationMin: l.durationMin,
        xp: l.xp,
        dealValue: l.dealValue,
        buyer: l.buyer,
        goal: l.goal,
        context: l.context,
        triggers: l.triggers,
        badPhrases: l.badPhrases,
        coachTips: l.coachTips,
        starterSubject: l.starterSubject,
        starterBody: l.starterBody,
        presets: l.presets,
        adConfig: l.adConfig,
        // For chat/call/boss/pick, send prompt, option text & category tag (strip interestDelta, heartCost, buyerReply, coachTip)
        turns: l.turns?.map((t) => ({
          buyerMessage: t.buyerMessage,
          options: t.options.map((o) => ({
            id: o.id,
            label: o.label,
            text: o.text,
            category: inferMoveCategory(o),
          })),
        })),
      })),
    })),
  }))
}

export { REPLY_BANK }

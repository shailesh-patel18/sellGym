import { analytics } from './analytics'
import { GAME_DATA } from './SimulationEngine'

const DB_KEY = 'sellgym_user_db_v2'
const SESSION_KEY = 'sellgym_active_email_v2'

export const MAX_HEARTS = 5
export const HEART_REGEN_MS = 30 * 60 * 1000 // 30 minutes per heart

export function getTodayKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function createFreshDailyQuests(dateKey = getTodayKey()) {
  return {
    dateKey,
    winsToday: 0,
    clarity80Today: false,
    bookedToday: false,
    chestOpened: false,
  }
}

export function createDefaultUserRecord(profile) {
  const today = getTodayKey()
  return {
    profile: {
      name: profile.name,
      email: profile.email.toLowerCase(),
      role: profile.role || 'Solo Founder / Freelancer',
      startingLevel: profile.startingLevel || 1,
      createdAt: Date.now(),
    },
    xp: profile.initialXp || 0,
    weeklyXp: profile.initialXp || 0,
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
    unlockedLevels: profile.startingLevel >= 2 ? [1, 2] : [1],
    completedChapters: [],
    completedLevels: [],
    passedPlacement: false,
    badges: [],
    swipeVault: [],
    dailyQuests: createFreshDailyQuests(today),
  }
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // Ignore storage errors
  }
}

export function getActiveSessionEmail() {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

export function setActiveSessionEmail(email) {
  try {
    if (email) localStorage.setItem(SESSION_KEY, email.toLowerCase())
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getOrCreateUserRecord(profile) {
  const db = loadDb()
  const key = profile.email.toLowerCase()
  if (!db[key]) {
    db[key] = createDefaultUserRecord(profile)
    saveDb(db)
  } else {
    db[key] = syncTimeBasedUserState(db[key])
    saveDb(db)
  }
  return db[key]
}

export function getUserRecordByEmail(email) {
  if (!email) return null
  const db = loadDb()
  const key = email.toLowerCase()
  if (!db[key]) return null
  const synced = syncTimeBasedUserState(db[key])
  db[key] = synced
  saveDb(db)
  return synced
}

export function saveUserRecord(record) {
  if (!record?.profile?.email) return record
  const db = loadDb()
  db[record.profile.email.toLowerCase()] = record
  saveDb(db)
  return record
}

export function syncTimeBasedUserState(record) {
  const now = Date.now()
  const today = getTodayKey()
  let next = { ...record }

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
    // Check if yesterday was missed without a streak freeze -> track streak_lost
    if (next.lastPlayedDate && next.lastPlayedDate !== today) {
      const prevDate = new Date(`${next.lastPlayedDate}T00:00:00`)
      const currDate = new Date(`${today}T00:00:00`)
      const diffDays = Math.round((currDate - prevDate) / (24 * 60 * 60 * 1000))
      if (diffDays > 1) {
        if ((next.streakFreezes || 0) > 0) {
          next.streakFreezes -= 1
        } else if (next.streak > 1) {
          next.streak = 1
          analytics.track('streak_lost', { email: next.profile?.email })
        }
      }
    }
    next.dailyQuests = createFreshDailyQuests(today)
    next.playedToday = false
  }

  if (next.weeklyXp >= 1200) next.league = 'Diamond'
  else if (next.weeklyXp >= 700) next.league = 'Gold'
  else if (next.weeklyXp >= 300) next.league = 'Silver'
  else next.league = 'Bronze'

  return next
}

export function getHeartCountdownMs(record) {
  if (!record || record.hearts >= MAX_HEARTS || !record.lastHeartLostAt) return 0
  const elapsed = Date.now() - record.lastHeartLostAt
  return Math.max(0, HEART_REGEN_MS - (elapsed % HEART_REGEN_MS))
}

export function isStreakAtRisk(record) {
  if (!record || record.playedToday) return false
  return new Date().getHours() >= 18
}

export function getChapterLessons(chapterId) {
  return GAME_DATA.lessons
    .filter((l) => l.chapterId === chapterId)
    .sort((a, b) => a.order - b.order)
}

export function isChapterComplete(chapterId, lessonStars) {
  const lessons = getChapterLessons(chapterId)
  if (lessons.length === 0) return false
  const boss = lessons[lessons.length - 1]
  return (lessonStars[boss.id] || 0) >= 1
}

export function isLevelComplete(levelId, lessonStars) {
  const chapters = GAME_DATA.chapters.filter((c) => c.levelId === levelId)
  if (chapters.length === 0) return false
  return chapters.every((ch) => isChapterComplete(ch.id, lessonStars))
}

export function getLessonNodeState(lesson, record) {
  const stars = record.lessonStars[lesson.id] || 0
  const chapter = GAME_DATA.chapters.find((c) => c.id === lesson.chapterId)
  const level = GAME_DATA.levels.find((l) => l.id === chapter?.levelId)
  const levelNum = level?.number || 1

  const unlockedViaPlacement = record.unlockedLevels?.includes(levelNum)
  const prevLevel = GAME_DATA.levels.find((l) => l.number === levelNum - 1)
  const prevLevelDone = prevLevel ? isLevelComplete(prevLevel.id, record.lessonStars) : true

  if (levelNum > 1 && !unlockedViaPlacement && !prevLevelDone) {
    return {
      status: 'locked',
      reason: `Complete Level ${levelNum - 1} to unlock`,
    }
  }

  if (chapter && chapter.order > 1) {
    const prevChapter = GAME_DATA.chapters.find(
      (c) => c.levelId === chapter.levelId && c.order === chapter.order - 1,
    )
    if (prevChapter && !isChapterComplete(prevChapter.id, record.lessonStars)) {
      return {
        status: 'locked',
        reason: `Beat "${prevChapter.title}" Boss first`,
      }
    }
  }

  const chapterLessons = getChapterLessons(lesson.chapterId)
  const idx = chapterLessons.findIndex((l) => l.id === lesson.id)
  if (idx > 0) {
    const prevLesson = chapterLessons[idx - 1]
    if ((record.lessonStars[prevLesson.id] || 0) < 1) {
      return {
        status: 'locked',
        reason: `Earn ≥1★ on "${prevLesson.title}"`,
      }
    }
  }

  if (stars >= 1) return { status: 'completed', reason: '' }
  return { status: 'available', reason: '' }
}

export function evaluateBadges(record, context = {}) {
  const earned = new Set(record.badges || [])
  const { lastResult, lesson } = context
  const starsMap = record.lessonStars || {}
  const bossLessons = GAME_DATA.lessons.filter((l) => l.isBoss)
  const beatenBosses = bossLessons.filter((b) => (starsMap[b.id] || 0) >= 1)

  if (lastResult?.outcome === 'replied' || lastResult?.outcome === 'booked') earned.add('first_reply')
  if (lastResult?.outcome === 'booked') earned.add('booked_first')
  if ((starsMap['l5-c1-3'] || 0) >= 1) earned.add('ghost_buster')
  if ((starsMap['l5-c3-3'] || 0) >= 1) earned.add('price_ninja')
  if ((starsMap['l4-c1-1'] || 0) >= 1) earned.add('cold_caller')
  if ((starsMap['l3-c2-1'] || 0) >= 2) earned.add('roas_3x')
  if ((starsMap['l6-c3-3'] || 0) >= 1) earned.add('cfo_ally')
  if ((starsMap['l8-c2-3'] || 0) >= 1) earned.add('redline_pro')
  if ((starsMap['l10-c1-3'] || 0) >= 1) earned.add('enterprise_king')

  if (lastResult?.scores?.clarity >= 9) earned.add('zero_fluff')
  if (lastResult?.scores?.empathy >= 9) earned.add('empathy_ace')
  if (lastResult?.scores?.framing >= 9) earned.add('master_framer')
  if (lastResult?.scores?.nextStep >= 9) earned.add('closer_instinct')

  if (Object.values(starsMap).some((s) => s === 3)) earned.add('three_star_rookie')
  const ch1Lessons = getChapterLessons('ch-1-1')
  if (ch1Lessons.length > 0 && ch1Lessons.every((l) => (starsMap[l.id] || 0) === 3)) {
    earned.add('perfect_ch1')
  }

  if (beatenBosses.length >= 1) earned.add('boss_slayer')
  if (beatenBosses.length >= 3) earned.add('triple_boss')
  if (beatenBosses.length >= bossLessons.length) earned.add('all_bosses')

  if (record.pipelineRevenue >= 10000) earned.add('pipe_10k')
  if (record.pipelineRevenue >= 50000) earned.add('pipe_50k')
  if (record.pipelineRevenue >= 150000) earned.add('pipe_150k')

  if (record.streak >= 3) earned.add('streak_3')
  if (record.streak >= 7) earned.add('streak_7')
  if (record.streak >= 30) earned.add('streak_30')

  if (record.dailyQuests?.chestOpened) earned.add('quest_hunter')
  if ((record.swipeVault?.length || 0) >= 3) earned.add('vault_collector')
  if ((record.swipeVault?.length || 0) >= 6) earned.add('vault_master')

  if (record.xp >= 350) earned.add('rank_sdr')
  if (record.xp >= 900) earned.add('rank_ae')
  if (record.xp >= 3200) earned.add('rank_vp')
  if (record.xp >= 4200) earned.add('rank_legend')
  if (record.passedPlacement) earned.add('skip_ahead')
  if (lesson?.isBoss && lastResult?.stars === 3) earned.add('boss_slayer')

  return Array.from(earned)
}

export function buildWeeklyLeaderboard(record, serverPlayers = []) {
  const rivals = [
    { name: 'Priya Nair', role: 'AE', xp: 1420, streak: 12 },
    { name: 'Marcus Cole', role: 'Founder', xp: 1180, streak: 9 },
    { name: 'Elena Kim', role: 'SDR', xp: 940, streak: 8 },
    { name: "Liam O'Connor", role: 'Growth', xp: 760, streak: 6 },
    { name: 'Sofia Alvarez', role: 'Freelancer', xp: 590, streak: 5 },
    { name: 'Devon Brooks', role: 'SDR', xp: 410, streak: 4 },
    { name: 'Tessa Wu', role: 'Founder', xp: 280, streak: 3 },
    { name: 'Noah Patel', role: 'Intern', xp: 160, streak: 2 },
    { name: 'Chloe Martin', role: 'Intern', xp: 90, streak: 1 },
  ]

  const merged = [...rivals]
  for (const sp of serverPlayers) {
    if (!merged.some((m) => m.name === sp.name)) {
      merged.push(sp)
    }
  }
  if (!merged.some((m) => m.isCurrentUser)) {
    merged.push({
      name: `${record.profile.name} (You)`,
      role: record.profile.role.split('/')[0].trim(),
      xp: record.weeklyXp || record.xp || 0,
      streak: record.streak || 1,
      isCurrentUser: true,
    })
  }

  return merged
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 10)
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
      zone: idx < 3 ? 'promote' : idx >= 8 ? 'demote' : 'safe',
    }))
}

import badgesData from '../data/game/badges.json'
import buyersData from '../data/game/buyers.json'

export const RANK_LADDER = [
  { xp: 0, title: 'Intern' },
  { xp: 150, title: 'Junior SDR' },
  { xp: 350, title: 'SDR' },
  { xp: 600, title: 'Outbound Specialist' },
  { xp: 900, title: 'Account Exec' },
  { xp: 1300, title: 'Senior AE' },
  { xp: 1800, title: 'Closer' },
  { xp: 2400, title: 'Sales Manager' },
  { xp: 3200, title: 'VP Sales' },
  { xp: 4200, title: 'Revenue Legend' },
]

// Populated dynamically from authenticated GET /api/levels so curriculum & answer keys stay on the server.
export const GAME_DATA = {
  levels: [],
  chapters: [],
  lessons: [],
  buyers: buyersData,
  badges: badgesData,
}

export function hydrateGameDataFromServer(levels, badges) {
  const chapters = []
  const lessons = []
  levels.forEach((lvl) => {
    lvl.chapters.forEach((ch) => {
      chapters.push(ch)
      ch.lessons.forEach((lesson) => {
        lessons.push(lesson)
      })
    })
  })
  GAME_DATA.levels = levels
  GAME_DATA.chapters = chapters
  GAME_DATA.lessons = lessons
  if (badges && badges.length > 0) GAME_DATA.badges = badges
}

export function getBuyerForLesson(lesson) {
  if (lesson?.buyer) return lesson.buyer
  return buyersData[0]
}

export function getBuyerById(buyerId) {
  return buyersData.find((b) => b.id === buyerId) || buyersData[0]
}

export function mapOutcomeToMood(outcome) {
  switch (outcome) {
    case 'booked':
      return 'Excited'
    case 'replied':
      return 'Curious'
    case 'opened':
      return 'Skeptical'
    case 'angry':
      return 'Annoyed'
    case 'ignored':
    default:
      return 'Ghosting'
  }
}

export function getPlayerRank(totalXp) {
  let current = RANK_LADDER[0]
  let next = RANK_LADDER[1]
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (totalXp >= RANK_LADDER[i].xp) {
      current = RANK_LADDER[i]
      next = RANK_LADDER[i + 1] || null
    }
  }

  const currentFloor = current.xp
  const nextCeiling = next ? next.xp : current.xp + 800
  const progressPct = next
    ? Math.min(100, Math.round(((totalXp - currentFloor) / (nextCeiling - currentFloor)) * 100))
    : 100

  const currentLevel =
    [...GAME_DATA.levels]
      .sort((a, b) => b.xpThreshold - a.xpThreshold)
      .find((l) => totalXp >= l.xpThreshold) ||
    GAME_DATA.levels[0] || {
      number: 1,
      title: 'Foundations',
      belt: 'White Belt',
      nextUnlockTeaser: 'Unlock Level 2: Cold Outreach',
    }

  return {
    title: current.title,
    nextTitle: next ? next.title : 'Max Rank',
    nextCeiling,
    progressPct,
    currentLevel,
  }
}

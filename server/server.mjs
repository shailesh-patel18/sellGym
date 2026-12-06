import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { loadEnvFile } from './env.mjs'
import {
  evaluateAdCampaignServer,
  evaluateChatReplyServer,
  evaluateEmailServer,
} from './engine.mjs'
import { mailer } from './mailer.mjs'
import {
  appendAnalytics,
  appendEarlyAccessFeedback,
  createUserRecord,
  hashPassword,
  loadUsers,
  readAnalyticsSummary,
  sanitizeLevelsForClient,
  sanitizeUserForClient,
  saveUsers,
  SERVER_BADGES,
  SERVER_LESSONS,
  signToken,
  syncUserTimeState,
  verifyPassword,
  verifyToken,
} from './store.mjs'
import { supabaseStore } from './supabaseClient.mjs'

loadEnvFile()

const PORT = Number(process.env.PORT || 4173)
const IS_CLOUD_ENV = Boolean(
  process.env.RENDER ||
  process.env.RENDER_EXTERNAL_URL ||
  process.env.RAILWAY_ENVIRONMENT ||
  process.env.FLY_APP_NAME ||
  process.env.KOYEB_PUBLIC_DOMAIN ||
  process.env.NODE_ENV === 'production',
)
const envHost = (process.env.HOST || '').trim()
const HOST =
  IS_CLOUD_ENV && (!envHost || envHost === '127.0.0.1' || envHost === 'localhost')
    ? '0.0.0.0'
    : envHost || (IS_CLOUD_ENV ? '0.0.0.0' : '127.0.0.1')
const DIST_DIR = path.resolve('dist')
const resetCodes = new Map() // email -> { code, expiresAt }

const RAW_CORS_ORIGINS = (
  process.env.CORS_ORIGINS ||
  process.env.ALLOWED_ORIGIN ||
  process.env.FRONTEND_URL ||
  ''
)
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean)

function isOriginAllowed(origin) {
  if (!RAW_CORS_ORIGINS.length || RAW_CORS_ORIGINS.includes('*')) return true
  if (!origin) return false
  const clean = origin.replace(/\/+$/, '')
  return RAW_CORS_ORIGINS.some((pattern) => {
    if (pattern === clean) return true
    if (pattern.startsWith('https://*.')) {
      const domain = pattern.slice('https://*.'.length)
      return clean.startsWith('https://') && (clean.endsWith(`.${domain}`) || clean === `https://${domain}`)
    }
    return false
  })
}

function applyCorsHeaders(req, res) {
  const origin = req.headers.origin
  const allowOrigin =
    !RAW_CORS_ORIGINS.length || RAW_CORS_ORIGINS.includes('*')
      ? '*'
      : isOriginAllowed(origin)
        ? origin
        : RAW_CORS_ORIGINS[0]

  res.setHeader('Access-Control-Allow-Origin', allowOrigin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Max-Age', '86400')
  if (allowOrigin !== '*') {
    res.setHeader('Vary', 'Origin')
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(data))
}

function parseBody(req) {
  return new Promise((resolve) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 1024 * 512) req.destroy()
    })
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        resolve({})
      }
    })
  })
}

async function getUserRecord(email) {
  const clean = email.toLowerCase()
  const remote = await supabaseStore.getUser(clean)
  if (remote) return syncUserTimeState(remote)
  const users = loadUsers()
  return users[clean] ? syncUserTimeState(users[clean]) : null
}

async function persistUserRecord(record) {
  const clean = record.profile.email.toLowerCase()
  const users = loadUsers()
  users[clean] = record
  saveUsers(users)
  await supabaseStore.upsertUser(record)
}

async function getAuthUser(req) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  const decoded = verifyToken(token)
  if (!decoded?.email) return null
  const email = decoded.email.toLowerCase()
  const record = await getUserRecord(email)
  if (!record) return null
  return { email, record }
}

function withTimeout(promise, ms, fallback) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(fallback), ms)),
  ])
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`)
  const pathname = url.pathname

  if (pathname.startsWith('/api/')) {
    applyCorsHeaders(req, res)
    if (req.method === 'OPTIONS') {
      res.writeHead(204)
      return res.end()
    }

    if (req.method === 'GET' && pathname === '/api/health') {
      const [sb, smtp] = await Promise.all([
        withTimeout(supabaseStore.testConnection(), 2000, { connected: false, reason: 'Timeout' }),
        withTimeout(mailer.verifySmtp(), 2000, { configured: true, verified: false, reason: 'Timeout' }),
      ])
      return sendJson(res, 200, { ok: true, supabase: sb, smtp })
    }

    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const body = await parseBody(req)
      const email = (body.email || '').trim().toLowerCase()
      const name = (body.name || '').trim()
      const password = (body.password || '').trim()
      if (!email || !name || password.length < 8) {
        return sendJson(res, 400, { error: 'Valid name, email, and 8+ char password required.' })
      }

      const existing = await getUserRecord(email)
      if (existing) {
        return sendJson(res, 409, { error: 'Account already exists. Please login instead.' })
      }

      const record = createUserRecord({
        name,
        email,
        passwordHash: hashPassword(password),
        role: body.role,
        startingLevel: Number(body.startingLevel || 1),
        initialXp: Number(body.initialXp || 0),
        referredBy: body.referredBy || null,
      })

      if (body.referredBy) {
        const users = loadUsers()
        for (const k of Object.keys(users)) {
          if (users[k].profile?.referralCode === body.referredBy) {
            users[k].referralCount = (users[k].referralCount || 0) + 1
            if (users[k].referralCount >= 2 && !users[k].referralClaimed) {
              users[k].referralClaimed = true
              users[k].xp = (users[k].xp || 0) + 200
              users[k].streakFreezes = (users[k].streakFreezes || 0) + 1
            }
            await supabaseStore.upsertUser(users[k])
          }
        }
        saveUsers(users)
      }

      await persistUserRecord(record)
      const regEvent = { event: 'user_registered', email, role: record.profile.role }
      appendAnalytics(regEvent)
      supabaseStore.insertAnalytics(regEvent).catch(() => { })

      // Fire branded Welcome email asynchronously via SMTP
      const origin =
        process.env.FRONTEND_URL ||
        req.headers.origin ||
        `http://${req.headers.host || `${HOST}:${PORT}`}`
      mailer
        .sendWelcomeEmail({
          to: email,
          name,
          role: record.profile.role,
          referralCode: record.profile.referralCode,
          appUrl: origin,
        })
        .catch(() => { })

      return sendJson(res, 201, {
        token: signToken(email),
        user: sanitizeUserForClient(record),
      })
    }

    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await parseBody(req)
      const email = (body.email || '').trim().toLowerCase()
      const password = (body.password || '').trim()
      const existing = await getUserRecord(email)
      if (!existing || !verifyPassword(password, existing.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' })
      }
      await persistUserRecord(existing)
      return sendJson(res, 200, {
        token: signToken(email),
        user: sanitizeUserForClient(existing),
      })
    }

    if (req.method === 'POST' && pathname === '/api/auth/forgot-password') {
      const body = await parseBody(req)
      const email = (body.email || '').trim().toLowerCase()
      const existing = await getUserRecord(email)
      if (!existing) {
        return sendJson(res, 200, { ok: true, message: 'If that email exists, a reset code was sent.' })
      }
      const code = String(crypto.randomInt(100000, 999999))
      resetCodes.set(email, { code, expiresAt: Date.now() + 15 * 60 * 1000 })
      await mailer.sendPasswordResetEmail({ to: email, name: existing.profile.name, resetCode: code }).catch(() => { })
      return sendJson(res, 200, { ok: true, message: '6-digit reset code sent to your email.' })
    }

    if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
      const body = await parseBody(req)
      const email = (body.email || '').trim().toLowerCase()
      const code = (body.code || '').trim()
      const newPassword = (body.newPassword || '').trim()
      const entry = resetCodes.get(email)
      if (!entry || entry.code !== code || Date.now() > entry.expiresAt) {
        return sendJson(res, 400, { error: 'Invalid or expired reset code.' })
      }
      if (newPassword.length < 8) {
        return sendJson(res, 400, { error: 'New password must be at least 8 characters.' })
      }
      const existing = await getUserRecord(email)
      if (!existing) return sendJson(res, 404, { error: 'User not found.' })
      existing.passwordHash = hashPassword(newPassword)
      await persistUserRecord(existing)
      resetCodes.delete(email)
      return sendJson(res, 200, { ok: true })
    }

    // Authenticated endpoints
    const auth = await getAuthUser(req)
    if (!auth) {
      return sendJson(res, 401, { error: 'Authentication required to access simulator content.' })
    }

    if (req.method === 'GET' && pathname === '/api/me') {
      await persistUserRecord(auth.record)
      return sendJson(res, 200, { user: sanitizeUserForClient(auth.record) })
    }

    if (req.method === 'PUT' && pathname === '/api/me') {
      const body = await parseBody(req)
      const allowedFields = [
        'xp',
        'weeklyXp',
        'league',
        'hearts',
        'lastHeartLostAt',
        'streak',
        'streakFreezes',
        'lastPlayedDate',
        'playedToday',
        'pipelineRevenue',
        'lessonStars',
        'bookedLessons',
        'unlockedLevels',
        'completedChapters',
        'completedLevels',
        'passedPlacement',
        'proInterested',
        'earlyAccessFeedback',
        'badges',
        'swipeVault',
        'dailyQuests',
      ]
      const updated = { ...auth.record }
      const prevLevelCount = (auth.record.completedLevels || []).length
      for (const field of allowedFields) {
        if (body[field] !== undefined) updated[field] = body[field]
      }
      const synced = syncUserTimeState(updated)
      await persistUserRecord(synced)

      // Send branded Achievement email when a new level is completed!
      if ((synced.completedLevels || []).length > prevLevelCount) {
        const lastLvlId = synced.completedLevels[synced.completedLevels.length - 1]
        mailer
          .sendAchievementEmail({
            to: auth.email,
            name: synced.profile.name,
            title: `Completed ${lastLvlId.toUpperCase()}`,
            xp: synced.xp,
            pipelineRevenue: synced.pipelineRevenue,
          })
          .catch(() => { })
      }

      return sendJson(res, 200, { user: sanitizeUserForClient(synced) })
    }

    if (req.method === 'GET' && pathname === '/api/levels') {
      return sendJson(res, 200, {
        levels: sanitizeLevelsForClient(),
        badges: SERVER_BADGES,
      })
    }

    if (req.method === 'POST' && pathname === '/api/simulate/email') {
      const body = await parseBody(req)
      const lesson = SERVER_LESSONS.find((l) => l.id === body.lessonId)
      if (!lesson) return sendJson(res, 404, { error: 'Lesson not found' })
      const result = evaluateEmailServer({ subject: body.subject, body: body.body }, lesson)
      const ev = {
        event: 'sim_email_submitted',
        email: auth.email,
        lessonId: lesson.id,
        outcome: result.outcome,
        stars: result.stars,
        draftLength: (body.body || '').length,
      }
      appendAnalytics(ev)
      supabaseStore.insertAnalytics(ev).catch(() => { })
      return sendJson(res, 200, result)
    }

    if (req.method === 'POST' && pathname === '/api/simulate/chat') {
      const body = await parseBody(req)
      const lesson = SERVER_LESSONS.find((l) => l.id === body.lessonId)
      if (!lesson) return sendJson(res, 404, { error: 'Lesson not found' })
      const result = evaluateChatReplyServer(
        { text: body.text, optionId: body.optionId },
        { interest: body.interest, turnIndex: body.turnIndex },
        lesson,
      )
      const ev = {
        event: 'sim_chat_submitted',
        email: auth.email,
        lessonId: lesson.id,
        turnIndex: body.turnIndex,
        outcome: result.outcome,
        interest: result.interest,
      }
      appendAnalytics(ev)
      supabaseStore.insertAnalytics(ev).catch(() => { })
      return sendJson(res, 200, result)
    }

    if (req.method === 'POST' && pathname === '/api/simulate/ads') {
      const body = await parseBody(req)
      const lesson = SERVER_LESSONS.find((l) => l.id === body.lessonId)
      if (!lesson) return sendJson(res, 404, { error: 'Lesson not found' })
      const result = evaluateAdCampaignServer(body, lesson)
      const ev = {
        event: 'sim_ads_submitted',
        email: auth.email,
        lessonId: lesson.id,
        roas: result.metrics?.roas,
        stars: result.stars,
      }
      appendAnalytics(ev)
      supabaseStore.insertAnalytics(ev).catch(() => { })
      return sendJson(res, 200, result)
    }

    if (req.method === 'POST' && pathname === '/api/analytics') {
      const body = await parseBody(req)
      const ev = { ...body, email: auth.email }
      appendAnalytics(ev)
      supabaseStore.insertAnalytics(ev).catch(() => { })
      return sendJson(res, 200, { ok: true })
    }

    if (req.method === 'POST' && pathname === '/api/early-access') {
      const body = await parseBody(req)
      const enjoymentRating = Math.min(5, Math.max(1, Number(body.enjoymentRating || 5)))
      const shouldContinue = String(body.shouldContinue || 'yes').slice(0, 32)
      const willingToPay5 = String(body.willingToPay5 || 'yes_onetime').slice(0, 32)
      const feedback = String(body.feedback || '').trim().slice(0, 2000)
      const contactEmail = String(body.contactEmail || auth.email).trim().toLowerCase().slice(0, 160)
      const level10Completed = Boolean(body.level10Completed)

      const submission = {
        enjoymentRating,
        shouldContinue,
        willingToPay5,
        feedback,
        contactEmail,
        level10Completed,
        submittedAt: new Date().toISOString(),
      }

      const updated = syncUserTimeState({
        ...auth.record,
        earlyAccessFeedback: submission,
        proInterested: shouldContinue !== 'no' || Boolean(auth.record.proInterested),
      })
      await persistUserRecord(updated)

      const fullEntry = {
        ...submission,
        playerEmail: auth.email,
        playerName: updated.profile?.name || '',
        xp: updated.xp || 0,
        pipelineRevenue: updated.pipelineRevenue || 0,
      }
      appendEarlyAccessFeedback(fullEntry)

      const ev = {
        event: 'early_access_feedback_submitted',
        email: auth.email,
        levelNumber: 11,
        stars: enjoymentRating,
        outcome: willingToPay5,
        ...submission,
      }
      appendAnalytics(ev)
      supabaseStore.insertAnalytics(ev).catch(() => {})

      mailer
        .sendEarlyAccessNotification({
          playerName: updated.profile?.name || 'Player',
          playerEmail: auth.email,
          contactEmail,
          enjoymentRating,
          shouldContinue,
          willingToPay5,
          feedback,
          xp: updated.xp || 0,
          pipelineRevenue: updated.pipelineRevenue || 0,
          level10Completed,
        })
        .catch(() => {})

      return sendJson(res, 200, {
        ok: true,
        user: sanitizeUserForClient(updated),
      })
    }

    if (req.method === 'GET' && pathname === '/api/analytics/summary') {
      return sendJson(res, 200, readAnalyticsSummary())
    }

    if (req.method === 'GET' && pathname === '/api/leaderboard') {
      const sbRows = await supabaseStore.listLeaderboard()
      if (sbRows && sbRows.length > 0) {
        const realPlayers = sbRows.map((u) => ({
          name: u.email === auth.email ? `${u.name} (You)` : u.name,
          role: (u.role || 'Builder').split('/')[0].trim(),
          xp: u.weekly_xp || 0,
          streak: u.streak || 1,
          isCurrentUser: u.email === auth.email,
        }))
        return sendJson(res, 200, { realPlayers })
      }

      const users = loadUsers()
      const realPlayers = Object.values(users).map((u) => ({
        name: u.profile.email === auth.email ? `${u.profile.name} (You)` : u.profile.name,
        role: (u.profile.role || 'Builder').split('/')[0].trim(),
        xp: u.weeklyXp || u.xp || 0,
        streak: u.streak || 1,
        isCurrentUser: u.profile.email === auth.email,
      }))
      return sendJson(res, 200, { realPlayers })
    }

    return sendJson(res, 404, { error: 'API route not found' })
  }

  let filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname)
  if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html')
  }
  if (!fs.existsSync(filePath)) {
    return sendJson(res, 200, {
      ok: true,
      service: 'SellGym API',
      health: '/api/health',
    })
  }
  const ext = path.extname(filePath)
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' })
  fs.createReadStream(filePath).pipe(res)
})

if (IS_CLOUD_ENV) {
  server.listen(PORT, () => {
    const addr = server.address()
    console.log(`SellGym server listening on port ${PORT} (${JSON.stringify(addr)})`)
  })
} else {
  server.listen(PORT, HOST, () => {
    console.log(`SellGym server listening on http://${HOST}:${PORT}`)
  })
}

# SellGym — Flight Simulator for Sales & Marketing

A gamified, browser-based **Sales & Marketing Simulator** ("Duolingo meets a realistic client inbox/call/ad simulator") built with React, Tailwind CSS, Framer Motion, Howler.js, and a protected Node.js backend powered by Supabase & branded SMTP emails.

## Features
- **3-Column Tactical Game HUD:** Winding Duolingo-style Path Map, Action Workspace, and DiceBear-illustrated Buyer Card with live Mood & Interest Meter.
- **90 Data-Driven Missions (10 Levels × 3 Chapters × 3 Lessons):** Email, Live Chat, Cold Call, Ad Budget Sandbox, and 3-round Boss Battles (plus 5-round Level 10 Final Exam).
- **6-Step "Send & Fast-Forward 24 Hours" Sequence:** Whoosh send → spinning 24h clock → distractor inbox suspense → animated outcome reveal → 4-bar score breakdown → XP/stars + Expert Diff.
- **RPG Retention Loops:** 5 Hearts (30-min regen), Daily Streaks + 7-day Freeze, 3 Daily Quests + Chest, `$` Pipeline Revenue, 10 Ranks, 32 Badges, Editable Swipe Vault, Weekly League Leaderboard, and LinkedIn PNG Certificates.
- **Protected Backend:** Curriculum, answer keys, and rule-based `SimProvider` run server-side behind authenticated routes, with Supabase persistence and branded transactional emails.

## Setup
```bash
npm install
cp .env.example .env
# Run supabase/schema.sql inside your Supabase SQL Editor
npm run build
npm start
```

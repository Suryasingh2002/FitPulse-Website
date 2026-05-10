# FitPulse — Product Requirements Document

## Original Problem
Build a scalable fitness web app inspired by Cult.fit (clean, premium UI) + FitnessBlender (challenges, structured programs, video workouts). No e-commerce. Tech: React + FastAPI + MongoDB. JWT auth, role-based (user/admin/trainer). YouTube embed videos. Dark/light theme toggle (default dark). Focus on User + Admin flows for MVP.

## Architecture
- **Frontend**: React 19 + React Router 7 + Tailwind + Shadcn/UI + Recharts + Sonner toasts
- **Backend**: FastAPI + Motor (async MongoDB) + PyJWT + bcrypt
- **Database**: MongoDB (UUID string IDs to avoid ObjectId serialization)
- **Auth**: JWT (7-day expiry) stored in `localStorage` as `fp_token`, sent via `Authorization: Bearer ...`
- **Theme**: dark/light toggle persisted in `fp_theme`

## User Personas
- **Visitor** — browses home, workouts, challenges (read-only)
- **User** — registered, logs progress, joins challenges, bookmarks workouts
- **Admin** — manages users, workouts, challenges; views analytics
- **Trainer** (scaffolded for v2) — can create/update workouts

## Implemented (2026-01)
### Backend
- ✅ JWT auth: `/api/auth/{register,login,me}`
- ✅ Workouts CRUD + filters (`category`, `difficulty`, `max_duration`, `search`, `goal`)
- ✅ Trending workouts by views; view counter on detail
- ✅ Challenges: list, detail, join, daily progress mark, completion + badge
- ✅ Bookmarks: add / remove / list
- ✅ Progress logging + stats (total minutes, workouts, streak, last7 chart)
- ✅ Admin: users list/delete, workouts CRUD, challenges create/delete, analytics (totals, top workouts, category distribution)
- ✅ Role-based access (admin / trainer / user)
- ✅ Idempotent admin seed + 12 workouts + 3 challenges seeded on startup

### Frontend
- ✅ Performance Pro design system (#FF3B30 primary, Barlow Condensed + Manrope, dark+light)
- ✅ Pages: Home, Login, Register, Workouts (filters), WorkoutDetail (YouTube iframe + bookmark + complete), Challenges, ChallengeDetail (day-by-day calendar), Dashboard (stats + chart + bookmarks), Profile, Admin (analytics + tables)
- ✅ Navbar with theme toggle + user dropdown
- ✅ Protected routes (auth + role gating)
- ✅ Toast notifications via Sonner
- ✅ data-testid on all interactive elements

### Testing
- ✅ Backend: 21/21 pytest cases pass (auth, workouts, bookmarks, progress, challenges, admin RBAC)
- ✅ Frontend: 100% of critical flows verified via Playwright

### Documentation
- ✅ `/app/DEPLOYMENT.md` — Vercel + Render + MongoDB Atlas step-by-step deploy guide

## Backlog (P1 / P2)
- **P1**: Admin "Create / Edit workout" form UI (backend endpoints exist, UI shows delete only)
- **P1**: Admin "Create challenge" form UI
- **P1**: Trainer dashboard (upload workouts) — backend already supports `trainer` role
- **P2**: Email verification, forgot-password flow
- **P2**: Workout playlists / programs (multi-day structured plans)
- **P2**: Social: friend leaderboard, share streak/badge to social
- **P2**: Live trainer sessions (Zoom/100ms integration)
- **P2**: AI workout recommendations (based on history + goals)
- **P2**: Mobile app (React Native)

## Test Credentials
See `/app/memory/test_credentials.md`

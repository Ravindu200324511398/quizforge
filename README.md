# 🎓 QuizForge — AI-Powered E-Learning Quiz App

A full-stack quiz platform with AI-generated questions, AI answer explanations, streaks & achievements, a global leaderboard, and a playful "Candy Arcade" design system — now with bilingual support (English / Sinhala), a complete profile system with photo uploads, and themed SweetAlert2 popups throughout.

---

## Table of contents

- [Stack](#stack)
- [Features](#features)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Seeding sample data](#seeding-sample-data)
- [Usage guide](#usage-guide)
- [Project structure](#project-structure)
- [API reference](#api-reference)
- [Design system](#design-system)
- [Internationalization (i18n)](#internationalization-i18n)
- [Data storage](#data-storage)
- [Troubleshooting](#troubleshooting)
- [Roadmap ideas](#roadmap-ideas)

---

## Stack

| Layer        | Technology                                              |
|--------------|----------------------------------------------------------|
| Frontend     | React 18, React Router v6, Axios                        |
| Backend      | Node.js, Express                                         |
| Database     | NeDB (embedded, file-based — zero setup, zero external services) |
| Auth         | JWT (7-day expiry), bcrypt password hashing               |
| File uploads | Multer (profile photos, 5MB limit)                       |
| AI           | Anthropic Claude (`@anthropic-ai/sdk`) — question generation + answer explanations |
| Alerts       | SweetAlert2, themed to match the app's design tokens      |
| i18n         | Custom lightweight context (no external i18n library)     |

---

## Features

- 👤 **Auth** — register/login as Student or Admin/Teacher, JWT-secured
- 🎯 **Quizzes** — browse, search, filter by difficulty, take timed quizzes
- ✨ **AI question generation** — admins generate quiz questions on demand via Claude
- 💡 **AI answer explanations** — students can request an AI explanation for any question on their results page
- 🏆 **Leaderboard** — global ranking by average score
- 📊 **Dashboard** — personal stats, recent activity, quick-start quiz suggestions
- 🔥 **Streaks & achievements** — daily streak tracking and unlockable badges (stored client-side per user)
- 🎛 **Admin panel** — full quiz CRUD plus the AI question generator
- 🙍 **Profile page**
  - Upload a real profile photo (JPG / PNG / WEBP, up to 5MB)
  - Edit display name
  - Change password
  - Preferences: dark mode, Sinhala mode, sound effects — all toggle switches
  - Stats summary (quizzes taken, average score, current/best streak)
  - Achievements grid (locked vs. unlocked)
  - Danger zone: delete account (type `DELETE` to confirm — destructive, not undoable)
- 🌐 **English / Sinhala language toggle** — switches every page's UI text, persists in `localStorage`
- 🔔 **Themed SweetAlert2 popups** — every confirm, error, and success message uses the app's own colors/fonts/shadows instead of default browser alerts, in both light and dark mode
- 🌗 **Dark mode** — persists across sessions
- 🔊 **Sound effects** — short synthesized tones (Web Audio API, no audio files) for correct/wrong/click/streak/etc., mute state persists

---

## Quick start

You'll need **Node.js 18+** and an **Anthropic API key** (only required for the AI question-generation and explanation features — the rest of the app works without it).

### 1. Backend

```bash
cd backend
cp .env.example .env
# open .env and paste in your ANTHROPIC_API_KEY
npm install
node server.js
```

The API starts on **http://localhost:3001**. The `data/` folder (NeDB files + uploaded avatars) is created automatically on first run.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

The app opens on **http://localhost:3000** and proxies API calls to the backend automatically (see `"proxy"` in `frontend/package.json`).

That's it — register an account and you're in.

---

## Environment variables

`backend/.env` (copy from `.env.example`):

```bash
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-this
ANTHROPIC_API_KEY=sk-ant-...
```

| Variable             | Required | Notes                                                          |
|----------------------|----------|------------------------------------------------------------------|
| `PORT`               | No       | Defaults to `3001`                                              |
| `JWT_SECRET`         | Recommended | Falls back to a hardcoded dev value if unset — **always set this in production** |
| `ANTHROPIC_API_KEY`  | Only for AI features | Needed for "Generate questions" (Admin panel) and "Explain with AI" (Results page) |

---

## Seeding sample data

A ready-made set of 6 math quizzes (60 questions total — arithmetic, geometry, trigonometry, algebra, statistics, calculus) ships in `backend/seed.js`:

```bash
cd backend
node seed.js
```

Safe to re-run — it skips any quiz whose title already exists.

---

## Usage guide

### As Admin

1. Register with role **"Admin / Teacher"**
2. Go to **Admin** in the navbar → **+ New quiz**
3. Select the quiz from the list → use the **AI question generator** (topic, difficulty, count) → **Generate**
4. The quiz is now live for students in the Quiz Library

### As Student

1. Register with role **"Student"**
2. **Quizzes** → pick one → **Start quiz**
3. Answer within the time limit (submitting early asks for confirmation; running out of time auto-submits)
4. On the **Results** page: review each answer, request an **AI explanation** for any question, and **Share result**
5. Check your rank on the **Leaderboard**

### Profile & preferences

Click your avatar or name in the navbar (or go to `/profile`) to:

- Upload/replace your profile photo
- Edit your display name (email is fixed and can't be changed)
- Change your password (requires current password)
- Toggle **dark mode**, **Sinhala mode**, and **sound effects**
- View your quiz stats and achievement badges
- Delete your account — this is permanent; you'll be asked to type `DELETE` to confirm

### Language

Tap **EN / සි** in the navbar, or use the language toggle inside Profile → Preferences. The whole UI — navigation, forms, alerts, quiz-taking flow, results, admin panel — switches language instantly and the choice is remembered on your next visit.

---

## Project structure

```
quizforge/
├── README.md
├── .gitignore
├── backend/
│   ├── server.js              # Express entry point
│   ├── seed.js                 # Sample quiz data loader
│   ├── .env.example
│   ├── db/
│   │   └── database.js         # NeDB collections (users, quizzes, attempts)
│   ├── middleware/
│   │   ├── auth.js             # JWT auth + admin-only guard
│   │   └── upload.js           # Multer config for avatar uploads
│   ├── routes/
│   │   ├── auth.js             # Register, login, profile, avatar, password, account
│   │   ├── quizzes.js          # Quiz CRUD, AI generate/explain, submit
│   │   └── attempts.js         # Attempt history + leaderboards
│   └── data/                   # Auto-created: NeDB .db files + avatars/
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js               # Routes + provider tree
        ├── index.js / index.css # Entry point + "Candy Arcade" design system
        ├── components/
        │   ├── Navbar.js
        │   ├── StreakChip.js
        │   ├── Confetti.js
        │   └── AchievementToast.js
        ├── context/
        │   ├── AuthContext.js     # User session, login/logout/updateUser
        │   ├── ThemeContext.js    # Light/dark mode
        │   └── LanguageContext.js # English/Sinhala + t() translator
        ├── i18n/
        │   └── translations.js   # Full en + si dictionaries
        ├── pages/
        │   ├── Login.js / Register.js
        │   ├── Dashboard.js
        │   ├── QuizList.js / TakeQuiz.js / Results.js
        │   ├── Leaderboard.js
        │   ├── AdminPanel.js
        │   └── Profile.js
        └── utils/
            ├── sounds.js   # Synthesized sound effects (Web Audio API)
            ├── progress.js # Streaks + achievements (localStorage)
            └── swal.js     # Themed SweetAlert2 wrapper + helpers
```

---

## API reference

All endpoints are mounted under `/api`. Routes marked 🔒 require a `Bearer` JWT; 🔒👑 require the user's role to be `admin`.

### Auth — `/api/auth`

| Method | Path                  | Auth  | Description                                  |
|--------|-----------------------|-------|------------------------------------------------|
| POST   | `/register`           |       | Create account → `{ token, user }`            |
| POST   | `/login`               |       | Authenticate → `{ token, user }`              |
| GET    | `/me`                  | 🔒    | Refetch the current user's profile             |
| PUT    | `/profile`             | 🔒    | Update display name → `{ name }`               |
| POST   | `/avatar`              | 🔒    | Upload a profile photo (`multipart/form-data`, field `avatar`) |
| GET    | `/avatars/:filename`   |       | Serves an uploaded avatar file                  |
| PUT    | `/password`            | 🔒    | Change password → `{ currentPassword, newPassword }` |
| DELETE | `/account`             | 🔒    | Permanently delete the account + its attempts   |

### Quizzes — `/api/quizzes`

| Method | Path             | Auth   | Description                                              |
|--------|------------------|--------|------------------------------------------------------------|
| GET    | `/`              |        | List all quizzes (questions stripped, just a count)         |
| GET    | `/:id`           | 🔒     | Full quiz; correct answers hidden unless the caller is admin |
| POST   | `/`              | 🔒👑   | Create a quiz                                               |
| PUT    | `/:id`           | 🔒👑   | Update a quiz                                               |
| DELETE | `/:id`           | 🔒👑   | Delete a quiz                                               |
| POST   | `/ai/generate`   | 🔒👑   | Generate `count` AI questions for a quiz → `{ quizId, topic, difficulty, count }` |
| POST   | `/:id/submit`    | 🔒     | Submit answers → `{ answers, timeTaken }`, returns `{ attemptId }` |
| POST   | `/ai/explain`    | 🔒     | Get an AI explanation for one question's answer              |

### Attempts — `/api/attempts`

| Method | Path                    | Auth | Description                          |
|--------|-------------------------|------|-----------------------------------------|
| GET    | `/my`                   | 🔒   | The current user's attempt history       |
| GET    | `/leaderboard`          |      | Global leaderboard, ranked by avg. score |
| GET    | `/leaderboard/:quizId`  |      | Top 20 attempts for a specific quiz      |

### Health

| Method | Path           | Description       |
|--------|----------------|--------------------|
| GET    | `/api/health`  | `{ status, time }` |

---

## Design system

The frontend uses a custom design language called **"Candy Arcade"** — defined entirely in `frontend/src/index.css` as CSS variables (`--punch`, `--zest`, `--mint`, `--grape`, etc.), so light/dark mode and the SweetAlert2 popups stay perfectly in sync with the rest of the UI. There's no separate theming config to keep in sync — everything reads from the same `:root` / `[data-theme="dark"]` variables.

Fonts: **Fredoka** for display/headings, **Inter** for body text, **Space Mono** for the timer/scoreboard digits (loaded from Google Fonts).

---

## Internationalization (i18n)

Translations live in `frontend/src/i18n/translations.js` as two plain objects (`en`, `si`) with the same key structure. `LanguageContext.js` exposes a `t(path, ...args)` helper:

```js
const { t } = useLanguage();
t('dashboard.greeting', 'Alex'); // → "Hey, Alex 👋" or "හායි, Alex 👋"
```

- Static strings are plain values; strings needing interpolation (counts, names, percentages) are functions, e.g. `greeting: name => \`Hey, ${name} 👋\``
- If a key is missing in the active language, `t()` automatically falls back to English rather than showing a raw key
- The selected language persists in `localStorage` and is also reflected in `<html lang="...">`

To add a new language: duplicate the `en` object in `translations.js`, translate every value, add the language code to `LanguageContext.js`'s `STORAGE_KEY` validation, and add a toggle option in the Navbar/Profile UI.

---

## Data storage

- **Quizzes, users, attempts** — NeDB embedded database, stored as flat files in `backend/data/*.db`. No external database server needed.
- **Avatars** — uploaded image files saved to `backend/data/avatars/`, served via `GET /api/auth/avatars/:filename`. The old avatar file is deleted whenever a user uploads a new one or deletes their account.
- **Streaks & achievements** — stored client-side in the browser's `localStorage`, scoped per user ID (`quizforge-progress-<userId>`). This means streaks don't transfer between browsers/devices.
- **Theme, language, mute state** — also `localStorage`, global (not per-user).

> **Note:** because progress/streak data lives in `localStorage`, clearing browser storage or switching browsers resets a student's streak and achievement progress (their quiz attempt history and scores, however, are safely stored server-side and unaffected).

---

## Troubleshooting

**"Login failed" / "Invalid credentials" right after registering**
Double-check you're hitting the backend on port 3001 — if you changed `PORT` in `.env`, also update the `"proxy"` field in `frontend/package.json`.

**AI generation / explanation buttons return an error**
Make sure `ANTHROPIC_API_KEY` is set in `backend/.env` and the server was restarted after editing it.

**Avatar upload fails with a 400 error**
Only JPG, PNG, and WEBP files under 5MB are accepted. Anything else (HEIC, GIF, oversized files) is rejected client-side and server-side.

**Sinhala text looks like boxes/question marks**
Your system needs a font with Sinhala glyph support. Most modern OSes (Windows 10+, macOS, recent Linux distros) include one by default; older systems may need a Sinhala Unicode font installed.

**Port already in use**
Something else is running on 3000 or 3001 — stop it, or change `PORT` (backend) / set `PORT=3002 npm start` (frontend, Create React App respects this env var).

---

## Roadmap ideas

Not implemented, but natural next steps if you want to keep building:

- Server-side persistence for streaks/achievements (currently `localStorage`-only)
- Quiz categories/tags and a richer filter UI
- Per-quiz leaderboards surfaced in the quiz detail view
- Export results to PDF
- Additional languages beyond English/Sinhala using the existing i18n pattern
- Real-time multiplayer quiz mode
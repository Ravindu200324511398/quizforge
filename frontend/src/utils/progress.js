// Tracks daily streaks and unlockable achievement badges.
// Persists to localStorage, scoped per logged-in user id.

const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);

function storageKey(userId) { return `quizforge-progress-${userId || 'guest'}`; }

function load(userId) {
  try {
    const raw = window.localStorage?.getItem(storageKey(userId));
    if (raw) return JSON.parse(raw);
  } catch (e) { /* noop */ }
  return { lastActiveDay: null, streak: 0, bestStreak: 0, totalCorrect: 0, totalAnswered: 0, badges: [] };
}

function save(userId, data) {
  try { window.localStorage?.setItem(storageKey(userId), JSON.stringify(data)); } catch (e) { /* noop */ }
}

const ACHIEVEMENTS = [
  { id: 'first_quiz', label: 'First Steps', icon: '🎯', test: d => d.totalAnswered >= 1 },
  { id: 'streak_3', label: '3-Day Streak', icon: '🔥', test: d => d.streak >= 3 },
  { id: 'streak_7', label: 'Week Warrior', icon: '⚡', test: d => d.streak >= 7 },
  { id: 'correct_50', label: 'Half-Century', icon: '🏅', test: d => d.totalCorrect >= 50 },
  { id: 'correct_100', label: 'Centurion', icon: '🏆', test: d => d.totalCorrect >= 100 },
  { id: 'perfect_quiz', label: 'Flawless', icon: '💎', test: (d, ctx) => ctx?.perfectQuiz },
];

export function getProgress(userId) {
  return load(userId);
}

// Call once when a quiz is completed. Returns { newBadges, data } so the UI can celebrate.
export function recordQuizCompletion(userId, { correct, total }) {
  const data = load(userId);
  const today = dayKey();

  if (data.lastActiveDay !== today) {
    const yesterday = dayKey(new Date(Date.now() - 86400000));
    data.streak = data.lastActiveDay === yesterday ? data.streak + 1 : 1;
    data.lastActiveDay = today;
  }
  data.bestStreak = Math.max(data.bestStreak || 0, data.streak);
  data.totalCorrect = (data.totalCorrect || 0) + correct;
  data.totalAnswered = (data.totalAnswered || 0) + total;

  const perfectQuiz = total > 0 && correct === total;
  const existing = new Set(data.badges || []);
  const newBadges = [];
  ACHIEVEMENTS.forEach(a => {
    if (!existing.has(a.id) && a.test(data, { perfectQuiz })) {
      existing.add(a.id);
      newBadges.push(a);
    }
  });
  data.badges = Array.from(existing);

  save(userId, data);
  return { data, newBadges };
}

export function getAllAchievements() { return ACHIEVEMENTS; }

export function getUnlockedAchievements(userId) {
  const data = load(userId);
  const unlocked = new Set(data.badges || []);
  return ACHIEVEMENTS.map(a => ({ ...a, unlocked: unlocked.has(a.id) }));
}

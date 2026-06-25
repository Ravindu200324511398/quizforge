const express = require('express');
const db = require('../db/database');
const { auth } = require('../middleware/auth');

const router = express.Router();

// My attempts
router.get('/my', auth, async (req, res) => {
  try {
    const attempts = await db.attempts.find({ userId: req.user.id }).sort({ completedAt: -1 });
    res.json(attempts);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Global leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const attempts = await db.attempts.find({});
    const userMap = {};
    for (const a of attempts) {
      if (!userMap[a.userId]) userMap[a.userId] = { userId: a.userId, name: a.userName, totalScore: 0, totalQuizzes: 0, avgPercent: 0, percents: [] };
      userMap[a.userId].totalScore += a.score;
      userMap[a.userId].totalQuizzes += 1;
      userMap[a.userId].percents.push(a.percent);
    }
    const leaderboard = Object.values(userMap).map(u => ({
      ...u,
      avgPercent: Math.round(u.percents.reduce((a, b) => a + b, 0) / u.percents.length),
      percents: undefined
    })).sort((a, b) => b.avgPercent - a.avgPercent || b.totalQuizzes - a.totalQuizzes);

    res.json(leaderboard);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Quiz leaderboard
router.get('/leaderboard/:quizId', async (req, res) => {
  try {
    const attempts = await db.attempts.find({ quizId: req.params.quizId }).sort({ percent: -1, timeTaken: 1 });
    res.json(attempts.slice(0, 20));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

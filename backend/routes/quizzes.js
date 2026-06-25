const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const db = require('../db/database');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Get all quizzes (public)
router.get('/', async (req, res) => {
  try {
    const quizzes = await db.quizzes.find({}).sort({ createdAt: -1 });
    res.json(quizzes.map(q => ({ ...q, questions: undefined, _questions: q.questions?.length || 0 })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get single quiz
router.get('/:id', auth, async (req, res) => {
  try {
    const quiz = await db.quizzes.findOne({ _id: req.params.id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    // Strip correct answers for students
    if (req.user.role !== 'admin') {
      quiz.questions = quiz.questions.map(q => ({ ...q, correct: undefined }));
    }
    res.json(quiz);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create quiz (admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, description, topic, difficulty, timeLimit, questions } = req.body;
    const quiz = await db.quizzes.insert({
      title, description, topic, difficulty: difficulty || 'medium',
      timeLimit: timeLimit || 15,
      questions: questions || [],
      createdBy: req.user.id,
      createdAt: new Date().toISOString()
    });
    res.json(quiz);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update quiz (admin)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    await db.quizzes.update({ _id: req.params.id }, { $set: req.body });
    const quiz = await db.quizzes.findOne({ _id: req.params.id });
    res.json(quiz);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete quiz (admin)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await db.quizzes.remove({ _id: req.params.id });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AI: Generate questions
router.post('/ai/generate', adminAuth, async (req, res) => {
  try {
    const { topic, difficulty, count = 5, quizId } = req.body;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `Generate ${count} multiple choice questions about "${topic}" at ${difficulty} difficulty level for educational purposes.

Return ONLY valid JSON in this exact format, no markdown:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 0,
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}

"correct" is the 0-based index of the correct option.`
      }]
    });

    const text = message.content[0].text.trim();
    const parsed = JSON.parse(text);

    if (quizId) {
      const quiz = await db.quizzes.findOne({ _id: quizId });
      const existing = quiz?.questions || [];
      await db.quizzes.update({ _id: quizId }, { $set: { questions: [...existing, ...parsed.questions] } });
    }

    res.json(parsed);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Submit quiz attempt
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await db.quizzes.findOne({ _id: req.params.id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correct;
      if (isCorrect) score++;
      return { question: q.question, selected: answers[i], correct: q.correct, isCorrect, explanation: q.explanation };
    });

    const percent = Math.round((score / quiz.questions.length) * 100);

    const attempt = await db.attempts.insert({
      userId: req.user.id,
      userName: req.user.name,
      quizId: req.params.id,
      quizTitle: quiz.title,
      score, total: quiz.questions.length,
      percent, timeTaken,
      results,
      completedAt: new Date().toISOString()
    });

    res.json({ score, total: quiz.questions.length, percent, results, attemptId: attempt._id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AI: Explain answer
router.post('/ai/explain', auth, async (req, res) => {
  try {
    const { question, options, correct, selected } = req.body;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      messages: [{
        role: 'user',
        content: `Question: ${question}
Options: ${options.map((o, i) => `${i}. ${o}`).join(', ')}
Correct answer: ${options[correct]}
${selected !== correct ? `Student chose: ${options[selected]}` : 'Student answered correctly!'}

Give a clear, educational 2-3 sentence explanation of why "${options[correct]}" is correct. If the student got it wrong, gently clarify the misconception. Be encouraging.`
      }]
    });

    res.json({ explanation: message.content[0].text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

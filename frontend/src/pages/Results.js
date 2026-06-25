import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { sounds } from '../utils/sounds';
import { recordQuizCompletion } from '../utils/progress';
import { swal, swalToast } from '../utils/swal';
import Confetti from '../components/Confetti';
import AchievementToast from '../components/AchievementToast';

const RING_RADIUS = 65;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function Results() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [explanations, setExplanations] = useState({});
  const [loadingExp, setLoadingExp] = useState({});
  const [showConfetti, setShowConfetti] = useState(false);
  const [ringOffset, setRingOffset] = useState(RING_CIRCUMFERENCE);
  const [newBadges, setNewBadges] = useState([]);
  const [activeBadgeIdx, setActiveBadgeIdx] = useState(0);
  const recordedRef = useRef(false);

  useEffect(() => {
    axios.get('/api/attempts/my').then(r => {
      const a = r.data.find(x => x._id === id);
      setAttempt(a);
      setLoading(false);

      if (a && !recordedRef.current) {
        recordedRef.current = true;
        const { newBadges: earned } = recordQuizCompletion(user.id, { correct: a.score, total: a.total });
        setNewBadges(earned);

        if (a.percent >= 70) {
          setShowConfetti(true);
          sounds.streak();
        }
        setTimeout(() => {
          setRingOffset(RING_CIRCUMFERENCE - (a.percent / 100) * RING_CIRCUMFERENCE);
        }, 150);
      }
    });
  }, [id, user.id]);

  const getExplanation = async (i, result) => {
    setLoadingExp(e => ({ ...e, [i]: true }));
    try {
      const quiz = await axios.get(`/api/quizzes/${attempt.quizId}`);
      const q = quiz.data.questions[i];
      const { data } = await axios.post('/api/quizzes/ai/explain', {
        question: result.question,
        options: q?.options || [],
        correct: result.correct,
        selected: result.selected,
      });
      setExplanations(e => ({ ...e, [i]: data.explanation }));
    } catch {
      setExplanations(e => ({ ...e, [i]: 'Unable to load explanation.' }));
    } finally {
      setLoadingExp(e => ({ ...e, [i]: false }));
    }
  };

  const shareResult = async () => {
    const text = t('results.shareText', attempt.quizTitle, attempt.percent);
    sounds.click();
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // user cancelled or share failed — fall through to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      swalToast(t('results.shareCopied'));
    } catch {
      swal.fire({ title: t('results.shareTitle'), text, confirmButtonText: t('common.close') });
    }
  };

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;
  if (!attempt) return <div className="page"><p>{t('results.notFound')}</p></div>;

  const grade = attempt.percent >= 90 ? t('results.excellent') : attempt.percent >= 70 ? t('results.wellDone') : attempt.percent >= 50 ? t('results.keepItUp') : t('results.keepPracticing');
  const ringColor = attempt.percent >= 70 ? 'var(--mint)' : attempt.percent >= 50 ? 'var(--zest)' : 'var(--punch)';
  const scoreClass = attempt.percent >= 70 ? 'score-great' : attempt.percent >= 50 ? 'score-ok' : 'score-bad';

  const activeBadge = newBadges[activeBadgeIdx];

  return (
    <div className="page" style={{ maxWidth: 760 }}>
      <Confetti active={showConfetti} onDone={() => setShowConfetti(false)} />
      <AchievementToast
        achievement={activeBadge}
        onDismiss={() => setActiveBadgeIdx(idx => idx + 1)}
      />

      <div className="card mb-lg">
        <div className="result-hero">
          <div className="score-ring-wrap">
            <svg viewBox="0 0 150 150" width="150" height="150">
              <circle className="score-ring-bg" cx="75" cy="75" r={RING_RADIUS} />
              <circle
                className="score-ring-fill"
                cx="75" cy="75" r={RING_RADIUS}
                stroke={ringColor}
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="score-ring-text">
              <span className={`score-pct ${scoreClass}`}>{attempt.percent}%</span>
              <span className="score-lbl">{t('results.scoreLabel')}</span>
            </div>
          </div>
          <h2 style={{ fontSize: '1.5rem' }}>{grade}</h2>
          <p className="text-muted mt-sm">{attempt.quizTitle}</p>
          <div className="flex gap-sm wrap mt-md" style={{ justifyContent: 'center' }}>
            <span className="badge badge-mint">✓ {attempt.score} {t('results.correct')}</span>
            <span className="badge badge-punch">✗ {attempt.total - attempt.score} {t('results.wrong')}</span>
            {attempt.timeTaken && <span className="badge badge-muted">⏱ {Math.floor(attempt.timeTaken / 60)}m {attempt.timeTaken % 60}s</span>}
          </div>
          <button className="btn btn-grape mt-lg" onClick={shareResult}>{t('results.shareResult')}</button>
        </div>
      </div>

      {newBadges.length > 0 && (
        <div className="card mb-lg" style={{ borderColor: 'var(--zest-dark)' }}>
          <div className="section-label">{t('results.newAchievements')}</div>
          <div className="flex gap-sm wrap">
            {newBadges.map(b => (
              <div key={b.id} className="stamp stamp-gold stamp-animate">
                <span>{b.icon}</span> {b.label}
              </div>
            ))}
          </div>
        </div>
      )}

      <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>{t('results.reviewAnswers')}</h3>

      {attempt.results.map((r, i) => (
        <div key={i} className="card mb-md" style={{ borderColor: r.isCorrect ? 'var(--mint)' : 'var(--punch)' }}>
          <div className="flex-between mb-md">
            <span className="text-muted text-sm fw-bold">Q{i + 1}</span>
            <span className={`badge ${r.isCorrect ? 'badge-mint' : 'badge-punch'}`}>
              {r.isCorrect ? t('results.correctBadge') : t('results.wrongBadge')}
            </span>
          </div>
          <p style={{ fontWeight: 700, marginBottom: '0.75rem' }}>{r.question}</p>

          {!r.isCorrect && (
            <div className="text-sm mb-sm">
              <div className="score-great">{t('results.correctOption', String.fromCharCode(65 + r.correct))}</div>
              <div className="score-bad">{t('results.yourAnswer', r.selected >= 0 ? `Option ${String.fromCharCode(65 + r.selected)}` : t('results.notAnswered'))}</div>
            </div>
          )}

          {r.explanation && !explanations[i] && (
            <p className="text-muted text-sm mt-sm" style={{ fontStyle: 'italic' }}>{r.explanation}</p>
          )}

          {explanations[i] && (
            <div style={{ background: 'var(--bg-sunken)', borderRadius: 'var(--radius-sm)', padding: '0.9rem', marginTop: '0.5rem', border: '2px solid var(--border)' }}>
              <span className="ai-chip">{t('results.aiExplanation')}</span>
              <p className="mt-sm">{explanations[i]}</p>
            </div>
          )}

          {!r.explanation && !explanations[i] && (
            <button className="btn btn-ghost btn-sm mt-sm" onClick={() => getExplanation(i, r)} disabled={loadingExp[i]}>
              {loadingExp[i] ? t('results.loadingExplanation') : t('results.explainWithAi')}
            </button>
          )}
        </div>
      ))}

      <div className="flex gap-sm wrap mt-xl">
        <Link to="/quizzes" className="btn btn-primary">{t('results.tryAnother')}</Link>
        <Link to="/leaderboard" className="btn btn-ghost">{t('results.viewLeaderboard')}</Link>
      </div>
    </div>
  );
}

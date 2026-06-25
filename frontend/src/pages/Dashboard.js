import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getProgress, getUnlockedAchievements } from '../utils/progress';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { t } = useLanguage();
  const [attempts, setAttempts] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/attempts/my').catch(() => ({ data: [] })),
      axios.get('/api/quizzes').catch(() => ({ data: [] })),
    ]).then(([a, q]) => {
      setAttempts(a.data);
      setQuizzes(q.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;

  const avgScore = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.percent, 0) / attempts.length) : 0;
  const bestScore = attempts.length ? Math.max(...attempts.map(a => a.percent)) : 0;
  const progress = getProgress(user.id);
  const achievements = getUnlockedAchievements(user.id);
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="page">
      <div className="page-header flex-between wrap gap-md">
        <div>
          <span className="page-eyebrow">{t('dashboard.eyebrow')}</span>
          <h1 className="page-title">{t('dashboard.greeting', user.name.split(' ')[0])}</h1>
          <p className="page-subtitle">{t('dashboard.subtitle')}</p>
        </div>
        {progress.streak > 0 && (
          <div className="streak-chip" style={{ fontSize: '1.05rem', padding: '0.6rem 1.2rem 0.6rem 0.8rem' }}>
            <span className="streak-flame">🔥</span>
            {t('dashboard.streakLabel', progress.streak)}
          </div>
        )}
      </div>

      <div className="grid-4 mb-lg">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(123,97,255,0.12)' }}>📝</div>
          <div className="stat-value">{attempts.length}</div>
          <div className="stat-label">{t('dashboard.quizzesTaken')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(46,196,182,0.12)' }}>📊</div>
          <div className="stat-value">{avgScore}%</div>
          <div className="stat-label">{t('dashboard.avgScore')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255,200,87,0.18)' }}>🏆</div>
          <div className="stat-value">{bestScore}%</div>
          <div className="stat-label">{t('dashboard.bestScore')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255,93,93,0.12)' }}>🎯</div>
          <div className="stat-value">{unlockedCount}/{achievements.length}</div>
          <div className="stat-label">{t('dashboard.badgesEarned')}</div>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <div className="flex-between mb-md">
            <h2 style={{ fontSize: '1.1rem' }}>{t('dashboard.recentActivity')}</h2>
            <Link to="/quizzes" className="btn btn-ghost btn-sm">{t('dashboard.browseQuizzes')}</Link>
          </div>
          {attempts.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-icon">📝</div>
              <h3>{t('dashboard.noQuizzesYet')}</h3>
              <p>{t('dashboard.takeFirstQuiz')}</p>
            </div>
          ) : (
            <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
              {attempts.slice(0, 5).map(a => (
                <div key={a._id} className="flex-between" style={{ padding: '0.85rem 1rem', background: 'var(--bg-sunken)', borderRadius: 'var(--radius-sm)', border: '2px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{a.quizTitle}</div>
                    <div className="text-muted text-sm">{new Date(a.completedAt).toLocaleDateString()}</div>
                  </div>
                  <span className={`badge ${a.percent >= 70 ? 'badge-mint' : a.percent >= 50 ? 'badge-zest' : 'badge-punch'}`}>
                    {a.percent}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex-between mb-md">
            <h2 style={{ fontSize: '1.1rem' }}>{t('dashboard.quickStart')}</h2>
          </div>
          {quizzes.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-icon">🎯</div>
              <h3>{t('dashboard.noQuizzesAvailable')}</h3>
              {isAdmin && <Link to="/admin" className="btn btn-primary btn-sm mt-md">{t('dashboard.createOne')}</Link>}
            </div>
          ) : (
            <div className="flex" style={{ flexDirection: 'column', gap: '0.75rem' }}>
              {quizzes.slice(0, 4).map(q => (
                <Link key={q._id} to={`/quiz/${q._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div
                    className="flex-between"
                    style={{ padding: '0.85rem 1rem', background: 'var(--bg-sunken)', borderRadius: 'var(--radius-sm)', border: '2px solid var(--border)', transition: 'border-color 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--grape)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{q.title}</div>
                      <div className="text-muted text-sm">{q._questions} questions · {q.timeLimit}m</div>
                    </div>
                    <span className="badge badge-muted">{q.difficulty}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Link to="/quizzes" className="btn btn-primary btn-block mt-md">{t('dashboard.viewAllQuizzes')}</Link>
        </div>
      </div>
    </div>
  );
}

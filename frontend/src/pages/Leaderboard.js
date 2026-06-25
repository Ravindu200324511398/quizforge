import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Leaderboard() {
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    axios.get('/api/attempts/leaderboard').then(r => { setBoard(r.data); setLoading(false); });
  }, []);

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;

  const medals = ['🥇', '🥈', '🥉'];
  const rankClass = ['top1', 'top2', 'top3'];

  return (
    <div className="page" style={{ maxWidth: 800 }}>
      <div className="page-header">
        <span className="page-eyebrow">{t('leaderboard.eyebrow')}</span>
        <h1 className="page-title">{t('leaderboard.title')}</h1>
        <p className="page-subtitle">{t('leaderboard.subtitle')}</p>
      </div>

      {board.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏆</div>
          <h3>{t('leaderboard.noScores')}</h3>
          <p>{t('leaderboard.beFirst')}</p>
        </div>
      ) : (
        <div className="card" style={{ padding: '0.75rem' }}>
          {board.map((entry, i) => (
            <div key={entry.userId} className={`lb-row ${entry.userId === user?.id ? 'me' : ''}`}>
              <span className={`lb-rank ${i < 3 ? rankClass[i] : ''}`}>
                {i < 3 ? medals[i] : `#${i + 1}`}
              </span>
              <div className="flex-center gap-sm">
                <div className="lb-avatar">{entry.name[0].toUpperCase()}</div>
                <span style={{ fontWeight: entry.userId === user?.id ? 700 : 500 }}>
                  {entry.name} {entry.userId === user?.id && <span style={{ color: 'var(--grape)' }}>{t('leaderboard.you')}</span>}
                </span>
              </div>
              <span className={`badge ${entry.avgPercent >= 70 ? 'badge-mint' : entry.avgPercent >= 50 ? 'badge-zest' : 'badge-punch'}`}>
                {entry.avgPercent}%
              </span>
              <span className="text-muted text-sm">{entry.totalQuizzes} {t('leaderboard.quizzes')}</span>
              <span className="fw-bold">{entry.totalScore} {t('leaderboard.pts')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

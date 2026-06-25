import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';

export default function QuizList() {
  const { t } = useLanguage();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    axios.get('/api/quizzes').then(r => { setQuizzes(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = quizzes.filter(q => {
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase()) || q.topic?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || q.difficulty === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">{t('quizList.eyebrow')}</span>
        <h1 className="page-title">{t('quizList.title')}</h1>
        <p className="page-subtitle">{t('quizList.subtitle', quizzes.length)}</p>
      </div>

      <div className="flex gap-sm wrap mb-lg">
        <input
          className="form-input"
          style={{ maxWidth: 300 }}
          placeholder={t('quizList.searchPlaceholder')}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="form-select" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">{t('quizList.allDifficulties')}</option>
          <option value="easy">{t('quizList.easy')}</option>
          <option value="medium">{t('quizList.medium')}</option>
          <option value="hard">{t('quizList.hard')}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>{t('quizList.notFound')}</h3>
          <p>{t('quizList.tryDifferent')}</p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map(q => (
            <Link key={q._id} to={`/quiz/${q._id}`} className="quiz-card">
              <span className="quiz-card-arrow">↗</span>
              <div className="quiz-card-title">{q.title}</div>
              <p className="quiz-card-desc">{q.description}</p>
              <div className="quiz-card-meta">
                <span className="badge badge-primary">{q.topic}</span>
                <span className={`badge ${q.difficulty === 'easy' ? 'badge-mint' : q.difficulty === 'hard' ? 'badge-punch' : 'badge-zest'}`}>{q.difficulty}</span>
                <span className="badge badge-muted">⏱ {q.timeLimit}m</span>
                <span className="badge badge-muted">📝 {q._questions} {t('quizList.questionsAbbrev')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

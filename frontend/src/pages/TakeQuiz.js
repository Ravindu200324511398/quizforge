import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { sounds } from '../utils/sounds';
import { useLanguage } from '../context/LanguageContext';
import { swal, swalConfirm } from '../utils/swal';

export default function TakeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [quiz, setQuiz] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState(null);
  const timeUpHandledRef = useRef(false);

  useEffect(() => {
    axios.get(`/api/quizzes/${id}`).then(r => { setQuiz(r.data); setLoading(false); }).catch(() => navigate('/quizzes'));
  }, [id, navigate]);

  const doSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      const ans = quiz.questions.map((_, i) => answers[i] ?? -1);
      const { data } = await axios.post(`/api/quizzes/${id}/submit`, { answers: ans, timeTaken });
      sounds.complete();
      navigate(`/results/${data.attemptId}`);
    } catch {
      sounds.wrong();
      setSubmitting(false);
    }
  }, [answers, id, navigate, quiz, startTime]);

  const handleTimeUp = useCallback(async () => {
    if (timeUpHandledRef.current) return;
    timeUpHandledRef.current = true;
    sounds.wrong();
    swal.fire({
      icon: 'warning',
      title: t('takeQuiz.timeUpTitle'),
      text: t('takeQuiz.timeUpText'),
      timer: 1800,
      showConfirmButton: false,
    });
    await doSubmit();
  }, [doSubmit, t]);

  const handleManualSubmit = useCallback(async () => {
    const answeredCount = Object.keys(answers).length;
    const total = quiz.questions.length;
    const incomplete = answeredCount < total;
    const result = await swalConfirm({
      title: t('takeQuiz.submitConfirmTitle'),
      text: incomplete
        ? t('takeQuiz.submitConfirmIncompleteText', answeredCount, total)
        : t('takeQuiz.submitConfirmText', answeredCount, total),
      confirmButtonText: t('takeQuiz.submitConfirmButton'),
      cancelButtonText: t('common.cancel'),
      icon: incomplete ? 'warning' : 'question',
      dangerous: incomplete,
    });
    if (result.isConfirmed) {
      sounds.click();
      await doSubmit();
    }
  }, [answers, quiz, doSubmit, t]);

  useEffect(() => {
    if (!started || !quiz) return;
    const interval = setInterval(() => {
      setTimeLeft(t2 => {
        if (t2 <= 1) { clearInterval(interval); handleTimeUp(); return 0; }
        if (t2 <= 11) sounds.tick();
        return t2 - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started, quiz, handleTimeUp]);

  const startQuiz = () => {
    sounds.click();
    setStarted(true);
    setStartTime(Date.now());
    setTimeLeft(quiz.timeLimit * 60);
  };

  const selectAnswer = (i) => {
    sounds.click();
    setAnswers({ ...answers, [current]: i });
  };

  if (loading) return <div className="loading-full"><div className="spinner" /></div>;
  if (!quiz) return null;

  if (!started) {
    return (
      <div className="page-sm" style={{ paddingTop: '3rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{quiz.title}</h1>
          <p className="text-muted mb-lg">{quiz.description}</p>
          <div className="grid-3 mb-lg">
            <div className="stat-card">
              <div className="stat-value">{quiz.questions.length}</div>
              <div className="stat-label">{t('takeQuiz.questions')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{quiz.timeLimit}m</div>
              <div className="stat-label">{t('takeQuiz.timeLimit')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{quiz.difficulty}</div>
              <div className="stat-label">{t('takeQuiz.difficulty')}</div>
            </div>
          </div>
          <button className="btn btn-primary btn-lg btn-block" onClick={startQuiz}>{t('takeQuiz.start')}</button>
        </div>
      </div>
    );
  }

  const q = quiz.questions[current];
  const progress = ((current + 1) / quiz.questions.length) * 100;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timerClass = timeLeft < 60 ? 'timer danger' : timeLeft < 180 ? 'timer warning' : 'timer';

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <div className="flex-between mb-md">
        <span className="text-muted text-sm fw-bold">{t('takeQuiz.questionOf', current + 1, quiz.questions.length)}</span>
        <span className={timerClass}>⏱ {mins}:{String(secs).padStart(2, '0')}</span>
      </div>

      <div className="progress-track mb-lg">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="card mb-lg">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, lineHeight: 1.5, fontFamily: 'var(--font-body)' }}>{q.question}</h2>
      </div>

      <div className="mb-lg">
        {q.options.map((opt, i) => (
          <button
            key={i}
            className={`option-btn ${answers[current] === i ? 'selected' : ''}`}
            onClick={() => selectAnswer(i)}
          >
            <span className="option-letter">{String.fromCharCode(65 + i)}</span>
            {opt}
          </button>
        ))}
      </div>

      <div className="flex-between wrap gap-sm">
        <button className="btn btn-ghost" onClick={() => setCurrent(c => c - 1)} disabled={current === 0}>← {t('common.previous')}</button>
        <span className="text-muted text-sm">{t('takeQuiz.answered', Object.keys(answers).length, quiz.questions.length)}</span>
        {current < quiz.questions.length - 1 ? (
          <button className="btn btn-grape" onClick={() => setCurrent(c => c + 1)}>{t('common.next')} →</button>
        ) : (
          <button className="btn btn-mint" onClick={handleManualSubmit} disabled={submitting}>
            {submitting ? t('takeQuiz.submitting') : t('takeQuiz.submit')}
          </button>
        )}
      </div>

      <div className="flex wrap gap-xs" style={{ marginTop: '2rem', justifyContent: 'center' }}>
        {quiz.questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`q-dot ${i === current ? 'current' : answers[i] !== undefined ? 'answered' : ''}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
